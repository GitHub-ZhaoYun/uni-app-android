import { CAS_DEFAULT_MENU_ID, CAS_OPEN_REQ_SRC_CN_CATTLE } from '@/constants/cas-gateway-app'
import { STORAGE_KEYS, storageKeyForMenuAccessToken } from '@/constants/storage-keys'
import { ApiBusinessError } from '@/types/api'
import { getOrCreateDeviceId } from '@/utils/device'
import { SZW_CAS_BASE } from '@/utils/env'
import { clearSessionStorageKeepDeviceId } from '@/utils/session-storage'
import { post } from '@/utils/uni-request'

export interface GenLoginTicketResponse {
  ticket: string
  token: string
}

export interface AccountLoginBody {
  app: string
  deviceId: string
  userName: string
  password: string
  loginTicket: string
  sliderCode: string
  twoFa?: string
}

export interface AccountLoginResponseData {
  ticket: string
  name?: string
  loginName?: string
  nickName?: string
  gender?: number
  avatar?: string
}

export interface GetUserByTokenBody {
  token: string
  deviceId: string
}

/** POST `/gateway`，请求头 `X-Action: get-user-org-list`，解包后 `data` */
export interface UserOrgGatewayData {
  enterpriseId: string
  status?: number
}

/** 对应环境 `VITE_SZW_CAS`（如 https://rn-open.nxin.com/cas），完整路径 …/gen-login-ticket，POST */
const casNoAuth = { skipAuthorization: true } as const

export function genLoginTicket() {
  return post<GenLoginTicketResponse>(SZW_CAS_BASE + '/gen-login-ticket', undefined, casNoAuth)
}

export function accountLogin(body: AccountLoginBody) {
  return post<AccountLoginResponseData>(SZW_CAS_BASE + '/app/account-login', body, casNoAuth)
}

/**
 * 与后端 form 提交一致：`Content-Type: application/x-www-form-urlencoded`。
 * 若响应壳 `code` 非成功（非 0 / 200，如 20009「会话已过期」），在抛出 `ApiBusinessError` 前清空本地除 `DEVICE_ID` 外的全部缓存。
 */
export function getUserByToken(body: GetUserByTokenBody) {
  return post<AccountLoginResponseData>(SZW_CAS_BASE + '/app/get-user-by-token', body, {
    contentType: 'form',
    ...casNoAuth,
  }).catch((e: unknown) => {
    if (e instanceof ApiBusinessError) {
      clearSessionStorageKeepDeviceId()
    }
    throw e
  })
}

/** CAS 登出：`token` 为 CAS ticket，与 `get-user-by-token` 入参一致 */
export function casAppLogoff(body: GetUserByTokenBody) {
  return post<unknown>(SZW_CAS_BASE + '/app/logoff', body, {
    contentType: 'form',
    ...casNoAuth,
  })
}

/**
 * CAS gateway：参数只在请求头（`X-Action` / `token` / `deviceId`），无 JSON body。
 * 说明：RFC 未禁止无参 POST 使用 `{}`；若团队约定不写空对象，可传 `undefined`（见下面对 Content-Type 的处理）。
 */
export function getUserOrgListByGateway(body: { token: string; deviceId: string }) {
  return post<UserOrgGatewayData>(SZW_CAS_BASE + '/gateway', undefined, {
    ...casNoAuth,
    header: {
      'X-Action': 'get-user-org-list',
      token: body.token,
      deviceId: body.deviceId,
      'Content-Type': 'application/json;charset=UTF-8',
    },
  })
}

/** POST `/gateway?...`，请求头 `X-Action: gen-token`；解包后 `data` */
export interface GenTokenGatewayData {
  token: string
  token_type?: string
  expires_in?: number
}

export function genTokenByGateway(params: {
  token: string
  deviceId: string
  enterpriseId: string
  menuId: string
  openReqSrc: string
}) {
  const base = SZW_CAS_BASE.replace(/\/$/, '')
  const q = new URLSearchParams({
    enterprise_id: params.enterpriseId,
    menu_id: params.menuId,
    open_req_src: params.openReqSrc,
  })
  const url = `${base}/gateway?${q.toString()}`
  return post<GenTokenGatewayData>(url, undefined, {
    ...casNoAuth,
    header: {
      'X-Action': 'gen-token',
      token: params.token,
      deviceId: params.deviceId,
      'Content-Type': 'application/json;charset=UTF-8',
    },
  })
}

/**
 * 用本地 CAS ticket + 企业 ID 重新换取业务 JWT（供 `uni-request` 在 exp 将过期时调用）。
 * 缺少 ticket / enterpriseId 时返回空字符串。
 */
export async function refreshBusinessAccessToken(): Promise<string> {
  let ticket: string
  let enterpriseId: string
  try {
    ticket = uni.getStorageSync(STORAGE_KEYS.USER_TICKET) as string
    enterpriseId = uni.getStorageSync(STORAGE_KEYS.ENTERPRISE_ID) as string
  } catch {
    return ''
  }
  if (typeof ticket !== 'string' || !ticket.trim() || typeof enterpriseId !== 'string' || !enterpriseId.trim()) {
    return ''
  }
  const deviceId = getOrCreateDeviceId()
  const data = await genTokenByGateway({
    token: ticket.trim(),
    deviceId,
    enterpriseId: enterpriseId.trim(),
    menuId: CAS_DEFAULT_MENU_ID,
    openReqSrc: CAS_OPEN_REQ_SRC_CN_CATTLE,
  })
  if (!data?.token) {
    return ''
  }
  try {
    uni.setStorageSync(storageKeyForMenuAccessToken(CAS_DEFAULT_MENU_ID), data.token)
  } catch {
    /* ignore */
  }
  return data.token
}

