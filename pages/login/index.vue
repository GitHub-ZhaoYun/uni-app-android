<template>
	<view class="login-page">
		<image class="bg" :src="bgUrl" mode="aspectFill" />

		<view class="content">
			<view class="logo-wrap">
				<image class="logo" :src="logoUrl" mode="aspectFit" />
			</view>

			<wd-tabs
				v-model="tab"
				auto-line-width
				:line-height="3"
				:line-width="24"
				color="#2B68FF"
				inactive-color="#9AA3AF"
				custom-class="login-tabs"
			>
				<wd-tab title="账号登录" />
				<wd-tab title="验证码登录" />
			</wd-tabs>

			<view class="card">
				<view v-if="tab === 0" class="form">
					<view class="field">
						<text class="label">账号</text>
						<view class="input-shell">
							<wd-input
								v-model="form.account"
								type="text"
								placeholder="请输入账号"
								clearable
								no-border
								custom-class="wd-input"
								custom-input-class="wd-input__inner"
							/>
						</view>
					</view>

					<view class="field">
						<text class="label">密码</text>
						<view class="input-shell">
							<wd-input
								v-model="form.password"
								type="safe-password"
								placeholder="请输入密码"
								show-password
								clearable
								no-border
								custom-class="wd-input"
								custom-input-class="wd-input__inner"
							/>
						</view>
					</view>

					<wd-button
						type="primary"
						block
						size="large"
						custom-class="login-btn"
						@click="onSubmitAccount"
					>
						登录
					</wd-button>
				</view>

				<view v-else class="form">
					<view class="field">
						<text class="label">手机号</text>
						<view class="input-shell">
							<wd-input
								v-model="form.phone"
								type="digit"
								placeholder="请输入手机号"
								clearable
								no-border
								custom-class="wd-input"
								custom-input-class="wd-input__inner"
							/>
						</view>
					</view>

					<view class="field">
						<text class="label">验证码</text>
						<view class="code-row">
							<view class="input-shell code-input">
								<wd-input
									v-model="form.code"
									type="digit"
									placeholder="请输入验证码"
									clearable
									no-border
									custom-class="wd-input"
									custom-input-class="wd-input__inner"
								/>
							</view>
							<wd-button
								size="medium"
								plain
								hairline
								custom-class="code-btn"
								:disabled="countdown > 0"
								@click="onSendCode"
							>
								{{ countdown > 0 ? `${countdown}s` : '获取验证码' }}
							</wd-button>
						</view>
					</view>

					<wd-button
						type="primary"
						block
						size="large"
						custom-class="login-btn"
						@click="onSubmitCode"
					>
						登录
					</wd-button>
				</view>
			</view>

			<view class="link-row">
				<text class="link" @click="goAgreement">用户协议</text>
				<text class="link" @click="goPrivacy">隐私政策</text>
			</view>

			<view class="footer">
				<text class="footer-line">主办单位：北京市畜种科研中心</text>
				<text class="footer-line">技术支持单位：北京农信数智科技有限公司</text>
			</view>
		</view>
	</view>
</template>

<script setup lang="ts">
import { onBeforeUnmount, reactive, ref } from 'vue'
import { useToast } from '@wot-ui/ui'
import loginLogo from '@/assets/home-menu/login_logo.png'
import loginBg from '@/assets/home-menu/login_bg.png'
import { PAGE_PATHS } from '@/constants/page-paths'
import { CAS_DEFAULT_MENU_ID, CAS_OPEN_REQ_SRC_CN_CATTLE } from '@/constants/cas-gateway-app'
import {
	accountLogin,
	genLoginTicket,
	genTokenByGateway,
	getUserByToken,
	getUserOrganizationRole,
	getUserOrgListByGateway,
	persistUserOrgRole,
} from '@/api'
import { STORAGE_KEYS, storageKeyForMenuAccessToken } from '@/constants/storage-keys'
import { getOrCreateDeviceId } from '@/utils/device'
import { encryptPasswordWithSm2 } from '@/utils/sm2-password'
import { ApiBusinessError } from '@/types/api'

/** 与行为验证页 ec.emit('success', payload) 结构一致，字段选填以兼容老数据 */
type BvSuccessPayload = {
	timestamp?: number
	reStart?: () => void
	sliderCode?: string
	response?: { data?: unknown; code?: number; error?: string }
}

/** 行为验证页通过 eventChannel 回传成功时，在登录页打日志（便于联调：已从 pages/behavior-verify 返回） */
function logBehaviorVerifyBack(source: 'account' | 'sms', payload: BvSuccessPayload) {
	console.log(
		`[login] 行为验证成功，已回到登录页（${source}）`,
		'\n  sliderCode:',
		payload.sliderCode ?? '(见 response.data / 本地 SLIDER_CODE)',
		'\n  payload:',
		payload,
	)
}

const tab = ref<number>(0)
const toast = useToast()

/**
 * 行为验证通过后的串行请求（票据 / 登录 / 用户信息），整段加 loading 避免慢接口时无反馈
 */
/**
 * @param useSm2Password 账号密码登录为 true（用 gen-login-ticket 的 token 做 SM2 加密）；验证码登录填 false（传明文，一般为短信码）
 */
async function performPostVerifyLogin(
	sliderCode: string,
	userName: string,
	password: string,
	useSm2Password = true,
) {
	uni.showLoading({ title: '信息校验中...', mask: true })
	try {
		// 1. 获取设备ID
		const deviceId = getOrCreateDeviceId()
		// 2. 生成登录票据（token 为 SM2 公钥，用于加密登录口令）
		const { ticket: loginTicket, token: sm2Token } = await genLoginTicket()
		// 3. 加密密码
		const pwd = useSm2Password ? encryptPasswordWithSm2(password, sm2Token) : password
		// 4. 账号登录
		const loginRes = await accountLogin({
			app: 'uniapp-test2',
			deviceId,
			userName,
			password: pwd,
			loginTicket,
			sliderCode,
		})
		// 4. 存储票据和访问令牌
		try {
			uni.setStorageSync(STORAGE_KEYS.USER_TICKET, loginRes.ticket)
		} catch {
			/* ignore */
		}
		// 5. 获取用户信息
		const user = await getUserByToken({ token: loginRes.ticket, deviceId })
		// 6. 存储用户信息
		try {
			uni.setStorageSync(STORAGE_KEYS.USER_INFO, user)
		} catch {
			/* ignore */
		}
		// 7. 获取用户的企业 ID（CAS gateway）
		const org = await getUserOrgListByGateway({ token: loginRes.ticket, deviceId })
		if (org?.enterpriseId) {
			try {
				uni.setStorageSync(STORAGE_KEYS.ENTERPRISE_ID, org.enterpriseId)
			} catch {
				/* ignore */
			}
		}
		// 8. 根据企业 ID、默认菜单 ID 换业务 JWT（CAS gateway gen-token），键为 `<menuId>token`
		if (org?.enterpriseId) {
			const jwt = await genTokenByGateway({
				token: loginRes.ticket,
				deviceId,
				enterpriseId: org.enterpriseId,
				menuId: CAS_DEFAULT_MENU_ID,
				openReqSrc: CAS_OPEN_REQ_SRC_CN_CATTLE,
			})
			if (jwt?.token) {
				try {
					uni.setStorageSync(storageKeyForMenuAccessToken(CAS_DEFAULT_MENU_ID), jwt.token)
				} catch {
					/* ignore */
				}
				// 9. 业务 JWT 就绪后拉组织域「当前用户角色」（需 Bearer；失败不阻断登录）；落库供首页菜单权限判断
				try {
					const role = await getUserOrganizationRole()
					if (role) {
						persistUserOrgRole(role)
					}
				} catch (e) {
					console.warn('[login] GET organization /api/user/role failed', e)
				}
			}
		}

		toast.show('登录成功')
		uni.reLaunch({ url: PAGE_PATHS.index })
	} catch (e) {
		if (e instanceof ApiBusinessError) {
			return
		}
		console.warn('[login] failed', e)
		toast.show('登录失败，请稍后重试')
	} finally {
		uni.hideLoading()
	}
}

const form = reactive({
	account: '',
	password: '',
	phone: '',
	code: '',
})

const logoUrl = loginLogo
const bgUrl = loginBg

const countdown = ref(0)
let timer: number | null = null

function startCountdown(seconds: number) {
	countdown.value = seconds
	if (timer) {
		clearInterval(timer)
		timer = null
	}
	timer = setInterval(() => {
		countdown.value -= 1
		if (countdown.value <= 0 && timer) {
			clearInterval(timer)
			timer = null
		}
	}, 1000) as unknown as number
}

function onSendCode() {
	if (countdown.value > 0) return
	toast.show('验证码已发送（示例）')
	startCountdown(60)
}
// 账号登录
function onSubmitAccount() {
	uni.navigateTo({
		url: PAGE_PATHS.behaviorVerify,
		success: (res) => {
			// 与行为验证页 getOpenerEventChannel 成对，仅 navigateTo 打开时才有
			if (!res.eventChannel) {
				console.warn('[login] 未获得 eventChannel，登录页将收不到行为验证的 success 回调（勿用 reLaunch/redirect 打开验证页）')
			} else {
				console.log('[login] 已绑定 behavior-verify 的 eventChannel，等验证成功后会触发 success')
			}
			res.eventChannel.on(
				'success',
				async (payload: BvSuccessPayload) => {
					logBehaviorVerifyBack('account', payload)
					const sliderCode =
					(typeof payload?.sliderCode === 'string' && payload.sliderCode) ||
					(typeof payload?.response?.data === 'string' ? payload.response.data : '') ||
					(uni.getStorageSync(STORAGE_KEYS.SLIDER_CODE) as string) ||
					''
				if (!sliderCode) {
					toast.show('未获取到滑块验证码，请重试')
					return
				}
				await performPostVerifyLogin(sliderCode, form.account, form.password, true)
			})
		},
		fail: () => toast.show('页面打开失败'),
	})
}

function onSubmitCode() {
	uni.navigateTo({
		url: PAGE_PATHS.behaviorVerify,
		success: (res) => {
			if (!res.eventChannel) {
				console.warn('[login] 未获得 eventChannel，登录页将收不到行为验证的 success 回调（勿用 reLaunch/redirect 打开验证页）')
			} else {
				console.log('[login] 已绑定 behavior-verify 的 eventChannel，等验证成功后会触发 success')
			}
			res.eventChannel.on(
				'success',
				async (payload: BvSuccessPayload) => {
					logBehaviorVerifyBack('sms', payload)
					const sliderCode =
					(typeof payload?.sliderCode === 'string' && payload.sliderCode) ||
					(typeof payload?.response?.data === 'string' ? payload.response.data : '') ||
					(uni.getStorageSync(STORAGE_KEYS.SLIDER_CODE) as string) ||
					''
				if (!sliderCode) {
					toast.show('未获取到滑块验证码，请重试')
					return
				}
				// 这里先按账号登录的后端接口字段走（如后端有独立验证码登录接口，再替换）
				await performPostVerifyLogin(sliderCode, form.phone, form.code, false)
			})
		},
		fail: () => toast.show('页面打开失败'),
	})
}

function goAgreement() {
	toast.show('用户协议（示例）')
}

function goPrivacy() {
	toast.show('隐私政策（示例）')
}

onBeforeUnmount(() => {
	if (timer) clearInterval(timer)
	timer = null
})
</script>

<style lang="scss" scoped>
.login-page {
	position: relative;
	min-height: 100vh;
	background: #f4f7fc;
	overflow: hidden;
}

.bg {
	position: absolute;
	top: 0;
	left: 0;
	width: 100%;
	height: 100%;
	z-index: 0;
}

.content {
	position: relative;
	z-index: 1;
	min-height: 100vh;
	padding: 90rpx 40rpx 40rpx;
	box-sizing: border-box;
	display: flex;
	flex-direction: column;
	align-items: center;
}

.logo-wrap {
	width: 160rpx;
	height: 160rpx;
	border-radius: 36rpx;
	overflow: hidden;
	box-shadow: 0 14rpx 34rpx rgba(37, 99, 235, 0.18);
	margin-bottom: 34rpx;
	background: rgba(255, 255, 255, 0.65);
	backdrop-filter: blur(10px);
	display: flex;
	align-items: center;
	justify-content: center;
}
.logo {
	width: 140rpx;
	height: 140rpx;
}

:deep(.login-tabs) {
	width: 100%;
	max-width: 640rpx;
	background: transparent !important;
}
:deep(.login-tabs .wd-tabs__nav) {
	background: transparent !important;
}
:deep(.login-tabs .wd-tabs__title) {
	font-size: 32rpx;
	font-weight: 600;
}

.card {
	width: 100%;
	max-width: 640rpx;
	margin-top: 22rpx;
	padding: 36rpx 30rpx 32rpx;
	box-sizing: border-box;
	background: rgba(255, 255, 255, 0.9);
	border-radius: 22rpx;
	box-shadow: 0 16rpx 44rpx rgba(15, 23, 42, 0.12);
}

.form {
	display: flex;
	flex-direction: column;
	gap: 22rpx;
}

.field {
	display: flex;
	flex-direction: column;
	gap: 14rpx;
}

.label {
	font-size: 28rpx;
	font-weight: 600;
	color: #374151;
}

.input-shell {
	height: 84rpx;
	border-radius: 14rpx;
	background: #ffffff;
	padding: 0 20rpx;
	box-sizing: border-box;
	display: flex;
	align-items: center;
	overflow: hidden;
	min-height: 0;
	border: none;
	box-shadow: 0 0 0 2rpx rgba(43, 104, 255, 0.35);
}

:deep(.wd-input) {
	width: 100%;
	flex: 1;
	min-height: 0;
}
:deep(.wd-input__inner) {
	font-size: 30rpx;
	color: #111827;
}

.code-row {
	display: flex;
	align-items: center;
	gap: 16rpx;
}
.code-input {
	flex: 1;
}

:deep(.code-btn) {
	border-radius: 14rpx !important;
	height: 84rpx !important;
	padding: 0 18rpx !important;
	font-size: 24rpx !important;
	color: #2b68ff !important;
	border-color: rgba(43, 104, 255, 0.35) !important;
	background: rgba(255, 255, 255, 0.9) !important;
}

:deep(.login-btn) {
	margin-top: 10rpx;
	border-radius: 16rpx !important;
	height: 92rpx !important;
	font-size: 32rpx !important;
	letter-spacing: 2rpx;
	background: linear-gradient(90deg, #1a66ff 0%, #2f7cff 100%) !important;
	box-shadow: 0 14rpx 34rpx rgba(26, 102, 255, 0.28);
}

.link-row {
	width: 100%;
	max-width: 640rpx;
	margin-top: 28rpx;
	padding: 0 6rpx;
	box-sizing: border-box;
	display: flex;
	align-items: center;
	justify-content: space-between;
}
.link {
	font-size: 26rpx;
	color: #5b86ff;
}

.footer {
	margin-top: auto;
	padding-top: 26rpx;
	display: flex;
	flex-direction: column;
	gap: 10rpx;
	align-items: center;
}
.footer-line {
	font-size: 22rpx;
	color: #9aa3af;
}
</style>

