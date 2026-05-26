/**
 * CAS 滑块拼图行为验证（与原 nxin verification 包接口一致）
 * HTTP 走 `utils/uni-request` 的 `getJson`（直连完整 URL，与业务接口的 `request` / `get` / `post` 同一套封装）
 */
import { getJson } from '@/utils/uni-request'

export interface SliderCaptchaGetBody {
	min: string
	background: string
}

export interface SliderCaptchaGetResponse {
	code: number
	data: SliderCaptchaGetBody
	error?: string
}

export interface SliderCaptchaCheckResponse {
	/** 0 表示成功；如 20014 表示「验证码不匹配」等业务错误 */
	code: number
	/** 验证通过时后端返回的 sliderCode（也兼容旧接口 boolean） */
	data: boolean | string | null
	error?: string
}

/** 滑块位置不对 / 验证码不匹配等：仅提示并换题，不当作网络级致命错误 */
export const SLIDER_CHECK_MISMATCH_CODES: ReadonlySet<number> = new Set([20014])

function joinBase(base: string, path: string): string {
	const b = base.replace(/\/$/, '')
	const p = path.startsWith('/') ? path : `/${path}`
	return `${b}${p}`
}

export function getSliderCaptcha(
	apiBase: string,
	timestamp: number
): Promise<SliderCaptchaGetResponse> {
	return getJson<SliderCaptchaGetResponse>(joinBase(apiBase, `getSliderCaptcha/${timestamp}`))
}

export function checkSliderCaptcha(
	apiBase: string,
	timestamp: number,
	positionX: number,
	imageWidth: number
): Promise<SliderCaptchaCheckResponse> {
	return getJson<SliderCaptchaCheckResponse>(
		joinBase(apiBase, `check-slider-captcha/${timestamp}/${positionX}/${imageWidth}`)
	)
}

