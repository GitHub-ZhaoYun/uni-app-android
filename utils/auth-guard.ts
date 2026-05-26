import { PAGE_PATHS } from '@/constants/page-paths'
import { STORAGE_KEYS } from '@/constants/storage-keys'

export function ensureLoggedIn(): boolean {
	try {
		const ticket = uni.getStorageSync(STORAGE_KEYS.USER_TICKET)
		if (typeof ticket !== 'string' || !ticket.trim()) {
			uni.reLaunch({ url: PAGE_PATHS.login })
			return false
		}
		return true
	} catch {
		uni.reLaunch({ url: PAGE_PATHS.login })
		return false
	}
}
