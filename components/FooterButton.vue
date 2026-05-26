<template>
    <view class="footerButtonTemplate">
        <wd-button type="info" @click="handleClick('left')">{{ buttonLt }}</wd-button>
        <wd-button @click="handleClick('right')">{{ buttonRt }}</wd-button>
    </view>
</template>

<script setup lang="ts">
const props = withDefaults(
    defineProps<{
		buttonLt?: string,
        buttonRt?: string
	}>(),
	{
		buttonLt: '',
        buttonRt: ''
	}
)

// 定义抛出事件
const emit = defineEmits<{
    (e: 'click', type: 'left' | 'right'): void
}>()

// 按钮点击事件抛出
const handleClick = (type: 'left' | 'right') => {
    emit('click', type)
}

</script>

<style lang="scss" scoped>
.footerButtonTemplate {
    box-shadow: 0px -2px 0px 0px #EDEDED;
    background: #fff;
    width: 100%;
    overflow: hidden;
    padding: 18rpx 36rpx 21rpx 36rpx;
    box-sizing: border-box;
    position: fixed;
    bottom: 0;
    left: 0;
    display: flex;
    justify-content: space-between;
    .wd-button {
        width: 329rpx;
        height: 90rpx;
        font-weight: bold;
    }
    .buttonLtStyle {
        color: #666666;
    }
}
</style>