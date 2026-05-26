<script setup lang="ts">
import { onLaunch, onAppShow, onAppHide } from '@dcloudio/uni-app'

onLaunch(() => {
	console.log('App Launch')
})
onAppShow(() => {
	console.log('App Show')
})
onAppHide(() => {
	console.log('App Hide')
})
</script>

<style lang="scss">
/* wot-ui 主题：肉牛育种绿色系 */
page {
	--wot-color-theme: #2e7d32;
	--wot-button-primary-bg-color: #2e7d32;
	--wot-button-primary-color: #ffffff;
	--wot-tabs-nav-line-bg-color: #2e7d32;
	background-color: #f5f5f5;
	color: #212121;
	font-size: 28rpx;
	line-height: 1.5;
}
</style>
