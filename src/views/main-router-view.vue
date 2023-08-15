<template>
  <a-layout-content class="customer-layout-content">
    <RouterView v-slot="{ Component, route }">
      <transition>
        <keep-alive :include="$store.state.keepAliveViews">
          <component :is="Component" class="customer-ant-tabs-content" :key="route.path"/>
        </keep-alive>
      </transition>
    </RouterView>
  </a-layout-content>
</template>

<script setup>

</script>

<style scoped lang="less">
.customer-layout-content {
  overflow: auto;

  .customer-ant-tabs-content {
    height: calc(100vh - @navbar-height - @tabs-height);
  }
}
</style>