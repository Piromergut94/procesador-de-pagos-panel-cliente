const baseUrl = String(import.meta.env.VITE_SUPABASE_URL || "").replace(/\/$/, "");

if (!baseUrl) {
  throw new Error("Falta VITE_SUPABASE_URL");
}

export const functionUrl = (name) => `${baseUrl}/functions/v1/${name}`;
