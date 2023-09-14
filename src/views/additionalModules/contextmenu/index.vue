<!--自定义右键菜单-->
<template>
  <a-dropdown :trigger="['contextmenu']">
    <slot></slot>
    <template #overlay>
      <a-menu class="rightMenu">
        <a-menu-item v-for="item in currentReplaceOptions" :key="item.actionName">
          <i :class="`context-menu_item_icon ${item.className}`"></i>
          <span @click="triggerAction(item, $event)">{{ translateLocale(item.label) }}</span>
        </a-menu-item>
      </a-menu>
    </template>
  </a-dropdown>
</template>

<script setup>
import {ref} from 'vue';
import translateLocale from '@/i18n/translateUtil';
import {isAppendAction} from '@/views/additionalModules/utils';
import contextMenuOptions from '@/views/additionalModules/contextmenu/contextMenuOptions';
import contextMenuActions from '@/views/additionalModules/contextmenu/contextMenuActions';
import {useStore} from "vuex";

let store = useStore();
const currentReplaceOptions = ref([]);
let currentElement = null;
const isAppend = ref(false);

const {appendAction, replaceAction} = contextMenuActions();

function initEventCallback(event, element) {
  currentElement = element || null;
  isAppend.value = isAppendAction(element);
  currentReplaceOptions.value = contextMenuOptions(element);
}

const triggerAction = (entry, event) => {
  try {
    let modeler = store.state.bpmnModeler.modeler;
    isAppend.value ? appendAction(entry.target, event, modeler) : replaceAction(entry.target, currentElement, modeler);
  } catch (e) {
    console.error(e);
  }
};

defineExpose({
  initEventCallback
});
</script>

<style lang="less" scoped>
.rightMenu {
  &.ant-dropdown-menu {
    padding: 8px 0;
    box-shadow: 0 0 16px 0 rgba(0, 21, 41, 0.15);
  }

  :deep(.ant-dropdown-menu-item) {
    padding: 7px 16px;

    &:hover {
      background: #ECF6FF;
      color: @blue-base;
    }
  }
}
</style>