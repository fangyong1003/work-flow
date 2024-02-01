<!--创建流程-->
<template>
  <div>
    <template v-if="toggle === 1">
      <a-card :bordered="false" class="ant-form-card">
        <a-form ref="queryFormRef" :model="tableInfo.queryForm" layout="inline"
                :label-col="{style: {width: '75px'}}" labelWrap>
          <a-form-item name="processName" label="流程名称">
            <a-input v-model:value.trim="tableInfo.queryForm.processName" placeholder="请输入"></a-input>
          </a-form-item>
          <a-form-item name="status" label="状态">
            <a-select v-model:value="tableInfo.queryForm.status" placeholder="请选择"
                      :options="statusOptions"></a-select>
          </a-form-item>
          <a-form-item name="assignee" label="审批人">
            <a-select v-model:value="tableInfo.queryForm.assignee" placeholder="请选择" allow-clear
                      :options="operatorOption"
                      :filter-option="true" option-filter-prop="name"
                      :field-names="{ label: 'name', value: 'operatorNo' }"></a-select>
          </a-form-item>
          <a-form-item name="assignGroup" label="审批角色" v-show="expand">
            <a-select v-model:value="tableInfo.queryForm.assignGroup" placeholder="请选择" allow-clear
                      :options="roleOption"
                      show-search :field-names="{ label: 'name', value: 'roleNo' }"
                      :filter-option="true" option-filter-prop="name"/>
          </a-form-item>
          <a-form-item noStyle>
            <div class="ant-form-item-btn">
              <a @click="expand = !expand" class="ant-form-advanced-search">
                <span class="desc">高级</span>
                <UpOutlined v-if="expand"/>
                <DownOutlined v-else/>
              </a>
              <a-button type="primary" @click="search">查询</a-button>
              <a-button @click="reset">重置</a-button>
              <a-button type="primary" v-if="hasBtnAuth($route.meta.permissions, 'workflow:manage:add')"
                        @click="edit('add')">新增
              </a-button>
            </div>
          </a-form-item>
        </a-form>
      </a-card>
      <a-card :bordered="false" class="table-card">
        <a-table :loading="loading" :data-source="tableInfo.dataSource" :columns="columns"
                 :row-class-name="(_record, index) => (index % 2 === 1 ? 'table-striped' : null)"
                 :row-key="record => record.id" :pagination="false" :scroll="{x: 'max-content'}">
          <template #bodyCell="{ record, column }">
            <template v-if="column.dataIndex === 'status'">
              <span>{{ formatStatus(record.status) }}</span>
            </template>
          </template>
        </a-table>
        <pagination v-model:current="tableInfo.pageNum" v-model:pageSize="tableInfo.pageSize"
                    :total="tableInfo.total" @pageChange="getList"></pagination>
      </a-card>
    </template>
    <workflow-apply-edit ref="workflowApplyEditRef" @get-list="getList" :roleOption="roleOption"/>
    <workflow-config :visible="toggle === 2" :record="currentSelectRecord" @go-back="isQuery => goBack(isQuery)"/>
    <workflow-approval :visible="toggle === 3" :record="currentSelectRecord" :workflowDetail="workflowDetail"
                       @go-back="isQuery => goBack(isQuery)"/>
    <workflow-detail :visible="toggle === 4" :record="currentSelectRecord" :workflowDetail="workflowDetail"
                     @go-back="isQuery => goBack(isQuery)"/>
  </div>
</template>

<script setup>
import {onMounted, reactive, ref, createVNode} from "vue";
import {message} from 'ant-design-vue';
import {DownOutlined, UpOutlined} from '@ant-design/icons-vue';
import {useRoute} from "vue-router";
import {hasBtnAuth} from "@/utils";
import API from '@/api/workflow';
import UserAPI from "@/api/user";
import Pagination from "@/components/common/pagination.vue";
import ActionButtons from "@/components/common/actionButtons.vue";
import WorkflowApplyEdit from "@/components/workflow/workflowApplyEdit.vue";
import WorkflowConfig from "@/views/modules/workflow/workflowConfig.vue";
import WorkflowDetail from "@/components/workflow/workflowDetail.vue";
import WorkflowApproval from "@/components/workflow/workflowApproval.vue";

let route = useRoute();
//1-流程创建，2-流程配置，3-上/下线审核，4-流程查看
let toggle = ref(1);
let queryFormRef = ref();
let expand = ref(false);
let buttons = [
  {
    text: '编辑',
    visible: (record) => hasBtnAuth(route.meta.permissions, 'workflow:manage:basic') && record.status !== 'on_pend' && record.status !== 'off_pend',
    click: (record) => edit('edit', record)
  },
  {
    text: '流程配置',
    visible: (record) => hasBtnAuth(route.meta.permissions, 'workflow:manage:detail') && record.status !== 'on_pend' && record.status !== 'off_pend',
    click: (record) => openModal(record, 'config')
  },
  {
    text: '审核',
    visible: (record) => hasBtnAuth(route.meta.permissions, 'workflow:manage:review') && (record.status === 'on_pend' || record.status === 'off_pend'),
    click: (record) => openModal(record, 'reCheck')
  },
  {
    text: '查看',
    visible: (record) => hasBtnAuth(route.meta.permissions, 'workflow:manage:view') && record.status !== 'draft',
    click: (record) => openModal(record, 'detail')
  }
];
let columns = [
  {
    title: '流程名称',
    dataIndex: 'processName',
    key: 'processName'
  },
  {
    title: '流程编码',
    dataIndex: 'processKey',
    key: 'processKey'
  },
  {
    title: '创建人',
    dataIndex: 'addUser',
    key: 'addUser'
  },
  {
    title: '创建时间',
    dataIndex: 'addTime',
    key: 'addTime'
  },
  {
    title: '更新时间',
    dataIndex: 'updateTime',
    key: 'updateTime'
  },
  {
    title: '版本号',
    dataIndex: 'version',
    key: 'version'
  },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status'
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
];
let tableInfo = reactive({
  dataSource: [],
  total: 0,
  pageSize: 10,
  pageNum: 1,
  queryForm: {processName: '', status: '', assignee: undefined, assignGroup: undefined}
});
let statusOptions = [
  {label: '全部', value: ''},
  {label: '草稿', value: 'draft'},
  {label: '上线审核', value: 'on_pend'},
  {label: '下线审核', value: 'off_pend'},
  {label: '已上线', value: 'online'},
  {label: '已下线', value: 'offline'}
];
let loading = ref(false);
let workflowApplyEditRef = ref();
let currentSelectRecord = ref({});
let workflowDetail = ref({});
let roleOption = ref([]);
let operatorOption = ref([]);

onMounted(() => {
  getList();
  getRoles();
  getOperators();
});

function getRoles() {
  let userInfo = JSON.parse(window.localStorage.getItem('loginUserMsg'));
  UserAPI.getAllRoleList({companyNo: userInfo.companyNo, roleName: '', roleStatus: ''}).then(res => {
    if (res.code === '000000') {
      roleOption.value = res.data || [];
    } else {
      roleOption.value = [];
      message.error(res.msg);
    }
  });
}

function getOperators() {
  let userInfo = JSON.parse(window.localStorage.getItem('loginUserMsg'));
  UserAPI.getAllOperatorList({companyNo: userInfo.companyNo, name: ''}).then(res => {
    if (res.code === '000000') {
      operatorOption.value = res.data || [];
    } else {
      operatorOption.value = [];
    }
  });
}

function search() {
  tableInfo.pageNum = 1;
  getList();
}

function reset() {
  queryFormRef.value.resetFields();
  tableInfo.queryForm = {processName: '', status: '', assignee: undefined, assignGroup: undefined};
  getList();
}

function getList() {
  loading.value = true;
  let params = Object.assign({
    pageNum: tableInfo.pageNum,
    pageSize: tableInfo.pageSize
  }, tableInfo.queryForm);
  API.workflowDefinitionList(params).then((res) => {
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

function edit(type, record) {
  if (type === 'add') {
    workflowApplyEditRef.value.openModal(type, record || {});
  } else {
    getDetail(record).then(detail => {
      if (detail) {
        workflowApplyEditRef.value.openModal(type, detail);
      }
    });
  }
}

function getDetail(record) {
  return API.getWorkflowDefinitionEdit({id: record.id}).then(res => {
    if (res.code === '000000') {
      return res.data;
    } else {
      message.error(res.msg);
    }
  });
}

function openModal(record, type) {
  currentSelectRecord.value = record;
  //1-流程创建，2-流程配置，3-上/下线审核，4-流程查看
  if (type === 'config') {
    toggle.value = 2;
  } else {
    getWorkflowModel(record, type).then(detail => {
      if (detail) {
        workflowDetail.value = detail;
        if (type === 'reCheck') {
          toggle.value = 3;
        } else if (type === 'detail') {
          toggle.value = 4;
        }
      }
    });
  }
}

function getWorkflowModel(record, type) {
  let method = type === 'reCheck' ? 'getWorkflowDefinitionEdit' : 'getWorkflowDefinitionModel';
  return API[method]({id: record.id}).then(res => {
    if (res.code === '000000') {
      return res.data;
    } else {
      message.error(res.msg);
    }
  });
}

function goBack(isQuery) {
  toggle.value = 1;
  if (isQuery) {
    getList();
  }
}

function formatStatus(status) {
  switch (status) {
    case 'draft':
      return '草稿';
    case 'on_pend':
      return '上线审核';
    case 'off_pend':
      return '下线审核';
    case 'online':
      return '已上线';
    case 'offline':
      return '已下线';
    default:
      return status;
  }
}
</script>

<style lang="less" scoped>

</style>