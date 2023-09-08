<!--流程节点-人工审批-选择变量字段-->
<template>
  <a-modal v-model:visible="visible" :keyboard="false" :maskClosable="false" :width="$store.state.dialogWidth"
           title="添加变量字段" :confirmLoading="confirmLoading" @ok="submit" @cancel="closeModal"
           class="ant-modal-min">
    <a-card :bordered="false">
      <a-table :data-source="dataSource" :columns="columns"
               :scroll="{x: 'max-content'}" :pagination="false"
               :row-key="record => record.code"
               :row-selection="{ selectedRowKeys: currentSelectedRowKeys, onChange: onSelectChange }"
               class="table-no-page">
        <template #bodyCell="{ record, column, index }">
          <template v-if="column.dataIndex === 'source'">
            <span>{{ record.source ? (record.source === 'biz' ? '业务数据' : '人工审批填写') : '' }}</span>
          </template>
          <template v-if="column.dataIndex === 'type'">
            <span>{{ props.formatTypes(record.type) }}</span>
          </template>
          <template v-if="column.dataIndex === 'mandatory'">
            <span>{{ record.source === 'user' ? (record.mandatory ? '必填' : '非必填') : '' }}</span>
          </template>
          <template v-if="column.dataIndex === 'allowValues'">
            <span>{{ record.allowValues?.join(',') }}</span>
          </template>
        </template>
      </a-table>
    </a-card>
  </a-modal>
</template>

<script setup>
import {computed, ref} from "vue";

let emit = defineEmits(['refreshMessage']);
let props = defineProps({formatTypes: {type: Function}, globalVariables: {type: Array, default: () => []}});
let visible = ref(false);
let confirmLoading = ref(false);
let columns = [
  {
    title: '变量来源',
    dataIndex: 'source',
    key: 'source'
  },
  {
    title: '变量名称',
    dataIndex: 'name',
    key: 'name'
  },
  {
    title: '变量编码',
    dataIndex: 'code',
    key: 'code'
  },
  {
    title: '变量类型',
    dataIndex: 'type',
    key: 'type'
  },
  {
    title: '是否必填',
    dataIndex: 'mandatory',
    key: 'mandatory'
  },
  {
    title: '变量选项',
    dataIndex: 'allowValues',
    key: 'allowValues'
  }
];
let currentSelectedRowKeys = ref([]);
let currentSelectedRows = ref([]);
let dataSource = ref([]);

let variables = computed(() => {
  return props.globalVariables.filter(item => item.source === 'user');
});

function openModal(detail) {
  debugger
  visible.value = true;
  dataSource.value = variables.value;
  if (detail && detail.length > 0) {
    detail.forEach(item => {
      currentSelectedRowKeys.value.push(item.code);
    });
    currentSelectedRows.value = detail;
  }
}

function closeModal() {
  confirmLoading.value = false;
  dataSource.value = [];
  currentSelectedRowKeys.value = [];
  currentSelectedRows.value = [];
  visible.value = false;
}

function submit() {
  emit('refreshMessage', currentSelectedRows.value);
  closeModal();
}

function onSelectChange(selectedRowKeys, selectedRows) {
  console.log(selectedRowKeys, selectedRows);
  currentSelectedRowKeys.value = selectedRowKeys;
  currentSelectedRows.value = selectedRows;
}

defineExpose({
  openModal
});
</script>

<style scoped lang="less">
.ant-modal-min {
  .customer-checkbox {
    position: absolute;
    padding-top: 6px;
    padding-left: 16px;
    width: 80px;
  }

  .customer-anticon {
    position: absolute;
    line-height: 36px;
    padding-left: 16px;
    color: #595959;
  }
}

.customer-form-item {
  :deep(.ant-form-item) {
    .ant-form-item-control:first-child:not([class^='ant-col-']):not([class*=' ant-col-']) {
      margin-left: 110px;
    }
  }
}
</style>