<!--开始节点-->
<template>
  <a-form labelWrap :model="panelForm" :colon="false" class="operation-btn">
    <div class="title ant-form-item-required">操作按钮</div>
    <a-form-item name="enableRevoke" label="撤回（下一个审批人审批前）">
      <a-switch v-model:checked="panelForm.enableRevoke" checked-children="开" un-checked-children="关"/>
    </a-form-item>
    <a-form-item name="enableTerminate" label="终止（退回到申请人）">
      <a-switch v-model:checked="panelForm.enableTerminate" checked-children="开" un-checked-children="关"/>
    </a-form-item>
  </a-form>
</template>

<script setup>
import {ref, watch} from "vue";
import {useStore} from "vuex";

let props = defineProps({elementDetail: {type: Object, default: {}}});
let store = useStore();
let panelForm = ref({
  enableRevoke: true,
  enableTerminate: true
});

watch(() => store.state.bpmnModeler.activeElementId, (val) => {
  init();
}, {
  immediate: true
});

function init() {
  if (Object.keys(props.elementDetail).length > 0) {
    panelForm.value.enableRevoke = getValue('enableRevoke');
    panelForm.value.enableTerminate = getValue('enableStop');
  }
}

function getValue(type) {
  return (props.elementDetail.config && props.elementDetail.config[type]) || true;
}

function getElementValue() {
  return panelForm.value
}

defineExpose({getElementValue});
</script>
