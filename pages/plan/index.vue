<template>
	<AppPageShell title="育种计划">
		<view class="bp-list bp-list--inset">
			<view v-for="plan in planList" :key="plan.id" class="bp-list-item bp-list-item--tap">
				<view class="bp-list-item__main">
					<text class="bp-list-item__title">{{ plan.title }}</text>
					<text class="bp-list-item__meta bp-list-item__meta--sm">母牛 {{ plan.cowCode }} · 公牛 {{ plan.bullCode }}</text>
					<text class="bp-list-item__meta bp-list-item__meta--sm">计划日期 {{ plan.planDate }}</text>
				</view>
				<text class="bp-tag bp-tag--primary">{{ plan.status }}</text>
			</view>
		</view>
	</AppPageShell>
</template>

<script setup lang="ts">
import { onShow } from '@dcloudio/uni-app'
import AppPageShell from '@/components/AppPageShell.vue'
import { planList } from '@/constants/breeding-data'
import { ensureLoggedIn } from '@/utils/auth-guard'

onShow(() => {
	ensureLoggedIn()
})
</script>

<style lang="scss" scoped>
@import '@/styles/breeding-page.scss';
</style>
