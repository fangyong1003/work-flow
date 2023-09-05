<!--流程配置-->
<template>
  <div v-if="props.visible" class="workflow">
    <a-row class="header" v-if="props.showType !== 'detail'">
      <a-button type="primary" @click="processValidator"
                v-if="hasBtnAuth($route.meta.permissions, 'workflow:manage:verify')">流程校验
      </a-button>
      <a-button type="primary" @click="save"
                v-if="hasBtnAuth($route.meta.permissions, 'workflow:manage:save')">保存
      </a-button>
      <a-button type="primary" @click="openModal('online')"
                v-if="hasBtnAuth($route.meta.permissions, 'workflow:manage:online')">上线
      </a-button>
      <a-button type="primary" @click="openModal('offline')"
                v-if="hasBtnAuth($route.meta.permissions, 'workflow:manage:offline')">下线
      </a-button>
      <a-button @click="goBack(false)">关闭</a-button>
      <a-button type="primary" @click="openXMLPreviewModel">预览</a-button>
    </a-row>
    <a-row class="content" :style="{margin: props.showType !== 'detail' ? '0 24px' : '0'}">
      <workflow-config-model ref="workflowConfigModelRef" :showType="props.showType"/>
    </a-row>
    <a-row class="footer" justify="end" align="middle">
      <environment-outlined style="margin-right: 25px;" @click="minimapToggle"/>
      <table-outlined style="margin-right: 25px" @click="gridToggle"/>
      <div style="margin-right: 32px">
        <MinusOutlined @click="zoomOut"/>
        <a-tooltip title="重置视图">
          <div class="scale" @click="zoomReset('fit-viewport')">
            {{ Math.floor(currentScale * 10) * 10 + '%' }}
          </div>
        </a-tooltip>
        <PlusOutlined @click="zoomIn"/>
      </div>
    </a-row>
    <workflow-config-enable ref="workflowEnableRef" @get-list="isQuery => goBack(isQuery)"/>
  </div>
</template>

<script setup>
import {createVNode, nextTick, ref, watch} from "vue";
import {EnvironmentOutlined, TableOutlined, MinusOutlined, PlusOutlined} from '@ant-design/icons-vue';
import {message, Modal} from 'ant-design-vue';
import API from '@/api/workflow';
import {hasBtnAuth} from "@/utils";
import WorkflowConfigEnable from "@/components/workflow/workflowConfigEnable.vue";
import WorkflowConfigModel from "@/components/workflow/workflowConfigModel.vue";
import {useStore} from "vuex";
import Big from "big.js";

let store = useStore();
let emit = defineEmits(['goBack']);
let props = defineProps({
  visible: {type: Boolean, default: false},
  record: {type: Object},
  showType: {type: String, default: 'apply'}
});
let workflowEnableRef = ref();
let workflowConfigModelRef = ref();
let minimap = null;
let gridModule = null;
let canvas = null;
let currentScale = ref(1);

watch(() => props.visible, (val) => {
  if (val) {
    getWorkflowModel().then(detail => {
      if (detail) {
        nextTick(() => {
          workflowConfigModelRef.value && workflowConfigModelRef.value.init(detail);
        });
      }
    });
  }
}, {
  immediate: true
});

watch(() => store.state.bpmnModeler.modeler, (modeler) => {
  if (modeler) {
    modeler.on('canvas.viewbox.changed', ({viewbox}) => {
      currentScale.value = viewbox.scale;
    });
  }
}, {
  deep: true
});

function getWorkflowModel() {
  return API.getWorkflowDefinitionEdit({id: props.record.id}).then(res => {
    if (res.code === '000000') {
      return res.data;
    } else {
      message.error(res.msg);
    }
  });
}

function goBack(isQuery) {
  emit('goBack', isQuery);
}

function openModal(type) {
  workflowEnableRef.value.openModal(type, props.record);
}

function processValidator() {

}

async function save() {
  try {
    debugger
    let {xml} = await store.state.bpmnModeler.modeler.saveXML();
    let submitInfo = workflowConfigModelRef.value.getSubmitInfo();
    if (!submitInfo) {
      return;
    }
    let params = {id: props.record.id, processKey: props.record.processKey, content: xml, tasks: submitInfo};
    API.workflowDefinitionModel(params).then(res => {
      if (res.code === '000000') {
        message.success(res.msg);
        goBack(true);
      } else {
        message.error(res.msg);
      }
    });
  } catch (err) {
    console.error(err);
  }
}

function minimapToggle() {
  minimap = store.state.bpmnModeler.modeler?.get('minimap');
  minimap && minimap.toggle();
}

function gridToggle() {
  gridModule = store.state.bpmnModeler.modeler?.get('grid');
  gridModule && gridModule.toggle();
}

function zoomReset(newScale) {
  canvas = store.state.bpmnModeler.modeler?.get('canvas');
  canvas && canvas.zoom(newScale, newScale === 'fit-viewport' ? undefined : {x: 0, y: 0});
}

function zoomOut() {
  if (currentScale.value > 0) {
    currentScale.value = new Big(currentScale.value).minus(0.1).toNumber();
    zoomReset(currentScale.value);
  }
}

function zoomIn() {
  currentScale.value = new Big(currentScale.value).plus(0.1).toNumber();
  zoomReset(currentScale.value);
}

async function openXMLPreviewModel() {
  let {xml} = await store.state.bpmnModeler.modeler.saveXML({format: true, preamble: true});
  Modal.info({
    width: 1500,
    title: '',
    content: createVNode('pre', {}, xml)
  });
}
</script>

<style lang="less" scoped>
.workflow {
  .anticon {
    cursor: pointer;
  }

  .scale {
    cursor: pointer;
    width: 34px;
    margin: 0 8px;
    display: inline-block;
    text-align: center;
  }
}
</style>