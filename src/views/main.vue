<template>
  <a-layout class="main">
    <main-navbar/>
    <a-layout class="main-content">
      <main-sidebar v-if="$store.state.layoutType === 'default'"/>
      <a-layout>
        <main-tabs v-if="$route.meta.isTab"/>
        <main-router-view></main-router-view>
      </a-layout>
    </a-layout>
  </a-layout>
</template>
<script>
import MainNavbar from '@/views/main-navbar.vue';
import MainSidebar from '@/views/main-sidebar.vue';
import MainTabs from '@/views/main-tabs.vue';
import MainRouterView from "@/views/main-router-view.vue";
import {debounce} from 'lodash-es';
import {onBeforeRouteUpdate, useRouter} from 'vue-router';
import {useStore} from 'vuex';

export default {
  components: {
    MainNavbar,
    MainSidebar,
    MainTabs,
    MainRouterView
  },
  setup() {
    let store = useStore();
    let router = useRouter();

    // 监听路由变化
    let changRouter = (route) => {
      if (!route.meta.isTab) {
        return false;
      }
      let tab = store.state.contentTabs.filter(item => item.name === route.name)[0];
      if (!tab) {
        tab = {
          ...window.SITE_CONFIG.contentTabDefault,
          ...route.meta,
          name: route.name,
          params: {...route.params},
          query: {...route.query}
        };
        store.state.contentTabs = store.state.contentTabs.concat(tab);
      }
      if (tab.activeMenu && Object.keys(tab.activeMenu).length > 0) {
        store.state.firstSidebarMenuActiveName = tab.activeMenu.firstSidebarMenuActiveName || '';
      }
      store.state.contentTabsActiveName = tab.name;
      store.state.isShowSidebarMenu = tab.isShowSidebarMenu;
      store.state.sidebarMenuActiveName = tab.isShowSidebarMenu ? [tab.permsNo] : [];
    };

    // 窗口改变大小
    let windowResizeHandle = () => {
      store.state.sidebarFold = document.documentElement.clientWidth <= 992 || false;
      window.addEventListener('resize', debounce(() => {
        store.state.sidebarFold = document.documentElement.clientWidth <= 992 || false;
      }, 150));
    };

    // 执行
    windowResizeHandle();
    changRouter(router.currentRoute.value);
    onBeforeRouteUpdate(changRouter);
  }
};
</script>
<style scoped lang="less">
.main {
  height: 100vh;

  .main-content {
    min-height: calc(100vh - @navbar-height);
  }
}
</style>
