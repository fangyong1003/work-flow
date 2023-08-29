<!--流程配置面板-->
<template>
  <a-row justify="space-between" class="model">
    <div id="canvas" ref="bpmnCanvasRef" style="height: 100%;flex: auto;"></div>
    <RewritePanel ref="rewritePanelRef" :workflowDetail="workflowDetail" :showType="props.showType"/>
  </a-row>
</template>

<script setup>
import BpmnModeler from 'bpmn-js/lib/Modeler';
import BpmnViewer from 'bpmn-js/lib/Viewer';
import RewritePaletteProvider from '@/views/additionalModules/palette';
import RewritePanel from '@/views/additionalModules/panel/rewritePanel.vue';
//小地图
import minimapModule from 'diagram-js-minimap';
//网格
import gridModule from 'diagram-js-grid';
import translateLocale from '@/i18n/translateUtil';
import {markRaw, ref} from "vue";
import {useStore} from "vuex";
import EmptyXML from '@/utils/emptyXML';

let props = defineProps({showType: {type: String, default: 'apply'}});
let store = useStore();
let bpmnCanvasRef = ref();
let rewritePanelRef = ref();
let workflowDetail = ref({});
let bpmnModeler = null;

function init(detail) {
  workflowDetail.value = detail;
  initModeler();
  if (!detail.content) {
    createNewDiagram();
  } else {
    createNewDiagram(detail.content);
  }
}

function initModeler() {
  let translateLocaleModule = {
    translate: ['value', translateLocale]
  };
  if (props.showType === 'detail') {
    bpmnModeler = new BpmnViewer({
      container: bpmnCanvasRef.value,
      additionalModules: [
        translateLocaleModule,
        minimapModule,
        gridModule
      ]
    });
  } else {
    bpmnModeler = new BpmnModeler({
      container: bpmnCanvasRef.value,
      additionalModules: [
        translateLocaleModule,
        minimapModule,
        gridModule,
        RewritePaletteProvider
      ]
    });
  }
  store.dispatch('bpmnModeler/setModeler', {modeler: markRaw(bpmnModeler), showType: props.showType});
  bpmnModeler?.get('grid')?.toggle(false);
  rewritePanelRef && rewritePanelRef.value.init(bpmnModeler);
}

function createNewDiagram(xml) {
  let timestamp = Date.now();
  const xmlString = xml || EmptyXML(`Process_${timestamp}`, `业务流程_${timestamp}`);
  bpmnModeler.importXML(xmlString);
}

function getSubmitInfo() {
  return rewritePanelRef.value.getPanelInfo();
}

defineExpose({
  init,
  getSubmitInfo
});
</script>

<style scoped lang="less">

</style>