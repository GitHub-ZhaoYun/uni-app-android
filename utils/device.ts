import { STORAGE_KEYS } from '@/constants/storage-keys'

function randomId(): string {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function isNonEmptyString(v: unknown): v is string {
  return typeof v === 'string' && v.trim().length > 0
}

/**
 * 5+ Runtime：Android / iOS 等 App 常见来源
 * @see https://www.html5plus.org/doc/zh_cn/device.html#plus.device.uuid
 */
function readPlusDeviceUuid(): string | null {
  try {
    const plusObj = (globalThis as unknown as { plus?: { device?: { uuid?: string } } }).plus
    const u = plusObj?.device?.uuid
    if (isNonEmptyString(u)) {
      return u.trim()
    }
  } catch {
    /* ignore */
  }
  return null
}

type UniWithDeviceInfo = {
  getDeviceInfo?: () => { deviceId?: string }
}

/**
 * 部分端（含新架构 / 鸿蒙等）在 `uni.getDeviceInfo` 中提供 deviceId
 */
function readGetDeviceInfoDeviceId(): string | null {
  try {
    const u = uni as unknown as UniWithDeviceInfo
    if (typeof u.getDeviceInfo !== 'function') {
      return null
    }
    const d = u.getDeviceInfo()
    if (d && isNonEmptyString(d.deviceId)) {
      return d.deviceId.trim()
    }
  } catch {
    /* ignore */
  }
  return null
}

/**
 * `getSystemInfoSync` 在部分真机/鸿蒙构建上会带 `deviceId`（不保证全端有）
 */
function readSystemInfoDeviceId(): string | null {
  try {
    const info = uni.getSystemInfoSync() as UniApp.GetSystemInfoResult & { deviceId?: string }
    if (isNonEmptyString(info.deviceId)) {
      return info.deviceId.trim()
    }
  } catch {
    /* ignore */
  }
  return null
}

/**
 * 按能力探测：能拿到任一端层设备标识则使用（Android / iOS / 鸿蒙等，取决于当前 Runtime 是否提供）；
 * 都拿不到时返回 `null`，由上层走「本地缓存 + 随机」。
 */
function readAnyNativeOrRuntimeDeviceId(): string | null {
  return readPlusDeviceUuid() ?? readGetDeviceInfoDeviceId() ?? readSystemInfoDeviceId() ?? null
}

/** 浏览器 H5（`uniPlatform === 'web'`）：运行时 deviceId 往往不稳定，只应依赖本地持久化 id */
function isUniWebPlatform(): boolean {
  try {
    const p = (uni.getSystemInfoSync() as UniApp.GetSystemInfoResult & { uniPlatform?: string }).uniPlatform
    return p === 'web'
  } catch {
    return false
  }
}

function readPersistedDeviceId(): string | null {
  try {
    const existing = uni.getStorageSync(STORAGE_KEYS.DEVICE_ID)
    if (typeof existing === 'string' && existing.trim()) {
      return existing.trim()
    }
  } catch {
    /* ignore */
  }
  return null
}

function persistDeviceId(id: string): string {
  try {
    uni.setStorageSync(STORAGE_KEYS.DEVICE_ID, id)
  } catch {
    /* ignore */
  }
  return id
}

function createAndPersistRandomDeviceId(): string {
  return persistDeviceId(randomId())
}

/**
 * 设备 ID（登录等场景 `deviceId`）：
 * - **本地 `DEVICE_ID` 一旦写入即为准**：之后始终返回该值，避免 App 端「先随机、后原生」或 H5「运行时 id 抖动」导致同一设备出现多个不同 id。
 * - **尚无缓存时**：非 web 优先 `readAnyNativeOrRuntimeDeviceId` 并写入；**web（H5）** 及无原生 id 时用随机串写入。
 */
export function getOrCreateDeviceId(): string {
  const persisted = readPersistedDeviceId()
  if (persisted) {
    return persisted
  }

  if (isUniWebPlatform()) {
    return createAndPersistRandomDeviceId()
  }

  const nativeOrRuntime = readAnyNativeOrRuntimeDeviceId()
  if (nativeOrRuntime) {
    return persistDeviceId(nativeOrRuntime)
  }

  return createAndPersistRandomDeviceId()
}
