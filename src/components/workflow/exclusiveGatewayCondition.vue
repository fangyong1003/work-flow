<!--排他网关/相容网关-条件配置-->
<template>
  <a-modal v-model:visible="visible" :keyboard="false" :maskClosable="false" :width="$store.state.dialogWidth"
           title="条件配置" :confirmLoading="confirmLoading" @ok="submit" @cancel="closeModal">
    <a-card :bordered="false">
      <a-form ref="editFormRef" :model="editForm" :rules="rules" :label-col="{style: {width: '110px'}}" labelWrap>
        <a-row>
          <a-col :span="12">
            <a-form-item name="flowName" label="连接线上文案">
              <a-input v-model:value.trim="editForm.flowName" placeholder="请输入"
                       :disabled="props.showType === 'detail'"></a-input>
            </a-form-item>
          </a-col>
          <a-col :span="12" class="custom-form-item">
            <a-form-item name="defaultFlow" label="默认顺序流">
              <a-switch v-model:checked="editForm.defaultFlow" :disabled="props.showType === 'detail'"/>
              <a-button type="primary" @click="addCondition" style="float: right" v-if="props.showType !== 'detail'">
                添加条件
              </a-button>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
      <a-row style="margin-bottom: 20px">
        <a-col :span="24" v-for="(condition, firstIndex) in conditions" :key="firstIndex">
          <div style="padding: 10px 0;text-align: center" v-if="firstIndex > 0">或</div>
          <a-table bordered :data-source="condition" :columns="columns"
                   :scroll="{x: 'max-content'}" :pagination="false"
                   v-if="conditions.length > 0" :show-header="firstIndex === 0"
                   class="ant-table-detail">
            <template #bodyCell="{ record, column, index }">
              <template v-if="column.dataIndex === 'variableCode'">
                <a-select v-model:value="record.variableCode" placeholder="请选择" allow-clear size="small"
                          :field-names="{ label: 'name', value: 'code' }"
                          :options="props.globalVariables"
                          :key="column.dataIndex+index"
                          @change="(value, option) => variableCodeChange(value, option, index, firstIndex)"
                          :disabled="props.showType === 'detail'"></a-select>
              </template>
              <template v-if="column.dataIndex === 'logic'">
                <a-select v-model:value="record.logic" placeholder="请选择" allow-clear size="small"
                          :key="column.dataIndex+index" :disabled="props.showType === 'detail'">
                  <template v-if="record.variableType === 'num'">
                    <a-select-option value="gt">&gt</a-select-option>
                    <a-select-option value="lt">&lt</a-select-option>
                    <a-select-option value="eq">=</a-select-option>
                    <a-select-option value="ne">!=</a-select-option>
                    <a-select-option value="gte">&gt=</a-select-option>
                    <a-select-option value="lte">&lt=</a-select-option>
                  </template>
                  <template v-else>
                    <a-select-option value="c">包含</a-select-option>
                    <a-select-option value="nc">不包含</a-select-option>
                    <a-select-option value="eq">等于</a-select-option>
                    <a-select-option value="ne">不等于</a-select-option>
                  </template>
                </a-select>
              </template>
              <template v-if="column.dataIndex === 'checkValue'">
                <a-input size="small" v-model:value="record.checkValue" placeholder="请输入"
                         :key="column.dataIndex+index" :disabled="props.showType === 'detail'"/>
              </template>
              <template v-if="column.dataIndex === 'operation' && props.showType !== 'detail'">
                <a @click="addSubCondition(condition)">添加</a>
                <a @click="deleteCondition(condition, index, firstIndex)">删除</a>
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
import {message} from "ant-design-vue";

let props = defineProps({globalVariables: {type: Array, default: []}, showType: {type: String, default: 'apply'}});
let emit = defineEmits(['refreshCondition']);
let visible = ref(false);
let confirmLoading = ref(false);
let editFormRef = ref();
let rules = reactive({
  flowName: [{required: true, message: '必填项'}],
  defaultFlow: [{required: true, message: '必填项'}]
});
let editForm = ref({
  flowName: '',
  defaultFlow: false
});
let columns = [
  {
    title: '条件变量字段',
    dataIndex: 'variableCode',
    key: 'variableCode',
    width: 218
  },
  {
    title: '运算符',
    dataIndex: 'logic',
    key: 'logic',
    width: 218
  },
  {
    title: '阈值',
    dataIndex: 'checkValue',
    key: 'checkValue',
    width: 218
  },
  {
    title: '操作',
    dataIndex: 'operation',
    key: 'operation',
    fixed: 'right',
    width: 218
  }
];
let conditions = ref([]);

function openModal(elementDetail) {
  visible.value = true;
  columns = [
    {
      title: '条件变量字段',
      dataIndex: 'variableCode',
      key: 'variableCode',
      width: 218
    },
    {
      title: '运算符',
      dataIndex: 'logic',
      key: 'logic',
      width: 218
    },
    {
      title: '阈值',
      dataIndex: 'checkValue',
      key: 'checkValue',
      width: 218
    }
  ];
  if (props.showType !== 'detail') {
    columns.push({
      title: '操作',
      dataIndex: 'operation',
      key: 'operation',
      fixed: 'right',
      width: 218
    });
  }
  if (elementDetail && Object.keys(elementDetail).length > 0) {
    let sequenceFlow = elementDetail.config?.sequenceFlow || {};
    nextTick(() => {
      editForm.value = {
        flowName: sequenceFlow.flowName ?? '',
        defaultFlow: sequenceFlow.defaultFlow ?? false
      };
      conditions.value = sequenceFlow.conditions ?? [];
    });
  }
}

function closeModal() {
  editFormRef.value.resetFields();
  conditions.value = [];
  confirmLoading.value = false;
  visible.value = false;
}

function submit() {
  let params = Object.assign({}, editForm.value);
  params.conditions = conditions.value;
  editFormRef.value.validate().then(() => {
    if (conditions.value.length <= 0) {
      message.info('提交失败，未添加条件');
      return;
    }
    if (conditions.value.length > 0) {
      let flag = conditions.value.some(condition => {
        return condition.some(item => !item.variableCode || !item.logic || !item.checkValue);
      });
      if (flag) {
        message.info('提交失败，内容未填写完整');
        return;
      }
    }
    emit('refreshCondition', params);
    closeModal();
  }).catch(err => {
    console.log('error', err);
  });
}

function addCondition() {
  conditions.value.push([{variableCode: '', variableType: '', logic: '', checkValue: ''}]);
}

function addSubCondition(condition) {
  condition.push({variableCode: '', variableType: '', logic: '', checkValue: ''});
}

function deleteCondition(condition, subIndex, index) {
  condition.splice(subIndex, 1);
  if (condition.length <= 0) {
    conditions.value.splice(index, 1);
  }
}

function variableCodeChange(value, option, subIndex, index) {
  conditions.value[index][subIndex].variableType = option?.type ?? '';
}

defineExpose({
  openModal
});
</script>

<style scoped lang="less">
.custom-form-item {
  :deep(.ant-form-item-control-input) {
    width: auto !important;
    line-height: 36px;
  }
}
</style>