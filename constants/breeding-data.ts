export type QuickKey = 'bull' | 'cow' | 'breeding' | 'analysis' | 'plan'
export type TabName = 'home' | 'herd' | 'record' | 'analysis' | 'profile'
export type StatusTheme = 'success' | 'warning' | 'info'

export interface BullItem {
	id: string
	name: string
	code: string
	theme: 'simmental' | 'angus' | 'limousin'
	avatar: string
	grade: string
	stats: Array<{ label: string; value: string }>
	breed: string
	age: string
	farm: string
}

export interface CowItem {
	id: string
	code: string
	breed: string
	age: string
	parity: string
	status: string
	lastBreeding: string
}

export interface BreedingRecordItem {
	id: number
	cowId: string
	cowMeta: string
	date: string
	bullCode: string
	bullBreed: string
	status: string
	statusTheme: StatusTheme
	method: string
	operator: string
	remark: string
}

export interface PlanItem {
	id: string
	title: string
	cowCode: string
	bullCode: string
	planDate: string
	status: string
}

export interface NoticeItem {
	id: string
	title: string
	date: string
	read: boolean
}

export const BANNER_DOT_COUNT = 5

export const bannerSlides = [
	{
		image: 'https://images.unsplash.com/photo-1500595046743-d0100e4b5569?w=900&q=80',
		title: '科学育种 培育优质肉牛',
		desc: '基因改良 · 性能提升 · 品种优化',
	},
	{
		image: 'https://images.unsplash.com/photo-1546445317-29d457ada84a?w=900&q=80',
		title: '数据驱动 精准选种',
		desc: '遗传评估 · 性状测定 · 科学决策',
	},
	{
		image: 'https://images.unsplash.com/photo-1500595046743-d0100e4b5569?w=900&q=80',
		title: '良种繁育 提质增效',
		desc: '品种改良 · 效益提升 · 可持续发展',
	},
]

export const quickMenus: Array<{ key: QuickKey; icon: string; label: string }> = [
	{ key: 'bull', icon: 'apps', label: '种公牛管理' },
	{ key: 'cow', icon: 'user', label: '母牛管理' },
	{ key: 'breeding', icon: 'heart', label: '配种记录' },
	{ key: 'analysis', icon: 'application', label: '育种分析' },
	{ key: 'plan', icon: 'list', label: '育种计划' },
]

export const overviewStats = [
	{ key: 'bulls', icon: 'apps', label: '种公牛', value: '12 头' },
	{ key: 'cows', icon: 'user', label: '母牛', value: '156 头' },
	{ key: 'breeding', icon: 'location', label: '本年配种', value: '68 次' },
	{
		key: 'rate',
		icon: 'arrow-rise',
		label: '妊娠率',
		value: '72.1%',
		trend: '较去年 ↑ 8.3%',
	},
]

export const bullList: BullItem[] = [
	{
		id: 'xmt001',
		name: '西门塔尔',
		code: 'XMT2021001',
		theme: 'simmental',
		avatar: '',
		grade: '优秀',
		breed: '西门塔尔',
		age: '4岁',
		farm: '核心育种场 A',
		stats: [
			{ label: '日增重', value: '1.45kg' },
			{ label: '胴体重', value: '382kg' },
			{ label: '肌肉率', value: '68.5%' },
			{ label: '育种值', value: '128' },
		],
	},
	{
		id: 'ang007',
		name: '安格斯',
		code: 'ANG2020007',
		theme: 'angus',
		avatar: '',
		grade: '优秀',
		breed: '安格斯',
		age: '5岁',
		farm: '核心育种场 A',
		stats: [
			{ label: '日增重', value: '1.32kg' },
			{ label: '胴体重', value: '365kg' },
			{ label: '肌肉率', value: '67.2%' },
			{ label: '育种值', value: '122' },
		],
	},
	{
		id: 'lim003',
		name: '利木赞',
		code: 'LIM2020003',
		theme: 'limousin',
		avatar: '',
		grade: '良好',
		breed: '利木赞',
		age: '3岁',
		farm: '扩繁场 B',
		stats: [
			{ label: '日增重', value: '1.28kg' },
			{ label: '胴体重', value: '358kg' },
			{ label: '肌肉率', value: '66.8%' },
			{ label: '育种值', value: '118' },
		],
	},
]

export const cowList: CowItem[] = [
	{ id: 'c1', code: 'M032', breed: '西门塔尔', age: '3岁', parity: '2胎', status: '已配种', lastBreeding: '2024-05-12' },
	{ id: 'c2', code: 'M045', breed: '安格斯', age: '4岁', parity: '3胎', status: '待确认', lastBreeding: '2024-05-10' },
	{ id: 'c3', code: 'M067', breed: '利木赞', age: '3岁', parity: '1胎', status: '妊娠检测', lastBreeding: '2024-05-08' },
	{ id: 'c4', code: 'M088', breed: '西门塔尔', age: '5岁', parity: '4胎', status: '空怀', lastBreeding: '2024-03-15' },
]

export const breedingRecords: BreedingRecordItem[] = [
	{
		id: 1,
		cowId: 'M032',
		cowMeta: '西门塔尔 · 3岁',
		date: '2024-05-12',
		bullCode: 'XMT2021001',
		bullBreed: '西门塔尔',
		status: '已确认',
		statusTheme: 'success',
		method: '人工授精',
		operator: '张技术员',
		remark: '配种后 21 天进行返情观察',
	},
	{
		id: 2,
		cowId: 'M045',
		cowMeta: '安格斯 · 4岁',
		date: '2024-05-10',
		bullCode: 'ANG2020007',
		bullBreed: '安格斯',
		status: '待确认',
		statusTheme: 'warning',
		method: '人工授精',
		operator: '李技术员',
		remark: '待场长确认',
	},
	{
		id: 3,
		cowId: 'M067',
		cowMeta: '利木赞 · 3岁',
		date: '2024-05-08',
		bullCode: 'LIM2020003',
		bullBreed: '利木赞',
		status: '妊娠检测',
		statusTheme: 'info',
		method: '胚胎移植',
		operator: '王技术员',
		remark: '已预约 B 超检测',
	},
]

export const planList: PlanItem[] = [
	{ id: 'p1', title: '核心群春季配种', cowCode: 'M088', bullCode: 'XMT2021001', planDate: '2024-06-01', status: '待执行' },
	{ id: 'p2', title: '扩繁群批次配种', cowCode: 'M102', bullCode: 'ANG2020007', planDate: '2024-06-05', status: '进行中' },
	{ id: 'p3', title: '青年母牛首配', cowCode: 'M115', bullCode: 'LIM2020003', planDate: '2024-06-10', status: '待执行' },
]

export const noticeList: NoticeItem[] = [
	{ id: 'n1', title: '2024 年肉牛遗传评估报告已发布', date: '2024-05-20', read: false },
	{ id: 'n2', title: '核心场春季配种计划提醒', date: '2024-05-18', read: false },
	{ id: 'n3', title: '种公牛 XMT2021001 性能测定完成', date: '2024-05-15', read: true },
]

export const tabItems: Array<{ name: TabName; title: string; icon: string; fab?: boolean }> = [
	{ name: 'home', title: '首页', icon: 'home' },
	{ name: 'herd', title: '牛群', icon: 'apps' },
	{ name: 'record', title: '记录', icon: 'plus', fab: true },
	{ name: 'analysis', title: '分析', icon: 'application' },
	{ name: 'profile', title: '我的', icon: 'user' },
]

/** 首页推荐种公牛（取列表前 2 条） */
export const recommendedBulls = bullList.slice(0, 2)

export function getBullById(id: string): BullItem | undefined {
	return bullList.find((b) => b.id === id)
}

export function getBreedingRecordById(id: number): BreedingRecordItem | undefined {
	return breedingRecords.find((r) => r.id === id)
}
