<!--创建流程-新增/编辑-->
<template>
  <a-modal v-model:visible="visible" :keyboard="false" :maskClosable="false" :width="$store.state.dialogWidth"
           :title="modalType === 'add' ? '新增流程' : '编辑流程'" :confirmLoading="confirmLoading"
           @ok="submit" @cancel="closeModal">
    <a-card :bordered="false">
      <a-form ref="editFormRef" :model="editForm" :rules="rules" :label-col="{style: {width: $store.state.labelWidth}}"
              labelWrap>
        <a-row>
          <a-col :span="12">
            <a-form-item name="processName" label="流程名称">
              <a-input v-model:value.trim="editForm.processName" placeholder="请输入" :maxlength="20"></a-input>
            </a-form-item>
          </a-col>
          <a-col :span="12" class="rightCol">
            <a-form-item name="processKey" label="模板编码">
              <a-input v-model:value.trim="editForm.processKey" placeholder="请输入"
                       :disabled="modalType !== 'add'"></a-input>
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item name="remark" label="流程说明">
              <a-input v-model:value.trim="editForm.remark" placeholder="请输入"></a-input>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item name="limit" class="ant-form-item-checkbox">
              <a-checkbox v-model:checked="editForm.limit" @change="limitChange">部分人员可发起</a-checkbox>
            </a-form-item>
          </a-col>
          <a-col :span="24" v-if="editForm.limit">
            <a-form-item name="limitGroups" label="请选择可发起角色">
              <a-select v-model:value="editForm.limitGroups" placeholder="请选择" :options="props.roleOption"
                        show-search :field-names="{ label: 'name', value: 'roleNo' }" mode="multiple"
                        :filter-option="true" option-filter-prop="name"/>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
      <a-row>
        <a-col :span="12" :style="{marginBottom: dataSource?.length > 0 ? '20px' : ''}">
          <a-button type="primary" @click="addVariable()">新增变量</a-button>
        </a-col>
        <a-col :span="24" style="margin-bottom: 20px">
          <a-table bordered :data-source="dataSource" :columns="columns"
                   :scroll="{x: 'max-content'}" :pagination="false"
                   :row-key="record => record.code"
                   v-if="dataSource?.length > 0" class="ant-table-detail">
            <template #bodyCell="{ record, column, index }">
              <template v-if="column.dataIndex === 'source'">
                <span>{{ record.source ? (record.source === 'biz' ? '业务数据' : '人工审批填写') : '' }}</span>
              </template>
              <template v-if="column.dataIndex === 'type'">
                <span>{{ formatType(record.type) }}</span>
              </template>
              <template v-if="column.dataIndex === 'mandatory'">
                <span>{{ record.source === 'user' ? (record.mandatory ? '必填' : '非必填') : '' }}</span>
              </template>
              <template v-if="column.dataIndex === 'allowValues'">
                <span>{{ record.allowValues?.join(',') }}</span>
              </template>
              <template v-else-if="column.dataIndex === 'operation'">
                <a @click="addVariable(record, index)">编辑</a>
                <a @click="deleteVariables(index)" v-if="!record.used">删除</a>
              </template>
            </template>
          </a-table>
        </a-col>
      </a-row>
    </a-card>
    <variables-add ref="variablesRef" @refresh-message="item => refreshMessage(item)"/>
  </a-modal>
</template>

<script setup>
import {nextTick, reactive, ref} from "vue";
import {message} from 'ant-design-vue';
import API from '@/api/workflow';
import VariablesAdd from "@/components/workflow/variablesAdd.vue";

let props = defineProps({roleOption: {type: Array, default: []}});
let emit = defineEmits(['getList']);
let visible = ref(false);
let modalType = ref('add');
let record = ref({});
let confirmLoading = ref(false);
let editFormRef = ref();
let rules = reactive({
  processName: [{required: true, message: '必填项'}],
  processKey: [{required: true, message: '必填项'}],
  remark: [{required: true, message: '必填项'}],
  limitGroups: [{required: true, message: '必填项'}]
});
let editForm = ref({
  processName: '',
  processKey: '',
  remark: '',
  limit: false,
  limitGroups: []
});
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
  },
  {
    title: '操作',
    dataIndex: 'operation',
    key: 'operation',
    fixed: 'right',
    align: 'center',
    width: 100
  }
];
let dataSource = ref([]);
let variablesRef = ref();
let currentVariable = ref({});
let currentVariableIndex = ref();

function openModal(type, detail) {
  modalType.value = type;
  record.value = detail;
  visible.value = true;
  if (type === 'edit') {
    nextTick(() => {
      editForm.value = {
        processName: detail.processName,
        processKey: detail.processKey,
        remark: detail.remark,
        limit: detail.limit,
        limitGroups: detail.limitGroups || []
      };
      dataSource.value = detail.variables;
    });
  }
}

function closeModal() {
  editFormRef.value.resetFields();
  confirmLoading.value = false;
  dataSource.value = [];
  visible.value = false;
}

function submit() {
  let params = Object.assign({}, editForm.value);
  params.variables = dataSource.value;
  editFormRef.value.validate().then(() => {
    confirmLoading.value = true;
    let method = modalType.value === 'add' ? 'workflowDefinitionAdd' : 'workflowDefinitionUpdate';
    if (modalType.value !== 'add') {
      params.id = record.value.id;
    }
    API[method](params).then((res) => {
      confirmLoading.value = false;
      if (res.code === '000000') {
        closeModal();
        emit('getList');
        message.success(res.msg);
      } else {
        message.error(res.msg);
      }
    });
  }).catch(err => {
    console.log('error', err);
  });
}

function limitChange(event) {
  if (!event.target.checked) {
    editForm.value.limitGroups = [];
  }
}

function addVariable(record = {}, index) {
  currentVariable.value = record;
  currentVariableIndex.value = index;
  variablesRef.value.openModal(record);
}

function deleteVariables(index) {
  dataSource.value.splice(index, 1);
}

function refreshMessage(item) {
  let variable = {
    source: item.source,
    name: item.name,
    code: item.code,
    mandatory: item.mandatory,
    type: item.type,
    visible: item.visible,
    allowValues: [],
    used: currentVariable.value.used
  };
  if (item.type === 'file') {
    variable.allowValues = item.allowValues;
  } else if (item.type === 'dropbox' || item.type === 'multiselect' || item.type === 'radiobutton' || item.type === 'checkbox') {
    item.allowValues.forEach(item => {
      variable.allowValues.push(item.allowValue);
    });
  }
  if (currentVariableIndex.value !== undefined) {
    dataSource.value.splice(currentVariableIndex.value, 1, variable);
  } else {
    dataSource.value.push(variable);
  }
}

function formatType(type) {
  switch (type) {
    case 'text':
      return '文本';
    case 'num':
      return '数值';
    case 'file':
      return '附件';
    case 'dropbox':
      return '下拉单选框';
    case 'multiselect':
      return '下拉多选框';
    case 'radiobutton':
      return '单选按钮';
    case 'checkbox':
      return '复选框';
    case 'employee':
      return '选择员工';
    default:
      return type;
  }
}

defineExpose({
  openModal
});
</script>

<style scoped lang="less">
.ant-form-item-checkbox {
  margin-left: 140px;

  :deep(.ant-form-item-control-input) {
    min-height: 20px;
    height: 20px;
  }
}

:deep(.ant-table:not(.ant-table-bordered)) {
  .ant-table-thead > tr > th {
    border-bottom: none;
  }
}
</style>