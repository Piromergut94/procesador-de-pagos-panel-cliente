const PRODUCTION_PROJECT_REF = "ovukfntlauhftpwymvdr";

/** Solo el proyecto real es producción. Cualquier otro se trata como prueba. */
export function isProduction(): boolean {
  return (Deno.env.get("SUPABASE_URL") ?? "").includes(PRODUCTION_PROJECT_REF);
}
