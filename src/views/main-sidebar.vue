<template>
  <template class="sidebar">
    <a-layout-sider class="firstMenu" :defaultCollapsed="false" :trigger="null" collapsible>
      <a-menu theme="dark" mode="inline" triggerSubMenuAction="click" @select="menuSelect">
        <template v-for="menu in store.state.sidebarMenuList" :key="menu.permsNo">
          <a-menu-item :class="{ 'menu-selected': store.state.firstSidebarMenuActiveName === menu.permsNo }"
                       @click="menuClick(menu)">
            <template #icon>
              <a-image v-if="store.state.firstSidebarMenuActiveName !== menu.permsNo" :width="16" :height="16"
                       :preview="false"
                       :src="getAssetsFile('menu/' + menu.iconCls + '.png')"/>
              <a-image v-else :width="16" :height="16" :preview="false"
                       :src="getAssetsFile('menu/' + menu.iconCls + '_selected.png')"/>
            </template>
            {{ menu.name }}
          </a-menu-item>
        </template>
      </a-menu>
    </a-layout-sider>
    <div class="secondMenu" :class="{ 'layout-sider-collapsed': store.state.sidebarFold }"
         v-if="store.state.isShowSidebarMenu"
         @mouseover="secondMenuMouseover" @mouseleave="secondMenuMouseleave">
      <div class="left-trigger" v-if="!store.state.sidebarFold && isShowLeftTrigger" @click="toggleCollapsed">
        <left-outlined/>
      </div>
      <a-layout>
        <a-menu v-model:openKeys="store.state.sidebarMenuOpenKeys"
                v-model:selectedKeys="store.state.sidebarMenuActiveName" mode="inline"
                theme="light" :inlineIndent="16" :key="store.state.firstSidebarMenuActiveName"
                @openChange="sidebarOpenChange">
          <template v-for="menu in selectMenu" :key="menu.permsNo">
            <template
                v-if="!menu.tmenuSubordinateList || (menu.tmenuSubordinateList && menu.tmenuSubordinateList.length <= 0)">
              <a-menu-item :key="menu.permsNo" @click="gotoRouteHandle(menu.permsNo)">
                {{ menu.name }}
              </a-menu-item>
            </template>
            <template v-else>
              <main-sidebar-sub-menu :key="menu.permsNo" :menu-info="menu" :goto-route-handle="gotoRouteHandle"/>
            </template>
          </template>
        </a-menu>
      </a-layout>
    </div>
    <div :class="[{'right-trigger': store.state.sidebarFold},{ 'right-trigger-collapsed': !store.state.sidebarFold }]"
         v-if="store.state.isShowSidebarMenu" @click="toggleCollapsed">
      <right-outlined/>
    </div>
  </template>
</template>

<script setup>
import {onMounted, ref, watch} from 'vue';
import {useStore} from 'vuex';
import {useRouter, useRoute} from 'vue-router';
import {RightOutlined, LeftOutlined} from '@ant-design/icons-vue';
import {getAssetsFile} from '@/utils';
import MainSidebarSubMenu from '@/views/main-sidebar-sub-menu.vue';

let router = useRouter();
let route = useRoute();
let store = useStore();
let selectMenu = ref([]);
let isShowLeftTrigger = ref(false);

let getSelectMenu = (permsNo) => {
  store.state.sidebarMenuList.find(item => {
    if (permsNo === item.permsNo) {
      selectMenu.value = item.tmenuSubordinateList || [];
    }
  });
};

watch(() => store.state.firstSidebarMenuActiveName, (newVal) => {
  if (newVal) {
    getSelectMenu(newVal);
  }
}, {
  immediate: true
});

let sidebarOpenChange = (openKeys) => {
  store.state.sidebarMenuOpenKeys = openKeys;
};

let gotoRouteHandle = (permsNo) => {// 通过permsNo与动态(菜单)路由进行匹配跳转至指定路由
  let route = window.SITE_CONFIG.dynamicMenuRoutes.filter(item => item.meta.permsNo === permsNo)[0];
  if (route) {
    route.meta.activeMenu = {
      firstSidebarMenuActiveName: store.state.firstSidebarMenuActiveName,
      sidebarMenuOpenKeys: store.state.sidebarMenuOpenKeys
    };
    store.dispatch('addKeepAliveView', route.meta.componentName);
    router.push({path: route.path});
  }
};

let setSidebarMenuInfo = (params) => {
  store.state.firstSidebarMenuActiveName = params.firstSidebarMenuActiveName;
  store.state.sidebarMenuOpenKeys = params.sidebarMenuOpenKeys;
  store.state.sidebarMenuActiveName = params.sidebarMenuActiveName;
  store.state.contentTabsActiveName = params.contentTabsActiveName;
};

let currentOpenKeys = (menus, preMenu) => {
  menus.find(menu => {
    if (!menu.tmenuSubordinateList || (menu.tmenuSubordinateList && menu.tmenuSubordinateList.length > 0)) {
      menu.tmenuSubordinateList.find(subMenu => {
        if (!subMenu.tmenuSubordinateList || (subMenu.tmenuSubordinateList && subMenu.tmenuSubordinateList.length <= 0)) {
          if (subMenu.href === route.path) {
            setSidebarMenuInfo({
              firstSidebarMenuActiveName: subMenu.parentPermsNo,
              sidebarMenuOpenKeys: [],
              sidebarMenuActiveName: [subMenu.permsNo],
              contentTabsActiveName: subMenu.href === '/home' ? 'home' : subMenu.name
            });
            gotoRouteHandle(subMenu.permsNo);
          }
        } else {
          currentOpenKeys(subMenu.tmenuSubordinateList, subMenu);
        }
      });
    } else {
      if (menu.href === route.path) {
        if (!menu.parentPermsNo) {
          setSidebarMenuInfo({
            firstSidebarMenuActiveName: menu.permsNo,
            sidebarMenuOpenKeys: [],
            sidebarMenuActiveName: [],
            contentTabsActiveName: ''
          });
        } else {
          setSidebarMenuInfo({
            firstSidebarMenuActiveName: preMenu?.parentPermsNo || menu.permsNo,
            sidebarMenuOpenKeys: [],
            sidebarMenuActiveName: [menu.permsNo],
            contentTabsActiveName: menu.href === '/home' ? 'home' : menu.name
          });
          gotoRouteHandle(menu.permsNo);
        }
      }
    }
  });
};

let defaultMenuOpened = () => {
  let menuList = store.state.sidebarMenuList || [];
  currentOpenKeys(menuList || []);
};

onMounted(() => {
  defaultMenuOpened();
});

let menuClick = (menu) => {
  store.state.firstSidebarMenuActiveName = menu.permsNo;
  if ((Array.isArray(menu.tmenuSubordinateList) && menu.tmenuSubordinateList.length === 0) || !menu.tmenuSubordinateList || menu.tmenuSubordinateList[0].type === '4') {
    gotoRouteHandle(menu.permsNo);
    store.state.isShowSidebarMenu = false;
  } else {
    store.state.sidebarFold = false;
    store.state.isShowSidebarMenu = true;
  }
};

let menuSelect = ({key}) => {
  getSelectMenu(key);
};

let toggleCollapsed = () => {
  store.state.sidebarFold = !store.state.sidebarFold;
};

let secondMenuMouseover = () => {
  isShowLeftTrigger.value = true;
};

let secondMenuMouseleave = () => {
  isShowLeftTrigger.value = false;
};
</script>
<style lang="less" scoped>
.sidebar {
  display: flex;
  margin-right: 1px;

  .left-trigger {
    background: #FFFFFF;
    border: 1px solid rgba(0, 21, 41, 0.12);
    border-radius: 50px;
    height: 22px;
    width: 22px;
    cursor: pointer;
    transition: color 0.3s;
    position: absolute;
    top: 50px;
    display: flex;
    justify-content: center;
    align-items: center;
    left: 197px;
    z-index: 2;

    &:hover {
      border: 1px solid rgba(0, 21, 41, 1);
    }

    span {
      color: #000000;
      font-size: 12px;
    }
  }

  .right-trigger {
    width: 20px;
    background: #FFFFFF;
    box-shadow: @box-shadow-base;
    cursor: pointer;
    padding: 8px 4px 0 4px;
    z-index: 1;

    span {
      color: #000000;
      font-size: 12px;
    }
  }

  .right-trigger-collapsed {
    display: none;
  }

  .firstMenu::-webkit-scrollbar, .secondMenu::-webkit-scrollbar {
    display: none;
  }

  :deep(.ant-layout-sider) {
    height: calc(100vh - @navbar-height);
    overflow: auto;
    background: @menu-dark-bg;
  }

  :deep(.firstMenu.ant-layout-sider) {
    flex: 0 0 auto !important;
    max-width: @first-sidebar-width !important;
    min-width: @first-sidebar-width !important;
    width: @first-sidebar-width !important;

    .ant-menu-item {
      height: @first-sidebar-width;
      margin: 2px 0;
      padding: 0 !important;
      flex-direction: column;


      &:first-child {
        margin-top: 24px;
      }

      .ant-image {
        padding-top: 14px;

        img {
          position: absolute;
        }
      }

      .ant-menu-title-content {
        color: #949CAB;
        margin-left: 0;
        line-height: 20px;
        position: absolute;
        top: 38px;
        flex: none;
      }
    }

    .ant-menu-dark.ant-menu-dark:not(.ant-menu-horizontal) .ant-menu-item-selected {
      background-color: unset;
    }

    .menu-selected {
      border-left: 3px solid @blue-base;
      background: rgba(0, 0, 0, 0.60) !important;
      height: @first-sidebar-width;

      .ant-menu-title-content {
        color: @blue-base;
        font-family: @font-family-Medium;
      }
    }
  }

  .secondMenu {
    width: @second-sidebar-width;
    height: calc(100vh - @navbar-height);
    overflow: auto;
    background: #FFFFFF;
    box-shadow: @box-shadow-base;
    z-index: 1;

    :deep(.ant-menu-inline) {
      border-right: none;

      .ant-menu-item {
        height: 40px;
        margin: 8px 0;
        border-right: none;
        width: 100%;

        .ant-menu-title-content {
          color: #7A8591;
        }
      }

      .ant-menu-item-selected::after {
        opacity: 0;
      }

      .ant-menu-submenu-title {
        width: 100%;
      }
    }

    :deep(.ant-menu:not(.ant-menu-horizontal) .ant-menu-item-selected) {
      background: @blue-base;
      font-family: @font-family-Medium;

      .ant-menu-title-content {
        color: #FFFFFF
      }
    }
  }

  .secondMenu.layout-sider-collapsed {
    display: none;
  }
}
</style>