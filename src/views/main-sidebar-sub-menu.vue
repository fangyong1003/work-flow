<template>
  <div class="subMenu">
    <a-sub-menu :key="props.menuInfo.permsNo">
      <template #title>
        {{ props.menuInfo.name }}
      </template>
      <template v-for="subMenu in props.menuInfo.tmenuSubordinateList" :key="subMenu.permsNo">
        <template
            v-if="!subMenu.tmenuSubordinateList || (subMenu.tmenuSubordinateList && subMenu.tmenuSubordinateList.length <= 0)">
          <a-menu-item :key="subMenu.permsNo" @click="props.gotoRouteHandle(subMenu.permsNo)">
            {{ subMenu.name }}
          </a-menu-item>
        </template>
        <template v-else>
          <main-sidebar-sub-menu :menu-info="subMenu" :key="subMenu.permsNo"></main-sidebar-sub-menu>
        </template>
      </template>
    </a-sub-menu>
  </div>
</template>
<script setup>
let props = defineProps({menuInfo: {type: Object}, gotoRouteHandle: {type: Function}});
</script>
<style lang="less" scoped>
.subMenu {
  :deep(.ant-menu-submenu) {
    color: #7A8591;

    .ant-menu-submenu-title {
      padding-left: 16px !important;

      .ant-menu-submenu-arrow {
        color: #7A8591;
      }
    }

    .ant-menu-sub.ant-menu-inline {
      background: #FFFFFF;
    }

    .ant-menu-sub {
      .ant-menu-item, .ant-menu-submenu > .ant-menu-submenu-title {
        padding-left: 32px !important;
      }
    }
  }

  :deep(.ant-menu-submenu-selected) {
    > .ant-menu-submenu-title {
      background: @blue-base;
      color: #FFFFFF;

      .ant-menu-submenu-arrow {
        color: #FFFFFF;
      }
    }

    > .ant-menu:not(.ant-menu-horizontal) .ant-menu-item-selected {
      background: #FFFFFF !important;
      font-family: @font-family-Medium !important;

      .ant-menu-title-content {
        color: @blue-base !important
      }
    }
  }
}
</style>
