<template>
	<wd-tabbar
		:model-value="activeTab"
		fixed
		placeholder
		safe-area-inset-bottom
		active-color="#2e7d32"
		inactive-color="#9e9e9e"
		:bordered="false"
		custom-class="portal-tabbar"
		@change="onChange"
	>
		<wd-tabbar-item name="home" title="首页" icon="home" />
		<wd-tabbar-item name="herd" title="牛群" icon="apps" />
		<wd-tabbar-item name="record" title="记录">
			<template #icon>
				<view class="portal-tabbar__fab">
					<wd-icon name="plus" size="22px" color="#ffffff" />
				</view>
			</template>
		</wd-tabbar-item>
		<wd-tabbar-item name="analysis" title="分析" icon="application" />
		<wd-tabbar-item name="profile" title="我的" icon="user" />
	</wd-tabbar>
</template>

<script setup lang="ts">
import type { TabName } from '@/constants/breeding-data'
import { switchMainTab } from '@/utils/page-nav'

const props = defineProps<{
	activeTab: TabName
}>()

function onChange({ value }: { value: string }) {
	switchMainTab(value as TabName, props.activeTab)
}
</script>

<style lang="scss" scoped>
@import '@/styles/breeding-tokens.scss';

.portal-tabbar__fab {
	width: 104rpx;
	height: 104rpx;
	margin-top: -36rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	background: $color-primary;
	border-radius: 50%;
	box-shadow: $shadow-fab;
}
</style>
