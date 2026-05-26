/**
 * 运行时常量（Vite 按 --mode 加载 .env.[mode]）
 */
export const BUILD_MODE = import.meta.env.MODE

/** CAS 基地址（登录、行为验证等共用），来自 `VITE_SZW_CAS`，末尾不要带 / */
export const SZW_CAS_BASE = import.meta.env.VITE_SZW_CAS || ''

/** 业务 HTTP 接口基地址（末尾不要带 /） */
export const API_BASE = (import.meta.env.VITE_API_MEASURE ?? '').replace(/\/$/, '')

/** 组织类接口基地址（如 `https://sw-open.nxin.com/szw/organization/api`），来自 `VITE_SZW_ORG_API_BASE` */
export const SZW_ORG_API_BASE = (import.meta.env.VITE_SZW_ORG_API_BASE ?? '').replace(/\/$/, '')

const MODE_LABELS: Record<string, string> = {
  development: '本地开发',
  test: '测试',
  preproduction: '预生产',
  production: '生产',
}

export const ENV_DISPLAY_LABEL = MODE_LABELS[BUILD_MODE] ?? BUILD_MODE

export type EnvTagType = 'default' | 'primary' | 'success' | 'warning' | 'danger'

export const ENV_TAG_TYPE: EnvTagType = (() => {
  switch (BUILD_MODE) {
    case 'development':
      return 'primary'
    case 'test':
      return 'warning'
    case 'preproduction':
      return 'primary'
    case 'production':
      return 'success'
    default:
      return 'default'
  }
})()
