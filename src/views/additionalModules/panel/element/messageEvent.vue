<!--消息开始节点-->
<template>
  <a-form layout="vertical" labelWrap :model="panelForm">
    <a-form-item name="messageCode" label="消息编码:">
      <a-select v-model:value="panelForm.messageCode" placeholder="请选择" show-search
                :filter-option="true" option-filter-prop="name" :disabled="props.showType === 'detail'">
        <a-select-option v-for="item in messageOptions" :value="item.messageCode" :label="item.name"
                         :key="item.messageCode">
          <span :title="item.messageCode + ' ' + item.name">{{ `${item.messageCode} ${item.name}` }}</span>
        </a-select-option>
      </a-select>
    </a-form-item>
    <a-form-item name="applyRemark" label="申请说明:">
      <customerQuillEditor ref="quillEditorRef" v-model:content="panelForm.applyRemark"
                           :disabled="props.showType === 'detail'"></customerQuillEditor>
    </a-form-item>
  </a-form>
</template>

<script setup>
import {ref, watch} from "vue";
import {useStore} from "vuex";
import CustomerQuillEditor from "@/components/common/customerQuillEditor.vue";
import {message} from "ant-design-vue";
import API from "@/api/workflow";
import {getWorkflowValue} from "@/utils/bpmnUtil";
import {formatRichTextBr} from "@/utils";

let props = defineProps({elementDetail: {type: Object, default: {}}, showType: {type: String, default: 'apply'}});
let emit = defineEmits(['refreshConfig']);
let store = useStore();
let panelForm = ref({
  messageCode: '',
  applyRemark: '系统发起'
});
let messageOptions = ref([]);
let quillEditorRef = ref();

watch(() => panelForm.value, (val) => {
  quillEditorRef.value.handleBlur();
  val.applyRemark = formatRichTextBr(val.applyRemark);
  emit('refreshConfig', val);
}, {
  deep: true
});

function init() {
  if (Object.keys(props.elementDetail).length > 0 && props.elementDetail.config) {
    panelForm.value.messageCode = getWorkflowValue(props.elementDetail, 'messageCode', 'config') ?? '';
    panelForm.value.applyRemark = getWorkflowValue(props.elementDetail, 'applyRemark', 'config') ?? '系统发起';
  }
}

function getMessage() {
  API.workflowDefinitionList().then(res => {
    if (res.code === '000000') {
      messageOptions.value = res.data || [];
    } else {
      messageOptions.value = [];
      message.error(res.msg);
    }
  });
}

defineExpose({init});
</script>