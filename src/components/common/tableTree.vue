<!--表格树-->
<template>
  <table class="tableTreeStyle">
    <tr v-for="(tdList, index) in treeInfo.trList" :key="index">
      <td v-for="tdData in tdList" :key="tdData[props.fieldNames.key]"
          :rowspan="tdData.rowSpan"
          :colspan="tdData.colSpan">
        <template v-if="tdData.isBtnAuth">
          <template v-for="btn in tdData.btnList" :key="btn.permsNo">
            <template v-if="props.showCheckbox">
              <a-checkbox v-if="btn[props.fieldNames.label]" v-model:checked="btn.isChecked"
                          @change="event => handleCheck(btn, event.target.checked)">
                {{ btn[props.fieldNames.label] }}
              </a-checkbox>
            </template>
            <template v-else>
              <slot name="node" :node="btn">
                <div :style="[{color: btn.isChecked ? '' : 'rgba(93,93,93,0.5)'}]" class="btn">
                  {{ btn[props.fieldNames.label] }}
                </div>
              </slot>
            </template>
          </template>
        </template>
        <template v-else>
          <template v-if="props.showCheckbox">
            <a-checkbox v-if="tdData[props.fieldNames.label]" v-model:checked="tdData.isChecked"
                        @change="event => handleCheck(tdData, event.target.checked)">
              {{ tdData[props.fieldNames.label] }}
            </a-checkbox>
          </template>
          <template v-else>
            <slot name="node" :node="tdData">
              <div :style="[{color: tdData.isChecked ? '' : 'rgba(93,93,93,0.5)'}]" class="btn">{{
                  tdData[props.fieldNames.label]
                }}
              </div>
            </slot>
          </template>
        </template>
      </td>
    </tr>
  </table>
</template>

<script setup>
import {reactive, watch, nextTick, onUnmounted} from "vue";
import TableTree from '@/utils/tableTree';
import {
  getAllParentNodeList,
  setParentCheckYes,
  setChildrenCheck,
  getAllCheckedNodeList
} from '@/utils/tableTree';

const props = defineProps({
  //tree源数据
  originData: {type: Array},
  // 是否显示复选框：是-true | 否-false
  showCheckbox: {type: Boolean, default: false},
  fieldNames: {
    type: Object,
    default() {
      return {
        key: 'permsNo',
        label: 'name',
        children: 'tmenuSubordinateList',
        parentKey: 'parentPermsNo',
        level: 'type'
      };
    }
  },
  checkedData: {type: Array}
});
let treeInfo = reactive({
  treeData: [],   // // 源数据
  trList: []   //树格式为table后的tr列表（实际展示的数据）
});

watch(props.originData, (newVal) => {
  if (newVal.length > 0) {
    treeInfo.treeData = JSON.parse(JSON.stringify(newVal));
    nextTick(() => {
      getTrList(treeInfo.treeData);
    });
  } else {
    treeInfo.treeData = [];
    treeInfo.trList = [];
  }
}, {
  immediate: true,
  deep: true
});

watch(props.checkedData, (newVal) => {
  setParentCheckYes(treeInfo.treeData, newVal, true);
}, {
  immediate: true,
  deep: true
});

function getTrList(tree) {
  if (tree) {
    let tableTree = new TableTree({tree: tree, checkedData: props.checkedData});
    treeInfo.trList = tableTree.generate(false);
  }
}

function handleCheck(node, checked) {
  if (checked) {
    const parentAll = getAllParentNodeList(treeInfo.treeData, node[props.fieldNames.key]);
    setParentCheckYes(treeInfo.treeData, parentAll, checked);
    setChildrenCheck(treeInfo.treeData, node, checked);
  } else {
    setChildrenCheck(treeInfo.treeData, node, checked);
    // parentShouldUnCheck(treeInfo.treeData, node);
  }
}

function getCheckedNodeList() {
  return getAllCheckedNodeList(treeInfo.treeData);
}

onUnmounted(() => {
  treeInfo.treeData = [];
  treeInfo.trList = [];
});

defineExpose({getCheckedNodeList});
</script>

<style scoped lang="less">
.tableTreeStyle {
  td {
    padding-bottom: 0;
  }

  .btn {
    display: inline-block;
    margin: 0 10px 10px 0;

    &:last-child {
      padding-right: 0;
    }
  }
}
</style>