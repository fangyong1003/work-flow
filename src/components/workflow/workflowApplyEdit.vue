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
              <a-input v-model:value.trim="editForm.processName" placeholder="请输入"></a-input>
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
              <a-select v-model:value="editForm.limitGroups" placeholder="请选择" :options="roleOption" show-search
                        :field-names="{ label: 'name', value: 'roleNo' }" mode="multiple"
                        :filter-option="true" option-filter-prop="name"/>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
      <a-row>
        <a-col :span="12" style="margin-bottom: 20px">
          <a-button type="primary" @click="addVariable">新增变量</a-button>
        </a-col>
        <a-col :span="24" style="margin-bottom: 20px">
          <a-table bordered :data-source="dataSource" :columns="columns"
                   :scroll="{x: 'max-content'}" :pagination="false"
                   v-if="dataSource.length > 0">
            <template #bodyCell="{ record, column, index }">
              <template v-if="column.dataIndex === 'name'">
                <a-input size="small" v-model:value="record.name" placeholder="请输入" :key="column.dataIndex+index"/>
              </template>
              <template v-if="column.dataIndex === 'code'">
                <a-input size="small" v-model:value="record.code" placeholder="请输入" :key="column.dataIndex+index"/>
              </template>
              <template v-if="column.dataIndex === 'type'">
                <a-select v-model:value="record.type" placeholder="请选择" allow-clear size="small"
                          :key="column.dataIndex+index">
                  <a-select-option value="1">数字</a-select-option>
                  <a-select-option value="2">字符串</a-select-option>
                </a-select>
              </template>
              <template v-else-if="column.dataIndex === 'operation'">
                <a @click="deleteTableCell(index)">删除</a>
              </template>
            </template>
          </a-table>
        </a-col>
      </a-row>
    </a-card>
  </a-modal>
</template>

<script setup>
import {nextTick, reactive, ref} from "vue";
import {message} from 'ant-design-vue';
import API from '@/api/workflow';
import UserAPI from "@/api/user";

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
let roleOption = ref([]);
let columns = [
  {
    title: '变量名称',
    dataIndex: 'name',
    key: 'name',
    width: 218
  },
  {
    title: '变量编码',
    dataIndex: 'code',
    key: 'code',
    width: 218
  },
  {
    title: '变量类型',
    dataIndex: 'type',
    key: 'type',
    width: 218
  },
  {
    title: '操作',
    dataIndex: 'operation',
    key: 'operation',
    fixed: 'right',
    align: 'center',
    width: 218
  }
];
let dataSource = ref([]);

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
  getRoles();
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

function getRoles() {
  UserAPI.getAllRoleList().then(res => {
    if (res.code === '000000') {
      roleOption.value = res.data || [];
    } else {
      roleOption.value = [];
      message.error(res.msg);
    }
  });
}

function limitChange(event) {
  if (!event.target.checked) {
    editForm.value.limitGroups = [];
  }
}

function addVariable() {
  dataSource.value.push({name: '', code: '', type: ''});
}

function deleteTableCell(index) {
  dataSource.value.splice(index, 1);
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

:deep(.ant-table) {
  .ant-table-thead > tr > th {
    line-height: 20px;
    padding: 8px 10px;
    font-family: @font-family-Medium;
    background: #F6FAFD;

    &::before {
      background-color: unset !important;
    }
  }

  .ant-table-tbody > tr > td {
    line-height: 36px;
    padding: 0 10px;

    &.ant-table-cell-fix-right {
      padding-right: 10px;
    }

    .ant-input {
      padding: 0;
      border: none;
    }

    .ant-select {
      width: 100%;

      .ant-select-selector {
        border: none;
      }
    }
  }

  .ant-table-cell {
    a:not(:last-child) {
      padding-right: 16px;
    }
  }
}
</style>