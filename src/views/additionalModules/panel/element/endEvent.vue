<!--开始节点-->
<template>
  <a-form labelWrap :model="panelForm" class="operation-form">
    <div class="title ant-form-item-required">操作按钮：</div>
    <a-form-item name="enableRevoke" label="转发" class="operation-form-item">
      <a-switch v-model:checked="panelForm.enableApostille" checked-children="开" un-checked-children="关"
                :disabled="props.showType === 'detail'"/>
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
let panelForm = ref({enableApostille: true});

watch(() => panelForm.value, (val) => {
  emit('elementDetailChange', val);
}, {
  deep: true
});

function init() {
  if (Object.keys(props.elementDetail).length > 0) {
    let enableApostille = getWorkflowValue(props.elementDetail, 'enableApostille', 'config');
    if (enableApostille !== undefined) {
      panelForm.value.enableApostille = enableApostille;
    }
  }
}

defineExpose({init});
</script>