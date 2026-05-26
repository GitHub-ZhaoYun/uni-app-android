/**
 * 全项目统一 HTTP 封装：基于 `uni.request`（H5 / App / 各小程序一致）。
 *
 * ## 两类用法
 *
 * 1) **业务域 `request` / `get` / `post` / `put` / `del`**
 *    - URL 为相对路径时拼 `VITE_API_MEASURE`（`API_BASE`）；已是 `http(s)://` 则原样使用。
 *    - 默认携带 `Authorization: Bearer <token>`（见下方「Token」）。
 *    - 响应体若符合 `ApiEnvelope`（含 `code`）：默认成功（0 / 200）返回 `data`；
 *      传 **`envelopeResponse: true`** 时成功也返回完整响应壳（含 `code`）；
 *      业务码为 **401 / 403 / 500 / 501 / 502** 时统一 `toast` 并抛 `ApiBusinessError`；
 *      其它非成功码将**完整响应壳**交给调用方自行处理。
 *
 * 2) **直连 `requestDirect` / `getJson`**
 *    - 不拼业务基地址、不挂 Bearer、不按 `ApiEnvelope` 解包；用于 CAS 滑块等第三方完整 URL。
 *
 * ## Token 与 `skipAuthorization`
 *
 * - 默认会读取本地业务 JWT（`ACCESS_TOKEN` 或 `<menuId>token`，见 `storage-keys`），并在发起请求前根据 JWT
 *   `exp` 判断是否仍满足 `now + 时钟偏移 < exp`；不满足则通过动态 `import('@/api/auth')` 调用
 *   `refreshBusinessAccessToken()`（CAS `gen-token`）换新后再请求。
 * - **`skipAuthorization: true`**：不读 token、不刷新、不设置 `Authorization`；登录前 CAS、匿名接口等必须显式开启。
 *
 * ## 其它
 *
 * - HTTP **401**：清除上述 token 存储，避免后续继续带失效凭证。
 * - `contentType: 'form'` 时 POST/PUT body 会序列化为 `application/x-www-form-urlencoded`。
 *
 * 3) **OData `odataGet`**
 *    - 使用 `odata-query` 的 `buildQuery` 生成 `$filter` / `$expand` / `$orderby` / `$top` / `$skip` / `$count` 等查询串；
 *    - 走 `request` + **`rawResponse: true`**（不按 `ApiEnvelope` 解包），**默认与业务 `get` 一样携带 `Authorization: Bearer`**（换票逻辑一致）；仅匿名或第三方可传 **`skipAuthorization: true`** 或自定义 **`authorizationHeader`**。
 *    - 返回 `{ count, data }` 或与旧逻辑一致的数组形态见 `OdataGetResult`。
 */
import { CAS_DEFAULT_MENU_ID } from '@/constants/cas-gateway-app'
import { STORAGE_KEYS, storageKeyForMenuAccessToken } from '@/constants/storage-keys'
import {
  ApiBusinessError,
  getGlobalApiErrorMessage,
  isApiEnvelope,
  isApiSuccessCode,
  isGlobalApiErrorCode,
} from '@/types/api'
import { API_BASE } from '@/utils/env'
import { isJwtValidWithClockSkewSeconds, JWT_CLOCK_SKEW_SECONDS } from '@/utils/jwt'
import buildQuery from 'odata-query'
import type { QueryOptions } from 'odata-query'

export type UniRequestMethod = 'GET' | 'POST' | 'PUT' | 'DELETE'

/** 与 `odata-query@8` 的 `buildQuery` 入参一致（`filter` / `expand` / `orderBy` / `top` / `skip` / `count` 等） */
export type OdataQueryParams<T = unknown> = Partial<QueryOptions<T>>

export type { QueryOptions as OdataQueryOptions } from 'odata-query'
export { buildQuery }

// -------------------------------------------------------------------------- 业务域

/** 业务接口默认超时（毫秒） */
const BUSINESS_TIMEOUT = 100_000
/** 直连请求默认超时（毫秒） */
const DEFAULT_DIRECT_TIMEOUT = 30_000

/**
 * 读取当前应作为 Bearer 的业务访问令牌（字符串）。
 * 优先 `ACCESS_TOKEN`（兼容旧逻辑），否则读默认菜单对应的 `<menuId>token`。
 */
function readStoredAccessToken(): string {
  try {
    const legacy = uni.getStorageSync(STORAGE_KEYS.ACCESS_TOKEN)
    if (typeof legacy === 'string' && legacy.trim() !== '') {
      return legacy
    }
    const menuKey = storageKeyForMenuAccessToken(CAS_DEFAULT_MENU_ID)
    const v = uni.getStorageSync(menuKey)
    return typeof v === 'string' ? v : ''
  } catch {
    return ''
  }
}

/**
 * 并发换票：多个请求同时发现 JWT 将过期时，只触发一次 `refreshBusinessAccessToken`，其余共用一个 Promise。
 * 使用动态 import 避免与 `api/auth` 的静态循环依赖。
 */
let refreshAccessTokenInFlight: Promise<string> | null = null
// 换取新的 token
async function awaitFreshAccessToken(): Promise<string> {
  if (!refreshAccessTokenInFlight) {
    refreshAccessTokenInFlight = import('@/api/auth')
      .then((m) => m.refreshBusinessAccessToken())
      .finally(() => {
        refreshAccessTokenInFlight = null
      })
  }
  return refreshAccessTokenInFlight
}

/**
 * 解析本请求应使用的 Bearer 串（可能为空）。
 * - `skipAuthorization === true`：直接返回空，调用方可用 `header` 自行传其它鉴权头。
 * - 否则：无本地 token 则空；token 在 `exp` 时钟偏移内仍有效则原样返回；否则先换票再返回新 token；
 *   换票失败则清空本地 token 并返回空。
 */
async function resolveBearerForRequest(skipAuthorization: boolean | undefined): Promise<string> {
  if (skipAuthorization) {
    return ''
  }
  // 读取 token
  const t = readStoredAccessToken().trim()
  if (!t) {
    return ''
  }
  // 判断token是否有效
  if (isJwtValidWithClockSkewSeconds(t, JWT_CLOCK_SKEW_SECONDS)) {
    return t
  }
  // 换取新的 token
  const fresh = (await awaitFreshAccessToken()).trim()
  if (fresh) {
    return fresh
  }
  try {
    // 清空本地 token
    uni.removeStorageSync(STORAGE_KEYS.ACCESS_TOKEN)
    // 清空本地菜单token
    uni.removeStorageSync(storageKeyForMenuAccessToken(CAS_DEFAULT_MENU_ID))
  } catch {
    /* ignore */
  }
  return ''
}

/**
 * 获取当前请求可用的业务 Bearer。
 * - 会执行与 `request` 一致的有效期校验与自动换票逻辑；
 * - `skipAuthorization=true` 时返回空字符串。
 */
export async function getValidBusinessBearer(skipAuthorization = false): Promise<string> {
  return resolveBearerForRequest(skipAuthorization)
}

/** 相对路径则拼 `API_BASE`；已是绝对 URL 则不变。 */
function joinApiUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) {
    return pathOrUrl
  }
  const base = (API_BASE || '').replace(/\/$/, '')
  const p = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`
  return base ? `${base}${p}` : p
}

function isPlainRecord(data: unknown): data is Record<string, unknown> {
  return data !== null && typeof data === 'object' && !Array.isArray(data)
}

/** `application/x-www-form-urlencoded` 与浏览器 form 提交一致 */
function toFormUrlEncoded(data: Record<string, unknown>): string {
  const parts: string[] = []
  for (const [k, v] of Object.entries(data)) {
    if (v === undefined || v === null) {
      continue
    }
    parts.push(`${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
  }
  return parts.join('&')
}

export interface BusinessRequestConfig {
  method?: UniRequestMethod
  url: string
  data?: UniApp.RequestOptions['data']
  timeout?: number
  header?: Record<string, string>
  /**
   * `json`（默认）：`application/json`；
   * `form`：`application/x-www-form-urlencoded`（同传统 form 提交）
   */
  contentType?: 'json' | 'form'
  /**
   * 为 true 时不按 `ApiEnvelope` 解包，返回完整 `response.data`（直连业务壳或特殊接口）
   */
  rawResponse?: boolean
  /**
   * 为 true 且响应为 `ApiEnvelope` 时，成功（0 / 200）也返回完整 `{ code, data, msg }`，不只 `data`
   */
  envelopeResponse?: boolean
  /**
   * 为 true 时不读取、不刷新、不携带 `Authorization`（登录前 CAS、匿名业务接口等）
   */
  skipAuthorization?: boolean
}

/**
 * 业务域请求：拼基地址、组头、发起 `uni.request`、按需解包 `ApiEnvelope`。
 */
export async function request<T = unknown>(config: BusinessRequestConfig): Promise<T> {
  const {
    method = 'GET',
    url,
    data: reqData,
    timeout = BUSINESS_TIMEOUT,
    header: extraHeader = {},
    rawResponse = false,
    envelopeResponse = false,
    contentType = 'json',
    skipAuthorization = false,
  } = config
  // 拼接 URL
  const finalUrl = joinApiUrl(url)
  // 获取 token
  const token = await resolveBearerForRequest(skipAuthorization)
  // 组装 header
  const header: Record<string, string> = {
    Accept: 'application/json',
    ...extraHeader,
  }
  // 有有效 Bearer 时再挂；`skipAuthorization` 或换票失败时 `token` 为空
  if (token) {
    header.Authorization = `Bearer ${token}`
  }

  let requestData: UniApp.RequestOptions['data'] = reqData as UniApp.RequestOptions['data']
  // `data == null` 时不强行设 Content-Type，便于无 body 的 POST（与 CAS gateway 等一致）
  if ((method === 'POST' || method === 'PUT') && reqData != null) {
    if (contentType === 'form' && isPlainRecord(reqData)) {
      header['Content-Type'] = 'application/x-www-form-urlencoded;charset=UTF-8'
      requestData = toFormUrlEncoded(reqData) as unknown as string
    } else {
      header['Content-Type'] = 'application/json;charset=UTF-8'
    }
  }

  const body: unknown = await new Promise((resolve, reject) => {
    uni.request({
      url: finalUrl,
      method,
      data: requestData ?? undefined,
      timeout,
      dataType: 'json',
      header,
      success: (res) => {
        const code = res.statusCode
        if (code === 401) {
          try {
            uni.removeStorageSync(STORAGE_KEYS.ACCESS_TOKEN)
            uni.removeStorageSync(storageKeyForMenuAccessToken(CAS_DEFAULT_MENU_ID))
          } catch {
            /* ignore */
          }
        }
        if (code >= 200 && code < 300) {
          resolve(res.data)
          return
        }
        const err = new Error(`Request failed: HTTP ${code}`) as Error & { statusCode?: number }
        err.statusCode = code
        reject(err)
      },
      fail: (err) => reject(err),
    })
  })

  if (rawResponse) {
    return body as T
  }
  if (isApiEnvelope(body)) {
    if (isApiSuccessCode(body.code)) {
      return (envelopeResponse ? body : body.data) as T
    }
    if (isGlobalApiErrorCode(body.code)) {
      if (body.code === 401) {
        try {
          uni.removeStorageSync(STORAGE_KEYS.ACCESS_TOKEN)
          uni.removeStorageSync(storageKeyForMenuAccessToken(CAS_DEFAULT_MENU_ID))
        } catch {
          /* ignore */
        }
      }
      const errText = getGlobalApiErrorMessage(body)
      try {
        uni.showToast({ title: errText, icon: 'none', duration: 2500 })
      } catch {
        /* ignore */
      }
      throw new ApiBusinessError(errText, body.code)
    }
    // 其它业务码：完整响应壳交给调用方（如 20009 会话过期、业务校验码等）
    return body as T
  }
  return body as T
}

/** `get` / `post` / `put` / `del` 的公共可选参数（与 `BusinessRequestConfig` 对齐子集） */
type BusinessRequestOptions = Pick<
  BusinessRequestConfig,
  'timeout' | 'header' | 'rawResponse' | 'envelopeResponse' | 'contentType' | 'skipAuthorization'
>

/** GET 业务接口 */
export function get<T = unknown>(url: string, config?: BusinessRequestOptions): Promise<T> {
  return request<T>({ method: 'GET', url, ...config })
}

/** POST 业务接口 */
export function post<T = unknown>(
  url: string,
  data?: unknown,
  config?: BusinessRequestOptions,
): Promise<T> {
  return request<T>({ method: 'POST', url, data: data as UniApp.RequestOptions['data'], ...config })
}

/** PUT 业务接口 */
export function put<T = unknown>(
  url: string,
  data?: unknown,
  config?: BusinessRequestOptions,
): Promise<T> {
  return request<T>({ method: 'PUT', url, data: data as UniApp.RequestOptions['data'], ...config })
}

/** DELETE 业务接口 */
export function del<T = unknown>(url: string, config?: BusinessRequestOptions): Promise<T> {
  return request<T>({ method: 'DELETE', url, ...config })
}

// -------------------------------------------------------------------------- OData（`odata-query` + `rawResponse`，不按业务壳解包）

/** OData 集合 GET 归一化结果（与常见 `@odata.count` + `value` 一致）；若响应体本身是数组则见 `OdataGetResult` */
export interface OdataListPayload<T = unknown> {
  count: number | undefined
  data: T[]
}

/** `odataGet` 返回值：对象形态为 `{ count, data }`；若服务端直接返回 JSON 数组则为该数组 */
export type OdataGetResult<T = unknown> = OdataListPayload<T> | T[]

export interface OdataRequestOptions extends Pick<BusinessRequestConfig, 'timeout' | 'skipAuthorization'> {
  /**
   * 追加在 OData 查询串之后的额外 query（不含前导 `?`/`&`），如 `foo=1&bar=2`。
   * 与旧 axios 版 `otherParams` 字符串行为一致（不做额外编码）。
   */
  otherParams?: string
  /** 逐项追加键值对；若存在则优先于 `otherParams` 字符串（与旧版 `otherParamsArr` 一致） */
  otherParamsArr?: ReadonlyArray<{ key: string; value: string }>
  /**
   * 作为完整 `Authorization` 头发送（旧版 `token` 参数）；设置后将 `skipAuthorization: true` 且不再自动拼 `Bearer`。
   */
  authorizationHeader?: string
  /** 为 true 时在失败场景抛出底层错误，而不是返回空列表并 toast */
  throwOnError?: boolean
}

function appendOdataExtraQuery(
  url: string,
  otherParams?: string,
  otherParamsArr?: ReadonlyArray<{ key: string; value: string }>,
): string {
  let u = url
  if (otherParamsArr?.length) {
    for (const item of otherParamsArr) {
      const sep = u.includes('?') ? '&' : '?'
      u += `${sep}${item.key}=${item.value}`
    }
    return u
  }
  if (otherParams) {
    const sep = u.includes('?') ? '&' : '?'
    u += `${sep}${otherParams}`
  }
  return u
}

function normalizeOdataResponse<T>(body: unknown): OdataGetResult<T> {
  if (Array.isArray(body)) {
    return body as T[]
  }
  if (body !== null && typeof body === 'object' && 'value' in body) {
    const v = (body as { value: unknown }).value
    if (Array.isArray(v)) {
      const raw = (body as { value: T[]; [key: string]: unknown })['@odata.count']
      const count =
        typeof raw === 'number'
          ? raw
          : typeof raw === 'string' && raw !== '' && Number.isFinite(Number(raw))
            ? Number(raw)
            : v.length > 0
              ? undefined
              : 0
      return { count, data: v as T[] }
    }
  }
  return { count: 0, data: [] }
}

/**
 * OData 集合 GET：拼 `buildQuery(params)`，可选追加 `otherParams` / `otherParamsArr`，
 * 使用业务域 `request`（拼 `API_BASE`、**默认 Bearer 与换票** 同 `get`），**`rawResponse: true`** 不按 `ApiEnvelope` 解包。
 */
export async function odataGet<T = unknown>(
  url: string,
  params?: OdataQueryParams<T>,
  options?: OdataRequestOptions,
): Promise<OdataGetResult<T>> {
  const queryUrl = buildQuery(params as OdataQueryParams<T>)
  let fullUrl = `${url}${queryUrl}`
  const {
    otherParams,
    otherParamsArr,
    authorizationHeader,
    timeout,
    throwOnError = false,
    skipAuthorization: skipFromOptions,
  } = options ?? {}
  fullUrl = appendOdataExtraQuery(fullUrl, otherParams, otherParamsArr)

  const skipAuthorization = !!authorizationHeader || !!skipFromOptions
  const header: Record<string, string> = {}
  if (authorizationHeader) {
    header.Authorization = authorizationHeader
  }

  try {
    const body = await request<unknown>({
      method: 'GET',
      url: fullUrl,
      rawResponse: true,
      timeout,
      skipAuthorization,
      header: Object.keys(header).length ? header : undefined,
    })
    return normalizeOdataResponse<T>(body)
  } catch (e) {
    const status = typeof e === 'object' && e !== null && 'statusCode' in e ? (e as { statusCode?: number }).statusCode : undefined
    if (status === 401) {
      try {
        uni.showToast({ title: '暂无权限，请联系管理员添加。', icon: 'none', duration: 2500 })
      } catch {
        /* ignore */
      }
    }
    if (throwOnError) {
      throw e
    }
    return { count: 0, data: [] }
  }
}

// -------------------------------------------------------------------------- 直连（CAS / 第三方，无 base、无 token）

export interface UniDirectRequestOptions {
  method?: UniRequestMethod
  data?: UniApp.RequestOptions['data']
  timeout?: number
  header?: Record<string, string>
  dataType?: UniApp.RequestOptions['dataType']
}

/**
 * 完整 URL 请求，返回 `response.data`。
 * 不拼 `API_BASE`、不挂 `Authorization`、不按 `ApiEnvelope` 解包；错误由调用方处理。
 */
export function requestDirect<T = unknown>(url: string, options: UniDirectRequestOptions = {}): Promise<T> {
  const {
    method = 'GET',
    data: reqData,
    timeout = DEFAULT_DIRECT_TIMEOUT,
    header = {},
    dataType = 'json',
  } = options

  return new Promise((resolve, reject) => {
    uni.request({
      url,
      method,
      data: reqData ?? undefined,
      timeout,
      dataType,
      header: {
        Accept: 'application/json',
        ...header,
      },
      success: (res) => {
        const code = res.statusCode
        if (code >= 200 && code < 300) {
          resolve(res.data as T)
          return
        }
        const err = new Error(`Request failed: HTTP ${code}`) as Error & { statusCode?: number }
        err.statusCode = code
        reject(err)
      },
      fail: (err) => reject(err),
    })
  })
}

/**
 * 直连 JSON GET（如 CAS 滑块），等价于 `requestDirect(url, { method: 'GET', ... })`。
 */
export function getJson<T = unknown>(url: string, options?: Pick<UniDirectRequestOptions, 'timeout' | 'header'>) {
  return requestDirect<T>(url, { method: 'GET', ...options })
}
