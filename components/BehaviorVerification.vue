<template>
	<view class="bv" :class="{ 'bv--popup-mode': mode === 'popup' }">
		<view
			v-if="mask"
			v-show="showRoot"
			class="bv-mask"
			:style="{ zIndex: zIndex }"
			@click="onMaskClick"
		/>
		<view
			v-show="showRoot"
			role="dialog"
			:aria-modal="mode === 'popup' ? 'true' : 'false'"
			class="bv-root"
			:class="{ 'bv-root--popup': mode === 'popup' }"
			:style="{ zIndex: zIndex + 1 }"
		>
			<view class="bv-surface">
				<view class="bv-head">
					<view class="bv-head-titles">
						<text class="bv-h1">安全验证</text>
						<text class="bv-h2">请拖动滑块，将右侧拼图与缺口对齐</text>
					</view>
					<view class="bv-head-actions">
						<view class="bv-icon-hit" role="button" aria-label="换一张" @click="reStart">
							<wd-icon class="bv-refresh-icon" name="refresh" size="24px" />
						</view>
						<view
							v-if="mode === 'popup'"
							class="bv-icon-hit bv-icon-hit--close"
							role="button"
							aria-label="关闭"
							@click="onClose"
						>
							<wd-icon name="close" size="22px" />
						</view>
					</view>
				</view>

				<view v-show="loading" class="bv-loading">
					<image class="bv-loading-bg" :src="LOAD_BG" mode="aspectFill" />
					<view class="bv-loading-pulse" />
					<view class="bv-loading-inner">
						<image class="bv-loading-spin" :src="LOADING_ICON" mode="aspectFit" />
						<text class="bv-loading-txt">图像加载中…</text>
					</view>
				</view>

				<view v-show="!loading" class="bv-canvas-wrap">
					<view class="bv-canvas">
						<view class="bv-img">
							<image
								class="bv-img-bg"
								:src="backgroundUrl"
								mode="widthFix"
								@load="onBgLoad"
							/>
							<image
								v-if="jigsawUrl"
								class="bv-img-jigsaw"
								:src="jigsawUrl"
								mode="heightFix"
								:style="jigsawImgStyle"
								@load="onJigsawLoad"
								@touchstart.stop="onPressStart"
								@touchmove.stop.prevent="onTrackMove"
								@touchend.stop="onTrackEnd"
								@touchcancel.stop="onTrackEnd"
								@mousedown.stop="onMouseDown"
							/>
						</view>
					</view>
				</view>

				<view
					class="bv-control"
					:class="{
						'bv-control--success': state === 'success',
						'bv-control--error': state === 'error',
					}"
				>
					<view class="bv-control-inner">
						<view class="bv-control-slider" :style="{ width: sliderWidth }" />
						<view class="bv-control-hint" :class="controlHintClass">{{ controlText }}</view>
					</view>
					<image
						v-if="state !== 'success'"
						class="bv-control-indicator"
						:class="{ 'bv-control-indicator--disabled': indicatorDisabled }"
						:style="{ left: indicatorPos }"
						:src="indicatorSrc"
						mode="aspectFit"
						@touchstart.stop="onPressStart"
						@touchmove.stop.prevent="onTrackMove"
						@touchend.stop="onTrackEnd"
						@touchcancel.stop="onTrackEnd"
						@mousedown.stop="onMouseDown"
					/>
				</view>
			</view>
		</view>
	</view>
</template>

<script setup lang="ts">
import { computed, getCurrentInstance, onMounted, onUnmounted, ref, watch } from 'vue'
import { SZW_CAS_BASE } from '@/utils/env'
import {
	checkSliderCaptcha,
	getSliderCaptcha,
	SLIDER_CHECK_MISMATCH_CODES,
	type SliderCaptchaCheckResponse,
} from '@/api/cas-slider-captcha'
import { STORAGE_KEYS } from '@/constants/storage-keys'

import INDICATOR_OK from '@/assets/behavior-verify/indicator.png'
import INDICATOR_ERR from '@/assets/behavior-verify/indicator-error.png'
import LOAD_BG from '@/assets/behavior-verify/load-bg.png'
import LOADING_ICON from '@/assets/behavior-verify/loading.png'

const props = withDefaults(
	defineProps<{
		apiBase?: string
		mask?: boolean
		zIndex?: number
		mode?: 'embed' | 'popup'
		visible?: boolean
	}>(),
	{
		apiBase: '',
		mask: false,
		/** 蒙层 = zIndex，弹层 = zIndex+1。需高于页面/组件库浮层(常 ≥1000)，弹窗场景建议 10000 左右 */
		zIndex: 1000,
		mode: 'embed',
		visible: true,
	}
)

const emit = defineEmits<{
	(
		e: 'success',
		payload: {
			timestamp: number
			reStart: () => void
			/** 校验接口 `data`：字符串时为滑块业务码，登录需传给后端的 `sliderCode`；旧版 `true` 时为空串 */
			sliderCode: string
			response: SliderCaptchaCheckResponse
		}
	): void
	(e: 'fail', err: unknown, code?: number): void
	(e: 'close'): void
}>()

const instance = getCurrentInstance()

const resolvedBase = computed(() => (props.apiBase || SZW_CAS_BASE || '').replace(/\/$/, ''))

const showRoot = ref(true)
const loading = ref(true)
const backgroundUrl = ref('')
const jigsawUrl = ref('')
const timestamp = ref(0)
const jigsawLeftPx = ref(0)
const imgAreaWidthPx = ref(0)
/** 图区高度（px），用于按原图比例计算拼图块显示宽度 */
const imgAreaHeightPx = ref(0)
/** 拼图块显示宽度（px），由小图天然比例 × 图区高度得到 */
const jigsawWpx = ref(0)
const jigsawNat = ref({ w: 0, h: 0 })
/** 背景大图原图宽高（@load 的 detail，用于 widthFix 的「显示高」= (h/w)*布局宽，避免部分端 box 的 rect.height 取成原图高如 1320px） */
const backgroundNat = ref({ w: 0, h: 0 })
const controlWidthPx = ref(0)
const indicatorWpx = ref(52)
const state = ref<'idle' | 'success' | 'error'>('idle')
const controlText = ref('向右滑动完成拼图')

const pointer0 = { startX: 0, jigsaw0: 0 }

/**
 * App 端首开偶发：第一次题目拉取/布局测量未稳定，导致“首次不能拖动/不灵敏”。
 * 这里在**首次可见**时强制加载两次（第二次轻微延迟），让 UI/布局稳定下来。
 */
const firstWarmupDone = ref(false)

const hasImages = computed(() => !!backgroundUrl.value && !!jigsawUrl.value)
const indicatorDisabled = computed(
	() => loading.value || !hasImages.value || state.value === 'success'
)

const controlIndicatorW = computed(() => Math.max(0, indicatorWpx.value - 12))
const controlRange = computed(() => {
	if (!controlWidthPx.value) {
		return 0
	}
	return Math.max(0, controlWidthPx.value - controlIndicatorW.value)
})

const sliderWidth = computed(() => {
	const left = jigsawLeftPx.value
	return `${left + controlIndicatorW.value / 2}px`
})

const indicatorPos = computed(() => {
	const left = jigsawLeftPx.value
	const px = left - 6 < 0 ? left : left - 6
	return `${px}px`
})

const controlHintClass = computed(() => {
	if (state.value === 'success') {
		return 'bv-control-hint--ok'
	}
	if (state.value === 'error') {
		return 'bv-control-hint--err'
	}
	return 'bv-control-hint--idle'
})

const indicatorSrc = computed(() => (state.value === 'error' ? INDICATOR_ERR : INDICATOR_OK))

/**
 * 拼图用图区高度（px）+ heightFix 按小图比例出宽。不要用 height: 100%：.bv-img 上绝对定位的
 * image 在 App/安卓上百分比高度常解析为 0；Android 上背景图区晚稳定的问题仍由 scheduleLayoutResync 多拍解决。
 */
const jigsawImgStyle = computed(() => {
	const h = imgAreaHeightPx.value
	/* 未拿到测量值前用较小占位，避免 0 高不可点；0ms/32ms 的 query 后会尽快换成真实 px */
	const heightPx = h > 0 ? h : 120
	/* 内联带上 position，避免部分端对 <image> 不应用 scoped 的 absolute，误当成 static/relative */
	return {
		position: 'absolute' as const,
		top: '0',
		left: `${jigsawLeftPx.value}px`,
		zIndex: 1,
		height: `${heightPx}px`,
	}
})

function readClientX(ev: TouchEvent | MouseEvent): number {
	if ('touches' in ev && ev.touches.length) {
		return ev.touches[0].clientX
	}
	return (ev as MouseEvent).clientX
}

function onPressStart(ev: TouchEvent) {
	if (indicatorDisabled.value) {
		return
	}
	pointer0.startX = readClientX(ev)
	pointer0.jigsaw0 = jigsawLeftPx.value
}

function onTrackMove(ev: TouchEvent) {
	if (indicatorDisabled.value) {
		return
	}
	const x = readClientX(ev)
	applyClientX(x)
}

function onTrackEnd() {
	if (indicatorDisabled.value) {
		return
	}
	void submitCheck()
}

function onMouseDown(ev: MouseEvent) {
	if (indicatorDisabled.value) {
		return
	}
	// 仅 H5 需要 mouse 逻辑；App/小程序不一定有 document
	if (typeof document === 'undefined' || !document.addEventListener) {
		return
	}
	ev.preventDefault()
	pointer0.startX = ev.clientX
	pointer0.jigsaw0 = jigsawLeftPx.value
	const move = (e: MouseEvent) => {
		applyClientX(e.clientX)
	}
	const up = () => {
		document.removeEventListener('mousemove', move)
		document.removeEventListener('mouseup', up)
		void submitCheck()
	}
	document.addEventListener('mousemove', move)
	document.addEventListener('mouseup', up)
}

function applyClientX(clientX: number) {
	const r = controlRange.value
	if (r <= 0) {
		return
	}
	let left = clientX - pointer0.startX + pointer0.jigsaw0
	if (left < 0) {
		left = 0
	}
	if (left > r) {
		left = r
	}
	jigsawLeftPx.value = left
}

function resetAfterFetch() {
	jigsawLeftPx.value = 0
	jigsawWpx.value = 0
	jigsawNat.value = { w: 0, h: 0 }
	backgroundNat.value = { w: 0, h: 0 }
	imgAreaWidthPx.value = 0
	imgAreaHeightPx.value = 0
	state.value = 'idle'
	controlText.value = '向右滑动完成拼图'
}

function updateJigsawSize() {
	const { w, h } = jigsawNat.value
	const H = imgAreaHeightPx.value
	if (w > 0 && h > 0 && H > 0) {
		jigsawWpx.value = (w / h) * H
	}
}

/**
 * 小图 onLoad 里拿到原图像素，结合图区高度生成显示宽度
 * （uni 的 @load: detail.width/height 为原图宽高度）
 */
function onJigsawLoad(e: unknown) {
	const d = (e as { detail?: { width?: number; height?: number } }).detail
	const dw = d?.width
	const dh = d?.height
	if (typeof dw !== 'number' || typeof dh !== 'number' || dw <= 0 || dh <= 0) {
		return
	}
	jigsawNat.value = { w: dw, h: dh }
	/* 若小图比背景先回调 onLoad，上面还没有高度，会由 queryLayout 再调 updateJigsawSize */
	updateJigsawSize()
	scheduleLayoutResync()
}

function queryLayout() {
	const q = uni.createSelectorQuery()
	if (instance) {
		q.in(instance)
	}
	q.select('.bv-control')
		.boundingClientRect()
		.select('.bv-control-indicator')
		.boundingClientRect()
		/* 以 widthFix 的 image 本节点为准，避免包一层 view 在端上 height 成原图尺寸 */
		.select('.bv-img-bg')
		.boundingClientRect()
		.select('.bv-img-jigsaw')
		.boundingClientRect()
		.exec((res) => {
			const c = res[0] as { width: number } | null
			const ind = res[1] as { width: number } | null
			const img = res[2] as { width: number; height: number } | null
			const jigsawEl = res[3] as { width: number } | null
			if (c && c.width) {
				controlWidthPx.value = c.width
			}
			if (ind && ind.width) {
				indicatorWpx.value = ind.width
			}
			if (img && img.width) {
				imgAreaWidthPx.value = img.width
			}
			const { w: bw, h: bh } = backgroundNat.value
			/*
			 * 部分端对含 widthFix 的容器的 rect.height 会取成**原图高度**（如 1320），与当前布局宽不配套。
			 * widthFix 的显示高 = 原高/原宽 * 图区显示宽，与 H5/小程序一致；无原图信息时退回 rect。
			 */
			if (img && img.width && bw > 0 && bh > 0) {
				imgAreaHeightPx.value = (bh / bw) * img.width
			} else if (img && img.height) {
				imgAreaHeightPx.value = img.height
			}
			/* 已布局后优先用拼图实际宽度，与 heightFix 显示一致，供业务或后续扩展 */
			if (jigsawEl && jigsawEl.width > 0) {
				jigsawWpx.value = jigsawEl.width
			} else {
				updateJigsawSize()
			}
		})
}

/** 安卓 WebView 等：背景图 widthFix 后图区尺寸会晚一步稳定，多拍几次避免 imgArea 与拼图尺度脱节 */
const LAYOUT_RESYNC_DELAYS_MS = [0, 32, 100, 300] as const
function scheduleLayoutResync() {
	for (const d of LAYOUT_RESYNC_DELAYS_MS) {
		setTimeout(() => {
			queryLayout()
		}, d)
	}
}

function onBgLoad(e: unknown) {
	const d = (e as { detail?: { width?: number; height?: number } }).detail
	const w = d?.width
	const h = d?.height
	if (typeof w === 'number' && typeof h === 'number' && w > 0 && h > 0) {
		backgroundNat.value = { w, h }
	} else {
		backgroundNat.value = { w: 0, h: 0 }
	}
	loading.value = false
	scheduleLayoutResync()
}

const onWindowResize = () => {
	queryLayout()
}

async function reStart() {
	const base = resolvedBase.value
	if (!base) {
		controlText.value = '未配置 VITE_SZW_CAS'
		loading.value = false
		emit('fail', new Error('VITE_SZW_CAS 或 apiBase 未配置'))
		return
	}

	loading.value = true
	backgroundUrl.value = ''
	jigsawUrl.value = ''
	resetAfterFetch()
	timestamp.value = Date.now()

	try {
		const res = await getSliderCaptcha(base, timestamp.value)
		if (res.code !== 0) {
			emit('fail', res.error, res.code)
			loading.value = false
			return
		}
		if (!res.data) {
			loading.value = false
			return
		}
		backgroundUrl.value = res.data.background
		jigsawUrl.value = res.data.min
	} catch (e) {
		emit('fail', e)
		loading.value = false
	}
}

async function submitCheck() {
	const base = resolvedBase.value
	if (!base || !hasImages.value) {
		return
	}
	if (imgAreaWidthPx.value <= 0) {
		queryLayout()
		setTimeout(() => {
			void submitCheck()
		}, 32)
		return
	}
	try {
		const res = await checkSliderCaptcha(
			base,
			timestamp.value,
			Math.round(jigsawLeftPx.value),
			Math.round(imgAreaWidthPx.value)
		)

		const pass =
			res.code === 0 &&
			(res.data === true ||
				(typeof res.data === 'string' && res.data.length > 0))
		if (pass) {
			state.value = 'success'
			controlText.value = '拼接成功！'
			const sliderCode =
				typeof res.data === 'string' && res.data.length > 0 ? res.data : ''
			if (sliderCode) {
				try {
					uni.setStorageSync(STORAGE_KEYS.SLIDER_CODE, sliderCode)
				} catch {
					/* ignore */
				}
			}
			setTimeout(() => {
				emit('success', {
					timestamp: timestamp.value,
					reStart,
					sliderCode,
					response: res,
				})
			}, 300)
			return
		}

		/* 位置不对 / 验证码不匹配：轨上提示 + 换一张新图 */
		const isMismatch =
			SLIDER_CHECK_MISMATCH_CODES.has(res.code) ||
			(res.code === 0 && (res.data === false || res.data === null))
		if (isMismatch) {
			state.value = 'error'
			controlText.value = res.error || '验证失败请重试'
			jigsawLeftPx.value = 0
			await reStart()
			return
		}

		if (res.code !== 0) {
			emit('fail', res.error, res.code)
		}
	} catch (e) {
		emit('fail', e)
	}
}

function warmupFirstOpen() {
	if (firstWarmupDone.value) {
		return
	}
	firstWarmupDone.value = true
	void reStart()
	setTimeout(() => {
		void reStart()
	}, 10)
}

function onClose() {
	emit('close')
}

function onMaskClick() {
	if (props.mode === 'popup' && props.mask) {
		onClose()
	}
}

onMounted(() => {
	if (typeof uni.onWindowResize === 'function') {
		uni.onWindowResize(onWindowResize)
	}
	showRoot.value = props.visible
	if (props.visible) {
		warmupFirstOpen()
	} else {
		void reStart()
	}
})

onUnmounted(() => {
	if (typeof uni.offWindowResize === 'function') {
		uni.offWindowResize(onWindowResize)
	}
})

watch(
	() => props.visible,
	(v) => {
		showRoot.value = v
		if (v) {
			warmupFirstOpen()
		}
	}
)

watch(
	() => props.apiBase,
	() => {
		void reStart()
	}
)

defineExpose({
	reStart,
	show: () => {
		showRoot.value = true
	},
	hide: () => {
		showRoot.value = false
	},
})
</script>

<style lang="scss" scoped>
.bv--popup-mode {
	width: 100%;
	position: relative;
	box-sizing: border-box;
}

.bv {
	--bv-primary: #2563eb;
	--bv-primary-600: #1d4ed8;
	--bv-primary-50: #eff6ff;
	--bv-slate-50: #f8fafc;
	--bv-slate-500: #64748b;
	--bv-slate-800: #1e293b;
	--bv-ok-500: #16a34a;
	--bv-ok-50: #f0fdf4;
	--bv-err-500: #dc2626;
	--bv-err-50: #fef2f2;
	--bv-radius: 32rpx;
	--bv-shadow: 0 20rpx 60rpx rgba(15, 23, 42, 0.12);
	--bv-track-h: 88rpx;

	position: relative;
	touch-action: manipulation;
	-webkit-tap-highlight-color: transparent;
}

.bv-root--popup {
	max-width: 700rpx;
	width: 100%;
	margin: 0 auto 16rpx;
}

.bv-mask {
	position: fixed;
	inset: 0;
	background: rgba(15, 23, 42, 0.48);
	pointer-events: auto;
	/* #ifdef H5 */
	backdrop-filter: blur(10px);
	/* #endif */
}

.bv-root {
	position: relative;
	margin-bottom: 16rpx;
	text-align: left;
}

.bv-surface {
	position: relative;
	padding: 0 0 calc(24rpx + env(safe-area-inset-bottom, 0));
	background: #fff;
	border-radius: var(--bv-radius);
	border: 1rpx solid rgba(226, 232, 240, 0.9);
	box-shadow: var(--bv-shadow);
	overflow: hidden;
}

.bv-head {
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	gap: 20rpx;
	padding: 28rpx 28rpx 18rpx;
	border-bottom: 1rpx solid rgba(226, 232, 240, 0.9);
	background: linear-gradient(180deg, rgba(239, 246, 255, 0.7) 0%, rgba(255, 255, 255, 0) 100%);
}

.bv-head-titles {
	flex: 1;
	min-width: 0;
}

.bv-h1 {
	display: block;
	margin-bottom: 6rpx;
	font-size: 34rpx;
	font-weight: 700;
	letter-spacing: 0.02em;
	color: var(--bv-slate-800);
	line-height: 1.3;
}

.bv-h2 {
	display: block;
	font-size: 24rpx;
	font-weight: 400;
	color: var(--bv-slate-500);
	line-height: 1.5;
}

.bv-head-actions {
	display: flex;
	align-items: center;
	flex-shrink: 0;
	gap: 10rpx;
}

.bv-icon-hit {
	display: flex;
	align-items: center;
	justify-content: center;
	width: 80rpx;
	height: 80rpx;
	border-radius: 22rpx;
	background: rgba(248, 250, 252, 0.9);
	border: 1rpx solid rgba(226, 232, 240, 0.95);
	box-shadow: 0 6rpx 16rpx rgba(15, 23, 42, 0.08);
}

.bv-icon-hit:active {
	transform: translateY(1rpx);
	opacity: 0.92;
	box-shadow: 0 4rpx 10rpx rgba(15, 23, 42, 0.08);
}

.bv-refresh-icon {
	color: var(--bv-primary, #2563eb);
}

.bv-icon-hit--close {
	background: rgba(254, 242, 242, 0.7);
}
.bv-icon-hit--close :deep(.wd-icon) {
	color: var(--bv-err-500);
}

.bv-loading {
	position: relative;
	overflow: hidden;
	min-height: 320rpx;
	margin: 0 32rpx;
	border-radius: 20rpx;
	background: #f1f5f9;
}

.bv-loading-bg {
	position: absolute;
	inset: 0;
	width: 100%;
	height: 100%;
}

.bv-loading-pulse {
	position: absolute;
	inset: 0;
	background: linear-gradient(180deg, rgba(255, 255, 255, 0.35), transparent 45%);
	pointer-events: none;
}

.bv-loading-inner {
	position: relative;
	display: flex;
	flex-direction: column;
	align-items: center;
	padding-top: 200rpx;
}

.bv-loading-txt {
	margin-top: 16rpx;
	font-size: 26rpx;
	color: var(--bv-slate-500);
}

.bv-loading-spin {
	width: 64rpx;
	height: 64rpx;
	animation: bv-spin 0.75s linear infinite;
}

@media (prefers-reduced-motion: reduce) {
	.bv-loading-spin {
		animation: none;
	}
}

@keyframes bv-spin {
	to {
		transform: rotate(1turn);
	}
}

.bv-canvas-wrap {
	position: relative;
	padding: 0 32rpx;
	margin-top: 8rpx;
}

.bv-canvas {
	border-radius: 20rpx;
	border: 1rpx solid #e2e8f0;
	overflow: visible;
	background: var(--bv-slate-50);
	box-shadow: inset 0 0 0 1rpx rgba(255, 255, 255, 0.5);
}

.bv-img {
	position: relative;
	display: block;
	width: 100%;
	z-index: 0;
}

.bv-img-bg {
	position: relative;
	z-index: 0;
	display: block;
	width: 100%;
	background: #f1f5f9;
}

/* 与 jigsawImgStyle 内联一致；父级 .bv-img 为 relative 作为定位参照 */
.bv-img-jigsaw {
	position: absolute;
	z-index: 1;
	top: 0;
	left: 0;
}

.bv-control {
	--c-track: var(--bv-primary-50);
	--c-text: #3b7dd8;

	position: relative;
	z-index: 0;
	margin: 40rpx 32rpx 0;
	padding: 0;
	color: var(--c-text);
}

.bv-control-inner {
	position: relative;
	z-index: 0;
	height: var(--bv-track-h);
	border-radius: 44rpx;
	background: var(--c-track);
	border: 1rpx solid #dbeafe;
	box-shadow: inset 0 2rpx 8rpx rgba(37, 99, 235, 0.08);
	overflow: hidden;
}

.bv-control--success .bv-control-inner {
	background: var(--bv-ok-50);
	border-color: #bbf7d0;
	--c-text: var(--bv-ok-500);
}

.bv-control--error .bv-control-inner {
	background: var(--bv-err-50);
	border-color: #fecaca;
	--c-text: var(--bv-err-500);
}

.bv-control--success .bv-control-slider {
	width: 0 !important;
	min-width: 0;
	opacity: 0;
}

.bv-control--error .bv-control-slider {
	background: linear-gradient(180deg, #f87171, #dc2626);
}

.bv-control-slider {
	position: absolute;
	top: 0;
	left: 0;
	bottom: 0;
	width: 0;
	background: linear-gradient(180deg, #7dd3fc, var(--bv-primary));
	border-radius: 44rpx 0 0 44rpx;
	pointer-events: none;
}

.bv-control-hint {
	position: absolute;
	left: 0;
	right: 0;
	top: 0;
	height: 100%;
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 0 120rpx;
	font-size: 28rpx;
	font-weight: 500;
	line-height: 1.4;
	letter-spacing: 0.02em;
	pointer-events: none;
}

.bv-control-hint--idle {
	color: var(--bv-primary-600);
}

.bv-control-hint--ok {
	color: #15803d;
}

.bv-control-hint--err {
	color: #b91c1c;
}

.bv-control--success .bv-control-hint--ok {
	font-weight: 600;
}

.bv-control-indicator {
	width: 104rpx;
	height: 104rpx;
	position: absolute;
	top: -7rpx;
	z-index: 2;
	left: 0;
	margin-left: -10rpx;
	border-radius: 50%;
	filter: drop-shadow(0 6rpx 12rpx rgba(37, 99, 235, 0.2));
}

.bv-control-indicator--disabled {
	opacity: 0.5;
	filter: grayscale(0.15) drop-shadow(0 2rpx 4rpx rgba(0, 0, 0, 0.1));
}
</style>

