<template>
	<view class="bp-tab-page">
		<wd-toast />
		<view class="bp-page-header" :style="{ paddingTop: statusBarHeight + 'px' }">
			<text class="bp-page-title">{{ title }}</text>
			<text v-if="subtitle" class="bp-page-subtitle">{{ subtitle }}</text>
			<slot name="header-extra" />
		</view>
		<slot name="before-scroll" />
		<scroll-view
			class="bp-tab-page__scroll"
			scroll-y
			:show-scrollbar="false"
			:style="{ height: scrollHeight + 'px' }"
		>
			<slot />
			<view class="bp-tab-page__foot" :style="{ height: scrollFootHeight + 'px' }" />
		</scroll-view>
		<PortalTabBar :active-tab="activeTab" />
	</view>
</template>

<script setup lang="ts">
import { onReady, onShow } from '@dcloudio/uni-app'
import PortalTabBar from '@/components/PortalTabBar.vue'
import type { TabName } from '@/constants/breeding-data'
import { useTabPageLayout } from '@/composables/usePageLayout'

defineProps<{
	title: string
	subtitle?: string
	activeTab: TabName
}>()

const { statusBarHeight, scrollHeight, scrollFootHeight, updateLayout } = useTabPageLayout()

onReady(updateLayout)
onShow(updateLayout)
</script>

<style lang="scss" scoped>
@import '@/styles/breeding-ux.scss';
</style>
