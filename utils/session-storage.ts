import { STORAGE_KEYS } from '@/constants/storage-keys'

/**
 * 清空本地存储并保留设备 ID（`DEVICE_ID`）。
 * 用于退出登录、`get-user-by-token` 等业务码表示会话失效等场景。
 */
export function clearSessionStorageKeepDeviceId(): void {
	let savedDeviceId: string | undefined
	try {
		const d = uni.getStorageSync(STORAGE_KEYS.DEVICE_ID)
		if (typeof d === 'string' && d.trim() !== '') {
			savedDeviceId = d.trim()
		}
	} catch {
		/* ignore */
	}
	try {
		uni.clearStorageSync()
	} catch {
		/* ignore */
	}
	if (savedDeviceId) {
		try {
			uni.setStorageSync(STORAGE_KEYS.DEVICE_ID, savedDeviceId)
		} catch {
			/* ignore */
		}
	}
}
