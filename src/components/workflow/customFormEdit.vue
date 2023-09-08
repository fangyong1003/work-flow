<!--定制页面-新增/编辑-->
<template>
  <a-modal v-model:visible="visible" :keyboard="false" :maskClosable="false" :width="$store.state.dialogWidth"
           :title="modalType === 'edit' ? '编辑定制页面' : '新增定制页面'" okText="提交"
           :confirmLoading="confirmLoading"
           @ok="submit" @cancel="closeModal">
    <a-card :bordered="false">
      <a-form ref="editFormRef" :model="editForm" :rules="rules" :label-col="{style: {width: '110px'}}" labelWrap>
        <a-row>
          <a-col :span="24">
            <a-form-item name="name" label="定制页面名称">
              <a-input v-model:value="editForm.name" placeholder="请输入"></a-input>
              <div class="tip">建议命名规则：流程名称-页面名称</div>
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item name="type" label="定制页面类型">
              <a-select v-model:value="editForm.type" placeholder="请选择" :options="typeOptions"></a-select>
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item name="url" label="链接地址">
              <a-input v-model:value="editForm.url" placeholder="请输入"></a-input>
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item name="description" label="定制页面说明">
              <customerQuillEditor ref="quillEditorRef" v-model:content="editForm.description"></customerQuillEditor>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-card>
  </a-modal>
</template>

<script setup>
import {nextTick, reactive, ref} from "vue";
import {message} from 'ant-design-vue';
import API from '@/api/workflow';
import {formatRichTextBr} from '@/utils';
import CustomerQuillEditor from "@/components/common/customerQuillEditor.vue";

let emit = defineEmits(['getList']);
let visible = ref(false);
let modalType = ref('add');
let record = ref({});
let confirmLoading = ref(false);
let editFormRef = ref();
let editForm = ref({
  type: '',
  name: '',
  url: '',
  description: ''
});
let rules = reactive({
  type: [{required: true, message: '必填项'}],
  name: [{required: true, message: '必填项'}],
  url: [{required: true, message: '必填项'}],
  description: [{required: true, message: '必填项'}]
});
let typeOptions = [
  {value: 'custom', label: '定制化开发'},
  {value: 'lowcode', label: '低代码'}
];
let quillEditorRef = ref();

function openModal(type, detail) {
  modalType.value = type;
  record.value = detail || {};
  visible.value = true;
  if (type === 'edit') {
    nextTick(() => {
      editForm.value = {
        type: detail.type,
        name: detail.name,
        url: detail.url,
        description: detail.description
      };
    });
  }
}

function closeModal() {
  editFormRef.value.resetFields();
  quillEditorRef && quillEditorRef.value.reset();
  confirmLoading.value = false;
  visible.value = false;
}

function submit() {
  let reg = /<\/?.+?\/?>/g;
  let description = editForm.value.description.replace(reg, '');
  if (description.length <= 0) {
    editForm.value.description = description;
  }
  editForm.value.description = formatRichTextBr(editForm.value.description);
  let params = Object.assign({}, editForm.value);
  if (modalType.value === 'edit') {
    params.code = record.value.code;
  }
  editFormRef.value.validate().then(() => {
    confirmLoading.value = true;
    API.workflowFormModify(params).then((res) => {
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

defineExpose({
  openModal
});
</script>

<style scoped lang="less">

</style>