<!--工作流-查看-->
<template>
  <div v-if="props.visible" class="workflow-detail">
    <a-tabs v-model:activeKey="tabsActiveKey" @tabClick="tabClick">
      <a-tab-pane key="1" tab="最新版本">
        <workflow-detail-version :record="props.record" :workflowDetail="props.workflowDetail"/>
      </a-tab-pane>
      <a-tab-pane key="2" tab="版本记录">
        <workflow-detail-history-version ref="historyVersionRef" :record="props.record"/>
      </a-tab-pane>
      <template #rightExtra>
        <a-button @click="goBack(false)">关闭</a-button>
      </template>
    </a-tabs>
  </div>
</template>

<script setup>
import {nextTick, ref} from "vue";
import WorkflowDetailVersion from "@/components/workflow/workflowDetailVersion.vue";
import WorkflowDetailHistoryVersion from "@/components/workflow/workflowDetailHistoryVersion.vue";

let emit = defineEmits(['goBack']);
let props = defineProps({
  visible: {type: Boolean, default: false},
  record: {type: Object},
  workflowDetail: {type: Object}
});
let tabsActiveKey = ref('1');
let historyVersionRef = ref();

function tabClick(targetKey) {
  tabsActiveKey.value = targetKey;
  if (targetKey === '2') {
    nextTick(() => {
      historyVersionRef && historyVersionRef.value.getList();
    });
  }
}

function goBack(isQuery) {
  emit('goBack', isQuery);
}

defineExpose({});
</script>

<style scoped lang="less">
.workflow-detail {
  > .ant-tabs {
    :deep(> .ant-tabs-content-holder) {
      margin: 0 24px 24px 24px;
    }
  }

  :deep(.ant-tabs-extra-content) {
    position: absolute;
    right: 0;
    bottom: 10px;
  }
}
</style>