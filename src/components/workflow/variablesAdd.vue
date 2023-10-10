<!--创建流程-新增-添加变量-->
<template>
  <a-modal v-model:visible="visible" :keyboard="false" :maskClosable="false" width="500px"
           title="添加变量" :confirmLoading="confirmLoading" @ok="submit" @cancel="closeModal"
           class="ant-modal-min">
    <a-card :bordered="false">
      <a-form ref="editFormRef" :model="editForm" :rules="rules" :label-col="{style: {width: '90px'}}" labelWrap>
        <a-row>
          <a-col :span="24">
            <a-form-item name="source" label="变量来源:">
              <a-radio-group v-model:value="editForm.source" @change="sourceChange">
                <a-radio value="biz">业务数据</a-radio>
                <a-radio value="user">人工审批填写</a-radio>
              </a-radio-group>
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item name="name" label="变量名称">
              <a-input v-model:value.trim="editForm.name" placeholder="请输入"></a-input>
              <a-form-item-rest v-if="editForm.source === 'user'">
                <a-checkbox v-model:checked="editForm.mandatory" class="customer-checkbox">必填
                </a-checkbox>
              </a-form-item-rest>
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item name="code" label="变量编码">
              <a-input v-model:value.trim="editForm.code" placeholder="请输入"></a-input>
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item name="type" label="变量类型">
              <a-select v-model:value="editForm.type" placeholder="请选择" @change="typeChange">
                <a-select-option value="text">文本</a-select-option>
                <a-select-option value="num">数值</a-select-option>
                <template v-if="editForm.source === 'user'">
                  <a-select-option value="file">附件</a-select-option>
                  <a-select-option value="dropbox">下拉单选框</a-select-option>
                  <a-select-option value="multiselect">下拉多选框</a-select-option>
                  <a-select-option value="radiobutton">单选按钮</a-select-option>
                  <a-select-option value="checkbox">复选框</a-select-option>
                  <a-select-option value="employee">选择员工</a-select-option>
                </template>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="24" v-if="editForm.type === 'file'">
            <a-form-item name="options" label="附件类型">
              <a-select v-model:value="editForm.allowValues" placeholder="请输入" show-search
                        :filter-option="true" option-filter-prop="description"
                        :options="filesTypeOption" mode="multiple"
                        :field-names="{ label: 'description', value: 'extension' }"/>
            </a-form-item>
          </a-col>
          <a-col :span="24"
                 v-if="editForm.type === 'dropbox' || editForm.type === 'multiselect' || editForm.type === 'radiobutton' || editForm.type === 'checkbox'"
                 class="customer-form-item">
            <a-form-item v-for="(item, index) in editForm.allowValues" :key="index"
                         :label="index === 0 ? '变量选项' : ''"
                         :name="['allowValues', index, 'allowValue']"
                         :rules="{required: true, message: '必填项'}">
              <a-input v-model:value.trim="item.allowValue" placeholder="请输入"></a-input>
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
import {nextTick, onMounted, reactive, ref} from "vue";
import API from "@/api/workflow";
import {message} from "ant-design-vue";

let emit = defineEmits(['refreshMessage']);
let visible = ref(false);
let confirmLoading = ref(false);
let editFormRef = ref();
let rules = reactive({
  source: [{required: true, message: '必填项'}],
  name: [{required: true, message: '必填项'}],
  code: [{required: true, message: '必填项'}],
  type: [{required: true, message: '必填项'}]
});
let editForm = ref({
  source: 'biz',
  name: '',
  code: '',
  mandatory: true,
  type: undefined,
  visible: true,
  allowValues: []
});
let filesTypeOption = ref([]);

onMounted(() => {
  getFilesTypes();
});

function getFilesTypes() {
  API.getVariableFilesType().then(res => {
    if (res.code === '000000') {
      filesTypeOption.value = res.data || [];
    } else {
      filesTypeOption.value = [];
      message.error(res.msg);
    }
  });
}

function openModal(detail) {
  visible.value = true;
  if (detail && Object.keys(detail).length > 0) {
    nextTick(() => {
      editForm.value = {
        source: detail.source,
        name: detail.name,
        code: detail.code,
        mandatory: detail.mandatory,
        type: detail.type,
        visible: detail.visible,
        allowValues: []
      };
      if (detail.type === 'file') {
        editForm.value.allowValues = detail.allowValues;
      } else if (detail.type === 'dropbox' || detail.type === 'multiselect' || detail.type === 'radiobutton' || detail.type === 'checkbox') {
        detail.allowValues.forEach(item => {
          editForm.value.allowValues.push({allowValue: item});
        });
      }
    });
  }
}

function closeModal() {
  editFormRef.value.resetFields();
  editForm.value.mandatory = true;
  editForm.value.visible = true;
  editForm.value.allowValues = [];
  confirmLoading.value = false;
  visible.value = false;
}

function submit() {
  let params = Object.assign({}, editForm.value);
  editFormRef.value.validate().then(() => {
    emit('refreshMessage', params);
    closeModal();
  }).catch(err => {
    console.log('error', err);
  });
}

function typeChange(value) {
  editForm.value.allowValues = [];
  if (value === 'dropbox' || value === 'multiselect' || value === 'radiobutton' || value === 'checkbox') {
    editForm.value.allowValues = [{allowValue: ''}];
  }
}

function sourceChange(event) {
  if (event.target.value === 'biz') {
    editForm.value.type = undefined;
    editForm.value.allowValues = [];

  }
}

function addVariables() {
  editForm.value.allowValues.push({allowValue: ''});
}

function deleteVariables(index) {
  editForm.value.allowValues.splice(index, 1);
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
      margin-left: 90px;
    }
  }
}
</style>