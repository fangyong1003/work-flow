<!-- 流程配置-属性面板-按钮触发消息 -->
<template>
  <div class="panel-message">
    <a-card :bordered="false" class="ant-form-card">
      <div>
        <div :class="['message-title',{'btn-trigger': messageTriggers.btnTrigger.length > 0}]">
          <span class="message-label">按钮触发消息通知</span>
          <plus-circle-outlined @click="() => triggerMessage('btn')" v-if="props.showType !== 'detail'"/>
        </div>
        <template v-for="(item, index) in messageTriggers.btnTrigger" :key="index">
          <div class="trigger">
            <div>
              <span class="trigger-label">按钮触发：</span>
              <span class="trigger-value">{{ item.triggerValue }}</span>
            </div>
            <div class="trigger-padding">
              <span class="trigger-label">提醒对象：</span>
              <span class="trigger-value">{{ formatNoticerTypes(item.noticerTypes) }}</span>
            </div>
            <div class="trigger-padding" v-if="item.noticerTypes.join(',').includes('oper')">
              <span class="trigger-label">指定人员：</span>
              <span class="trigger-value">{{ item.operatorNames.join(',') }}</span>
            </div>
            <div class="trigger-padding" v-if="item.noticerTypes.join(',').includes('group')">
              <span class="trigger-label">指定角色：</span>
              <span class="trigger-value">{{ item.groupNames.join(',') }}</span>
            </div>
            <div class="trigger-padding">
              <span class="trigger-label">提醒方式：</span>
              <span class="trigger-value">{{ item.channels.join(',') }}</span>
            </div>
            <div class="trigger-padding trigger-tip">
              <span class="trigger-label">提醒内容：</span>
              <a-tooltip class="trigger-value" :title="item.messageTemplate">
                {{ item.messageTemplate }}
              </a-tooltip>
            </div>
            <div class="trigger-icon" v-if="props.showType !== 'detail'">
              <edit-outlined style="padding-right: 13px" @click="() => triggerMessage('btn', item, index)"/>
              <delete-outlined style="padding-right: 13px" @click="deleteMessage('btn', index)"/>
              <a-switch v-model:checked="item.enable"/>
            </div>
          </div>
        </template>
      </div>
      <div style="margin-top: 32px" v-if="timeoutTriggerShow">
        <div :class="['message-title',{'btn-trigger': messageTriggers.timeoutTrigger.length > 0}]">
          <span class="message-label">超时通知</span>
          <plus-circle-outlined @click="() => triggerMessage('timeout')" v-if="props.showType !== 'detail'"/>
        </div>
        <template v-for="(item, index) in messageTriggers.timeoutTrigger" :key="index">
          <div class="trigger">
            <div>
              <span class="trigger-label">超过时间：</span>
              <span class="trigger-value">{{ item.triggerValue }}</span>
            </div>
            <div class="trigger-padding">
              <span class="trigger-label">提醒对象：</span>
              <span class="trigger-value">{{ formatNoticerTypes(item.noticerTypes) }}</span>
            </div>
            <div class="trigger-padding" v-if="item.noticerTypes.join(',').includes('oper')">
              <span class="trigger-label">指定人员：</span>
              <span class="trigger-value">{{ item.operatorNames.join(',') }}</span>
            </div>
            <div class="trigger-padding" v-if="item.noticerTypes.join(',').includes('group')">
              <span class="trigger-label">指定角色：</span>
              <span class="trigger-value">{{ item.groupNames.join(',') }}</span>
            </div>
            <div class="trigger-padding">
              <span class="trigger-label">提醒方式：</span>
              <span class="trigger-value">{{ item.channels.join(',') }}</span>
            </div>
            <div class="trigger-padding">
              <span class="trigger-label">提醒次数：</span>
              <span class="trigger-value">{{ item.triggerTimes }}</span>
            </div>
            <div class="trigger-padding trigger-tip">
              <span class="trigger-label">提醒内容：</span>
              <a-tooltip class="trigger-value" :title="item.messageTemplate">
                {{ item.messageTemplate }}
              </a-tooltip>
            </div>
            <div class="trigger-icon" v-if="props.showType !== 'detail'">
              <edit-outlined style="padding-right: 13px" @click="() => triggerMessage('timeout', item, index)"/>
              <delete-outlined style="padding-right: 13px" @click="deleteMessage('timeout', index)"/>
              <a-switch v-model:checked="item.enable"/>
            </div>
          </div>
        </template>
      </div>
    </a-card>
    <message-notice ref="messageNoticeRef" @refresh-message="item => refreshMessage(item)"
                    :trigger-btn-options="props.messageTriggerBtnOptions || []"/>
  </div>
</template>

<script setup>
import {DeleteOutlined, EditOutlined, PlusCircleOutlined} from '@ant-design/icons-vue';
import {ref} from "vue";
import {useStore} from "vuex";
import MessageNotice from "@/components/workflow/messageNotice.vue";

let props = defineProps({messageTriggerBtnOptions: {type: Array}, showType: {type: String, default: 'apply'}});
let emit = defineEmits(['refreshMessage']);
let store = useStore();
let messageTriggers = ref({
  btnTrigger: [],
  timeoutTrigger: []
});
let messageNoticeRef = ref();
let messageType = ref('');
let messageEditIndex = ref(undefined);
let timeoutTriggerShow = ref(false);

function init(currentElement) {
  messageTriggers.value = {
    btnTrigger: [],
    timeoutTrigger: []
  };
  let currentElementTask = currentElement.task;
  timeoutTriggerShow.value = currentElement.element.type === 'bpmn:UserTask';
  if (Object.keys(currentElementTask).length > 0) {
    (currentElementTask.messageTriggers || []).forEach(trigger => {
      if (trigger.triggerType === 'action') {
        messageTriggers.value.btnTrigger.push(trigger);
      } else if (trigger.triggerType === 'timeout') {
        messageTriggers.value.timeoutTrigger.push(trigger);
      }
    });
  }
}

function triggerMessage(type, item, index) {
  messageType.value = type;
  messageEditIndex.value = index;
  messageNoticeRef && messageNoticeRef.value.openModal(type, item || {});
}

function deleteMessage(type, index) {
  if (type === 'btn') {
    messageTriggers.value.btnTrigger.splice(index, 1);
  } else {
    messageTriggers.value.timeoutTrigger.splice(index, 1);
  }
  emit('refreshMessage', messageTriggers.value);
}

function refreshMessage(message) {
  if (messageType.value === 'btn') {
    if (typeof messageEditIndex.value === 'number') {
      messageTriggers.value.btnTrigger.splice(messageEditIndex.value, 1, message);
    } else {
      messageTriggers.value.btnTrigger.push(message);
    }
  } else {
    if (typeof messageEditIndex.value === 'number') {
      messageTriggers.value.timeoutTrigger.splice(messageEditIndex.value, 1, message);
    } else {
      messageTriggers.value.timeoutTrigger.push(message);
    }
  }
  emit('refreshMessage', messageTriggers.value);
}

function formatNoticerTypes(noticerTypes) {
  let noticerTypeLabels = [];
  noticerTypes.forEach(item => {
    switch (item) {
      case 'oper':
        noticerTypeLabels.push('指定人员');
        break;
      case 'group':
        noticerTypeLabels.push('指定角色');
        break;
      case 'applicant':
        noticerTypeLabels.push('申请人');
        break;
      case 'all':
        noticerTypeLabels.push('所有审批人');
        break;
      case 'currentApplier':
        noticerTypeLabels.push('当前审批人');
        break;
      default:
        noticerTypeLabels.push(item);
        break;
    }
  });
  return noticerTypeLabels.join(',');
}

defineExpose({init});
</script>

<style scoped lang="less">

</style>