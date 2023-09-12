<!--角色管理-->
<template>
  <div>
    <!--  <a-tabs v-model:activeKey="activeKey" @tabClick="tabClick">-->
    <!--    <a-tab-pane v-for="tab in tabPaneArray" :key="tab.key" :tab="tab.tabName" force-render>-->
    <a-card :bordered="false" class="ant-form-card">
      <a-form :ref="el => setItemRefs(el, tab)" :model="tab.model" layout="inline"
              :label-col="{style: {width: '75px'}}" labelWrap>
        <a-form-item name="roleName" label="角色名称">
          <a-input v-model:value.trim="tab.model.roleName" placeholder="请输入"></a-input>
        </a-form-item>
        <a-form-item noStyle>
          <div class="ant-form-item-btn">
            <a-button type="primary" @click="search">查询</a-button>
            <a-button @click="reset">重置</a-button>
<!--            <a-button type="primary" v-if="hasBtnAuth($route.meta.permissions, 'sys:role:button:add')"-->
<!--                      @click="edit('add')">新增-->
<!--            </a-button>-->
          </div>
        </a-form-item>
      </a-form>
    </a-card>
    <a-card :bordered="false" class="table-card">
      <a-table :loading="loading" :data-source="tableInfo.dataSource" :columns="tab.columnName"
               :row-class-name="(_record, index) => (index % 2 === 1 ? 'table-striped' : null)"
               :row-key="record => record.id" :pagination="false" :scroll="{x: 'max-content'}">
        <template #bodyCell="{ record, column }">
          <template v-if="column.dataIndex === 'status'">
            <a-switch v-if="hasBtnAuth($route.meta.permissions, 'sys:role:button:off:on')"
                      checked-children="开" un-checked-children="关"
                      :checked="record.status"
                      checked-value="0" un-checked-value="1"
                      @change="checked => statusChange(record, checked)"/>
          </template>
          <template v-if="column.dataIndex === 'authorizationStatus'">
            <a @click="openModal(record, 'reCheckDetail')"
               v-if="record.authorizationStatus === '1'">{{
                formatAuthorizationStatus(record.authorizationStatus)
              }}</a>
            <span v-else>{{ formatAuthorizationStatus(record.authorizationStatus) }}</span>
          </template>
          <template v-if="column.dataIndex === 'operation'">
<!--            <a v-if="hasBtnAuth($route.meta.permissions, 'sys:role:button:update')"-->
<!--               @click="edit('edit',record)">编辑</a>-->
            <a v-if="hasBtnAuth($route.meta.permissions, 'sys:role:button:authorize') && record.authorizationStatus !== '1'"
               @click="openModal(record, 'auth')">授权</a>
            <a v-if="hasBtnAuth($route.meta.permissions, 'sys:role:button:authorize:approval') && record.authorizationStatus === '1'"
               @click="openModal(record, 'reCheck')">授权审核</a>
            <a v-if="hasBtnAuth($route.meta.permissions, 'sys:role:button:view')"
               @click="openModal(record, 'detail')">查看</a>
          </template>
        </template>
      </a-table>
      <pagination v-model:current="tableInfo[`page${activeKey}`]" v-model:pageSize="tableInfo.pageSize"
                  :total="tableInfo.total" @pageChange="getList"></pagination>
    </a-card>
    <!--    </a-tab-pane>-->
    <!--  </a-tabs>-->
    <RoleEdit ref="roleEdit" @get-list="getList" :isRole="activeKey === '1'"></RoleEdit>
    <RoleAuth ref="roleAuth" @get-list="getList"></RoleAuth>
    <RoleDetail ref="roleDetail" :isRole="activeKey === '1'"></RoleDetail>
  </div>
</template>

<script setup>
import {onMounted, reactive, ref, createVNode} from "vue";
import {Modal, message} from 'ant-design-vue';
import API from '@/api/user';
import RoleEdit from "@/components/auth/roleEdit.vue";
import RoleAuth from "@/components/auth/roleAuth.vue";
import RoleDetail from "@/components/auth/roleDetail.vue";
import Pagination from "@/components/common/pagination.vue";
import {hasBtnAuth, formatAuthorizationStatus} from "@/utils";

let queryFormRefs = ref({});
// eslint-disable-next-line no-unused-vars
let roleColumns = reactive([
  {
    title: '序号',
    key: 'index',
    width: 60,
    customRender: ({index}) => {
      return `${index + 1}`;
    }
  },
  {
    title: '角色姓名',
    dataIndex: 'name',
    key: 'name'
  },
  {
    title: '角色描述',
    dataIndex: 'remark',
    key: 'remark'
  },
  {
    title: '更新时间',
    dataIndex: 'updateTime',
    key: 'updateTime'
  },
  // {
  //   title: '启用状态',
  //   dataIndex: 'status',
  //   key: 'status'
  // },
  {
    title: '授权审核状态',
    dataIndex: 'authorizationStatus',
    key: 'authorizationStatus'
  },
  {
    title: '操作',
    dataIndex: 'operation',
    key: 'operation',
    fixed: 'right',
    width: 170
  }
]);
// eslint-disable-next-line no-unused-vars
let roleGroupsColumns = reactive([
  {
    title: '序号',
    key: 'index',
    width: 60,
    customRender: ({index}) => {
      return `${index + 1}`;
    }
  },
  {
    title: '角色组姓名',
    dataIndex: 'name',
    key: 'name'
  },
  {
    title: '关联角色',
    dataIndex: 'roleName',
    key: 'roleName'
  },
  {
    title: '角色组描述',
    dataIndex: 'remark',
    key: 'remark'
  },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status'
  },
  {
    title: '更新时间',
    dataIndex: 'updateTime',
    key: 'updateTime'
  },
  {
    title: '操作',
    dataIndex: 'operation',
    key: 'operation',
    fixed: 'right',
    width: 170
  }
]);
let tableInfo = reactive({
  dataSource: [],
  total: 0,
  pageSize: 10,
  page1: 1,
  page2: 1,
  queryForm1: {roleName: ''},
  queryForm2: {roleName: ''}
});
let tab = {key: '1', tabName: '角色', columnName: roleColumns, model: tableInfo.queryForm1};
// eslint-disable-next-line no-unused-vars
let tabPaneArray = reactive([
  {key: '1', tabName: '角色', columnName: roleColumns, model: tableInfo.queryForm1},
  {key: '2', tabName: '角色组', columnName: roleGroupsColumns, model: tableInfo.queryForm2}
]);
let activeKey = ref('1');
let loading = ref(false);
let roleEdit = ref();
let roleAuth = ref();
let roleDetail = ref();

onMounted(() => {
  getList();
});

// eslint-disable-next-line no-unused-vars
function tabClick(targetKey) {
  activeKey.value = targetKey;
  tableInfo.total = 0;
  search();
}

function setItemRefs(el, tab) {
  queryFormRefs[tab.key] = el;
}

function search() {
  tableInfo[`page${activeKey.value}`] = 1;
  getList();
}

function reset() {
  queryFormRefs[activeKey.value].resetFields();
  getList();
}

function getList() {
  loading.value = true;
  let params = Object.assign({
    pageNum: tableInfo[`page${activeKey.value}`],
    pageSize: tableInfo.pageSize
  }, tableInfo[`queryForm${activeKey.value}`]);
  let method = activeKey.value === '1' ? 'getRoleList' : 'getRoleList';
  API[method](params).then((res) => {
    loading.value = false;
    if (res.code === '000000') {
      tableInfo.dataSource = res.data.list || [];
      tableInfo.total = Number(res.data.total || 0);
    } else {
      tableInfo.dataSource = [];
      tableInfo.total = 0;
      message.error(res.msg);
    }
  });
}

function statusChange(record, checked) {
  let statusStr = checked === '0' ? '启用' : '禁用';
  let content = checked === '0' ? '启用后可赋给用户，' : '禁用后会影响关联用户，';
  Modal.confirm({
    centered: true,
    title: `请确认是否${statusStr}【${record.name}】`,
    content: createVNode('div', {}, [
      createVNode('span', {
        title: content,
        style: {color: '#FF4D4F'}
      }, content),
      createVNode('span', {style: {color: '#000000'}}, '你还要继续吗？')
    ]),
    onOk() {
      API.offOrOnRole({roleNo: record.roleNo, status: checked}).then(res => {
        if (res.code === '000000') {
          getList();
          message.success(res.msg);
        } else {
          message.error(res.msg);
        }
      });
    },
    onCancel() {
      message.info('取消操作');
    }
  });
}

function edit(type, record) {
  roleEdit.value.openModal(type, record || {});
}

function openModal(record, type) {
  if (type === 'auth') {
    roleAuth.value.openModal(record, {showType: 'apply'});
  } else if (type === 'reCheck') {
    roleAuth.value.openModal(record, {showType: 'approval'});
  } else if (type === 'detail' || type === 'reCheckDetail') {
    roleDetail.value.openModal(record, {showType: type});
  }
}
</script>

<style lang="less" scoped>

</style>