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
    <div class="operation-form-div" style="margin-top: 32px;">
      <div :class="['message-title',{'btn-trigger': Object.keys(task.customForm).length > 0}]">
        <span class="message-label">定制页面:</span>
        <plus-circle-outlined @click="openModal"
                              v-if="props.showType !== 'detail' && Object.keys(task.customForm).length === 0"/>
      </div>
      <div class="variable-trigger" v-if="Object.keys(task.customForm).length > 0">
        <span class="trigger-value"
              :style="{paddingRight: props.showType === 'detail' ? '8px' : '',maxWidth: props.showType === 'detail' ? '' : '75%'}">
          {{ task.customForm.name }}
        </span>
        <div class="trigger-icon" v-if="props.showType !== 'detail'">
          <edit-outlined style="padding-right: 13px" @click="() => openModal(task.customForm)"/>
          <delete-outlined style="padding-right: 13px" @click="deleteVariables"/>
        </div>
      </div>
    </div>
  </a-form>
  <custom-form-add ref="customFormRef" @refresh-message="item => refreshMessage(item)"/>
</template>

<script setup>
import {reactive, ref, watch} from "vue";
import {useStore} from "vuex";
import {getWorkflowValue} from "@/utils/bpmnUtil";
import {PlusCircleOutlined, EditOutlined, DeleteOutlined} from '@ant-design/icons-vue';
import CustomFormAdd from "@/components/workflow/customFormAdd.vue";

let props = defineProps({
  elementDetail: {type: Object, default: {}},
  showType: {type: String, default: 'apply'},
  globalVariables: {type: Array, default: []}
});
let emit = defineEmits(['refreshConfig', 'refreshTask']);
let store = useStore();
let panelForm = ref({
  enableRevoke: true,
  enableTerminate: true
});
let task = reactive({
  customForm: {}
});
let customFormRef = ref();

watch(() => panelForm.value, (val) => {
  emit('refreshConfig', val);
}, {
  deep: true
});

function init() {
  if (Object.keys(props.elementDetail).length > 0) {
    if (props.elementDetail.config) {
      panelForm.value.enableRevoke = getWorkflowValue(props.elementDetail, 'enableRevoke', 'config') ?? true;
      panelForm.value.enableTerminate = getWorkflowValue(props.elementDetail, 'enableTerminate', 'config') ?? true;
    }
    task.customForm = props.elementDetail.customForm || {};
  }
}

function openModal(detail) {
  customFormRef.value.openModal(detail);
}

function deleteVariables() {
  task.customForm = {};
}

function refreshMessage(item) {
  task.customForm = {type: item.type, code: item.code, name: item.name, description: item.description};
  emit('refreshTask', task);
}

defineExpose({init});
</script>

<style scoped lang="less">
.variable-trigger {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #F0F2F5;

  .trigger-value {
    line-height: 32px;
    padding-left: 8px;
  }

  .anticon {
    color: #C0C4CC;
  }
}
</style>