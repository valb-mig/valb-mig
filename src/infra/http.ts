export async function get(url: string, init?: RequestInit) {
  const res = await fetch(url, { ...init, signal: AbortSignal.timeout(20_000) })
  if (!res.ok) throw new Error(`${res.status} ${url}`)
  return res
}

export const json = async <T>(url: string, init?: RequestInit) => (await get(url, init)).json() as Promise<T>
