<!--消息开始节点-->
<template>
  <a-form labelWrap :model="panelForm" :colon="false" class="operation-btn">
    <a-form-item name="messageCode" label="消息编码">
      <a-select v-model:value="panelForm.messageCode" placeholder="请选择" show-search
                :filter-option="true" option-filter-prop="name">
        <a-select-option v-for="item in messageOptions" :value="item.messageCode" :label="item.name"
                         :key="item.messageCode">
          <span :title="item.messageCode + ' ' + item.name">{{ `${item.messageCode} ${item.name}` }}</span>
        </a-select-option>
      </a-select>
    </a-form-item>
    <a-form-item name="applyRemark" label="申请说明">
      <customerQuillEditor ref="quillEditorRef" v-model:content="panelForm.applyRemark"></customerQuillEditor>
    </a-form-item>
  </a-form>
</template>

<script setup>
import {ref, watch} from "vue";
import {useStore} from "vuex";
import CustomerQuillEditor from "@/components/common/customerQuillEditor.vue";
import API from "@/api/workflow";
import {message} from "ant-design-vue";

let props = defineProps({elementDetail: {type: Object, default: {}}});
let store = useStore();
let panelForm = ref({
  messageCode: '',
  applyRemark: '系统发起'
});
let messageOptions = ref([]);

watch(() => props.elementDetail, (val) => {
  debugger
  init();
  // getMessage();
}, {
  deep: true,
  immediate: true
});

function init() {
  if (Object.keys(props.elementDetail).length > 0) {
    panelForm.value.messageCode = getValue('messageCode');
    panelForm.value.applyRemark = getValue('applyRemark');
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

function getValue(type) {
  return props.elementDetail.config && props.elementDetail.config[type];
}

function getElementValue() {
  return panelForm.value;
}

defineExpose({getElementValue});
</script>
