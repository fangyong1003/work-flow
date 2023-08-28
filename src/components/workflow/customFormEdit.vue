<!--定制页面-新增/编辑-->
<template>
  <a-modal v-model:visible="visible" :keyboard="false" :maskClosable="false" :width="$store.state.dialogWidth"
           :title="modalType === 'edit' ? '编辑定制页面' : '新增定制页面'" okText="提交"
           :confirmLoading="confirmLoading"
           @ok="submit" @cancel="closeModal">
    <a-card :bordered="false">
      <a-form ref="editFormRef" :model="editForm" :rules="rules" :label-col="{style: {width: '90px'}}" labelWrap>
        <a-row>
          <a-col :span="24">
            <a-form-item name="name" label="定制页面名称">
              <a-input v-model:value="editForm.name" placeholder="请输入"></a-input>
              <div class="tip">建议命名规则：流程名称-页面名称</div>
            </a-form-item>
          </a-col>
          <a-col :span="12">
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
            <a-form-item name="content" label="定制页面说明">
              <customerQuillEditor ref="quillEditorRef" v-model:content="editForm.content"></customerQuillEditor>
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
import {formatRichTextBr, validatorNumber} from '@/utils';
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
  content: ''
});
let rules = reactive({
  type: [{required: true, message: '必填项'}],
  name: [{required: true, message: '必填项'}],
  url: [{required: true, message: '必填项'}],
  content: [{required: true, message: '必填项'}]
});
let typeOptions = [
  {value: '1', label: '定制化开发'},
  {value: '2', label: '低代码'}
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
        content: detail.content
      };
    });
  }
}

function closeModal() {
  editFormRef.value.resetFields();
  confirmLoading.value = false;
  visible.value = false;
}

function submit() {
  let reg = /<\/?.+?\/?>/g;
  let content = editForm.value.content.replace(reg, '');
  if (content.length <= 0) {
    editForm.value.content = content;
  }
  editForm.value.content = formatRichTextBr(content);
  let params = Object.assign({}, editForm.value);
  if (modalType.value === 'edit') {
    params.code = record.code;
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
.tip {
  color: rgba(0, 0, 0, 0.65);
  line-height: 22px;
  margin-top: 8px;
}
</style>