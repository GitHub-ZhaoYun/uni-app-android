<template>
	<view class="app-page-shell">
		<view class="app-page-shell-navbar-safe" :style="{ paddingTop: `${statusBarHeight}px` }">
			<wd-navbar :bordered="false" left-arrow :title="title" @click-left="goBack" />
		</view>
		<scroll-view class="app-page-shell-scroll" scroll-y :show-scrollbar="false">
			<view class="app-page-shell-body">
				<slot />
			</view>
		</scroll-view>
	</view>
</template>

<script setup lang="ts">
defineProps<{
	title: string
}>()

const statusBarHeight = uni.getSystemInfoSync().statusBarHeight || 0

function goBack() {
	uni.navigateBack({
		fail: () => {
			uni.reLaunch({ url: '/pages/index/index' })
		},
	})
}
</script>

<style lang="scss" scoped>
@import '@/styles/breeding-tokens.scss';

.app-page-shell {
	min-height: 100vh;
	background: $color-bg-page;
	display: flex;
	flex-direction: column;
	overflow: hidden;
}

.app-page-shell-navbar-safe {
	flex-shrink: 0;
	position: sticky;
	top: 0;
	z-index: 20;
	background: $color-surface;
	border-bottom: 1rpx solid $color-border;

	:deep(.wd-navbar) {
		background: transparent !important;
	}
}

.app-page-shell-scroll {
	flex: 1;
	height: 0;
	width: 100%;
}

.app-page-shell-body {
	padding: $space-md $space-lg $space-xl;
	box-sizing: border-box;
	min-height: 100%;
}
</style>
