<!--角色管理-授权-功能权限-->
<template>
  <a-tabs v-model:activeKey="tabsActiveKey" @tabClick="tabClick" class="role-tab">
    <a-tab-pane key="1" tab="功能权限">
      <a-card :bordered="false" v-if="tabsActiveKey === '1' && props.showType !== 'apply'">
        <table-tree :show-checkbox="false" :origin-data="props.menus"
                    :checked-data="props.roleMenus"></table-tree>
        <div class="tip">注：黑色字体为现在已授权功能，灰色字体为未授权功能</div>
      </a-card>
      <a-card :bordered="false" v-else>
        <a-collapse v-model:activeKey="collapseActiveKey" :ghost="false" expandIconPosition="right" :bordered="true">
          <a-collapse-panel v-for="menu in props.menus" :key="menu.permsNo" :header="menu.name" force-render>
            <table-tree ref="tableTreeRefs" :show-checkbox="props.showType==='apply'" :origin-data="[menu]"
                        :checked-data="props.roleMenus"></table-tree>
          </a-collapse-panel>
        </a-collapse>
      </a-card>
    </a-tab-pane>
    <!--        <a-tab-pane key="2" tab="数据权限">-->
    <!--        </a-tab-pane>-->
  </a-tabs>
</template>

<script setup>
import {computed, ref} from "vue";
import {message} from 'ant-design-vue';
import TableTree from '@/components/common/tableTree.vue';

let props = defineProps({menus: {type: Array}, roleMenus: {type: Array}, showType: {type: String, default: ''}});
let tabsActiveKey = ref('1');
let record = ref({});
let tableTreeRefs = ref([]);
let collapseActiveKey = ref([]);

let checkedRoleMenus = computed(() => {
  return props.roleMenus || [];
});

function init(detail) {
  record.value = detail;
  if (props.menus.length > 0) {
    collapseActiveKey.value = props.menus[0].permsNo;
  }
}

function resetForms() {
  if (tabsActiveKey.value === '1') {
    collapseActiveKey.value = [];
  }
}

async function getSubmitInfo() {
  try {
    let params, method = '', checkedList = [];
    if (tabsActiveKey.value === '1' && props.showType === 'apply') {
      tableTreeRefs.value.forEach(tableTreeRef => {
        checkedList = [...checkedList, ...tableTreeRef.getCheckedNodeList().checkedKeyList];
      });
      if (checkedList.sort().toString() === checkedRoleMenus.value.sort().toString()) {
        message.warning('权限未发生变化，无需提交');
        return;
      }
    }
    if (props.showType === 'apply') {
      method = tabsActiveKey.value ? 'authorizeRole' : 'authorizeRole';
      params = {roleNo: record.value.roleNo, type: 1, permsNos: checkedList};
    }
    return {method, params}
  } catch (err) {
    console.log('error', err);
  }
}

function tabClick(targetKey) {
  tabsActiveKey.value = targetKey;
}

defineExpose({
  init,
  resetForms,
  getSubmitInfo
});
</script>

<style scoped lang="less">
.role-tab {
  :deep(.ant-collapse) {
    border: 0;

    > .ant-collapse-item.ant-collapse-item-active {
      border-bottom: none;
    }

    > .ant-collapse-item {
      .ant-collapse-header {
        border-radius: 4px 4px 0 0;
        border-left: @table-border;
        border-top: @table-border;
        border-right: @table-border;
      }
    }

    .ant-collapse-content {
      border-top: none;
    }

    .ant-collapse-item:not(:last-child) {
      margin-bottom: 20px;
    }
  }

  .tip {
    color: rgba(0, 0, 0, 0.65);
    line-height: 22px;
    margin-top: 8px;
  }
}
</style>