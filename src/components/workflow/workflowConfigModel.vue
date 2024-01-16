<!--流程配置面板-->
<template>
  <a-row justify="space-between" class="model">
    <context-menu ref="contextMenuRef">
      <div id="canvas" ref="bpmnCanvasRef" style="height: 100%;flex: auto;"></div>
    </context-menu>
    <RewritePanel ref="rewritePanelRef" :showType="props.showType"/>
  </a-row>
</template>

<script setup>
import BpmnModeler from 'bpmn-js/lib/Modeler';
import BpmnViewer from 'bpmn-js/lib/Viewer';
//小地图
import minimapModule from 'diagram-js-minimap';
//网格
import gridModule from 'diagram-js-grid';
//流程校验
import lintModule from 'bpmn-js-bpmnlint';
import bpmnLint from '@/views/additionalModules/lint/bpmnlint';
//移动画布
import moveCanvasModule from 'diagram-js/lib/navigation/movecanvas'
import translateLocale from '@/i18n/translateUtil';
import {markRaw, onMounted, ref, watch} from "vue";
import {useStore} from "vuex";
import EmptyXML from '@/views/additionalModules/emptyXML';
import RewritePaletteModule from '@/views/additionalModules/palette';
import RewriteContextPadModule from '@/views/additionalModules/contextPad';
import RewriteLabelEditingModule from '@/views/additionalModules/labelEditing';
import RewritePanel from '@/views/additionalModules/panel/rewritePanel.vue';
import ContextMenu from '@/views/additionalModules/contextmenu/index.vue';

let props = defineProps({showType: {type: String, default: 'apply'}});
let store = useStore();
let bpmnCanvasRef = ref();
let rewritePanelRef = ref();
let workflowDetail = ref({});
let bpmnModeler = null;
let contextMenuRef = ref();

onMounted(() => {
  document.querySelector('.model') && document.querySelector('.model').addEventListener('contextmenu', function (ev) {
    ev.preventDefault();
  });
});

watch(() => store.state.bpmnModeler.modeler, (modeler) => {
  if (modeler) {
    initContextMenu(modeler);
  }
});

function initContextMenu(modeler) {
  modeler.on('element.contextmenu', (event) => {
    const {element, originalEvent} = event;
    // 自定义右键菜单
    contextMenuRef && contextMenuRef.value.initEventCallback(originalEvent, element);
  });
}

function init(detail) {
  workflowDetail.value = detail;
  initModeler(detail);
  if (!detail.content) {
    createDiagram();
  } else {
    createDiagram(detail.content);
  }
}

function initModeler(detail) {
  let translateLocaleModule = {
    translate: ['value', translateLocale]
  };
  if (props.showType === 'detail') {
    bpmnModeler = new BpmnViewer({
      container: bpmnCanvasRef.value,
      additionalModules: [
        translateLocaleModule,
        minimapModule,
        gridModule,
        moveCanvasModule
      ]
    });
  } else {
    bpmnModeler = new BpmnModeler({
      container: bpmnCanvasRef.value,
      additionalModules: [
        translateLocaleModule,
        minimapModule,
        gridModule,
        lintModule,
        RewritePaletteModule,
        RewriteContextPadModule,
        RewriteLabelEditingModule
      ],
      linting: {
        active: true,
        bpmnlint: bpmnLint
      },
      // keyboard: {bindTo: document}
    });
  }
  store.dispatch('bpmnModeler/setModeler', {modeler: markRaw(bpmnModeler), showType: props.showType});
  bpmnModeler?.get('grid')?.toggle(false);
  rewritePanelRef && rewritePanelRef.value.init(bpmnModeler, detail);
}

function createDiagram(xml) {
  const xmlString = xml || EmptyXML(workflowDetail.value.processKey, workflowDetail.value.processName);
  bpmnModeler.importXML(xmlString);
}

function getSubmitInfo(isOnline) {
  return rewritePanelRef.value.getPanelInfo(isOnline);
}

defineExpose({
  init,
  getSubmitInfo
});
</script>

<style scoped lang="less">

</style>