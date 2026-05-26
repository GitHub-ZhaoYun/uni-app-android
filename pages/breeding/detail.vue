<template>
	<AppPageShell title="配种详情">
		<view v-if="record" class="detail">
			<view class="bp-card bp-form">
				<view class="bp-detail-row">
					<text class="bp-detail-label">母牛编号</text>
					<text class="bp-detail-value">{{ record.cowId }}</text>
				</view>
				<view class="bp-detail-row">
					<text class="bp-detail-label">母牛信息</text>
					<text class="bp-detail-value">{{ record.cowMeta }}</text>
				</view>
				<view class="bp-detail-row">
					<text class="bp-detail-label">种公牛</text>
					<text class="bp-detail-value">{{ record.bullCode }}</text>
				</view>
				<view class="bp-detail-row">
					<text class="bp-detail-label">公牛品种</text>
					<text class="bp-detail-value">{{ record.bullBreed }}</text>
				</view>
				<view class="bp-detail-row">
					<text class="bp-detail-label">配种日期</text>
					<text class="bp-detail-value">{{ record.date }}</text>
				</view>
				<view class="bp-detail-row">
					<text class="bp-detail-label">配种方式</text>
					<text class="bp-detail-value">{{ record.method }}</text>
				</view>
				<view class="bp-detail-row">
					<text class="bp-detail-label">操作员</text>
					<text class="bp-detail-value">{{ record.operator }}</text>
				</view>
				<view class="bp-detail-row">
					<text class="bp-detail-label">状态</text>
					<text class="bp-detail-value">
						<text class="bp-tag" :class="'bp-tag--' + record.statusTheme">{{ record.status }}</text>
					</text>
				</view>
				<view class="bp-detail-row">
					<text class="bp-detail-label">备注</text>
					<text class="bp-detail-value">{{ record.remark }}</text>
				</view>
			</view>
		</view>
		<view v-else class="bp-empty-wrap">
			<Empty empty-title="未找到配种记录" />
		</view>
	</AppPageShell>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onLoad, onShow } from '@dcloudio/uni-app'
import AppPageShell from '@/components/AppPageShell.vue'
import Empty from '@/components/Empty.vue'
import { getBreedingRecordById, type BreedingRecordItem } from '@/constants/breeding-data'
import { ensureLoggedIn } from '@/utils/auth-guard'

const record = ref<BreedingRecordItem | undefined>()

onLoad((query) => {
	const id = Number(query?.id)
	record.value = Number.isFinite(id) ? getBreedingRecordById(id) : undefined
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
</style>
