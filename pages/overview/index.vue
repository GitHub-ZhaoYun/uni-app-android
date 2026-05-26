<template>
	<AppPageShell title="育种概览">
		<view class="overview">
			<view class="bp-stat-grid">
				<view v-for="item in overviewStats" :key="item.key" class="bp-stat-cell">
					<text class="bp-stat-label">{{ item.label }}</text>
					<text class="bp-stat-value">{{ item.value }}</text>
					<text v-if="item.trend" class="overview__trend">{{ item.trend }}</text>
				</view>
			</view>
			<view class="bp-card panel">
				<text class="bp-section-title">年度趋势</text>
				<text class="bp-section-desc">本年配种 68 次，妊娠率 72.1%，较上年度提升 8.3 个百分点。核心群母牛受胎率持续向好。</text>
			</view>
		</view>
	</AppPageShell>
</template>

<script setup lang="ts">
import { onShow } from '@dcloudio/uni-app'
import AppPageShell from '@/components/AppPageShell.vue'
import { overviewStats } from '@/constants/breeding-data'
import { ensureLoggedIn } from '@/utils/auth-guard'

onShow(() => {
	ensureLoggedIn()
})
</script>

<style lang="scss" scoped>
@import '@/styles/breeding-page.scss';

.overview {
	display: flex;
	flex-direction: column;
	gap: $space-md;
}

.overview__trend {
	display: block;
	margin-top: 4rpx;
	font-size: $font-micro;
	color: $color-primary;
	line-height: 1.4;
}

.panel {
	padding: $space-md;
}
</style>
