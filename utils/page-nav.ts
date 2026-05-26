import type { QuickKey, TabName } from '@/constants/breeding-data'
import { quickMenus } from '@/constants/breeding-data'
import { PAGE_PATHS } from '@/constants/page-paths'

const MAIN_TAB_PATH: Record<Exclude<TabName, 'record'>, string> = {
	home: PAGE_PATHS.index,
	herd: PAGE_PATHS.herd,
	analysis: PAGE_PATHS.analysis,
	profile: PAGE_PATHS.profile,
}

const QUICK_PATH: Record<QuickKey, string> = {
	bull: PAGE_PATHS.bullList,
	cow: PAGE_PATHS.cowList,
	breeding: PAGE_PATHS.breedingList,
	analysis: PAGE_PATHS.analysis,
	plan: PAGE_PATHS.plan,
}

export function openPage(url: string) {
	uni.navigateTo({
		url,
		fail: () => {
			uni.reLaunch({ url })
		},
	})
}

export function switchMainTab(tab: TabName, current?: TabName) {
	if (tab === current) {
		return
	}
	if (tab === 'record') {
		openPage(PAGE_PATHS.breedingAdd)
		return
	}
	uni.reLaunch({ url: MAIN_TAB_PATH[tab] })
}

export function openQuickMenu(key: QuickKey) {
	const url = QUICK_PATH[key]
	if (key === 'analysis') {
		uni.reLaunch({ url })
		return
	}
	openPage(url)
}

export function openBullDetail(id: string) {
	openPage(`${PAGE_PATHS.bullDetail}?id=${encodeURIComponent(id)}`)
}

export function openBreedingDetail(id: number) {
	openPage(`${PAGE_PATHS.breedingDetail}?id=${id}`)
}

export function openViewAll(section: 'overview' | 'bulls' | 'records') {
	const map = {
		overview: PAGE_PATHS.overview,
		bulls: PAGE_PATHS.bullList,
		records: PAGE_PATHS.breedingList,
	} as const
	openPage(map[section])
}

export function quickMenuLabel(key: QuickKey): string {
	return quickMenus.find((m) => m.key === key)?.label ?? ''
}
