<!--工作流-查看-版本记录-->
<template>
  <div class="history">
    <a-card :bordered="false" class="table-card" v-if="toggle === 1">
      <a-table :loading="loading" :data-source="tableInfo.dataSource" :columns="columns"
               :row-key="record => record.id" :pagination="false" :scroll="{x: 'max-content'}">
        <template #bodyCell="{ record, column }">
          <template v-if="column.dataIndex === 'applyRemark'">
            <span v-html="record.applyRemark"></span>
          </template>
          <template v-if="column.dataIndex === 'approvalResult'">
            <span>{{ formatApprovalResult(record.approvalResult) }}</span>
          </template>
          <template v-if="column.dataIndex === 'operation'">
            <a @click="openModal(record, 'detail')">查看</a>
          </template>
        </template>
      </a-table>
      <pagination v-model:current="tableInfo.pageNum" v-model:pageSize="tableInfo.pageSize"
                  :total="tableInfo.total" @pageChange="getList"></pagination>
    </a-card>
    <workflow-detail-version v-if="toggle === 2" :record="currentSelectRecord" :workflowDetail="workflowDetail"
                             showType="history" @go-back="isQuery => goBack(isQuery)"/>
  </div>
</template>

<script setup>
import {reactive, ref} from "vue";
import API from "@/api/workflow";
import {message} from "ant-design-vue";
import Pagination from "@/components/common/pagination.vue";
import WorkflowDetailVersion from "@/components/workflow/workflowDetailVersion.vue";

let props = defineProps({record: {type: Object}});
//1-版本记录，2-版本记录查看
let toggle = ref(1);
let loading = ref(false);
let tableInfo = reactive({
  dataSource: [],
  total: 0,
  pageSize: 10,
  pageNum: 1
});
let columns = [
  {
    title: '版本号',
    dataIndex: 'version',
    key: 'version'
  },
  {
    title: '流程名称',
    dataIndex: 'processName',
    key: 'processName'
  },
  {
    title: '申请说明',
    dataIndex: 'applyRemark',
    key: 'applyRemark'
  },
  {
    title: '更新人',
    dataIndex: 'applicant',
    key: 'applicant'
  },
  {
    title: '审批人',
    dataIndex: 'approver',
    key: 'approver'
  },
  {
    title: '审批结果',
    dataIndex: 'approvalResult',
    key: 'approvalResult'
  },
  {
    title: '上线时间',
    dataIndex: 'approvalTime',
    key: 'approvalTime'
  },
  {
    title: '操作',
    dataIndex: 'operation',
    key: 'operation',
    fixed: 'right',
    width: 100
  }
];
let currentSelectRecord = ref({});
let workflowDetail = ref({});

function getList() {
  loading.value = true;
  let params = {
    id: props.record.id,
    pageNum: tableInfo.pageNum,
    pageSize: tableInfo.pageSize
  };
  API.workflowDefinitionHistoryList(params).then((res) => {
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

function openModal(record, type) {
  currentSelectRecord.value = record;
  if (type === 'detail') {
    API.getWorkflowDefinitionHistory({id: props.record.id, historyId: record.historyId}).then(res => {
      if (res.code === '000000') {
        workflowDetail.value = res.data || {};
        toggle.value = 2;
      } else {
        message.error(res.msg);
      }
    });
  }
}

function goBack(isQuery) {
  toggle.value = 1;
  if (isQuery) {
    getList();
  }
}

function formatApprovalResult(approvalResult) {
  switch (approvalResult) {
    case 'pass':
      return '通过';
    case 'reject':
      return '不通过';
    default:
      return approvalResult;
  }
}

defineExpose({getList});
</script>

<style scoped lang="less">
.history {
  height: 100%;
  background: #f0f2f5;
  overflow: auto;
}
</style>