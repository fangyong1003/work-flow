<!-- 流程配置-属性面板-按钮触发消息 -->
<template>
  <div class="panel-message">
    <a-card :bordered="false" class="ant-form-card">
      <div>
        <div :class="['message-title',{'btn-trigger': messageTriggers.btnTrigger.length > 0}]">
          <span class="message-label">按钮触发消息通知</span>
          <plus-circle-outlined @click="() => triggerMessage('btn')"/>
        </div>
        <template v-for="(item, index) in messageTriggers.btnTrigger" :key="index">
          <div class="trigger">
            <div>
              <span class="trigger-lebel">按钮触发：</span>
              <span class="trigger-value">{{ item.triggerValue }}</span>
            </div>
            <div class="trigger-padding">
              <span class="trigger-lebel">提醒对象：</span>
              <span class="trigger-value">{{ item.noticerTypes.join(',') }}</span>
            </div>
            <div class="trigger-padding">
              <span class="trigger-lebel">提醒方式：</span>
              <span class="trigger-value">{{ item.channels.join(',') }}</span>
            </div>
            <div class="trigger-padding trigger-tip">
              <span class="trigger-lebel">提醒内容：</span>
              <a-tooltip class="trigger-value" :title="item.messageTemplate">
                {{ item.messageTemplate }}
              </a-tooltip>
            </div>
            <div class="trigger-icon">
              <edit-outlined style="padding-right: 13px" @click="() => triggerMessage('btn', item)"/>
              <delete-outlined style="padding-right: 13px" @click="deleteMessage('btn', index)"/>
              <a-switch v-model:checked="item.enablePass"/>
            </div>
          </div>
        </template>
      </div>
      <div style="margin-top: 32px" v-if="timeoutTriggerShow">
        <div :class="['message-title',{'btn-trigger': messageTriggers.timeoutTrigger.length > 0}]">
          <span class="message-label">超时通知</span>
          <plus-circle-outlined @click="() => triggerMessage('timeout')"/>
        </div>
        <template v-for="(item, index) in messageTriggers.timeoutTrigger" :key="index">
          <div class="trigger">
            <div>
              <span class="trigger-lebel">超过时间：</span>
              <span class="trigger-value">{{ item.triggerValue }}</span>
            </div>
            <div class="trigger-padding">
              <span class="trigger-lebel">提醒对象：</span>
              <span class="trigger-value">{{ item.noticerTypes.join(',') }}</span>
            </div>
            <div class="trigger-padding">
              <span class="trigger-lebel">提醒方式：</span>
              <span class="trigger-value">{{ item.channels.join(',') }}</span>
            </div>
            <div class="trigger-padding">
              <span class="trigger-lebel">提醒次数：</span>
              <span class="trigger-value">{{ item.triggerTimes }}</span>
            </div>
            <div class="trigger-padding trigger-tip">
              <span class="trigger-lebel">提醒内容：</span>
              <a-tooltip class="trigger-value" :title="item.messageTemplate">
                {{ item.messageTemplate }}
              </a-tooltip>
            </div>
            <div class="trigger-icon">
              <edit-outlined style="padding-right: 13px" @click="() => triggerMessage('timeout', item)"/>
              <delete-outlined style="padding-right: 13px" @click="deleteMessage('timeout', index)"/>
              <a-switch v-model:checked="item.enablePass"/>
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
import {reactive, ref} from "vue";
import {useStore} from "vuex";
import MessageNotice from "@/components/workflow/messageNotice.vue";

let props = defineProps({messageTriggerBtnOptions: {type: Array}});
let emit = defineEmits(['refreshMessage']);
let store = useStore();
let messageTriggers = reactive({
  btnTrigger: [],
  timeoutTrigger: []
});
let messageNoticeRef = ref();
let messageType = ref('');
let timeoutTriggerShow = ref(false);

function init(currentElement) {
  debugger
  let currentElementTask = currentElement.task;
  timeoutTriggerShow.value = currentElement.element.type === 'bpmn:UserTask';
  if (Object.keys(currentElementTask).length > 0) {
    let messageTriggers = currentElementTask.messageTriggers || [];
    messageTriggers.forEach(trigger => {
      if (trigger.triggerValue === '按钮操作后') {
        messageTriggers.btnTrigger.push(trigger);
      } else if (trigger.triggerValue === '超时自动触发') {
        messageTriggers.timeoutTrigger.push(trigger);
      }
    });
  }
}
function triggerMessage(type, item) {
  messageType.value = type;
  messageNoticeRef && messageNoticeRef.value.openModal(type, item || {});
}
function deleteMessage(type, index) {
  if (type === 'btn') {
    messageTriggers.btnTrigger.splice(index, 1);
  } else {
    messageTriggers.timeoutTrigger.splice(index, 1);
  }
}
function refreshMessage(message) {
  if (messageType.value === 'btn') {
    messageTriggers.btnTrigger.push(message);
  } else {
    messageTriggers.timeoutTrigger.push(message);
  }
  emit('refreshMessage', messageTriggers);
}

defineExpose({init});
</script>

<style scoped lang="less">
.properties-panel {
  .right-trigger {
    background: #FFFFFF;
    border: 1px solid rgba(0, 21, 41, 0.12);
    border-radius: 50px;
    height: 22px;
    width: 22px;
    cursor: pointer;
    transition: color 0.3s;
    position: absolute;
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 2;
    right: 299px;
    top: 50%;

    &:hover {
      border: 1px solid rgba(0, 21, 41, 1);
    }

    span {
      color: #000000;
      font-size: 12px;
    }
  }
}

.left-trigger {
  width: 24px;
  background: #FFFFFF;
  box-shadow: 0 7px 12px 0 rgba(0, 0, 0, 0.15);
  cursor: pointer;
  padding-top: 8px;
  display: flex;
  justify-content: center;
  margin-right: -24px;

  span {
    color: #000000;
    font-size: 12px;
  }
}
</style>