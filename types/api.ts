/**
 * 与后端约定的通用响应壳（与 `utils/uni-request` 中 `request` / `get` / `post` 的解包逻辑一致）
 */
export interface ApiEnvelope<T = unknown> {
  code: number
  data?: T
  message?: string
  msg?: string
  error?: string
}

/** 由 `uni-request` 统一 toast 并抛出的全局业务码（其余非成功码原样返回给调用方） */
export const GLOBAL_API_ERROR_CODES = [401, 403, 500, 501, 502] as const

export type GlobalApiErrorCode = (typeof GLOBAL_API_ERROR_CODES)[number]

const GLOBAL_API_ERROR_DEFAULT_MESSAGES: Record<GlobalApiErrorCode, string> = {
  401: '登录已失效，请重新登录',
  403: '暂无权限，请联系管理员添加',
  500: '服务器繁忙，请稍后重试',
  501: '服务暂未开通，请稍后重试',
  502: '网络异常，请稍后重试',
}

/** 判断响应体是否为带 `code` 的统一业务壳 */
export function isApiEnvelope<T = unknown>(body: unknown): body is ApiEnvelope<T> {
  return (
    body !== null &&
    typeof body === 'object' &&
    'code' in body &&
    typeof (body as ApiEnvelope).code === 'number'
  )
}

export function isGlobalApiErrorCode(code: number): code is GlobalApiErrorCode {
  return (GLOBAL_API_ERROR_CODES as readonly number[]).includes(code)
}

/**
 * 业务非成功时用于提示的文案（与后端 `msg` / `message` / `error` 字段对齐）
 */
export function getEnvelopeErrorMessage(body: ApiEnvelope): string {
  const m = [body.msg, body.message, body.error].find(
    (v) => v !== undefined && v !== null && String(v).trim() !== '',
  )
  if (m !== undefined) {
    return String(m).trim()
  }
  return `业务错误 (${body.code})`
}

/**
 * 全局错误码（401 / 403 / 500 / 501 / 502）的提示文案：优先后端 `msg`，否则使用中文默认文案。
 */
export function getGlobalApiErrorMessage(body: ApiEnvelope): string {
  const fromServer = [body.msg, body.message, body.error].find(
    (v) => v !== undefined && v !== null && String(v).trim() !== '',
  )
  if (fromServer !== undefined) {
    return String(fromServer).trim()
  }
  if (isGlobalApiErrorCode(body.code)) {
    return GLOBAL_API_ERROR_DEFAULT_MESSAGES[body.code]
  }
  return getEnvelopeErrorMessage(body)
}

/** 业务 `code` 非成功时，在 `uni-request` 中 `showToast` 后抛出，便于调用方 `catch` 中不再重复提示 */
export class ApiBusinessError extends Error {
  readonly code: number
  constructor(message: string, code: number) {
    super(message)
    this.name = 'ApiBusinessError'
    this.code = code
  }
}

/** 认为成功的业务码（可按后端扩展） */
export const API_SUCCESS_CODES = [0, 200] as const

export function isApiSuccessCode(code: number): boolean {
  return (API_SUCCESS_CODES as readonly number[]).includes(code)
}
