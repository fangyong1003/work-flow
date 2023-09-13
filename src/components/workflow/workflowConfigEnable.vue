<!--工作流-上线/下线-->
<template>
  <a-modal v-model:visible="visible" :keyboard="false" :maskClosable="false" :width="$store.state.dialogMinWidth"
           :title="operationType === 'online' ? '上线确认' : '下线确认'" :confirmLoading="confirmLoading" @ok="submit"
           @cancel="closeModal">
    <a-card :bordered="false">
      <a-form ref="editFormRef" :model="editForm" labelWrap>
        <a-row>
          <a-col :span="24">
            <a-form-item name="processName" label="流程名称" :rules="{required: true, message: '必填项'}">
              <a-input v-model:value.trim="editForm.processName" placeholder="请输入" disabled></a-input>
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item name="remark" label="申请说明" :rules="{required: true, message: '必填项'}">
              <customerQuillEditor ref="quillEditorRef" v-model:content="editForm.remark"></customerQuillEditor>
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
import {useStore} from "vuex";

let props = defineProps({saveXml: {type: Function}});
let store = useStore();
let emit = defineEmits(['goBack']);
let visible = ref(false);
let record = ref({});
let confirmLoading = ref(false);
let editFormRef = ref();
let editForm = ref({
  processName: '',
  remark: ''
});
let quillEditorRef = ref();
let operationType = ref('');
let eventBus = null;
let lintModule = null;

function openModal(type, detail) {
  record.value = detail;
  operationType.value = type;
  nextTick(() => {
    editForm.value.processName = detail.processName;
  });
  let modeler = store.state.bpmnModeler.modeler;
  eventBus = modeler?.get('eventBus');
  lintModule = modeler?.get('linting');
  visible.value = true;
}

function closeModal() {
  editFormRef.value.resetFields();
  quillEditorRef && quillEditorRef.value.reset();
  confirmLoading.value = false;
  visible.value = false;
}

function submit() {
  quillEditorRef.value.handleBlur();
  editForm.value.remark = formatRichTextBr(editForm.value.remark);
  editFormRef.value.validate().then(() => {
    if (operationType.value === 'online') {
      processValidator().then(async res => {
        if (res) {
          let flag = await props.saveXml(true);
          if (flag) {
            handleSubmit();
          }
        } else {
          closeModal();
        }
      });
    } else {
      handleSubmit();
    }
  });
}

function handleSubmit() {
  let params = {
    workflowId: record.value.id,
    processKey: record.value.processKey,
    type: operationType.value,
    remark: editForm.value.remark
  };
  confirmLoading.value = true;
  API.workflowDefinitionSubmit(params).then((res) => {
    confirmLoading.value = false;
    if (res.code === '000000') {
      closeModal();
      emit('goBack', true);
      message.success(res.msg);
    } else {
      message.error(res.msg);
    }
  });
}

function processValidator() {
  lintModule.update();
  return new Promise((resolve) => {
    eventBus.once('linting.completed', function (event) {
      let issues = event.issues;
      let errors = 0, warnings = 0, infos = 0;
      if (Object.keys(issues).length > 0) {
        for (let id in issues) {
          issues[id].forEach(function (issue) {
            if (issue.category === 'error') {
              errors++;
            } else if (issue.category === 'warn') {
              warnings++;
            } else if (issue.category === 'info') {
              infos++;
            }
          });
        }
      }
      if (errors > 0) {
        message.error('工作流配置有误，请检查');
        resolve(false);
      } else {
        resolve(true);
      }
    });
  });
}

defineExpose({
  openModal
});
</script>

<style scoped lang="less">
.ant-card {
  z-index: 1;
}
</style>