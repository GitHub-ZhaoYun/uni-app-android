<template>
	<AppPageShell title="种公牛管理">
		<wd-toast />
		<wd-cell-group border insert custom-class="bull-list">
			<wd-cell
				v-for="bull in bullList"
				:key="bull.id"
				is-link
				clickable
				center
				@click="openBullDetail(bull.id)"
			>
				<template #icon>
					<view class="bp-thumb" :class="'bp-thumb--' + bull.theme" />
				</template>
				<template #title>
					<view class="bull-list__title-row">
						<text class="bull-list__name">{{ bull.name }}</text>
						<wd-tag type="primary" plain custom-class="bull-list__grade">{{ bull.grade }}</wd-tag>
					</view>
				</template>
				<template #label>
					<text class="bull-list__meta">{{ bull.code }}</text>
					<text class="bull-list__meta">{{ bull.breed }} · {{ bull.age }} · {{ bull.farm }}</text>
				</template>
			</wd-cell>
		</wd-cell-group>
	</AppPageShell>
</template>

<script setup lang="ts">
import { onShow } from '@dcloudio/uni-app'
import AppPageShell from '@/components/AppPageShell.vue'
import { bullList } from '@/constants/breeding-data'
import { ensureLoggedIn } from '@/utils/auth-guard'
import { openBullDetail } from '@/utils/page-nav'

onShow(() => {
	ensureLoggedIn()
})
</script>

<style lang="scss" scoped>
@import '@/styles/breeding-page.scss';

.bull-list__title-row {
	display: flex;
	align-items: center;
	gap: 16rpx;
	flex-wrap: wrap;
}

.bull-list__name {
	font-size: 32rpx;
	font-weight: 600;
	color: #212121;
}

.bull-list__meta {
	display: block;
	font-size: 24rpx;
	color: #757575;
	line-height: 1.5;
}

:deep(.bull-list__grade) {
	flex-shrink: 0;
}
</style>
