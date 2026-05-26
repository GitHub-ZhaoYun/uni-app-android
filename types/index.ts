/**
 * 类型分层约定：
 * - types/api、types/common：全局契约与工具类型
 * - types/modules/<域>：按业务域拆分
 */
export type { ApiEnvelope, GlobalApiErrorCode } from './api'
export {
  API_SUCCESS_CODES,
  GLOBAL_API_ERROR_CODES,
  getEnvelopeErrorMessage,
  getGlobalApiErrorMessage,
  isApiEnvelope,
  isApiSuccessCode,
  isGlobalApiErrorCode,
} from './api'
export { ApiBusinessError } from './api'
export type { EntityId, PageQuery, PageResult } from './common'
