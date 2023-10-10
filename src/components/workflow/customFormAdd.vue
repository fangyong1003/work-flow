<!--流程节点-人工审批-添加定制页面-->
<template>
  <a-modal v-model:visible="visible" :keyboard="false" :maskClosable="false" :width="$store.state.dialogMinWidth"
           title="添加定制页面" :confirmLoading="confirmLoading" @ok="submit" @cancel="closeModal">
    <a-card :bordered="false">
      <a-form ref="editFormRef" :model="editForm" :rules="rules" :label-col="{style: {width: '110px'}}" labelWrap>
        <a-row>
          <a-col :span="24">
            <a-form-item name="code" label="定制页面名称">
              <a-select v-model:value="editForm.code" placeholder="请选择"
                        show-search :filter-option="true"
                        :options="formOption" option-filter-prop="name"
                        :field-names="{ label: 'name', value: 'code' }"
                        @change="customFormChange"/>
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item name="description" label="定制页面说明">
              <customerQuillEditor ref="quillEditorRef" v-model:content="editForm.description" readOnly placeholder=""></customerQuillEditor>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-card>
  </a-modal>
</template>

<script setup>
import {nextTick, onMounted, reactive, ref} from "vue";
import {message} from 'ant-design-vue';
import API from "@/api/workflow";
import CustomerQuillEditor from "@/components/common/customerQuillEditor.vue";
import {formatRichTextBr} from "@/utils";

let emit = defineEmits(['refreshMessage']);
let visible = ref(false);
let confirmLoading = ref(false);
let editFormRef = ref();
let quillEditorRef = ref();
let rules = reactive({
  code: [{required: true, message: '必填项'}]
});
let editForm = ref({
  code: '',
  name: '',
  type: '',
  description: ''
});
let formOption = ref([]);

onMounted(() => {
  getFormList();
});

function openModal(detail) {
  visible.value = true;
  if (detail && Object.keys(detail).length > 0) {
    nextTick(() => {
      editForm.value = {
        code: detail.code,
        name: detail.name,
        type: detail.type,
        description: detail.description
      };
    });
  }
}

function closeModal() {
  editFormRef.value.resetFields();
  quillEditorRef && quillEditorRef.value.reset()
  editForm.value.code = '';
  editForm.value.name = '';
  confirmLoading.value = false;
  visible.value = false;
}

function submit() {
  quillEditorRef.value.handleBlur();
  editForm.value.description = formatRichTextBr(editForm.value.description);
  let params = Object.assign({}, editForm.value);
  editFormRef.value.validate().then(() => {
    emit('refreshMessage', params);
    closeModal();
  }).catch(err => {
    console.log('error', err);
  });
}

function getFormList() {
  let params = {
    enablePaging: false,
    name: ''
  };
  API.workflowFormList(params).then((res) => {
    if (res.code === '000000') {
      formOption.value = res.data.list  || [];
    } else {
      formOption.value = [];
      message.error(res.msg);
    }
  });
}

function customFormChange(value, option) {
  editForm.value.type = option.type;
  editForm.value.name = option.name;
  editForm.value.description = option.description;
}

defineExpose({
  openModal
});
</script>

<style scoped lang="less">

</style>