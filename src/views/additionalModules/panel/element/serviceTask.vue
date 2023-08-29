<!--服务任务-->
<template>
  <a-form layout="vertical" labelWrap :model="panelForm">
    <a-form-item name="requestPath" label="服务路径:">
      <a-input v-model:value.trim="panelForm.requestPath" placeholder="请输入"
               :disabled="props.showType === 'detail'"></a-input>
    </a-form-item>
    <a-form-item name="requestType" label="请求类型:">
      <a-select v-model:value="panelForm.requestType" placeholder="请选择" :options="requestTypeOptions"
                :disabled="props.showType === 'detail'"></a-select>
    </a-form-item>
    <a-form-item name="call" label="调用:" :disabled="props.showType === 'detail'">
      <a-radio-group v-model:value="panelForm.call">
        <a-radio value="同步">同步</a-radio>
        <a-radio value="异步">异步</a-radio>
      </a-radio-group>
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
  requestPath: '',
  requestType: '',
  call: ''
});
let requestTypeOptions = [
  {value: 'POST', label: 'POST'},
  {value: 'GET', label: 'GET'},
  {value: 'HEAD', label: 'HEAD'},
  {value: 'PUT', label: 'PUT'},
  {value: 'DELETE', label: 'DELETE'}
];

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
    let requestType = getWorkflowValue(props.elementDetail, 'requestType', 'config');
    if (requestType !== undefined) {
      panelForm.value.taskType = requestType;
    }
    let call = getWorkflowValue(props.elementDetail, 'call', 'config');
    if (call !== undefined) {
      panelForm.value.call = call;
    }
  }
}

defineExpose({init});
</script>