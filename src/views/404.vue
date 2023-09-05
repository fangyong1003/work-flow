<template>
  <div class="context">
    <img src="@/assets/img/403.png" style="width: auto;height: 90%;"/>
    <div class="btn-bar">
      <a-button type="primary" @click="$router.push({ name: 'login' })">关闭</a-button>
    </div>
  </div>
</template>

<script>
export default {};
</script>
<style lang="less" scoped>
.context {
  position: absolute;
  width: 100%;
  text-align: center;

  .btn-bar {
    position: absolute;
    bottom: 20%;
    left: 47%;
  }
}
</style>