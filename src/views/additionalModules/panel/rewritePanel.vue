<!--流程配置-属性面板-->
<template>
  <div style="height: 100%">
    <div v-if="!sidebarFold" class="properties-panel">
      <div v-if="currentElementId">
        <div class="right-trigger" @click="toggleCollapsed">
          <right-outlined/>
        </div>
        <a-tabs v-model:activeKey="tabsActiveKey" @tabClick="tabClick">
          <a-tab-pane tab="节点设置" key="1">
            <a-card :bordered="false" class="ant-form-card">
              <a-form layout="vertical" labelWrap :model="panelForm" :rules="rules">
                <a-form-item name="taskNameZn" label="节点名称">
                  <a-input v-model:value.trim="panelForm.taskNameZn" placeholder="请输入"
                           :disabled="taskNameDisabled"></a-input>
                </a-form-item>
                <a-form-item name="taskDefKey" label="节点code码">
                  <a-input v-model:value.trim="panelForm.taskDefKey" placeholder="根据节点名称对应英文字母生成唯一编码"
                           disabled></a-input>
                </a-form-item>
              </a-form>
              <template v-for="item in renderComponents" :key="item.key">
                <component :is="item.component" :elementDetail="item.task" style="margin-top: 32px"
                           :ref="el => setItemRefs(el, item.key)"/>
              </template>
            </a-card>
          </a-tab-pane>
          <a-tab-pane tab="消息设置" key="2" v-if="isShowMessage">
            <rewrite-panel-message ref="rewritePanelMessageRef"
                                   :message-trigger-btn-options="messageTriggerBtnOptions"
                                   @refresh-message="item => refreshMessage(item)"/>
          </a-tab-pane>
        </a-tabs>
      </div>
    </div>
    <div class="left-trigger" v-if="sidebarFold && currentElementId" @click="toggleCollapsed">
      <left-outlined/>
    </div>
  </div>
</template>

<script setup>
import {RightOutlined, LeftOutlined} from '@ant-design/icons-vue';
import {markRaw, nextTick, ref} from "vue";
import {debounce} from 'lodash-es';
import {useStore} from "vuex";
import {message} from "ant-design-vue";
import {isEndEvent, isMessageStartEvent, isStartEvent, isUserTask} from '@/utils/bpmnDefinitionUtil';
import RewritePanelMessage from "@/views/additionalModules/panel/rewritePanelMessage.vue";
import StartEvent from "@/views/additionalModules/panel/element/startEvent.vue";
import MessageEvent from "@/views/additionalModules/panel/element/messageEvent.vue";
import EndEvent from "@/views/additionalModules/panel/element/endEvent.vue";
import UserTask from "@/views/additionalModules/panel/element/userTask.vue";

let props = defineProps({workflowDetail: {type: Object, default: {}}});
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
let currentElementId = ref('');
let renderComponents = markRaw([]);
let elementComponentRefs = ref({});
let elementComponent = markRaw({});
let rewritePanelMessageRef = ref();
let messageTriggerBtnOptions = ref([]);
let taskNameDisabled = ref(false);
let isShowMessage = ref(true);

function init(modeler) {
  translate = modeler.get('translate');
  // !currentElementId.value && setCurrentElement(null);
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

  // modeler.on('element.changed', ({element}) => {
  //   // 保证 修改 "默认流转路径" 等类似需要修改多个元素的事件发生的时候，更新表单的元素与原选中元素不一致。
  //   if (element && element.id === currentElementId.value) {
  //     setCurrentElement(element);
  //   }
  // });

  modeler.on('shape.added', ({element}) => {
    elementComponent[element.id] = {
      element: element,
      task: {},
      renderComponents: []
    };
    let tasks = props.workflowDetail.tasks || [];
    tasks.find(item => {
      if (item?.taskDefKey === element.id) {
        elementComponent[element.id].task = item;
      }
    });
  });

  modeler.on('shape.removed', ({element}) => {
    delete elementComponent[element.id];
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

// 设置选中元素，更新 store
const setCurrentElement = debounce((element) => {
  let activatedElement = element;
  tabsActiveKey.value = '1';
  if (!activatedElement) {
    reset();
    sidebarFold.value = true;
    store.dispatch('bpmnModeler/setElement', undefined);
    return;
  }

  sidebarFold.value = false;
  store.dispatch('bpmnModeler/setElement', markRaw(activatedElement));
  currentElementId.value = activatedElement.id;
  let task = elementComponent[activatedElement.id].task;
  if (Object.keys(task).length <= 0) {
    panelForm.value = {
      taskName: activatedElement.type.split(':')[1],
      taskNameZn: translate(activatedElement.type.split(':')[1]),
      taskDefKey: activatedElement.id
    };
  } else {
    panelForm.value = {
      taskName: task.taskName,
      taskNameZn: translate(task.taskName),
      taskDefKey: task.taskDefKey
    };
  }

  setCurrentComponents(activatedElement);
}, 100);

function setCurrentComponents(element) {
  renderComponents.splice(0, renderComponents.length);
  taskNameDisabled.value = false;
  isShowMessage.value = true;
  if (isStartEvent(element)) {
    taskNameDisabled.value = true;
    renderComponents.push({key: 'StartEvent', component: StartEvent, task: elementComponent[element.id].task});
    messageTriggerBtnOptions = [
      {value: '撤回', label: '撤回'},
      {value: '终止', label: '终止'}
    ];
  } else if (isMessageStartEvent(element)) {
    taskNameDisabled.value = true;
    isShowMessage.value = false;
    renderComponents.push({
      key: 'MessageEvent',
      component: MessageEvent,
      task: elementComponent[element.id].task
    });
  } else if (isEndEvent(element)) {
    taskNameDisabled.value = true;
    renderComponents.push({key: 'EndEvent', component: EndEvent, task: elementComponent[element.id].task});
  } else if (isUserTask(element)) {
    renderComponents.push({key: 'UserTask', component: UserTask, task: elementComponent[element.id].task});
    messageTriggerBtnOptions = [
      {value: '同意', label: '同意'},
      {value: '退回', label: '退回'}
    ];
  }
  elementComponent[element.id].renderComponents = renderComponents;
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

function setItemRefs(el, key) {
  elementComponentRefs.value[key] = el;
}

function refreshMessage(messageTriggers) {
  let task = elementComponent[currentElementId].task;
  task.messageTriggers = [...messageTriggers.btnTrigger, ...messageTriggers.timeoutTrigger];
}

function getPanelInfo() {
  if (Object.keys(elementComponent).length <= 0) {
    message.info('请添加至少一个流程节点');
    return;
  }
  let tasks = [];
  let config = {};
  Object.keys(elementComponent).forEach(item => {
    let task = Object.assign({}, item.task);
    item.renderComponents.forEach(item => {
      let elementValue = elementComponentRefs.value[item.key].getElementValue();
      config = {...config, ...elementValue};
    });
    task.config = config;
    tasks.push(task);
  });
  // renderComponents.forEach(item => {
  //   let elementValue = elementComponentRefs.value[item.key].getElementValue();
  //   config = {...config, ...elementValue};
  // });
  // params.config = config;
  // params.messageTriggers = rewritePanelMessageRef && rewritePanelMessageRef.value.getPanelMessage();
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