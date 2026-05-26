<!--
	行为验证页：须由「登录」等页通过 uni.navigateTo 打开，才会与上一页建立 eventChannel。
	不是 Vue 父组件/子组件关系，而是页面栈里「本页从哪一页 push 来」的 opener 关系；直链或刷新进本页则无 opener，无法向登录页 emit。
-->
<template>
	<AppPageShell title="安全验证">
		<view class="bv-page">
			<BehaviorVerification
				mode="embed"
				:mask="false"
				:visible="true"
				@success="onSuccess"
				@fail="onFail"
			/>
		</view>
	</AppPageShell>
</template>

<script setup lang="ts">
import { onLoad } from '@dcloudio/uni-app'
import { getCurrentInstance, ref } from 'vue'
import { useToast } from '@wot-ui/ui'
import AppPageShell from '@/components/AppPageShell.vue'
import BehaviorVerification from '@/components/BehaviorVerification.vue'
import type { SliderCaptchaCheckResponse } from '@/api/cas-slider-captcha'

const toast = useToast()

/** 在 onLoad 里从页实例取一次，避免在异步成功回调里 getCurrentInstance 为空（H5/Vue3 上常见问题） */
const openerEventChannel = ref<UniApp.EventChannel | null>(null)

onLoad(() => {
	const proxy = getCurrentInstance()?.proxy as
		| (Record<string, unknown> & { getOpenerEventChannel?: () => UniApp.EventChannel })
		| undefined
	const ch = typeof proxy?.getOpenerEventChannel === 'function' ? proxy.getOpenerEventChannel() : null
	openerEventChannel.value = ch || null
	if (ch) {
		console.log('[behavior-verify] 已连接上一页的 eventChannel（须由 navigateTo 打开本页）')
	} else {
		console.warn(
			'[behavior-verify] 无 eventChannel：请从登录页用 navigateTo 进入；不要地址栏直开/刷新/首屏就是本页，否则无法向登录页回传 success。',
		)
	}
})

function onSuccess(payload: {
	timestamp: number
	reStart: () => void
	sliderCode: string
	response: SliderCaptchaCheckResponse
}) {
	const ec = openerEventChannel.value
	if (ec) {
		ec.emit('success', payload)
		console.log('[behavior-verify] 已 emit success 给上一页，即将 navigateBack', { sliderCode: payload.sliderCode })
	} else {
		console.warn(
			'[behavior-verify] 无 eventChannel，已跳过 emit。登录侧不会打印 success；若已写入本地 SLIDER_CODE，可在登录 onShow 里做兜底',
		)
	}
	uni.navigateBack()
}

function onFail(err: unknown, code?: number) {
	console.warn('[behavior-verify] fail', code, err)
	toast.show('验证失败，请重试')
}
</script>

<style lang="scss" scoped>
.bv-page {
	padding: 8rpx 0 0;
}
</style>
