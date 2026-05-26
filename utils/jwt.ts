/** JWT 时钟偏移（秒）：`now + skew < exp` 才视为仍有效，与常见「提前刷新」一致 */
export const JWT_CLOCK_SKEW_SECONDS = 30

function base64UrlToUtf8(segment: string): string | null {
  try {
    const b64 = segment.replace(/-/g, '+').replace(/_/g, '/')
    const pad = b64.length % 4 === 0 ? '' : '='.repeat(4 - (b64.length % 4))
    const padded = b64 + pad
    if (typeof atob !== 'function') {
      return null
    }
    return decodeURIComponent(
      atob(padded)
        .split('')
        .map((c) => `%${(`00${c.charCodeAt(0).toString(16)}`).slice(-2)}`)
        .join(''),
    )
  } catch {
    return null
  }
}

export function getJwtPayload(jwt: string): Record<string, unknown> | null {
  const parts = jwt.split('.')
  if (parts.length < 2) {
    return null
  }
  const json = base64UrlToUtf8(parts[1])
  if (!json) {
    return null
  }
  try {
    return JSON.parse(json) as Record<string, unknown>
  } catch {
    return null
  }
}

/**
 * 是否仍在有效期内（含 skew 秒缓冲）：`now + skewSeconds < exp`。
 * 非 JWT 或无法解析 `exp` 时视为有效（交给服务端 401 处理）。
 */
export function isJwtValidWithClockSkewSeconds(jwt: string, skewSeconds: number): boolean {
  const p = getJwtPayload(jwt)
  if (!p || typeof p.exp !== 'number' || !Number.isFinite(p.exp)) {
    return true
  }
  const nowSec = Math.round(Date.now() / 1000)
  return nowSec + skewSeconds < p.exp
}
