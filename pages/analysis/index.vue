<template>
	<BpTabPageLayout title="育种分析" subtitle="遗传评估 · 性状对比 · 效益分析" active-tab="analysis">
		<view class="analysis">
			<view class="bp-stat-grid">
				<view class="bp-stat-cell">
					<text class="bp-stat-label">平均育种值</text>
					<text class="bp-stat-value">124</text>
				</view>
				<view class="bp-stat-cell">
					<text class="bp-stat-label">日增重均值</text>
					<text class="bp-stat-value">1.35kg</text>
				</view>
				<view class="bp-stat-cell">
					<text class="bp-stat-label">胴体重均值</text>
					<text class="bp-stat-value">368kg</text>
				</view>
				<view class="bp-stat-cell">
					<text class="bp-stat-label">受胎率</text>
					<text class="bp-stat-value">72.1%</text>
				</view>
			</view>

			<view class="bp-card panel">
				<text class="bp-section-title">品种对比</text>
				<view
					v-for="bull in bullList"
					:key="bull.id"
					class="compare-row"
					role="button"
					:aria-label="`查看 ${bull.name} 详情`"
					hover-class="bp-press-light"
					:hover-stay-time="120"
					@click="openBullDetail(bull.id)"
				>
					<text class="compare-name">{{ bull.name }}</text>
					<text class="compare-val">育种值 {{ bull.stats[3]?.value }}</text>
				</view>
			</view>

			<view class="bp-card panel">
				<text class="bp-section-title">分析说明</text>
				<text class="bp-section-desc">当前为演示数据。接入后端后可展示近 12 月配种量、受胎率趋势及场站排名。</text>
			</view>
		</view>
	</BpTabPageLayout>
</template>

<script setup lang="ts">
import { onShow } from '@dcloudio/uni-app'
import BpTabPageLayout from '@/components/BpTabPageLayout.vue'
import { bullList } from '@/constants/breeding-data'
import { ensureLoggedIn } from '@/utils/auth-guard'
import { openBullDetail } from '@/utils/page-nav'

onShow(() => {
	ensureLoggedIn()
})
</script>

<style lang="scss" scoped>
@import '@/styles/breeding-page.scss';

.analysis {
	display: flex;
	flex-direction: column;
	gap: $space-md;
	padding: 0 $space-lg;
	box-sizing: border-box;
}

.panel {
	padding: $space-md;
}

.compare-row {
	display: flex;
	justify-content: space-between;
	align-items: center;
	min-height: $touch-min;
	padding: $space-sm 0;
	border-bottom: 1rpx solid $color-border;
	box-sizing: border-box;

	&:last-child {
		border-bottom: none;
	}
}

.compare-name {
	font-size: $font-body;
	font-weight: 600;
	color: $color-text-primary;
}

.compare-val {
	font-size: $font-caption;
	color: $color-primary;
	font-weight: 500;
}
</style>
