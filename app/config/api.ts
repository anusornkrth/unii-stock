// อ่านค่า base API จาก env (NUXT_PUBLIC_API_URL) ผ่าน runtimeConfig
export function getBaseApi(): string {
  const { apiUrl } = useRuntimeConfig().public
  if (!apiUrl) {
    throw new Error('NUXT_PUBLIC_API_URL is not set in .env')
  }
  return apiUrl as string
}
