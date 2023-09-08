<!--工作流-上线审核-->
<template>
  <div v-if="props.visible" style="height: 100%">
    <workflow-detail-version :record="props.record" :workflowDetail="props.workflowDetail"
                             showType="approval" @go-back="isQuery => goBack(isQuery)"/>
  </div>
</template>

<script setup>
import WorkflowDetailVersion from "@/components/workflow/workflowDetailVersion.vue";

let emit = defineEmits(['goBack']);
let props = defineProps({
  visible: {type: Boolean, default: false},
  record: {type: Object},
  workflowDetail: {type: Object}
});

function goBack(isQuery) {
  emit('goBack', isQuery);
}

defineExpose({});
</script>

<style scoped lang="less">

</style>