/** uni.navigateTo / reLaunch 使用的路径（以 / 开头） */
export const PAGE_PATHS = {
	index: '/pages/index/index',
	login: '/pages/login/index',
	behaviorVerify: '/pages/behavior-verify/index',
	herd: '/pages/herd/index',
	bullList: '/pages/bull/index',
	bullDetail: '/pages/bull/detail',
	cowList: '/pages/cow/index',
	breedingList: '/pages/breeding/index',
	breedingDetail: '/pages/breeding/detail',
	breedingAdd: '/pages/breeding/add',
	overview: '/pages/overview/index',
	analysis: '/pages/analysis/index',
	plan: '/pages/plan/index',
	profile: '/pages/profile/index',
	notify: '/pages/notify/index',
} as const

export type PagePathKey = keyof typeof PAGE_PATHS
