<template>
	<view class="portal">
		<wd-toast />

		<scroll-view
			class="portal__scroll"
			scroll-y
			:show-scrollbar="false"
			:style="{ height: scrollHeight + 'px' }"
		>
			<!-- Header：Figma 1:2 padding 16/8 -->
			<view class="portal__header" :style="{ paddingTop: statusBarHeight + 'px' }">
				<view class="portal__header-inner">
					<view class="portal__title-group">
						<text class="portal__h1">肉牛育种</text>
						<text class="portal__subtitle">科学育种 · 提升品质 · 增加效益</text>
					</view>
					<view
						class="portal__notify"
						role="button"
						aria-label="通知，有未读消息"
						hover-class="portal__press"
						:hover-stay-time="120"
						@click="onNotify"
					>
						<wd-icon name="notification" size="44rpx" color="#212121" />
						<view class="portal__notify-dot" aria-hidden="true" />
					</view>
				</view>
			</view>

			<!-- HeroBanner：343×170, radius 12, 5 dots -->
			<view class="portal__banner-wrap">
				<swiper
					class="portal__banner"
					circular
					autoplay
					:interval="4500"
					:current="bannerCurrent"
					@change="onBannerChange"
				>
					<swiper-item v-for="(slide, idx) in bannerSlides" :key="idx" class="portal__banner-item">
						<view class="portal__banner-slide">
							<image
								class="portal__banner-img"
								:src="slide.image"
								mode="aspectFill"
								lazy-load
							/>
							<view class="portal__banner-mask" />
							<view class="portal__banner-text">
								<text class="portal__banner-title">{{ slide.title }}</text>
								<text class="portal__banner-desc">{{ slide.desc }}</text>
								<view
									class="portal__banner-cta"
									role="button"
									aria-label="了解更多育种服务"
									hover-class="portal__banner-cta--press"
									:hover-stay-time="120"
									@click.stop="onLearnMore"
								>
									<text>了解更多 →</text>
								</view>
							</view>
						</view>
					</swiper-item>
				</swiper>
				<view class="portal__banner-dots">
					<view
						v-for="i in BANNER_DOT_COUNT"
						:key="i"
						class="portal__banner-dot"
						:class="{ 'portal__banner-dot--active': bannerCurrent === i - 1 }"
					/>
				</view>
			</view>

			<!-- QuickNav：48px 圆 icon -->
			<view class="portal__quick">
				<view
					v-for="item in quickMenus"
					:key="item.key"
					class="portal__quick-item"
					role="button"
					:aria-label="item.label"
					hover-class="portal__press"
					:hover-stay-time="120"
					@click="onQuickMenu(item.key)"
				>
					<view class="portal__quick-icon">
						<wd-icon :name="item.icon" size="40rpx" color="#2e7d32" />
					</view>
					<text class="portal__quick-label">{{ item.label }}</text>
				</view>
			</view>

			<!-- 育种概览 -->
			<view class="portal__section">
				<view class="portal__section-head">
					<text class="portal__h2">育种概览</text>
					<view
						class="portal__link"
						role="button"
						aria-label="查看全部育种概览"
						hover-class="portal__press-light"
						:hover-stay-time="120"
						@click="onViewAll('overview')"
					>
						<text>查看全部</text>
						<wd-icon name="arrow-right" size="24rpx" color="#757575" />
					</view>
				</view>
				<view class="portal__overview">
					<view
						v-for="(item, index) in overviewStats"
						:key="item.key"
						class="portal__overview-cell"
						:class="{
							'portal__overview-cell--r': index % 2 === 0,
							'portal__overview-cell--b': index < 2,
						}"
					>
						<view class="portal__overview-label-row">
							<view class="portal__overview-icon">
								<wd-icon :name="item.icon" size="32rpx" color="#2e7d32" />
							</view>
							<text class="portal__overview-label">{{ item.label }}</text>
						</view>
						<text class="portal__overview-value">{{ item.value }}</text>
						<text v-if="item.trend" class="portal__overview-trend">{{ item.trend }}</text>
					</view>
				</view>
			</view>

			<!-- 优良种公牛推荐 BullCard -->
			<view class="portal__section">
				<view class="portal__section-head">
					<text class="portal__h2">优良种公牛推荐</text>
					<view
						class="portal__link"
						role="button"
						aria-label="查看更多种公牛"
						hover-class="portal__press-light"
						:hover-stay-time="120"
						@click="onViewAll('bulls')"
					>
						<text>查看更多</text>
						<wd-icon name="arrow-right" size="24rpx" color="#757575" />
					</view>
				</view>
				<view
					v-for="bull in recommendedBulls"
					:key="bull.id"
					class="portal__bull-card"
					role="button"
					:aria-label="`种公牛 ${bull.name} ${bull.code}`"
					hover-class="portal__card-press"
					:hover-stay-time="120"
					@click="onBullDetail(bull.id)"
				>
					<view class="portal__bull-thumb" :class="'portal__bull-thumb--' + bull.theme">
						<image v-if="bull.avatar" class="portal__bull-img" :src="bull.avatar" mode="aspectFill" />
					</view>
					<view class="portal__bull-main">
						<view class="portal__bull-head">
							<view class="portal__bull-title-row">
								<text class="portal__bull-name">{{ bull.name }}</text>
								<text class="portal__bull-code">{{ bull.code }}</text>
							</view>
							<view class="portal__bull-tag">优秀</view>
						</view>
						<view class="portal__bull-stats">
							<view v-for="stat in bull.stats" :key="stat.label" class="portal__bull-stat">
								<text class="portal__bull-stat-label">{{ stat.label }}</text>
								<text class="portal__bull-stat-val">{{ stat.value }}</text>
							</view>
						</view>
					</view>
					<view class="portal__bull-arrow">
						<wd-icon name="arrow-right" size="28rpx" color="#bdbdbd" />
					</view>
				</view>
			</view>

			<!-- 最近配种记录 RecordRow -->
			<view class="portal__section portal__section--last">
				<view class="portal__section-head">
					<text class="portal__h2">最近配种记录</text>
					<view
						class="portal__link"
						role="button"
						aria-label="查看更多配种记录"
						hover-class="portal__press-light"
						:hover-stay-time="120"
						@click="onViewAll('records')"
					>
						<text>查看更多</text>
						<wd-icon name="arrow-right" size="24rpx" color="#757575" />
					</view>
				</view>
				<view
					v-for="record in breedingRecords"
					:key="record.id"
					class="portal__record"
					role="button"
					:aria-label="`配种记录 母牛${record.cowId} ${record.date} ${record.status}`"
					hover-class="portal__card-press"
					:hover-stay-time="120"
					@click="onRecordDetail(record.id)"
				>
					<view class="portal__record-body">
						<view class="portal__record-col">
							<view class="portal__record-title-row">
								<text class="portal__record-tag portal__record-tag--cow">母牛</text>
								<text class="portal__record-id">{{ record.cowId }}</text>
							</view>
							<text class="portal__record-secondary">{{ record.cowMeta }}</text>
						</view>
						<view class="portal__record-mid">
							<view class="portal__record-line" />
							<view class="portal__record-mid-core">
								<wd-icon name="heart" size="24rpx" color="#2e7d32" />
								<text class="portal__record-mid-label">配种</text>
								<text class="portal__record-mid-date">{{ record.date }}</text>
							</view>
							<view class="portal__record-line" />
						</view>
						<view class="portal__record-col portal__record-col--end">
							<view class="portal__record-title-row portal__record-title-row--end">
								<text class="portal__record-tag portal__record-tag--bull">公牛</text>
								<text class="portal__record-id">{{ record.bullCode }}</text>
							</view>
							<text class="portal__record-secondary">{{ record.bullBreed }}</text>
						</view>
					</view>
					<view class="portal__record-pill" :class="'portal__record-pill--' + record.statusTheme">
						{{ record.status }}
					</view>
				</view>
			</view>

			<view class="portal__scroll-foot" :style="{ height: scrollFootHeight + 'px' }" />
		</scroll-view>

		<PortalTabBar active-tab="home" />
	</view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { onReady, onShow } from '@dcloudio/uni-app'
import PortalTabBar from '@/components/PortalTabBar.vue'
import {
	BANNER_DOT_COUNT,
	bannerSlides,
	breedingRecords,
	overviewStats,
	quickMenus,
	recommendedBulls,
} from '@/constants/breeding-data'
import type { QuickKey } from '@/constants/breeding-data'
import { PAGE_PATHS } from '@/constants/page-paths'
import { ensureLoggedIn } from '@/utils/auth-guard'
import { useTabPageLayout } from '@/composables/usePageLayout'
import {
	openBreedingDetail,
	openBullDetail,
	openPage,
	openQuickMenu,
	openViewAll,
} from '@/utils/page-nav'

const bannerCurrent = ref(0)
const { statusBarHeight, scrollHeight, scrollFootHeight, updateLayout } = useTabPageLayout()

function onBannerChange(e: { detail: { current: number } }) {
	bannerCurrent.value = e.detail.current
}

function onNotify() {
	openPage(PAGE_PATHS.notify)
}

function onLearnMore() {
	openPage(PAGE_PATHS.overview)
}

function onQuickMenu(key: QuickKey) {
	openQuickMenu(key)
}

function onViewAll(section: 'overview' | 'bulls' | 'records') {
	openViewAll(section)
}

function onBullDetail(id: string) {
	openBullDetail(id)
}

function onRecordDetail(id: number) {
	openBreedingDetail(id)
}

onReady(() => {
	updateLayout()
})

onShow(() => {
	if (!ensureLoggedIn()) return
	updateLayout()
})
</script>

<style lang="scss" scoped>
@import './tokens.scss';

/* 按压反馈（ui-ux：150–300ms 微交互） */
.portal__press {
	opacity: 0.72;
}

.portal__press-light {
	opacity: 0.85;
}

.portal__card-press {
	opacity: 0.94;
	transform: scale(0.995);
}

.portal {
	display: flex;
	flex-direction: column;
	height: 100vh;
	height: 100dvh;
	background: $color-bg-page;
	overflow: hidden;
}

.portal__scroll {
	width: 100%;
	box-sizing: border-box;
}

.portal__scroll-foot {
	flex-shrink: 0;
	width: 100%;
}

.portal__title-group {
	flex: 1;
	min-width: 0;
}

/* Header */
.portal__header {
	padding: 16rpx $space-page 12rpx;
}

.portal__header-inner {
	display: flex;
	align-items: center;
	justify-content: space-between;
	min-height: 88rpx;
}

.portal__h1 {
	display: block;
	font-size: $font-h1;
	font-weight: 700;
	color: $color-text-primary;
	line-height: 60rpx;
}

.portal__subtitle {
	display: block;
	margin-top: 4rpx;
	font-size: $font-caption;
	color: $color-text-secondary;
	line-height: 32rpx;
}

.portal__notify {
	position: relative;
	flex-shrink: 0;
	width: $touch-min;
	height: $touch-min;
	display: flex;
	align-items: center;
	justify-content: center;
	border-radius: $radius-pill;
}

.portal__notify-dot {
	position: absolute;
	top: 10rpx;
	right: 10rpx;
	width: 14rpx;
	height: 14rpx;
	background: $color-danger;
	border: 2rpx solid $color-bg-page;
	border-radius: 50%;
}

/* Banner */
.portal__banner-wrap {
	position: relative;
	margin: 0 $space-page;
}

.portal__banner {
	width: 100%;
	height: $height-banner;
	border-radius: $radius-banner;
	overflow: hidden;
}

:deep(.portal__banner-item),
:deep(.uni-swiper-slide-frame) {
	height: 100% !important;
}

.portal__banner-slide {
	position: relative;
	width: 100%;
	height: 100%;
}

.portal__banner-img {
	width: 100%;
	height: 100%;
}

.portal__banner-mask {
	position: absolute;
	inset: 0;
	background: linear-gradient(
		100deg,
		rgba(255, 255, 255, 0.94) 0%,
		rgba(255, 255, 255, 0.72) 38%,
		rgba(255, 255, 255, 0.2) 58%,
		transparent 75%
	);
}

.portal__banner-text {
	position: absolute;
	left: 28rpx;
	top: 50%;
	transform: translateY(-50%);
	max-width: 56%;
	z-index: 2;
}

.portal__banner-title {
	display: block;
	font-size: $font-banner-title;
	font-weight: 700;
	color: $color-primary;
	line-height: 42rpx;
}

.portal__banner-desc {
	display: block;
	margin-top: 12rpx;
	font-size: $font-banner-desc;
	color: $color-text-body;
	line-height: 30rpx;
}

.portal__banner-cta {
	display: inline-flex;
	align-items: center;
	justify-content: center;
	min-height: $touch-min;
	margin-top: 20rpx;
	padding: 0 32rpx;
	font-size: $font-cta;
	font-weight: 500;
	line-height: 32rpx;
	color: #fff;
	background: $color-primary;
	border-radius: $radius-pill;
	transition: background $duration-tap $ease-out;
}

.portal__banner-cta--press {
	background: $color-primary-dark;
}

.portal__banner-dots {
	position: absolute;
	left: 0;
	right: 0;
	bottom: 16rpx;
	display: flex;
	justify-content: center;
	align-items: center;
	gap: 10rpx;
	z-index: 3;
}

.portal__banner-dot {
	width: 10rpx;
	height: 10rpx;
	border-radius: 50%;
	background: rgba(255, 255, 255, 0.45);
	transition: transform 0.2s ease, background 0.2s ease;
}

.portal__banner-dot--active {
	width: 12rpx;
	height: 12rpx;
	background: #fff;
}

/* QuickNav */
.portal__quick {
	display: flex;
	flex-direction: row;
	align-items: flex-start;
	justify-content: space-between;
	padding: $space-lg $space-md 0;
	box-sizing: border-box;
	gap: $space-xs;
}

.portal__quick-item {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: $space-sm;
	min-width: 0;
	padding: $space-xs 0;
}

.portal__quick-icon {
	width: $size-quick-icon;
	height: $size-quick-icon;
	display: flex;
	align-items: center;
	justify-content: center;
	background: $color-primary-light;
	border-radius: $radius-quick;
}

.portal__quick-label {
	font-size: 22rpx;
	color: $color-text-body;
	text-align: center;
	line-height: 32rpx;
	width: 100%;
	word-break: keep-all;
}

/* Section */
.portal__section {
	margin-top: $space-section;
	padding: 0 $space-page;
	box-sizing: border-box;
	width: 100%;
}

.portal__section--last {
	margin-bottom: 8rpx;
}

.portal__section-head {
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-content: space-between;
	margin-bottom: 20rpx;
	min-height: 48rpx;
	gap: 16rpx;
}

.portal__h2 {
	flex: 1;
	min-width: 0;
	font-size: $font-h2;
	font-weight: 700;
	color: $color-text-primary;
	line-height: 44rpx;
}

.portal__link {
	flex-shrink: 0;
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: 4rpx;
	min-height: $touch-min;
	padding: 0 $space-xs;
	font-size: $font-body;
	color: $color-text-secondary;
	line-height: 36rpx;
	white-space: nowrap;
	box-sizing: border-box;
}

/* Overview */
.portal__overview {
	display: flex;
	flex-wrap: wrap;
	width: 100%;
	background: $color-surface;
	border: 1rpx solid $color-border;
	border-radius: $radius-card;
	box-shadow: $shadow-card;
	overflow: hidden;
	box-sizing: border-box;
}

.portal__overview-cell {
	box-sizing: border-box;
	width: 50%;
	min-height: $height-overview-cell;
	padding: 16rpx 20rpx;
	display: flex;
	flex-direction: column;
	justify-content: center;
}

.portal__overview-cell--r {
	border-right: 1rpx solid $color-border;
}

.portal__overview-cell--b {
	border-bottom: 1rpx solid $color-border;
}

.portal__overview-label-row {
	display: flex;
	align-items: center;
	gap: 10rpx;
	margin-bottom: 8rpx;
}

.portal__overview-icon {
	width: 44rpx;
	height: 44rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	background: $color-primary-light;
	border-radius: 10rpx;
	flex-shrink: 0;
}

.portal__overview-label {
	font-size: 24rpx;
	color: $color-text-secondary;
	line-height: 32rpx;
}

.portal__overview-value {
	font-size: $font-stat;
	font-weight: 700;
	color: $color-text-primary;
	line-height: 40rpx;
}

.portal__overview-trend {
	margin-top: 4rpx;
	font-size: $font-micro;
	color: $color-primary;
	line-height: 28rpx;
}

/* BullCard */
.portal__bull-card {
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: 24rpx;
	min-height: $height-bull-card-min;
	margin-bottom: 20rpx;
	padding: $space-md;
	background: $color-surface;
	border: 1rpx solid $color-border;
	border-radius: $radius-card;
	box-shadow: $shadow-card;
	box-sizing: border-box;

	&:last-child {
		margin-bottom: 0;
	}
}

.portal__bull-arrow {
	flex-shrink: 0;
	display: flex;
	align-items: center;
	justify-content: center;
	width: 32rpx;
}

.portal__bull-thumb {
	flex-shrink: 0;
	width: $size-bull-thumb;
	height: $size-bull-thumb;
	border-radius: $radius-thumb;
	overflow: hidden;
}

.portal__bull-thumb--simmental {
	background: linear-gradient(145deg, #d4b896, #a67c52);
}

.portal__bull-thumb--angus {
	background: linear-gradient(145deg, #616161, #212121);
}

.portal__bull-img {
	width: 100%;
	height: 100%;
}

.portal__bull-main {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
	justify-content: center;
}

.portal__bull-head {
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-content: space-between;
	gap: 8rpx;
}

.portal__bull-title-row {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: row;
	flex-wrap: nowrap;
	align-items: baseline;
	gap: 12rpx;
	overflow: hidden;
}

.portal__bull-name {
	flex-shrink: 0;
	font-size: 32rpx;
	font-weight: 700;
	color: $color-text-primary;
	line-height: 40rpx;
}

.portal__bull-code {
	flex: 1;
	min-width: 0;
	font-size: $font-caption;
	color: $color-text-secondary;
	line-height: 32rpx;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.portal__bull-tag {
	flex-shrink: 0;
	padding: 4rpx 12rpx;
	font-size: 20rpx;
	font-weight: 500;
	line-height: 28rpx;
	color: $color-primary;
	background: $color-primary-light;
	border-radius: $radius-tag;
}

.portal__bull-stats {
	display: flex;
	justify-content: space-between;
	margin-top: 12rpx;
	gap: 4rpx;
}

.portal__bull-stat {
	flex: 1;
	min-width: 0;
}

.portal__bull-stat-label {
	display: block;
	font-size: $font-micro;
	color: $color-text-secondary;
	line-height: 28rpx;
}

.portal__bull-stat-val {
	display: block;
	margin-top: 4rpx;
	font-size: $font-caption;
	font-weight: 600;
	color: $color-text-primary;
	line-height: 32rpx;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}

/* RecordRow */
.portal__record {
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: 12rpx;
	margin-bottom: 20rpx;
	padding: 28rpx 24rpx;
	background: $color-surface;
	border: 1rpx solid $color-border;
	border-radius: $radius-card;
	box-shadow: $shadow-card;
	box-sizing: border-box;

	&:last-child {
		margin-bottom: 0;
	}
}

.portal__record-body {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: 8rpx;
}

.portal__record-col {
	flex: 1;
	min-width: 0;
	display: flex;
	flex-direction: column;
	justify-content: center;
}

.portal__record-col--end {
	align-items: flex-end;
}

.portal__record-title-row {
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: 8rpx;
	min-width: 0;
}

.portal__record-title-row--end {
	justify-content: flex-end;
}

.portal__record-tag {
	flex-shrink: 0;
	padding: 2rpx 10rpx;
	font-size: $font-micro;
	font-weight: 500;
	line-height: 28rpx;
	border-radius: 6rpx;
}

.portal__record-tag--cow {
	color: $color-info;
	background: $color-info-bg;
}

.portal__record-tag--bull {
	color: $color-primary;
	background: $color-primary-light;
}

.portal__record-id {
	flex: 1;
	min-width: 0;
	font-size: $font-caption;
	font-weight: 600;
	color: $color-text-primary;
	line-height: 32rpx;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.portal__record-title-row--end .portal__record-id {
	flex: 0 1 auto;
	text-align: right;
}

.portal__record-secondary {
	display: block;
	margin-top: 4rpx;
	font-size: $font-micro;
	color: $color-text-secondary;
	line-height: 28rpx;
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
}

.portal__record-col--end .portal__record-secondary {
	text-align: right;
}

.portal__record-mid {
	flex: 0 0 auto;
	width: 112rpx;
	display: flex;
	flex-direction: row;
	align-items: center;
	justify-content: center;
}

.portal__record-line {
	width: 20rpx;
	height: 2rpx;
	background: #e0e0e0;
	flex-shrink: 0;
}

.portal__record-mid-core {
	flex-shrink: 0;
	display: flex;
	flex-direction: column;
	align-items: center;
	gap: 2rpx;
	padding: 0 6rpx;
}

.portal__record-mid-label {
	font-size: 20rpx;
	font-weight: 500;
	color: $color-primary;
	line-height: 28rpx;
}

.portal__record-mid-date {
	font-size: 18rpx;
	color: $color-text-secondary;
	line-height: 26rpx;
}

.portal__record-pill {
	flex-shrink: 0;
	padding: 8rpx 16rpx;
	font-size: $font-micro;
	font-weight: 500;
	line-height: 28rpx;
	border-radius: $radius-pill;
	white-space: nowrap;
	text-align: center;
	box-sizing: border-box;
}

.portal__record-pill--success {
	color: $color-success;
	background: $color-success-bg;
}

.portal__record-pill--warning {
	color: $color-warning;
	background: $color-warning-bg;
}

.portal__record-pill--info {
	color: $color-info;
	background: $color-info-bg;
}

</style>
