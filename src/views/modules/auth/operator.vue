<!--用户管理-->
<template>
  <div>
    <a-tabs v-model:activeKey="activeKey" @tabClick="tabClick">
      <a-tab-pane v-for="tab in tabPaneArray" :key="tab.key" :tab="tab.tabName">
        <a-card :bordered="false" class="ant-form-card">
          <a-form :ref="el => setItemRefs(el, tab)" :model="tab.model" layout="inline"
                  :label-col="{style: {width: '75px'}}" labelWrap>
            <a-form-item name="name" label="姓名">
              <a-input v-model:value.trim="tab.model.name" placeholder="请输入"></a-input>
            </a-form-item>
            <a-form-item name="roleName" label="角色名称">
              <a-input v-model:value.trim="tab.model.roleName" placeholder="请输入"></a-input>
            </a-form-item>
            <a-form-item name="organizeName" label="组织名称" v-if="tab.key === '1'">
              <a-input v-model:value.trim="tab.model.organizeName" placeholder="请输入"></a-input>
            </a-form-item>
            <a-form-item noStyle>
              <div class="ant-form-item-btn">
                <a-button type="primary" @click="search">查询</a-button>
                <a-button @click="reset">重置</a-button>
                <a-button type="primary" v-if="hasBtnAuth($route.meta.permissions, 'sys:operator:button:add')"
                          @click="edit('add')">新增
                </a-button>
              </div>
            </a-form-item>
          </a-form>
        </a-card>
        <a-card :bordered="false" class="table-card">
          <a-table :loading="loading" :data-source="tableInfo.dataSource" :columns="tab.columnName"
                   :row-class-name="(_record, index) => (index % 2 === 1 ? 'table-striped' : null)"
                   :row-key="record => record.id" :pagination="false" :scroll="{x: 'max-content'}">
            <template #bodyCell="{ record, column }">
              <template v-if="column.dataIndex === 'roleName'">
                <a v-for="(role, index) in record.sysRoleDTOS" :key="role.id" @click="openModal(role, 'roleDetail')"
                   style="padding-right: 0">{{
                    role.roleName
                  }}<span>{{ index < record.sysRoleDTOS.length - 1 ? ',' : '' }}</span></a>
              </template>
              <template v-if="column.dataIndex === 'status'">
                <span>{{ formatStatus(record.status) }}</span>
              </template>
              <template v-if="column.dataIndex === 'authorizationStatus'">
                <span>{{ formatAuthorizationStatus(record.authorizationStatus) }}</span>
              </template>
            </template>
          </a-table>
          <pagination v-model:current="tableInfo[`page${activeKey}`]" v-model:pageSize="tableInfo.pageSize"
                      :total="tableInfo.total" @pageChange="getList"></pagination>
        </a-card>
      </a-tab-pane>
    </a-tabs>
    <OperatorEdit ref="operatorEdit" @get-list="getList" :isOtherCompany="activeKey === '2'"></OperatorEdit>
    <OperatorEnable ref="operatorEnable" @get-list="getList"></OperatorEnable>
    <OperatorDetail ref="operatorDetail" :isOtherCompany="activeKey === '2'"></OperatorDetail>
    <RoleDetail ref="roleDetail"></RoleDetail>
  </div>
</template>

<script setup>
import {onMounted, reactive, ref, createVNode} from "vue";
import {Modal, message} from 'ant-design-vue';
import API from '@/api/operator';
import OperatorEdit from "@/components/auth/operatorEdit.vue";
import OperatorEnable from "@/components/auth/operatorEnable.vue";
import OperatorDetail from "@/components/auth/operatorDetail.vue";
import RoleDetail from "@/components/auth/roleDetail.vue";
import Pagination from "@/components/common/pagination.vue";
import {hasBtnAuth, formatAuthorizationStatus, formatStatus} from "@/utils";
import ActionButtons from "@/components/common/actionButtons.vue";
import {useRoute} from "vue-router";

let route = useRoute();

let activeKey = ref('1');
let buttons = [
  {
    text: '编辑',
    visible: () => hasBtnAuth(route.meta.permissions, 'sys:operator:button:update'),
    click: (record) => edit('edit', record)
  },
  {
    text: '启用',
    visible: (record) => hasBtnAuth(route.meta.permissions, 'sys:operator:button:on') && record.status === '1' && record.authorizationStatus !== '1',
    click: (record) => openModal(record, 'enable')
  },
  {
    text: '禁用',
    visible: (record) => hasBtnAuth(route.meta.permissions, 'sys:operator:button:off') && record.status === '0' && record.authorizationStatus !== '1',
    click: (record) => openModal(record, 'enable')
  },
  {
    text: '复核',
    visible: (record) => hasBtnAuth(route.meta.permissions, 'sys:operator:button:approval') && record.authorizationStatus === '1',
    click: (record) => openModal(record, 'reCheck')
  },
  {
    text: '重置密码',
    visible: (record) => {
      return hasBtnAuth(route.meta.permissions, 'sys:operator:button:reset') && activeKey.value === '1' && record.status === '0' && record.authorizationStatus === '2';
    },
    click: (record) => resetPwd(record)
  },
  {
    text: '查看',
    visible: () => hasBtnAuth(route.meta.permissions, 'sys:operator:button:view'),
    click: (record) => openModal(record, 'detail')
  }
];
let queryFormRefs = ref({});
let operatorColumns = reactive([
  {
    title: '序号',
    key: 'index',
    width: 60,
    customRender: ({index}) => {
      return `${index + 1}`;
    }
  },
  {
    title: '姓名',
    dataIndex: 'name',
    key: 'name'
  },
  {
    title: '手机号',
    dataIndex: 'mobile',
    key: 'mobile'
  },
  {
    title: '邮箱',
    dataIndex: 'email',
    key: 'email'
  },
  {
    title: '组织名称',
    dataIndex: 'organizeName',
    key: 'organizeName'
  },
  {
    title: '岗位',
    dataIndex: 'jobTitle',
    key: 'jobTitle'
  },
  {
    title: '角色',
    dataIndex: 'roleName',
    key: 'roleName',
    ellipsis: true
  },
  {
    title: '更新时间',
    dataIndex: 'updateTime',
    key: 'updateTime'
  },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status'
  },
  {
    title: '审核状态',
    dataIndex: 'authorizationStatus',
    key: 'authorizationStatus'
  },
  {
    title: '操作',
    dataIndex: 'operation',
    key: 'operation',
    fixed: 'right',
    width: 200,
    customRender: ({record, index}) => {
      return createVNode(ActionButtons, {
        buttons: buttons,
        record: record,
        index: index
      });
    }
  }
]);
let otherOperatorColumns = reactive([
  {
    title: '序号',
    key: 'index',
    width: 60,
    customRender: ({index}) => {
      return `${index + 1}`;
    }
  },
  {
    title: '公司名称',
    dataIndex: 'companyName',
    key: 'companyName'
  },
  {
    title: '姓名',
    dataIndex: 'name',
    key: 'name'
  },
  {
    title: '手机号',
    dataIndex: 'mobile',
    key: 'mobile'
  },
  {
    title: '角色',
    dataIndex: 'roleName',
    key: 'roleName',
    ellipsis: true
  },
  {
    title: '更新时间',
    dataIndex: 'updateTime',
    key: 'updateTime'
  },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status'
  },
  {
    title: '审核状态',
    dataIndex: 'authorizationStatus',
    key: 'authorizationStatus'
  },
  {
    title: '操作',
    dataIndex: 'operation',
    key: 'operation',
    fixed: 'right',
    width: 150,
    customRender: ({record, index}) => {
      return createVNode(ActionButtons, {
        buttons: buttons,
        record: record,
        index: index
      });
    }
  }
]);
let tableInfo = reactive({
  dataSource: [],
  total: 0,
  pageSize: 10,
  page1: 1,
  page2: 1,
  queryForm1: {
    name: '',
    roleName: '',
    organizeName: ''
  },
  queryForm2: {
    name: '',
    roleName: ''
  }
});
let tabPaneArray = reactive([
  {key: '1', tabName: '本司员工', columnName: operatorColumns, model: tableInfo.queryForm1},
  {key: '2', tabName: '其他公司', columnName: otherOperatorColumns, model: tableInfo.queryForm2}
]);
let loading = ref(false);
let operatorEdit = ref();
let operatorEnable = ref();
let operatorDetail = ref();
let roleDetail = ref();

onMounted(() => {
  getList();
});

function tabClick(targetKey) {
  activeKey.value = targetKey;
  tableInfo.total = 0;
  tableInfo.dataSource = [];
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
  let method = activeKey.value === '1' ? 'getOperatorList' : 'getOtherOperatorList';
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

function getDetail(record) {
  let method = activeKey.value === '1' ? 'getOperatorView' : 'getOtherOperatorView';
  let params = {operatorNo: record.operatorNo};
  if (activeKey.value === '2') {
    params.companyNo = record.companyNo;
  }
  return API[method](params).then(res => {
    if (res.code === '000000') {
      return res.data;
    } else {
      message.error(res.msg);
    }
  });
}

function edit(type, record) {
  if (type === 'add') {
    operatorEdit.value.openModal(type);
  } else {
    getDetail(record).then(detail => {
      if (detail) {
        operatorEdit.value.openModal(type, detail);
      }
    });
  }
}

function openModal(record, type) {
  if (type === 'roleDetail') {
    roleDetail.value.openModal(record, {showType: 'detail'});
  } else {
    getDetail(record).then(detail => {
      if (detail) {
        if (type === 'enable' || type === 'reCheck') {
          operatorEnable.value.openModal(detail, {
            showType: type === 'enable' ? 'apply' : 'approval',
            isOtherCompany: activeKey.value === '2'
          });
        } else if (type === 'detail') {
          operatorDetail.value.openModal(detail);
        }
      }
    });
  }
}

function resetPwd(record) {
  Modal.confirm({
    centered: true,
    title: `请确认是否重置【${record.name}】的登录密码`,
    okText: '继续',
    content: createVNode('div', {}, [
      createVNode('span', {
        title: '重置后原有密码失效',
        style: {color: '#FF4D4F'}
      }, '重置后原有密码失效？'),
      createVNode('span', {style: {color: '#000000'}}, '你还要继续吗？')
    ]),
    onOk() {
      API.resetOperatorPwd({operatorNo: record.operatorNo}).then(res => {
        if (res.code === '000000') {
          message.success(`密码重置成功`);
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
</script>

<style lang="less" scoped>


</style>