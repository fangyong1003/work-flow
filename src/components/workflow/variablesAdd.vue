<!--流程节点-人工审批-添加变量字段-->
<template>
  <a-modal v-model:visible="visible" :keyboard="false" :maskClosable="false" width="500px"
           title="添加变量字段" :confirmLoading="confirmLoading" @ok="submit" @cancel="closeModal"
           class="ant-modal-min">
    <a-card :bordered="false">
      <a-form ref="editFormRef" :model="editForm" :rules="rules" :label-col="{style: {width: '110px'}}" labelWrap>
        <a-row>
          <a-col :span="24">
            <a-form-item name="name" label="变量字段名称">
              <a-input v-model:value.trim="editForm.name" placeholder="请输入"></a-input>
              <a-form-item-rest>
                <a-checkbox v-model:checked="editForm.mandatory" class="customer-checkbox">必填
                </a-checkbox>
              </a-form-item-rest>
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item name="code" label="变量字段编码">
              <a-input v-model:value.trim="editForm.code" placeholder="请输入"></a-input>
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item name="type" label="变量字段类型">
              <a-select v-model:value="editForm.type" placeholder="请选择" :options="typeOptions"
                        @change="typeChange"></a-select>
            </a-form-item>
          </a-col>
          <a-col :span="24" v-if="editForm.type === 'employee'">
            <a-form-item name="options" label="指定人员">
              <a-select v-model:value="editForm.options" placeholder="请输入" show-search
                        :filter-option="true" option-filter-prop="name"
                        :not-found-content="fetching ? undefined : null"
                        :options="operatorOption"
                        :field-names="{ label: 'name', value: 'operatorNo' }"
                        @search="handleSearch"/>
            </a-form-item>
          </a-col>
          <a-col :span="24" v-if="editForm.type === 'dropbox' || editForm.type === 'checkbox'">
            <a-form-item v-for="(item, index) in editForm.variables" :key="index"
                         :label="index === 0 ? '变量字段选项' : ''"
                         :name="['variables', index, 'options']">
              <a-input v-model:value.trim="item.options" placeholder="请输入"></a-input>
              <a-form-item-rest>
                <plus-circle-outlined v-if="index === 0" @click="addVariables" class="customer-anticon"/>
                <minus-circle-outlined v-if="index > 0" @click="deleteVariables(index)" class="customer-anticon"/>
              </a-form-item-rest>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-card>
  </a-modal>
</template>

<script setup>
import {PlusCircleOutlined, MinusCircleOutlined} from '@ant-design/icons-vue';
import {nextTick, reactive, ref} from "vue";
import {message} from 'ant-design-vue';
import UserAPI from "@/api/user";
import {debounce} from "lodash-es";

let emit = defineEmits(['refreshMessage']);
let visible = ref(false);
let confirmLoading = ref(false);
let editFormRef = ref();
let rules = reactive({
  name: [{required: true, message: '必填项'}],
  code: [{required: true, message: '必填项'}],
  type: [{required: true, message: '必填项'}],
  options: [{required: true, message: '必填项'}]
});
let editForm = ref({
  name: '',
  code: '',
  mandatory: true,
  type: '',
  options: '',
  variables: []
});
let typeOptions = [
  {value: 'text', label: '文本'},
  {value: 'file', label: '附件'},
  {value: 'dropbox', label: '下拉框'},
  {value: 'checkbox', label: '多选框'},
  {value: 'employee', label: '选择员工'}
];
let operatorOption = ref([]);
let fetching = ref(false);
let lastFetchId = 0;

function openModal(detail) {
  debugger
  visible.value = true;
  if (detail && Object.keys(detail).length > 0) {
    nextTick(() => {
      editForm.value = {
        name: detail.name,
        code: detail.code,
        mandatory: detail.mandatory,
        type: detail.type,
        options: detail.options
      };
    });
  }
}

function closeModal() {
  editFormRef.value.resetFields();
  editForm.value.variables = [];
  operatorOption.value = [];
  confirmLoading.value = false;
  fetching.value = false;
  lastFetchId = 0;
  visible.value = false;
}

function submit() {
  let params = Object.assign({}, editForm.value);
  let options = [];
  params.variables.forEach(item => {
    options.push(item.options);
  });
  params.options = options;
  editFormRef.value.validate().then(() => {
    emit('refreshMessage', params);
    closeModal();
  }).catch(err => {
    console.log('error', err);
  });
}

let handleSearch = debounce((value) => {
  if (value !== '') {
    fetching.value = true;
    lastFetchId += 1;
    let fetchId = lastFetchId;
    UserAPI.getAllOperatorList({name: value}).then(res => {
      if (fetchId !== lastFetchId) {
        return;
      }
      fetching.value = false;
      if (res.code === '000000') {
        let data = res.data || [];
        operatorOption.value = data || [];
      } else {
        operatorOption.value = [];
        message.error(res.msg);
      }
    });
  }
}, 500);

function typeChange(value) {
  editForm.value.options = '';
  if(value === 'dropbox' || value === 'checkbox') {
    editForm.value.variables = [{options: ''}];
  }
}

function addVariables() {
  editForm.value.variables.push({options: ''});
}

function deleteVariables(index) {
  editForm.value.variables.splice(index, 1);
}

defineExpose({
  openModal
});
</script>

<style scoped lang="less">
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
}
</style>