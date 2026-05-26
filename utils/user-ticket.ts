import { STORAGE_KEYS } from '@/constants/storage-keys'

/**
 * 是否已持久化 CAS 登录票据（`USER_TICKET`）。
 * 任意页面、组合式函数中可直接 `import { hasUserTicket } from '@/utils/user-ticket'` 使用。
 */
export function hasUserTicket(): boolean {
  try {
    const v = uni.getStorageSync(STORAGE_KEYS.USER_TICKET)
    if (v == null) {
      return false
    }
    if (typeof v === 'string') {
      return v.trim().length > 0
    }
    return String(v).trim().length > 0
  } catch {
    return false
  }
}

/**
 * 读取本地 CAS ticket；无或异常时返回空字符串（不抛错）。
 */
export function getUserTicket(): string {
  try {
    const v = uni.getStorageSync(STORAGE_KEYS.USER_TICKET)
    if (typeof v === 'string') {
      return v.trim()
    }
    if (v != null) {
      return String(v).trim()
    }
  } catch {
    /* ignore */
  }
  return ''
}
