<template>
	<BpTabPageLayout title="我的" :subtitle="loginSubtitle" active-tab="profile">
		<view class="profile">
			<view class="profile__card bp-card">
				<view class="profile__avatar" aria-hidden="true">
					<wd-icon name="user" size="64rpx" color="#2e7d32" />
				</view>
				<text class="profile__name">{{ displayName }}</text>
				<text class="profile__account">{{ loginName }}</text>
			</view>

			<wd-cell-group border insert custom-class="profile__menu">
				<wd-cell
					v-for="item in menuItems"
					:key="item.path"
					:title="item.label"
					is-link
					clickable
					@click="openPage(item.path)"
				/>
			</wd-cell-group>

			<view class="profile__logout">
				<wd-button type="warning" plain block @click="confirmLogout">退出登录</wd-button>
			</view>
		</view>
	</BpTabPageLayout>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useToast } from '@wot-ui/ui'
import BpTabPageLayout from '@/components/BpTabPageLayout.vue'
import { casAppLogoff } from '@/api/auth'
import type { AccountLoginResponseData } from '@/api/auth'
import { PAGE_PATHS } from '@/constants/page-paths'
import { STORAGE_KEYS } from '@/constants/storage-keys'
import { ensureLoggedIn } from '@/utils/auth-guard'
import { getOrCreateDeviceId } from '@/utils/device'
import { openPage } from '@/utils/page-nav'
import { clearSessionStorageKeepDeviceId } from '@/utils/session-storage'

const toast = useToast()
const userInfo = ref<AccountLoginResponseData | null>(null)

const menuItems = [
	{ label: '育种概览', path: PAGE_PATHS.overview },
	{ label: '配种记录', path: PAGE_PATHS.breedingList },
	{ label: '育种计划', path: PAGE_PATHS.plan },
	{ label: '消息通知', path: PAGE_PATHS.notify },
]

const displayName = computed(() => {
	const name = (userInfo.value?.name || userInfo.value?.loginName || '').trim()
	return name || '育种用户'
})

const loginName = computed(() => {
	const login = (userInfo.value?.loginName || '').trim()
	return login ? `账号：${login}` : ''
})

const loginSubtitle = computed(() => loginName.value || '肉牛育种移动端')

function loadUser() {
	try {
		const raw = uni.getStorageSync(STORAGE_KEYS.USER_INFO) as AccountLoginResponseData | undefined
		userInfo.value = raw && typeof raw === 'object' ? raw : null
	} catch {
		userInfo.value = null
	}
}

function confirmLogout() {
	uni.showModal({
		title: '退出登录',
		content: '确定要退出当前账号吗？',
		confirmColor: '#2e7d32',
		success: (res) => {
			if (res.confirm) {
				void onLogout()
			}
		},
	})
}

async function onLogout() {
	const deviceId = getOrCreateDeviceId()
	let ticket = ''
	try {
		ticket = uni.getStorageSync(STORAGE_KEYS.USER_TICKET) as string
	} catch {
		/* ignore */
	}
	if (typeof ticket === 'string' && ticket.trim()) {
		try {
			await casAppLogoff({ token: ticket.trim(), deviceId })
		} catch {
			/* ignore */
		}
	}
	clearSessionStorageKeepDeviceId()
	toast.show('已退出登录')
	uni.reLaunch({ url: PAGE_PATHS.login })
}

onShow(() => {
	if (!ensureLoggedIn()) return
	loadUser()
})
</script>

<style lang="scss" scoped>
@import '@/styles/breeding-page.scss';

.profile {
	padding: 0 $space-lg;
	box-sizing: border-box;
}

.profile__card {
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: $space-xl $space-md;
	margin-bottom: $space-md;
}

.profile__avatar {
	width: 128rpx;
	height: 128rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	background: $color-primary-light;
	border-radius: 50%;
}

.profile__name {
	margin-top: $space-md;
	font-size: 36rpx;
	font-weight: 700;
	color: $color-text-primary;
	line-height: 1.3;
}

.profile__account {
	margin-top: $space-xs;
	font-size: $font-caption;
	color: $color-text-secondary;
}

.profile__menu {
	margin-bottom: $space-md;
}

.profile__logout {
	padding: $space-xl 0;
}
</style>
