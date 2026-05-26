<template>
	<BpTabPageLayout title="牛群管理" :subtitle="`种公牛 ${bullList.length} 头 · 母牛 ${cowList.length} 头`" active-tab="herd">
		<template #before-scroll>
			<view class="herd-tabs">
				<wd-tabs v-model="tab" color="#2e7d32" inactive-color="#757575">
					<wd-tab title="种公牛" />
					<wd-tab title="母牛" />
				</wd-tabs>
			</view>
		</template>

		<view class="bp-list bp-list--inset">
			<template v-if="tab === 0">
				<view
					v-for="bull in bullList"
					:key="bull.id"
					class="bp-list-item bp-list-item--tap"
					role="button"
					:aria-label="`种公牛 ${bull.name} ${bull.code}`"
					hover-class="bp-press-card"
					:hover-stay-time="120"
					@click="openBullDetail(bull.id)"
				>
					<view class="bp-thumb" :class="'bp-thumb--' + bull.theme" />
					<view class="bp-list-item__main">
						<text class="bp-list-item__title">{{ bull.name }} · {{ bull.code }}</text>
						<text class="bp-list-item__meta bp-list-item__meta--sm">{{ bull.breed }} · {{ bull.grade }}</text>
					</view>
					<view class="bp-list-item__chevron">
						<wd-icon name="arrow-right" size="28rpx" color="#bdbdbd" />
					</view>
				</view>
			</template>
			<template v-else>
				<view
					v-for="cow in cowList"
					:key="cow.id"
					class="bp-list-item bp-list-item--tap"
					role="button"
					:aria-label="`母牛 ${cow.code}`"
					hover-class="bp-press-card"
					:hover-stay-time="120"
					@click="onCowClick(cow.code)"
				>
					<view class="bp-icon-box bp-icon-box--sm">
						<wd-icon name="user" size="40rpx" color="#2e7d32" />
					</view>
					<view class="bp-list-item__main">
						<text class="bp-list-item__title">{{ cow.code }}</text>
						<text class="bp-list-item__meta bp-list-item__meta--sm">{{ cow.breed }} · {{ cow.age }} · {{ cow.status }}</text>
					</view>
					<view class="bp-list-item__chevron">
						<wd-icon name="arrow-right" size="28rpx" color="#bdbdbd" />
					</view>
				</view>
			</template>
		</view>
	</BpTabPageLayout>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useToast } from '@wot-ui/ui'
import BpTabPageLayout from '@/components/BpTabPageLayout.vue'
import { bullList, cowList, breedingRecords } from '@/constants/breeding-data'
import { ensureLoggedIn } from '@/utils/auth-guard'
import { openBullDetail, openBreedingDetail } from '@/utils/page-nav'

const toast = useToast()
const tab = ref(0)

function onCowClick(code: string) {
	const record = breedingRecords.find((r) => r.cowId === code)
	if (record) {
		openBreedingDetail(record.id)
		return
	}
	toast.show(`母牛 ${code} 暂无配种记录`)
}

onShow(() => {
	ensureLoggedIn()
})
</script>

<style lang="scss" scoped>
@import '@/styles/breeding-page.scss';

.herd-tabs {
	padding: 0 $space-lg $space-sm;
	background: $color-bg-page;
}
</style>
