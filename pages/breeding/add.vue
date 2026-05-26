<template>
	<view class="add-page">
		<wd-toast />
		<view class="add-page__nav" :style="{ paddingTop: statusBarHeight + 'px' }">
			<wd-navbar :bordered="false" left-arrow title="新增配种" @click-left="goBack" />
		</view>
		<scroll-view class="add-page__scroll" scroll-y :show-scrollbar="false">
			<view class="add-page__body">
				<view class="bp-card bp-form">
					<view class="bp-field">
						<text class="bp-field__label bp-field__label--required">母牛编号</text>
						<wd-input v-model="form.cowId" placeholder="请输入母牛编号，如 M032" clearable />
						<text class="bp-field__hint">与场站内母牛耳号一致</text>
					</view>
					<view class="bp-field">
						<text class="bp-field__label bp-field__label--required">种公牛编号</text>
						<wd-input v-model="form.bullCode" placeholder="请输入种公牛编号" clearable />
					</view>
					<view class="bp-field">
						<text class="bp-field__label bp-field__label--required">配种日期</text>
						<wd-input v-model="form.date" placeholder="格式 YYYY-MM-DD" clearable />
					</view>
					<view class="bp-field">
						<text class="bp-field__label">配种方式</text>
						<wd-input v-model="form.method" placeholder="人工授精 / 胚胎移植" clearable />
					</view>
					<view class="bp-field">
						<text class="bp-field__label">备注</text>
						<wd-textarea v-model="form.remark" placeholder="选填，可记录观察要点" />
					</view>
				</view>
			</view>
		</scroll-view>
		<view class="add-page__footer bp-body-with-footer" :style="{ paddingBottom: safeAreaBottom + 'px' }">
			<wd-button type="primary" block :loading="submitting" :disabled="submitting" @click="onSubmit">
				保存记录
			</wd-button>
		</view>
	</view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onReady, onShow } from '@dcloudio/uni-app'
import { useToast } from '@wot-ui/ui'
import { useFormPageLayout } from '@/composables/usePageLayout'
import { ensureLoggedIn } from '@/utils/auth-guard'

const toast = useToast()
const submitting = ref(false)
const { statusBarHeight, safeAreaBottom, updateLayout } = useFormPageLayout()

const form = ref({
	cowId: '',
	bullCode: '',
	date: '',
	method: '人工授精',
	remark: '',
})

function goBack() {
	uni.navigateBack({
		fail: () => {
			uni.reLaunch({ url: '/pages/index/index' })
		},
	})
}

async function onSubmit() {
	if (!form.value.cowId.trim() || !form.value.bullCode.trim() || !form.value.date.trim()) {
		toast.show('请填写母牛编号、公牛编号和配种日期')
		return
	}
	submitting.value = true
	try {
		await new Promise((r) => setTimeout(r, 600))
		toast.show('配种记录已保存')
		setTimeout(() => goBack(), 800)
	} finally {
		submitting.value = false
	}
}

onReady(updateLayout)
onShow(() => {
	if (!ensureLoggedIn()) return
	updateLayout()
})
</script>

<style lang="scss" scoped>
@import '@/styles/breeding-page.scss';

.add-page {
	min-height: 100vh;
	background: $color-bg-page;
	display: flex;
	flex-direction: column;
}

.add-page__nav {
	flex-shrink: 0;
	background: $color-surface;
	border-bottom: 1rpx solid $color-border;
}

.add-page__scroll {
	flex: 1;
	height: 0;
}

.add-page__body {
	padding: $space-md $space-lg;
	box-sizing: border-box;
}

.add-page__footer {
	flex-shrink: 0;
	padding: $space-md $space-lg;
	background: $color-surface;
	border-top: 1rpx solid $color-border;
	box-sizing: border-box;
}
</style>
