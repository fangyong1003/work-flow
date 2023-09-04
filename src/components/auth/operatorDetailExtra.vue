<!--用户管理-查看-基本信息-->
<template>
  <table class="tableStyle">
    <template v-if="props.isOtherCompany">
      <tr>
        <td>审批中的流程</td>
        <td>
          <!--        <a type="link" @click="openModal('customer')">查看</a>-->
        </td>
        <td>工作流审批人</td>
        <td>
          <!--        <a type="link" @click="openModal('approval')">查看</a>-->
        </td>
      </tr>
    </template>
    <template v-else>
      <tr>
        <td>主/协办业务经理</td>
        <td>
          <!--        <a type="link" @click="openModal('customer')">查看</a>-->
        </td>
        <td>审批中的流程</td>
        <td>
          <!--        <a type="link" @click="openModal('approval')">查看</a>-->
        </td>
      </tr>
      <tr>
        <td>工作流审批人</td>
        <td>
          <!--        <a type="link" @click="openModal('workflow')">查看</a>-->
        </td>
        <td>部门等负责人</td>
        <td>
          <!--        <a @click="openModal('principal')">查看</a>-->
        </td>
      </tr>
    </template>
    <tr>
      <td>消息模板接收人</td>
      <td colspan="3">
        <!--        <a @click="openModal('message')">查看</a>-->
      </td>
    </tr>
  </table>
  <a-modal v-model:visible="visible" :keyboard="false" :maskClosable="false" :width="$store.state.dialogWidth"
           title="查看" @cancel="closeModal">
    <template #footer>
      <a-button key="cancel" @click="closeModal">关闭</a-button>
    </template>
    <a-card :bordered="false">
      <a-table :loading="loading" :data-source="tableInfo.dataSource" :columns="tableInfo.columns"
               :row-class-name="(_record, index) => (index % 2 === 1 ? 'table-striped' : null)" :pagination="false"
               :row-key="record => record.id" :scroll="{x: 'max-content'}">
        <template #bodyCell="{ record, column }">
          <template v-if="operationType === 'customer' && column.dataIndex === 'customerName'">
            <span>{{ record.manageCustomerName }} / {{ record.coOrganiserCustomerName }}</span>
          </template>
        </template>
      </a-table>
    </a-card>
  </a-modal>
</template>

<script setup>
import {reactive, ref} from "vue";
import API from "@/api/operator";
import {message} from "ant-design-vue";

let props = defineProps({record: {type: Object}, isOtherCompany: {type: Boolean, default: false}});
let visible = ref(false);
let loading = ref(false);
let customerColumns = reactive([
  {
    title: '平台客户',
    dataIndex: 'userName',
    key: 'userName'
  },
  {
    title: '主办/协办业务经理',
    dataIndex: 'customerName',
    key: 'customerName'
  }
]);
let approvalColumns = reactive([
  {
    title: '流程类型',
    dataIndex: 'type',
    key: 'type'
  },
  {
    title: '流程名称',
    dataIndex: 'processName',
    key: 'processName'
  },
  {
    title: '申请人',
    dataIndex: 'applyName',
    key: 'applyName'
  },
  {
    title: '当前审批人',
    dataIndex: 'waitName',
    key: 'waitName'
  }
]);
let workflowColumns = reactive([
  {
    title: '流程类型',
    dataIndex: 'type',
    key: 'type'
  },
  {
    title: '流程名称',
    dataIndex: 'processName',
    key: 'processName'
  }
]);
let principalColumns = reactive([
  {
    title: '部门名称',
    dataIndex: 'userName',
    key: 'userName'
  },
  {
    title: '部门负责人',
    dataIndex: 'customerName',
    key: 'customerName'
  },
  {
    title: '分管领导',
    dataIndex: 'customerName',
    key: 'customerName'
  }
]);
let messageColumns = reactive([
  {
    title: '消息模板编号',
    dataIndex: 'nid',
    key: 'nid'
  },
  {
    title: '模板名称',
    dataIndex: 'title',
    key: 'title'
  },
  {
    title: '消息类型',
    dataIndex: 'typeDesc',
    key: 'typeDesc'
  }
]);
let tableInfo = reactive({
  columns: customerColumns,
  dataSource: []
});
let operationType = ref(false);

// eslint-disable-next-line no-unused-vars
function openModal(type) {
  initColumns(type);
  operationType.value = type;
  let params = {companyNo: props.record.companyNo};
  loading.value = true;
  API.queryOperator(params).then(res => {
    loading.value = false;
    if (res.code === '000000') {
      tableInfo.dataSource = res.data.list || [];
    } else {
      message.error(res.msg);
    }
  });
  visible.value = true;
}

function initColumns(type) {
  switch (type) {
    case 'customer':
      tableInfo.columns = customerColumns;
      break;
    case 'approval':
      tableInfo.columns = approvalColumns;
      break;
    case 'workflow':
      tableInfo.columns = workflowColumns;
      break;
    case 'principal':
      tableInfo.columns = principalColumns;
      break;
    case 'message':
      tableInfo.columns = messageColumns;
      break;
    default:
      tableInfo.columns = customerColumns;
  }
}

function closeModal() {
  tableInfo = {
    columns: customerColumns,
    dataSource: []
  };
  visible.value = false;
}
</script>