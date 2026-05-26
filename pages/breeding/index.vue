<template>
	<AppPageShell title="配种记录">
		<wd-toast />
		<view class="bp-toolbar">
			<wd-button type="primary" size="small" @click="goAdd">新增配种</wd-button>
		</view>
		<view class="bp-list bp-list--inset">
			<view
				v-for="record in breedingRecords"
				:key="record.id"
				class="bp-list-item bp-list-item--tap record-item"
				role="button"
				:aria-label="`配种记录 母牛${record.cowId} ${record.date}`"
				hover-class="bp-press-card"
				:hover-stay-time="120"
				@click="openBreedingDetail(record.id)"
			>
				<view class="bp-list-item__main">
					<view class="record-item__row">
						<text class="bp-tag bp-tag--info">母牛</text>
						<text class="record-item__id">{{ record.cowId }}</text>
						<text class="record-item__arrow">→</text>
						<text class="bp-tag bp-tag--primary">公牛</text>
						<text class="record-item__id">{{ record.bullCode }}</text>
					</view>
					<text class="bp-list-item__meta bp-list-item__meta--sm">{{ record.date }} · {{ record.method }} · {{ record.operator }}</text>
				</view>
				<text class="bp-tag" :class="'bp-tag--' + record.statusTheme">{{ record.status }}</text>
			</view>
		</view>
	</AppPageShell>
</template>

<script setup lang="ts">
import { onShow } from '@dcloudio/uni-app'
import AppPageShell from '@/components/AppPageShell.vue'
import { breedingRecords } from '@/constants/breeding-data'
import { PAGE_PATHS } from '@/constants/page-paths'
import { ensureLoggedIn } from '@/utils/auth-guard'
import { openBreedingDetail, openPage } from '@/utils/page-nav'

function goAdd() {
	openPage(PAGE_PATHS.breedingAdd)
}

onShow(() => {
	ensureLoggedIn()
})
</script>

<style lang="scss" scoped>
@import '@/styles/breeding-page.scss';

.record-item {
	align-items: flex-start;
}

.record-item__row {
	display: flex;
	flex-wrap: wrap;
	align-items: center;
	gap: 8rpx;
}

.record-item__id {
	font-size: $font-caption;
	font-weight: 600;
	color: $color-text-primary;
}

.record-item__arrow {
	font-size: $font-caption;
	color: $color-text-secondary;
}
</style>
