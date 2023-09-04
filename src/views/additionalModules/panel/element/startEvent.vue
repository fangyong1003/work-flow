<!--开始节点-->
<template>
  <a-form labelWrap :model="panelForm" class="operation-form">
    <div class="title ant-form-item-required">操作按钮：</div>
    <a-form-item name="enableRevoke" label="撤回（下一个审批人审批前）" class="operation-form-item">
      <a-switch v-model:checked="panelForm.enableRevoke" checked-children="开" un-checked-children="关"
                :disabled="props.showType === 'detail'"/>
    </a-form-item>
    <a-form-item name="enableTerminate" label="终止（退回到申请人）" class="operation-form-item">
      <a-switch v-model:checked="panelForm.enableTerminate" checked-children="开" un-checked-children="关"
                :disabled="props.showType === 'detail'"/>
    </a-form-item>
  </a-form>
</template>

<script setup>
import {ref, watch} from "vue";
import {useStore} from "vuex";
import {getWorkflowValue} from "@/utils/bpmnUtil";

let props = defineProps({elementDetail: {type: Object, default: {}}, showType: {type: String, default: 'apply'}});
let emit = defineEmits(['refreshConfig']);
let store = useStore();
let panelForm = ref({
  enableRevoke: true,
  enableTerminate: true
});

watch(() => panelForm.value, (val) => {
  emit('refreshConfig', val);
}, {
  deep: true
});

function init() {
  if (Object.keys(props.elementDetail).length > 0 && props.elementDetail.config) {
    let enableRevoke = getWorkflowValue(props.elementDetail, 'enableRevoke', 'config');
    if (enableRevoke !== undefined) {
      panelForm.value.enableRevoke = enableRevoke;
    }
    let enableTerminate = getWorkflowValue(props.elementDetail, 'enableTerminate', 'config');
    if (enableRevoke !== undefined) {
      panelForm.value.enableTerminate = enableTerminate;
    }
  }
}

defineExpose({init});
</script>