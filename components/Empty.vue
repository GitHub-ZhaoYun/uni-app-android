<template>
    <view class="Empty-con">
        <wd-empty :icon="imgUrl" :tip="emptyTitle" />
    </view>
</template>

<script setup lang="ts">
import emptyImg from '@/assets/empty.png'
const imgUrl = emptyImg
const props = withDefaults(
    defineProps<{
        emptyTitle?: string
	}>(),
	{
        emptyTitle: ''
	}
)

</script>

<style lang="scss" scoped>
.Empty-con {
    width: 100%;
    display: flex;
    align-items: center;
    flex: 1;
    :deep(.wd-icon__image) {
        width: 200rpx;
        height: 200rpx;
    }
    :deep(.wd-empty__text) {
        font-size: 26rpx;
        font-weight: 400;
        color: #666666;
        margin-left: 15rpx;
    }
}
</style>