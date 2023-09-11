<!--人工审批节点-->
<template>
  <a-form layout="vertical" labelWrap :model="panelForm" :rules="rules" class="operation-form">
    <div class="operation-form-div" style="margin-bottom: 32px">
      <div :class="['message-title',{'btn-trigger': task.assignRules.length > 0}]">
        <span class="message-label ant-form-item-required">审批人:</span>
        <plus-circle-outlined @click="openModal('approval')"
                              v-if="props.showType !== 'detail'"/>
        <!--        <edit-outlined @click="openModal('approval', task.assignRules[0])"-->
        <!--                       v-if="props.showType !== 'detail' && task.assignRules.length > 0"/>-->
      </div>
      <template v-for="(item, index) in task.assignRules" :key="index">
        <template v-if="item.assignType === 'variable'">
          <a-row :class="['variable-trigger',{'trigger-padding': index > 0}]">
            <a-col :span="22">
              <span class="trigger-value">{{ item.assignValues[0].name }}</span>
            </a-col>
            <a-col :span="2">
              <close-outlined @click="deleteVariables('approval', {index}, item)"
                              v-if="props.showType !== 'detail'"/>
            </a-col>
          </a-row>
        </template>
        <template v-else-if="item.assignType === 'group' || item.assignType === 'assignee'">
          <div :class="[{'trigger-padding': index > 0}]">
            <a-row v-for="(assignValue, assignValueIndex) in item.assignValues" class='variable-trigger'>
              <a-col :span="22">
                <span class="trigger-value">{{ assignValue.name }}</span>
              </a-col>
              <a-col :span="2">
                <close-outlined @click="deleteVariables('approval', {subIndex:assignValueIndex, index:index}, item)"
                                v-if="props.showType !== 'detail'"/>
              </a-col>
            </a-row>
          </div>
        </template>
        <template v-else>
          <a-row :class="['variable-trigger',{'trigger-padding': index > 0}]">
            <a-col :span="22">
              <span class="trigger-value">{{ formatAssignType(item.assignType) }}</span>
            </a-col>
            <a-col :span="2">
              <close-outlined @click="deleteVariables('approval', {index}, item)"
                              v-if="props.showType !== 'detail'"/>
            </a-col>
          </a-row>
        </template>
      </template>
    </div>
    <a-form-item name="taskType" label="审批类型:">
      <a-select v-model:value="panelForm.taskType" placeholder="请选择" :options="taskTypeOptions"
                :disabled="props.showType === 'detail'"></a-select>
    </a-form-item>
    <div class="title ant-form-item-required" style="margin-top: 32px;">操作按钮：</div>
    <a-form-item name="enablePass" label="同意" class="operation-form-item">
      <a-switch v-model:checked="panelForm.enablePass" checked-children="开" un-checked-children="关"
                :disabled="props.showType === 'detail'"/>
    </a-form-item>
    <a-form-item name="enableReturn" label="退回" class="operation-form-item">
      <a-switch v-model:checked="panelForm.enableReturn" checked-children="开" un-checked-children="关"
                :disabled="props.showType === 'detail'"/>
    </a-form-item>
    <a-form-item name="enableReject" label="不通过" class="operation-form-item">
      <a-switch v-model:checked="panelForm.enableReject" checked-children="开" un-checked-children="关"
                :disabled="props.showType === 'detail'"/>
    </a-form-item>
    <a-form-item label="自动同意规则:">
      <a-row style="margin-top: 8px;">
        <a-col :span="24" style="margin-bottom: 16px">
          <a-checkbox v-model:checked="panelForm.applierAuto" :disabled="props.showType === 'detail'">审批人是申请人
          </a-checkbox>
        </a-col>
        <a-col :span="24" style="margin-bottom: 16px">
          <a-checkbox v-model:checked="panelForm.lastApproverAuto" :disabled="props.showType === 'detail'">
            审批人与上一个节点审批人相同
          </a-checkbox>
        </a-col>
        <a-col :span="24">
          <a-checkbox v-model:checked="panelForm.approverAuto" :disabled="props.showType === 'detail'">
            审批人在该流程已审批过
          </a-checkbox>
        </a-col>
      </a-row>
    </a-form-item>
    <div class="operation-form-div" style="margin-top: 32px;">
      <div :class="['message-title',{'btn-trigger': Object.keys(task.customForm).length > 0}]">
        <span class="message-label">定制页面:</span>
        <plus-circle-outlined @click="openModal('customForm')"
                              v-if="props.showType !== 'detail' && Object.keys(task.customForm).length === 0"/>
      </div>
      <div class="variable-trigger" v-if="Object.keys(task.customForm).length > 0">
        <span class="trigger-value">{{ task.customForm.name }}</span>
        <div class="trigger-icon" v-if="props.showType !== 'detail'">
          <edit-outlined style="padding-right: 13px" @click="() => openModal('customForm', task.customForm)"/>
          <delete-outlined style="padding-right: 13px" @click="deleteVariables('customForm', {})"/>
        </div>
      </div>
    </div>
    <div class="operation-form-div" style="margin: 32px 0;">
      <div :class="['message-title',{'btn-trigger': task.variables.length > 0}]">
        <span class="message-label">变量字段:</span>
        <plus-circle-outlined @click="openModal('variables')" v-if="props.showType !== 'detail'"/>
      </div>
      <template v-for="(item, index) in task.variables" :key="index">
        <div class="trigger" style="padding-bottom: 8px;">
          <div>
            <span class="trigger-value">{{ item.name }}</span>
          </div>
          <div class="trigger-padding">
            <span class="trigger-value">{{ item.mandatory ? '必填' : '非必填' }}</span>
          </div>
          <div class="trigger-padding">
            <span class="trigger-value">{{ formatTypes(item.type) }}</span>
          </div>
          <div class="trigger-padding trigger-tip" v-if="item.allowValues.length > 0">
            <a-tooltip class="trigger-value" :title="item.allowValues">
              {{ item.allowValues.join(',') }}
            </a-tooltip>
          </div>
          <!--          <div class="trigger-icon" v-if="props.showType !== 'detail'">-->
          <!--            <edit-outlined style="padding-right: 13px" @click="() => openModal('variables', item, index)"/>-->
          <!--            <delete-outlined style="padding-right: 13px" @click="deleteVariables('variables', {index})"/>-->
          <!--            <a-switch v-model:checked="item.visible"/>-->
          <!--          </div>-->
        </div>
      </template>
    </div>
    <a-form-item label="审批脱敏:">
      <a-row style="margin-top: 8px;">
        <a-col :span="24" style="margin-bottom: 16px">
          <a-checkbox v-model:checked="panelForm.desensitizeResult" value="desensitizeResult"
                      :disabled="props.showType === 'detail'">审批结果意见脱敏
          </a-checkbox>
        </a-col>
        <a-col :span="24">
          <a-checkbox v-model:checked="panelForm.desensitizeApprover" value="desensitizeApprover"
                      :disabled="props.showType === 'detail'">审批人脱敏
          </a-checkbox>
        </a-col>
      </a-row>
    </a-form-item>
    <a-form-item name="sensitiveGroups" label="脱敏可见角色:">
      <a-select v-model:value="panelForm.sensitiveGroups" placeholder="请选择" show-search
                :field-names="{ label: 'name', value: 'roleNo' }" mode="multiple"
                :filter-option="true" option-filter-prop="name" :options="roleOption"
                :disabled="props.showType === 'detail'"/>
    </a-form-item>
  </a-form>
  <approver-add ref="approverAddRef" @refresh-message="item => refreshMessage(item)"
                :globalVariables="props.globalVariables"/>
  <custom-form-add ref="customFormRef" @refresh-message="item => refreshMessage(item)"/>
  <variables-choose ref="variablesRef" @refresh-message="item => refreshMessage(item)" :formatTypes="formatTypes"
                    :globalVariables="props.globalVariables"/>
</template>

<script setup>
import {PlusCircleOutlined, EditOutlined, DeleteOutlined, CloseOutlined} from '@ant-design/icons-vue';
import {reactive, ref, watch} from "vue";
import {useStore} from "vuex";
import ApproverAdd from '@/components/workflow/approverAdd.vue';
import CustomFormAdd from "@/components/workflow/customFormAdd.vue";
import VariablesChoose from "@/components/workflow/variablesChoose.vue";

let props = defineProps({
  elementDetail: {type: Object, default: {}},
  showType: {type: String, default: 'apply'},
  globalVariables: {type: Array, default: []}
});
let emit = defineEmits(['refreshConfig', 'refreshTask']);
let store = useStore();
let task = reactive({
  assignRules: [],
  customForm: {},
  variables: []
});
let panelForm = ref({
  taskType: '排他审批',
  enablePass: true,
  enableReturn: true,
  enableReject: false,
  applierAuto: false,
  lastApproverAuto: false,
  approverAuto: false,
  desensitizeResult: false,
  desensitizeApprover: false,
  sensitiveGroups: []
});
let rules = {
  approver: [{required: true, message: '必填项'}],
  taskType: [{required: true, message: '必填项'}]
};
let taskTypeOptions = ref([
  {value: 'exclusive', label: '排他审批'},
  {value: 'parallel', label: '多人并签'},
  {value: 'sequence', label: '多人顺序签'}
]);
let modalType = ref('');
let currentEditIndex = ref(undefined);
let approverAddRef = ref();
let customFormRef = ref();
let variablesRef = ref();
let roleOption = ref([]);

watch(() => panelForm.value, (val) => {
  emit('refreshConfig', val);
}, {
  deep: true
});

function init(options) {
  roleOption.value = options.roleOption;
  if (Object.keys(props.elementDetail).length > 0) {
    task.assignRules = props.elementDetail.assignRules || [];
    task.customForm = props.elementDetail.customForm || {};
    task.variables = props.elementDetail.variables || [];
    let {
      taskType,
      enablePass,
      enableReturn,
      enableReject,
      applierAuto,
      lastApproverAuto,
      approverAuto,
      desensitizeResult,
      desensitizeApprover,
      sensitiveGroups
    } = props.elementDetail?.config || {};
    panelForm.value.taskType = taskType ?? 'exclusive';
    panelForm.value.enablePass = enablePass ?? true;
    panelForm.value.enableReturn = enableReturn ?? true;
    panelForm.value.enableReject = enableReject ?? false;
    panelForm.value.applierAuto = applierAuto ?? false;
    panelForm.value.lastApproverAuto = lastApproverAuto ?? false;
    panelForm.value.approverAuto = approverAuto ?? false;
    panelForm.value.desensitizeResult = desensitizeResult ?? false;
    panelForm.value.desensitizeApprover = desensitizeApprover ?? false;
    panelForm.value.sensitiveGroups = sensitiveGroups ?? [];
  }
}

function openModal(type, detail, index) {
  modalType.value = type;
  currentEditIndex.value = index;
  if (type === 'approval') {
    approverAddRef.value.openModal(detail);
  } else if (type === 'customForm') {
    customFormRef.value.openModal(detail);
  } else if (type === 'variables') {
    variablesRef.value.openModal(task.variables);
  }
}

function deleteVariables(type, {subIndex, index}, params = {}) {
  if (type === 'approval') {
    if (params.assignType === 'group' || params.assignType === 'assignee') {
      params.assignValues.splice(subIndex, 1);
      if (params.assignValues <= 0) {
        task.assignRules.splice(index, 1);
      }
    } else {
      task.assignRules.splice(index, 1);
    }
  } else if (type === 'customForm') {
    task.customForm = {};
  } else if (type === 'variables') {
    task.variables.splice(index, 1);
  }
}

function refreshMessage(item) {
  if (modalType.value === 'approval') {
    let params = {assignType: item.assignType, assignValues: []};
    if (item.assignType === 'variable') {
      params.assignValues.push({
        code: item.variableCode,
        name: item.variableName
      });
    } else if (item.assignType === 'assignee' || item.assignType === 'group') {
      let assignValues = [];
      item.assignCodeArr.forEach(assignCode => {
        let code = item.assignType === 'assignee' ? assignCode.operatorNo : assignCode.roleNo;
        let name = assignCode.name;
        if (item.assignType === 'group' && assignCode.operatorName) {
          name = `${assignCode.name}(${assignCode.operatorName})`;
        }
        assignValues.push({code: code, name: name});
      });
      params.assignValues = assignValues;
    }
    let assignRuleIndex = task.assignRules.findIndex(assignRule => assignRule.assignType === item.assignType);
    if (assignRuleIndex !== -1) {
      task.assignRules.splice(assignRuleIndex, 1, params);
    } else {
      task.assignRules.push(params);
    }
  } else if (modalType.value === 'customForm') {
    task.customForm = {type: item.type, code: item.code, name: item.name, description: item.description};
  } else if (modalType.value === 'variables') {
    task.variables = item;
  }
  emit('refreshTask', task);
}

function formatAssignType(assignType) {
  switch (assignType) {
    case 'group':
      return '指定角色';
    case 'assignee':
      return '指定人员';
    case 'applicant':
      return '申请人';
    case 'bizOwner':
      return '业务经理(动态获取主/协办)';
    case 'firstLevelDirector':
      return '部门负责人(第1级)';
    case 'secondLevelDirector':
      return '上级部门负责人(第2级)';
    case 'thirdLevelDirector':
      return '第三级部门负责人';
    case 'fourthLevelDirector':
      return '第四级部门负责人';
    case 'divisionDirector':
      return '分管领导';
    case 'variable':
      return '变量字段';
    default:
      return assignType;
  }
}

function formatTypes(type) {
  switch (type) {
    case 'text':
      return '文本';
    case 'num':
      return '数值';
    case 'file':
      return '附件';
    case 'dropbox':
      return '下拉框';
    case 'checkbox':
      return '多选框';
    case 'employee':
      return '选择员工';
    default:
      return type;
  }
}

defineExpose({init});
</script>

<style scoped lang="less">
.variable-trigger {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #F0F2F5;

  .trigger-value {
    line-height: 32px;
    padding-left: 8px;
  }

  .anticon {
    color: #C0C4CC;
  }
}

//.variable-trigger + .variable-trigger {
//  margin-top: 8px;
//}

.trigger-padding {
  margin-top: 16px;
}

.trigger {
  .trigger-padding, .trigger-icon {
    margin-top: 8px !important;
  }
}
</style>