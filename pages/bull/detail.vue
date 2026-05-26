<template>
	<AppPageShell title="种公牛详情">
		<view v-if="bull" class="detail">
			<view class="bp-card hero">
				<view class="bp-thumb hero__thumb" :class="'bp-thumb--' + bull.theme" />
				<view class="hero__info">
					<text class="bp-title">{{ bull.name }}</text>
					<text class="bp-subtitle">{{ bull.code }}</text>
					<text class="bp-tag bp-tag--primary hero__tag">{{ bull.grade }}</text>
				</view>
			</view>
			<view class="bp-card bp-form">
				<view class="bp-detail-row">
					<text class="bp-detail-label">品种</text>
					<text class="bp-detail-value">{{ bull.breed }}</text>
				</view>
				<view class="bp-detail-row">
					<text class="bp-detail-label">年龄</text>
					<text class="bp-detail-value">{{ bull.age }}</text>
				</view>
				<view class="bp-detail-row">
					<text class="bp-detail-label">所在场站</text>
					<text class="bp-detail-value">{{ bull.farm }}</text>
				</view>
			</view>
			<view class="bp-card bp-form">
				<text class="bp-section-title">性能指标</text>
				<view class="bp-stat-grid metrics">
					<view v-for="stat in bull.stats" :key="stat.label" class="bp-stat-cell">
						<text class="bp-stat-label">{{ stat.label }}</text>
						<text class="bp-stat-value bp-stat-value--sm">{{ stat.value }}</text>
					</view>
				</view>
			</view>
		</view>
		<view v-else class="bp-empty-wrap">
			<Empty empty-title="未找到该种公牛" />
		</view>
	</AppPageShell>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import AppPageShell from '@/components/AppPageShell.vue'
import Empty from '@/components/Empty.vue'
import { getBullById, type BullItem } from '@/constants/breeding-data'
import { ensureLoggedIn } from '@/utils/auth-guard'

const bull = ref<BullItem | undefined>()

onLoad((query) => {
	const id = typeof query?.id === 'string' ? query.id : ''
	bull.value = id ? getBullById(id) : undefined
})

onShow(() => {
	ensureLoggedIn()
})
</script>

<style lang="scss" scoped>
@import '@/styles/breeding-page.scss';

.detail {
	display: flex;
	flex-direction: column;
	gap: $space-md;
}

.hero {
	display: flex;
	align-items: center;
	gap: $space-md;
	padding: $space-md;
}

.hero__thumb {
	width: 160rpx;
	height: 160rpx;
}

.hero__info {
	flex: 1;
	min-width: 0;
}

.hero__tag {
	margin-top: $space-sm;
}

.metrics {
	margin-top: $space-sm;
}

.bp-stat-value--sm {
	font-size: 32rpx;
	line-height: 40rpx;
}
</style>
