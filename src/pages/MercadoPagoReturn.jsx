import React, { useCallback, useEffect, useState } from 'react'
import Header from '../components/Header'
import Footer from '../components/Footer'
import { functionUrl } from '../supabaseUrl'
import './MercadoPagoInscription.css'

const RESULTS = {
  loading: ['Confirmando pago...', 'Estamos validando el resultado con Mercado Pago.'],
  approved: ['Pago aprobado ✅', 'Tu cuota quedó pagada.'],
  rejected: ['Pago no aprobado', 'No se realizó el cobro. Puedes intentarlo nuevamente.'],
  pending: ['Pago en revisión', 'Aún no tenemos la confirmación. No vuelvas a pagar; consulta de nuevo en unos minutos.'],
  cancelled: ['Pago cancelado', 'El pago no se completó.'],
  error: ['No pudimos confirmar el pago', 'Si ya pagaste, no vuelvas a hacerlo. Consulta de nuevo en unos minutos.'],
}

export default function MercadoPagoReturn() {
  const [result, setResult] = useState('loading')

  const confirm = useCallback(async () => {
    const params = new URLSearchParams(window.location.search)
    const reference = params.get('external_reference')
    if (!reference) return 'cancelled'

    // Si el cliente vuelve sin pagar, Mercado Pago envía "null".
    const paymentId = params.get('payment_id')
    const anonKey = import.meta.env.VITE_SUPABASE_SERVICE_ANON_KEY
    try {
      const res = await fetch(functionUrl('mp-checkout'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: anonKey,
          Authorization: `Bearer ${anonKey}`,
        },
        body: JSON.stringify({
          action: 'confirm',
          reference,
          payment_id: paymentId && paymentId !== 'null' ? paymentId : '',
        }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) return 'error'
      if (json.status === 'approved' || json.status === 'rejected') return json.status
      if (json.status === 'cancelled') return 'cancelled'
      return paymentId && paymentId !== 'null' ? 'pending' : 'cancelled'
    } catch {
      return 'error'
    }
  }, [])

  useEffect(() => {
    let active = true
    confirm().then((value) => active && setResult(value))
    return () => {
      active = false
    }
  }, [confirm])

  const retry = async () => {
    setResult('loading')
    setResult(await confirm())
  }

  const goBack = () => {
    window.location.assign(sessionStorage.getItem('mp_dashboard_path') || '/')
  }

  const [title, message] = RESULTS[result]

  return (
    <div className="mp-inscription">
      <Header userName="" userNumber="" />
      <main className="mp-inscription-main">
        <div className="mp-inscription-card" role="status">
          <h1 className="mp-inscription-title">{title}</h1>
          <p className="mp-inscription-subtitle">{message}</p>
          {(result === 'pending' || result === 'error') && (
            <button type="button" className="mp-submit" onClick={retry}>
              Consultar de nuevo
            </button>
          )}
          {result !== 'loading' && (
            <button type="button" className="mp-back" onClick={goBack}>
              Volver al portal
            </button>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}
