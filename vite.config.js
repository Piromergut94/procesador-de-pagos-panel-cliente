import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

const PRODUCTION_PROJECT_REF = 'ovukfntlauhftpwymvdr'

export default defineConfig(({ mode }) => {
  // Las variables del sistema (por ejemplo, Netlify) tienen prioridad sobre .env.test.
  const env = loadEnv(mode, '.', 'VITE_')
  if (mode === 'test' && (env.VITE_SUPABASE_URL ?? '').includes(PRODUCTION_PROJECT_REF)) {
    throw new Error('Modo test apuntando a producción: revisa VITE_SUPABASE_URL.')
  }
  return { plugins: [react()] }
})
