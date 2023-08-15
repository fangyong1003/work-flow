<template>
  <div>
    <p class="desc" v-html="title"></p>
    <div class="btn-bar">
      <a-button @click="$router.go(-1)">返回</a-button>
      <a-button type="primary" @click="$router.push({ name: 'home' })">返回首页</a-button>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      title: '抱歉！您访问的页面<em>失联</em>啦...'
    };
  }
};
</script>
<style lang="less" scoped>

</style>
