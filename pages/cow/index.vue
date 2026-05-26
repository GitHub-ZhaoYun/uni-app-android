<template>
	<AppPageShell title="母牛管理">
		<wd-toast />
		<view class="bp-list bp-list--inset">
			<view
				v-for="cow in cowList"
				:key="cow.id"
				class="bp-list-item bp-list-item--tap"
				role="button"
				:aria-label="`母牛 ${cow.code}，${cow.status}`"
				hover-class="bp-press-card"
				:hover-stay-time="120"
				@click="onCowClick(cow.code)"
			>
				<view class="bp-icon-box bp-icon-box--sm">
					<wd-icon name="user" size="40rpx" color="#2e7d32" />
				</view>
				<view class="bp-list-item__main">
					<view class="bp-list-item__row">
						<text class="bp-list-item__title">{{ cow.code }}</text>
						<text class="bp-tag" :class="statusTagClass(cow.status)">{{ cow.status }}</text>
					</view>
					<text class="bp-list-item__meta bp-list-item__meta--sm">{{ cow.breed }} · {{ cow.age }} · {{ cow.parity }}</text>
					<text class="bp-list-item__meta bp-list-item__meta--sm">最近配种：{{ cow.lastBreeding }}</text>
				</view>
				<view class="bp-list-item__chevron">
					<wd-icon name="arrow-right" size="28rpx" color="#bdbdbd" />
				</view>
			</view>
		</view>
	</AppPageShell>
</template>

<script setup lang="ts">
import { onShow } from '@dcloudio/uni-app'
import { useToast } from '@wot-ui/ui'
import AppPageShell from '@/components/AppPageShell.vue'
import { cowList, breedingRecords } from '@/constants/breeding-data'
import { ensureLoggedIn } from '@/utils/auth-guard'
import { openBreedingDetail } from '@/utils/page-nav'

const toast = useToast()

function statusTagClass(status: string) {
	if (status === '已配种' || status === '已确认') return 'bp-tag--success'
	if (status === '待确认') return 'bp-tag--warning'
	if (status === '妊娠检测') return 'bp-tag--info'
	return 'bp-tag--primary'
}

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
</style>
