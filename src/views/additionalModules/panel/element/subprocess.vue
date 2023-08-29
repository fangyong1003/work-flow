<!--服务任务-->
<template>
  <a-form layout="vertical" labelWrap :model="panelForm">
    <a-form-item name="requestPath" label="子流程类型:">
      <a-input v-model:value.trim="panelForm.requestPath" placeholder="请输入" disabled></a-input>
    </a-form-item>
  </a-form>
</template>

<script setup>
import {ref, watch} from "vue";
import {useStore} from "vuex";
import {getWorkflowValue} from "@/utils/bpmnUtil";

let props = defineProps({elementDetail: {type: Object, default: {}}, showType: {type: String, default: 'apply'}});
let emit = defineEmits(['elementDetailChange']);
let store = useStore();
let panelForm = ref({
  requestPath: '嵌入式子流程'
});

watch(() => panelForm.value, (val) => {
  emit('elementDetailChange', val);
}, {
  deep: true
});

function init() {
  if (Object.keys(props.elementDetail).length > 0) {
    let requestPath = getWorkflowValue(props.elementDetail, 'requestPath', 'config');
    if (requestPath !== undefined) {
      panelForm.value.requestPath = requestPath;
    }
  }
}

defineExpose({init});
</script>