<template>
  <a-layout-header class="main-tabs">
    <a-tabs class="mainTab" type="editable-card" hide-add v-model:activeKey="$store.state.contentTabsActiveName"
            @tabClick="tabClick" @edit="tabEdit" :tabBarGutter="6">
      <a-tab-pane v-for="item in $store.state.contentTabs" :key="item.name" :closable="item.name !== 'home'"
                  :class="{ 'is-iframe': tabIsIframe(item.iframeURL) }">
        <template #tab>
          <a-dropdown :trigger="['contextmenu']">
            <span v-if="item.name === 'home'">
               <a-image :preview="false" :src="getAssetsFile('homeIcon.png')"/>
            </span>
            <span v-else>{{ item.title }}</span>
            <template #overlay>
              <a-menu class="rightMenu">
                <a-menu-item key="1" @click="refresh">刷新当前页</a-menu-item>
                <a-menu-item key="2" @click="tabsCloseOtherHandle">保留当前页</a-menu-item>
                <a-menu-item key="3" @click="tabsCloseAllHandle">关闭所有菜单标签页</a-menu-item>
              </a-menu>
            </template>
          </a-dropdown>
        </template>
        <iframe v-if="tabIsIframe(item.iframeURL)" :src="item.iframeURL" width="100%" height="100%" frameborder="0"
                scrolling="yes"></iframe>
      </a-tab-pane>
    </a-tabs>
  </a-layout-header>
</template>
<script setup>
import {isURL, getAssetsFile} from '@/utils';
import {useStore} from 'vuex';
import {useRoute, useRouter} from 'vue-router';
import {watch} from "vue";

let store = useStore();
let router = useRouter();
let route = useRoute();

watch(() => route.path, () => {
  store.dispatch('addKeepAliveView', route.meta.componentName);
}, {
  immediate: true,
  deep: true
});

// tabs, 是否通过iframe展示
let tabIsIframe = (url) => {
  return isURL(url);
};
// tabs, 选中tab
let tabClick = (targetKey) => {
  let tab = store.state.contentTabs.filter(item => item.name === targetKey)[0];
  if (tab) {
    if(tab.name === route.name) {
      if (tab.activeMenu && Object.keys(tab.activeMenu).length > 0) {
        store.state.firstSidebarMenuActiveName = tab.activeMenu.firstSidebarMenuActiveName || '';
      }
      store.state.isShowSidebarMenu = tab.isShowSidebarMenu;
      store.state.sidebarMenuActiveName = tab.isShowSidebarMenu ? [tab.permsNo] : [];
    }
    router.push({
      name: tab.name,
      params: {...tab.params},
      query: {...tab.query}
    });
  }
};

// tabs, 删除tab
let tabEdit = (targetKey, action) => {
  if (targetKey === 'home') {
    return false;
  }
  if (action === 'remove') {
    removeTab(targetKey);
  }
};
let removeTab = (targetKey) => {
  let lastIndex = 0;
  store.state.contentTabs.forEach((pane, i) => {
    if (pane.name === targetKey) {
      lastIndex = i - 1;
    }
  });
  store.dispatch('deleteKeepAliveView', route.meta.componentName);
  store.state.contentTabs = store.state.contentTabs.filter(item => item.name !== targetKey);
  if (store.state.contentTabs.length <= 0) {
    store.state.sidebarMenuActiveName = [];
    store.state.contentTabsActiveName = 'home';
    return false;
  }
  // 当前选中tab被删除
  if (targetKey === store.state.contentTabsActiveName) {
    if (lastIndex >= 0) {
      router.push({name: store.state.contentTabs[lastIndex].name});
    } else {
      router.push({name: store.state.contentTabs[0].name});
    }
  }
};
// 刷新当前页面
let refresh = () => {
  if (route.meta.keepAlive && route.meta.componentName) {
    store.dispatch('deleteKeepAliveView', route.meta.componentName);
    router.replace({
      path: '/redirect' + route.path,
      query: route.query
    });
  }
};
// tabs, 关闭其它
let tabsCloseOtherHandle = () => {
  store.dispatch('deleteOtherKeepAliveView', route.meta.componentName);
  store.state.contentTabs = store.state.contentTabs.filter(item => {
    return item.name === 'home' || item.name === store.state.contentTabsActiveName;
  });
};
// tabs, 关闭全部
let tabsCloseAllHandle = () => {
  store.dispatch('deleteAllKeepAliveView');
  store.state.contentTabs = store.state.contentTabs.filter(item => item.name === 'home');
  router.push({name: 'home'});
};
</script>

<style lang="less" scoped>
.main-tabs {
  height: @tabs-height;
  padding: 0;
  color: unset;
  line-height: @tabs-height;
  background: unset;

  .mainTab {
    &.ant-tabs {
      overflow: initial;
    }

    > :deep(.ant-tabs-nav) {
      height: @tabs-height;
      margin: 0;

      .ant-tabs-nav-wrap {
        align-items: flex-end;
      }

      .ant-tabs-nav-list {
        height: 40px;

        .ant-tabs-tab {
          margin-left: 6px;
          padding: 10px 16px;
          background: #fff;
          border-radius: 2px 2px 0 0;
          border: none;
          border-bottom: 1px solid #DCDEE0;

          .ant-tabs-tab-btn {
            color: #323233;
            text-shadow: none;
          }
        }

        .ant-tabs-tab-active {
          border: 1px solid #DCDEE0;
          border-bottom: none;
          border-top: 2px solid @blue-base;
          font-family: @font-family-Medium;
        }
      }
    }

    //> :deep(.ant-tabs-content-holder) {
    //  min-height: calc(100vh - @navbar-height - 46px);
    //  overflow-y: auto;
    //}
  }
}

.rightMenu {
  &.ant-dropdown-menu {
    padding: 8px 0;
  }

  :deep(.ant-dropdown-menu-item) {
    padding: 7px 16px;

    &:hover {
      background: #ECF6FF;
      color: @blue-base;
    }
  }
}
</style>
