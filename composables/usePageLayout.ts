import { ref } from 'vue'

const FAB_OVERFLOW_RPX = 56

/** 主 Tab 页 / 首页：滚动区高度；底部占位仅补 FAB 上浮（wd-tabbar placeholder 负责 Tab 栏） */
export function useTabPageLayout() {
	const statusBarHeight = ref(0)
	const safeAreaBottom = ref(0)
	const scrollHeight = ref(600)
	const scrollFootHeight = ref(48)

	function updateLayout() {
		const sys = uni.getSystemInfoSync()
		statusBarHeight.value = sys.statusBarHeight || 20
		safeAreaBottom.value = sys.safeAreaInsets?.bottom || 0
		const windowH = sys.windowHeight || sys.screenHeight || 667
		scrollHeight.value = Math.max(320, windowH)
		scrollFootHeight.value = uni.upx2px(FAB_OVERFLOW_RPX)
	}

	return {
		statusBarHeight,
		safeAreaBottom,
		scrollHeight,
		scrollFootHeight,
		updateLayout,
	}
}

/** 带底部固定按钮的表单页 */
export function useFormPageLayout() {
	const statusBarHeight = ref(0)
	const safeAreaBottom = ref(0)

	function updateLayout() {
		const sys = uni.getSystemInfoSync()
		statusBarHeight.value = sys.statusBarHeight || 20
		safeAreaBottom.value = sys.safeAreaInsets?.bottom || 0
	}

	return { statusBarHeight, safeAreaBottom, updateLayout }
}
