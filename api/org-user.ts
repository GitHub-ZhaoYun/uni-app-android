import { STORAGE_KEYS } from '@/constants/storage-keys'
import { get } from '@/utils/uni-request'
import { SZW_ORG_API_BASE } from '@/utils/env'

export interface OrgUserRoleApp {
  id: string
  name: string
}

/** 与组织域 `GET …/api/user/role` 解包后 `data` 对齐 */
export interface OrgUserRoleData {
  id?: string
  enterpriseId?: string
  enterpriseName?: string
  name?: string
  type?: string
  roleType?: string[]
  apps?: OrgUserRoleApp[]
  objects?: unknown[]
}

/**
 * 组织域：当前用户角色（需业务 JWT，`uni-request` 自动带 Bearer）。
 * 基地址来自 `VITE_SZW_ORG_API_BASE`（如 `…/szw/organization/api`），路径 `/api/user/role`，GET。
 */
export function getUserOrganizationRole() {
  const base = (SZW_ORG_API_BASE || '').replace(/\/$/, '')
  if (!base) {
    console.warn('[org-user] VITE_SZW_ORG_API_BASE 未配置，跳过 /api/user/role')
    return Promise.resolve(null)
  }
  return get<OrgUserRoleData>(`${base}/api/user/role`)
}

export function persistUserOrgRole(data: OrgUserRoleData) {
  try {
    uni.setStorageSync(STORAGE_KEYS.USER_ORG_ROLE, data)
  } catch {
    /* ignore */
  }
}

export function readUserOrgRoleFromStorage(): OrgUserRoleData | null {
  try {
    const v = uni.getStorageSync(STORAGE_KEYS.USER_ORG_ROLE)
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      return v as OrgUserRoleData
    }
  } catch {
    /* ignore */
  }
  return null
}
