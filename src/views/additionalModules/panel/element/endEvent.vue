<!--开始节点-->
<template>
  <a-form labelWrap :model="panelForm" :colon="false" class="operation-btn">
    <div class="title ant-form-item-required">操作按钮</div>
    <a-form-item name="enableRevoke" label="转发">
      <a-switch v-model:checked="panelForm.enableApostille" checked-children="开" un-checked-children="关"/>
    </a-form-item>
  </a-form>
</template>

<script setup>
import {ref, watch} from "vue";
import {useStore} from "vuex";

let props = defineProps({elementDetail: {type: Object, default: {}}});
let store = useStore();
let panelForm = ref({enableApostille: true});

watch(() => props.elementDetail, (val) => {
  init();
}, {
  deep: true,
  immediate: true
});

function init() {
  if (Object.keys(props.elementDetail).length > 0) {
    panelForm.value.enableApostille = getValue('enableApostille');
  }
}

function getValue(type) {
  return (props.elementDetail.config && props.elementDetail.config[type]) || true;
}

function getElementValue() {
  return panelForm.value;
}

defineExpose({getElementValue});
</script>
