<!--工作流-上线/下线-->
<template>
  <a-modal v-model:visible="visible" :keyboard="false" :maskClosable="false" :width="$store.state.dialogMinWidth"
           :title="operationType === 'online' ? '上线确认' : '下线确认'" :confirmLoading="confirmLoading" @ok="submit"
           @cancel="closeModal">
    <a-card :bordered="false">
      <a-form ref="editFormRef" :model="editForm" labelWrap>
        <a-row>
          <a-col :span="24">
            <a-form-item name="name" label="流程名称" :rules="{required: true, message: '必填项'}">
              <a-input v-model:value.trim="editForm.name" placeholder="请输入" disabled></a-input>
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item name="applyRemark" label="申请说明" :rules="{required: true, message: '必填项'}">
              <customerQuillEditor ref="quillEditorRef" v-model:content="editForm.applyRemark"></customerQuillEditor>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-card>
  </a-modal>
</template>

<script setup>
import {nextTick, ref} from "vue";
import {message} from 'ant-design-vue';
import API from '@/api/workflow';
import CustomerQuillEditor from "@/components/common/customerQuillEditor.vue";
import {formatRichTextBr} from "@/utils";

let emit = defineEmits(['getList']);
let visible = ref(false);
let record = ref({});
let confirmLoading = ref(false);
let editFormRef = ref();
let editForm = ref({
  name: '',
  applyRemark: ''
});
let quillEditorRef = ref();
let operationType = ref('');

function openModal(type, detail) {
  record.value = detail;
  operationType.value = type;
  nextTick(() => {
    editForm.value.name = detail.name;
  });
  visible.value = true;
}

function closeModal() {
  editFormRef.value.resetFields();
  quillEditorRef && quillEditorRef.value.reset();
  confirmLoading.value = false;
  visible.value = false;
}

function submit() {
  let reg = /<\/?.+?\/?>/g;
  let applyRemark = editForm.value.applyRemark.replace(reg, '');
  if (applyRemark.length <= 0) {
    editForm.value.applyRemark = applyRemark;
  }
  editForm.value.applyRemark = formatRichTextBr(editForm.value.applyRemark);
  editFormRef.value.validate().then(() => {
    let params = {companyNo: record.value.companyNo};
    let method = '';
    method = operationType.value === 'online' ? 'enableOtherOperator' : 'enableOperator';
    params = Object.assign(params, editForm.value);
    confirmLoading.value = true;
    API[method](params).then((res) => {
      confirmLoading.value = false;
      if (res.code === '000000') {
        closeModal();
        emit('getList', true);
        message.success(res.msg);
      } else {
        message.error(res.msg);
      }
    });
  });
}

defineExpose({
  openModal
});
</script>

<style scoped>

</style>