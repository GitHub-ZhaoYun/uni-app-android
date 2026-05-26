<template>
	<AppPageShell title="消息通知">
		<view class="bp-list bp-list--inset">
			<view
				v-for="item in noticeList"
				:key="item.id"
				class="bp-list-item notice"
				:class="{ 'notice--unread': !item.read }"
				role="button"
				:aria-label="item.title"
				hover-class="bp-press-light"
				:hover-stay-time="120"
			>
				<view v-if="!item.read" class="notice__dot" aria-hidden="true" />
				<view class="bp-list-item__main">
					<text class="bp-list-item__title">{{ item.title }}</text>
					<text class="bp-list-item__meta bp-list-item__meta--sm">{{ item.date }}</text>
				</view>
			</view>
		</view>
	</AppPageShell>
</template>

<script setup lang="ts">
import { onShow } from '@dcloudio/uni-app'
import AppPageShell from '@/components/AppPageShell.vue'
import { noticeList } from '@/constants/breeding-data'
import { ensureLoggedIn } from '@/utils/auth-guard'

onShow(() => {
	ensureLoggedIn()
})
</script>

<style lang="scss" scoped>
@import '@/styles/breeding-page.scss';

.notice {
	position: relative;
	padding-left: 40rpx;
	min-height: $touch-min;
}

.notice--unread {
	background: #fafafa;
}

.notice__dot {
	position: absolute;
	left: 16rpx;
	top: 50%;
	transform: translateY(-50%);
	width: 12rpx;
	height: 12rpx;
	border-radius: 50%;
	background: $color-danger;
}
</style>
