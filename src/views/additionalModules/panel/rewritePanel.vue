<!--流程配置-属性面板-->
<template>
  <div style="height: 100%" v-if="isPanelMessage">
    <div v-if="!sidebarFold && currentElementId" class="properties-panel">
      <div class="right-trigger" @click="toggleCollapsed">
        <right-outlined/>
      </div>
      <a-tabs v-model:activeKey="tabsActiveKey" @tabClick="tabClick">
        <a-tab-pane tab="节点设置" key="1">
          <a-card :bordered="false" class="ant-form-card">
            <a-form ref='panelFormRef' layout="vertical" labelWrap :model="panelForm" :rules="rules"
                    style="margin-bottom: 32px">
              <a-form-item name="taskNameZn" label="节点名称:">
                <a-input v-model:value.trim="panelForm.taskNameZn" placeholder="请输入"
                         :disabled="taskNameDisabled || props.showType === 'detail'" @change="taskNameChange"></a-input>
              </a-form-item>
              <a-form-item name="taskDefKey" label="节点code码:">
                <a-input v-model:value.trim="panelForm.taskDefKey" placeholder="根据节点名称对应英文字母生成唯一编码"
                         disabled></a-input>
              </a-form-item>
            </a-form>
            <keep-alive>
              <component :key="currentElementId" :is="elementComponent[currentElementId]?.renderComponent?.component"
                         :elementDetail="elementComponent[currentElementId]?.task"
                         :showType="props.showType"
                         :globalVariables="workflowDetail.variables"
                         ref="elementComponentRefs"
                         @refresh-config="elementValue => refreshConfig(elementValue)"
                         @refresh-task="item => refreshTask(item)"/>
            </keep-alive>
          </a-card>
        </a-tab-pane>
        <a-tab-pane tab="消息设置" key="2" v-if="isShowMessage">
          <rewrite-panel-message ref="rewritePanelMessageRef"
                                 :message-trigger-btn-options="messageTriggerBtnOptions"
                                 @refresh-message="item => refreshMessage(item)"
                                 :showType="props.showType"/>
        </a-tab-pane>
      </a-tabs>
    </div>
    <div class="left-trigger" v-if="sidebarFold && currentElementId" @click="toggleCollapsed">
      <left-outlined/>
    </div>
  </div>
  <exclusive-gateway-condition ref="exclusiveGatewayConditionRef" :globalVariables="workflowDetail.variables"
                               :showType="props.showType"
                               @refresh-condition="item => refreshCondition(item)"/>
</template>

<script setup>
import {RightOutlined, LeftOutlined} from '@ant-design/icons-vue';
import {markRaw, nextTick, onMounted, ref, toRaw} from "vue";
import {debounce} from 'lodash-es';
import {useStore} from "vuex";
import {message} from "ant-design-vue";
import {getBusinessObject} from 'bpmn-js/lib/util/ModelUtil';
import {
  isMessageStartEvent,
  isStartEvent,
  getEventType,
  isSubprocess,
  isSequenceFlowLabel,
  setNameValue, isExclusiveGateway
} from '@/utils/bpmnUtil';
import RewritePanelMessage from "@/views/additionalModules/panel/rewritePanelMessage.vue";
import StartEvent from "@/views/additionalModules/panel/element/startEvent.vue";
import MessageEvent from "@/views/additionalModules/panel/element/messageEvent.vue";
import EndEvent from "@/views/additionalModules/panel/element/endEvent.vue";
import UserTask from "@/views/additionalModules/panel/element/userTask.vue";
import ServiceTask from "@/views/additionalModules/panel/element/serviceTask.vue";
import UserAPI from "@/api/user";
import Subprocess from "@/views/additionalModules/panel/element/subprocess.vue";
import ExclusiveGatewayCondition from "@/components/workflow/exclusiveGatewayCondition.vue";

let props = defineProps({showType: {type: String, default: 'apply'}});
let store = useStore();
let translate = null;
let sidebarFold = ref(false);
let tabsActiveKey = ref('1');
let rules = {
  taskNameZn: [{required: true, message: '必填项'}],
  taskDefKey: [{required: true, message: '必填项'}]
};
let panelForm = ref({
  taskName: '',
  taskNameZn: '',
  taskDefKey: ''
});
let panelFormRef = ref();
let currentElementId = ref('');
let elementComponent = markRaw({});
let elementComponentRefs = ref();
let rewritePanelMessageRef = ref();
let messageTriggerBtnOptions = [];
let taskNameDisabled = ref(false);
let isShowMessage = ref(true);
let isPanelMessage = ref(true);
let roleOption = ref([]);
let exclusiveGatewayConditionRef = ref();
let workflowDetail = ref({});

onMounted(() => {
  getRoles();
});

function getRoles() {
  let userInfo = JSON.parse(window.localStorage.getItem('loginUserMsg'));
  UserAPI.getAllRoleList({companyNo: userInfo.companyNo, roleName: '', roleStatus: ''}).then(res => {
    if (res.code === '000000') {
      roleOption.value = res.data || [];
    } else {
      roleOption.value = [];
      message.error(res.msg);
    }
  });
}

function init(modeler, detail) {
  translate = modeler.get('translate');
  workflowDetail.value = detail;
  addListener(modeler);
}

function addListener(modeler) {
  // 导入完成后默认选中 process 节点
  modeler.on('import.done', () => {
    setCurrentElement(null);
  });

  // 监听选择事件，修改当前激活的元素以及表单
  modeler.on('selection.changed', ({newSelection}) => {
    setCurrentElement(newSelection[0] || null);
  });

  modeler.on('element.changed', ({element}) => {
    let businessObject = getBusinessObject(element);
    if (elementComponent[businessObject.id] && businessObject.name) {
      let task = elementComponent[businessObject.id].task;
      task.taskNameZn = businessObject.name;
      panelForm.value.taskNameZn = businessObject.name;
      if (isSequenceFlowLabel(element)) {
        task.config = {
          ...task.config,
          sequenceFlow: {...task?.config?.sequenceFlow, ...{flowName: businessObject.name}}
        };
      }
    }
  });

  modeler.on('shape.added', ({element}) => {
    if (element) {
      if (isSequenceFlowLabel(element)) {
        return;
      }
      elementComponent[element.id] = {
        element: element,
        task: {},
        renderComponent: {}
      };
      let tasks = workflowDetail.value.tasks || [];
      tasks.find(item => {
        if (item?.taskDefKey === element.id) {
          elementComponent[element.id].task = item;
        }
      });
    }
  });

  modeler.on('shape.removed', ({element}) => {
    if (element) {
      delete elementComponent[element.id];
    }
  });

  modeler.on('connection.added', ({element}) => {
    if (element) {
      elementComponent[element.id] = {
        element: element,
        task: {}
      };
      let tasks = workflowDetail.value.tasks || [];
      tasks.find(item => {
        if (item?.taskDefKey === element.id) {
          elementComponent[element.id].task = item;
        }
      });
      if (Object.keys(elementComponent[element.id].task).length <= 0) {
        let taskName = element.type.split(':')[1];
        elementComponent[element.id].task = {
          taskName: taskName,
          taskNameZn: translate(taskName),
          taskDefKey: element.id
        };
      }
    }
  });

  modeler.on('connection.removed', ({element}) => {
    if (element) {
      delete elementComponent[element.id];
    }
  });

  modeler.on('element.click', ({element}) => {
    setCurrentElement(element);
  });

  modeler.on('element.dblclick', ({element}) => {
    if (isExclusiveGateway(element)) {
      let elementId = element.id;
      if (element.id.indexOf('_label') !== -1) {
        elementId = element.id.substring(0, element.id.indexOf('_label'));
      }
      exclusiveGatewayConditionRef && exclusiveGatewayConditionRef.value.openModal(elementComponent[elementId].task);
    }
  });
}

function reset() {
  currentElementId.value = '';
  panelForm.value = {
    taskName: '',
    taskNameZn: '',
    taskDefKey: ''
  };
}

// 设置选中元素
const setCurrentElement = debounce((activatedElement) => {
  tabsActiveKey.value = '1';
  if (!activatedElement || getEventType(activatedElement, 'bpmn:Process')) {
    reset();
    sidebarFold.value = true;
    store.dispatch('bpmnModeler/setElement', undefined);
    return;
  }

  if (activatedElement.type === 'label') {
    reset();
    sidebarFold.value = true;
    isPanelMessage.value = false;
    if (isExclusiveGateway(activatedElement)) {
      if (activatedElement.id.indexOf('_label') !== -1) {
        currentElementId.value = activatedElement.id.substring(0, activatedElement.id.indexOf('_label'));
      }
    }
    return;
  }
  sidebarFold.value = false;
  store.dispatch('bpmnModeler/setElement', markRaw(activatedElement));
  currentElementId.value = activatedElement.id;

  if (!elementComponent[activatedElement.id]) {
    return;
  }
  let task = elementComponent[activatedElement.id].task;
  if (Object.keys(task).length <= 0) {
    let taskName = activatedElement.type.split(':')[1];
    if (isMessageStartEvent(activatedElement)) {
      taskName = 'MessageEvent';
    }
    panelForm.value = {
      taskName: taskName,
      taskNameZn: translate(taskName),
      taskDefKey: activatedElement.id
    };
    elementComponent[activatedElement.id].task = panelForm.value;
    if (getEventType(activatedElement, 'bpmn:UserTask')) {
      setNameValue(activatedElement, panelForm.value.taskNameZn, store.state.bpmnModeler.modeling);
    }
  } else {
    panelForm.value = {
      taskName: task.taskName,
      taskNameZn: task.taskNameZn,
      taskDefKey: task.taskDefKey
    };
    nextTick(() => {
      panelFormRef.value && panelFormRef.value.validate(['taskNameZn']);
    });
  }

  setCurrentComponents(activatedElement);
}, 100);

function setCurrentComponents(element) {
  let renderComponent = {};
  messageTriggerBtnOptions = [];
  taskNameDisabled.value = false;
  isShowMessage.value = true;
  isPanelMessage.value = true;
  if (getEventType(element, 'bpmn:SequenceFlow')) {
    isPanelMessage.value = false;
  } else if (isStartEvent(element)) {
    taskNameDisabled.value = true;
    renderComponent = {key: 'StartEvent', component: StartEvent};
    messageTriggerBtnOptions = [
      {value: 'withdraw', label: '撤回'},
      {value: 'terminate', label: '终止'}
    ];
  } else if (isMessageStartEvent(element)) {
    taskNameDisabled.value = true;
    isShowMessage.value = false;
    renderComponent = {key: 'MessageEvent', component: MessageEvent};
  } else if (getEventType(element, 'bpmn:EndEvent')) {
    taskNameDisabled.value = true;
    renderComponent = {key: 'EndEvent', component: EndEvent};
    messageTriggerBtnOptions = [{value: 'forward', label: '转发'}];
  } else if (getEventType(element, 'bpmn:UserTask')) {
    renderComponent = {key: 'UserTask', component: UserTask};
    messageTriggerBtnOptions = [
      {value: 'pass', label: '同意'},
      {value: 'back', label: '退回'},
      {value: 'reject', label: '不通过'}
    ];
  } else if (getEventType(element, 'bpmn:ExclusiveGateway') || getEventType(element, 'bpmn:ParallelGateway') || getEventType(element, 'bpmn:InclusiveGateway')) {
    isShowMessage.value = false;
  } else if (getEventType(element, 'bpmn:ServiceTask')) {
    isShowMessage.value = false;
    renderComponent = {key: 'ServiceTask', component: ServiceTask};
  } else if (isSubprocess(element)) {
    isShowMessage.value = false;
    renderComponent = {key: 'Subprocess', component: Subprocess};
  }
  if (Object.keys(renderComponent).length > 0) {
    elementComponent[element.id].renderComponent = renderComponent;
    nextTick(() => {
      elementComponentRefs.value.init({roleOption: roleOption.value});
    });
  }
}

function toggleCollapsed() {
  sidebarFold.value = !sidebarFold.value;
}

function tabClick(targetKey) {
  tabsActiveKey.value = targetKey;
  if (targetKey === '2') {
    nextTick(() => {
      rewritePanelMessageRef && rewritePanelMessageRef.value.init(elementComponent[currentElementId.value]);
    });
  }
}

function taskNameChange(event) {
  let value = event.currentTarget.value;
  let activeElement = store.state.bpmnModeler.activeElement;
  let task = elementComponent[currentElementId.value].task;
  task.taskNameZn = value;
  if (getEventType(activeElement, 'bpmn:UserTask')) {
    setNameValue(activeElement, value, store.state.bpmnModeler.modeling);
  }
}

function refreshMessage(messageTriggers) {
  let task = elementComponent[currentElementId.value].task;
  task.messageTriggers = [...messageTriggers.btnTrigger, ...messageTriggers.timeoutTrigger];
}

function refreshTask(item) {
  let task = elementComponent[currentElementId.value].task;
  task.assignRules = item.assignRules;
  task.customForm = Object.keys(item.customForm).length > 0 ? item.customForm : null;
  task.variables = item.variables;
}

function refreshConfig(panelForm) {
  let task = elementComponent[currentElementId.value].task;
  task.config = {...task.config, ...panelForm};
}

function refreshCondition(sequenceFlow) {
  let task = elementComponent[currentElementId.value]?.task;
  if (task) {
    let activeElement = elementComponent[currentElementId.value]?.element;
    setNameValue(activeElement, sequenceFlow.flowName, toRaw(store.state.bpmnModeler.modeling));
    task.config = {...task.config, sequenceFlow: {...task?.config?.sequenceFlow, ...sequenceFlow}};
  }
}

function getPanelInfo(isOnline) {
  if (Object.keys(elementComponent).length <= 0) {
    message.info('请添加至少一个流程节点');
    return;
  }
  let tasks = [];
  let flag = false, content = '';
  for (let key in elementComponent) {
    let element = elementComponent[key].element;
    let task = Object.assign({}, elementComponent[key].task);
    if (Object.keys(task).length > 0) {
      if (!task.taskNameZn) {
        flag = true;
        content = '请填写节点名称';
        break;
      }
      if (isOnline === 'online') {
        if (task.taskName === 'UserTask' && (!task?.assignRules || task?.assignRules?.length <= 0)) {
          flag = true;
          content = '请添加审批人';
          break;
        }
        if (task.taskName === 'SequenceFlow' && isExclusiveGateway(element) && (!task?.config?.sequenceFlow?.conditions || task?.config?.sequenceFlow?.conditions?.length <= 0)) {
          flag = true;
          content = '请添加出口条件';
          break;
        }
      }
      tasks.push(task);
    }
  }
  if (flag) {
    message.info(content);
    return;
  }
  return tasks;
}

defineExpose({init, getPanelInfo});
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

  .ant-tabs {
    height: 100%;
    overflow: auto;

    &::-webkit-scrollbar {
      display: none;
    }
  }
}

.left-trigger {
  height: 100%;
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