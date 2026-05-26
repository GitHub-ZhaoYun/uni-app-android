/**
 * 本地存储键集中定义，避免魔法字符串分散在 request / 登录模块中。
 */
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'ACCESS_TOKEN',
  DEVICE_ID: 'DEVICE_ID',
  USER_TICKET: 'USER_TICKET',
  USER_INFO: 'USER_INFO',
  /** CAS gateway get-user-org-list 返回的企业 ID */
  ENTERPRISE_ID: 'ENTERPRISE_ID',
  /** 行为验证（滑块）通过后的校验结果码，与 check-slider-captcha 的 `data` 字符串一致 */
  SLIDER_CODE: 'SLIDER_CODE',
  /** 组织域 `GET …/api/user/role` 解包后的 `data`（用于首页菜单权限） */
  USER_ORG_ROLE: 'USER_ORG_ROLE',
} as const

/** 业务 JWT 本地键：`<menuId>token`（与产品约定一致，如 `2305291026560000150token`） */
export function storageKeyForMenuAccessToken(menuId: string): string {
  return `${menuId}token`
}

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS]
