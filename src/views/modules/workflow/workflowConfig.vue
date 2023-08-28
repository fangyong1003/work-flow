<!--流程配置-->
<template>
  <div v-if="props.visible" class="workflow">
    <a-row class="header">
      <!--             v-if="hasBtnAuth($route.meta.permissions, 'sys:role:button:add')"-->
      <a-button type="primary" @click="processValidator">流程校验</a-button>
      <a-button type="primary" @click="save">保存</a-button>
      <a-button type="primary" @click="openModal('online')">上线</a-button>
      <a-button type="primary" @click="openModal('offline')">下线</a-button>
      <a-button @click="goBack(false)">关闭</a-button>
      <a-button type="primary" @click="openXMLPreviewModel">预览</a-button>
    </a-row>
    <a-row class="content">
      <workflow-config-model ref="workflowConfigModelRef"/>
    </a-row>
    <a-row class="footer" justify="end" align="middle">
      <environment-outlined style="margin-right: 25px;" @click="minimapToggle"/>
      <table-outlined style="margin-right: 25px" @click="gridToggle"/>
    </a-row>
    <workflow-config-enable ref="workflowEnableRef" @get-list="isQuery => goBack(isQuery)"/>
  </div>
</template>

<script setup>
import {createVNode, nextTick, ref, watch} from "vue";
import {EnvironmentOutlined, TableOutlined} from '@ant-design/icons-vue';
import {message, Modal} from 'ant-design-vue';
import API from '@/api/workflow';
import {hasBtnAuth} from "@/utils";
import WorkflowConfigEnable from "@/components/workflow/workflowConfigEnable.vue";
import WorkflowConfigModel from "@/components/workflow/workflowConfigModel.vue";
import {useStore} from "vuex";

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
    let {xml} = await store.state.bpmnModeler.modeler.saveXML();
    console.log(xml)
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

</style>