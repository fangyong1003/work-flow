<!--人工审批节点-->
<template>
  <a-form layout="vertical" labelWrap :model="panelForm" :rules="rules" class="operation-form">
    <div class="operation-form-div" style="margin-bottom: 32px">
      <div :class="['message-title',{'btn-trigger': task.assignRules.length > 0}]">
        <span class="message-label">审批人:</span>
        <plus-circle-outlined @click="openModal('approval')" v-if="props.showType !== 'detail'"/>
      </div>
      <template v-for="(item, index) in task.assignRules" :key="index">
        <div class="trigger">
          <div v-if="item.assignType === 'variable'">
            <span class="trigger-value">{{ item.assignValues.name }}</span>
            <close-outlined @click="deleteVariables('approval', index, item)"
                            v-if="props.showType !== 'detail'"/>
          </div>
          <div v-else-if="item.assignType === 'group' || item.assignType === 'applicant'">
            <div v-for="(assignValue, assignValueIndex) in item.assignValues"
                 :class="['message-title',{'trigger-padding': index > 0}]">
              <span class="trigger-value">{{ assignValue.name }}</span>
              <close-outlined
                  @click="deleteVariables('approval', assignValueIndex, item)"
                  v-if="props.showType !== 'detail'"/>
            </div>
          </div>
          <div v-else>
            <span class="trigger-value">{{ item.assignType }}</span>
            <close-outlined @click="deleteVariables('approval', index, item)"
                            v-if="props.showType !== 'detail'"/>
          </div>
          <!--          <div class="trigger-icon">-->
          <!--            <edit-outlined style="padding-right: 13px" @click="() => openModal('variables', item)"/>-->
          <!--            <delete-outlined style="padding-right: 13px" @click="deleteVariables('variables', index)"/>-->
          <!--          </div>-->
        </div>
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
        <plus-circle-outlined @click="openModal('customForm')" v-if="props.showType !== 'detail'"/>
      </div>
      <template v-for="(item, index) in task.customForm" :key="index">
        <div class="trigger">
          <div>
            <span class="trigger-value">{{ item.type }}</span>
          </div>
          <div class="trigger-icon" v-if="props.showType !== 'detail'">
            <edit-outlined style="padding-right: 13px" @click="() => openModal('customForm', item)"/>
            <delete-outlined style="padding-right: 13px" @click="deleteVariables('customForm', index)"/>
          </div>
        </div>
      </template>
    </div>
    <div class="operation-form-div" style="margin: 32px 0;">
      <div :class="['message-title',{'btn-trigger': task.variables.length > 0}]">
        <span class="message-label">变量字段:</span>
        <plus-circle-outlined @click="openModal('variables')" v-if="props.showType !== 'detail'"/>
      </div>
      <template v-for="(item, index) in task.variables" :key="index">
        <div class="trigger">
          <div>
            <span class="trigger-value">{{ item.name }}</span>
          </div>
          <div class="trigger-padding">
            <span class="trigger-value">{{ item.mandatory ? '必填' : '非必填' }}</span>
          </div>
          <div class="trigger-padding">
            <span class="trigger-value">{{ formatTypes(item.type) }}</span>
          </div>
          <div class="trigger-padding trigger-tip">
            <a-tooltip class="trigger-value" :title="item.options">
              {{ item.options }}
            </a-tooltip>
          </div>
          <div class="trigger-icon" v-if="props.showType !== 'detail'">
            <edit-outlined style="padding-right: 13px" @click="() => openModal('variables', item)"/>
            <delete-outlined style="padding-right: 13px" @click="deleteVariables('variables', index)"/>
            <a-switch v-model:checked="item.enable"/>
          </div>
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
        <a-col :span="24" style="margin-bottom: 16px">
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
  <approver-add ref="approverAddRef" @refresh-message="item => refreshMessage(item)" :variables="task.variables"/>
  <custom-form-add ref="customFormRef" @refresh-message="item => refreshMessage(item)"/>
  <variables-add ref="variablesRef" @refresh-message="item => refreshMessage(item)"/>
</template>

<script setup>
import {PlusCircleOutlined, EditOutlined, DeleteOutlined, CloseOutlined} from '@ant-design/icons-vue';
import {reactive, ref, watch} from "vue";
import {useStore} from "vuex";
import {message} from "ant-design-vue";
import UserAPI from "@/api/user";
import {getWorkflowValue} from "@/utils/bpmnUtil";
import ApproverAdd from '@/components/workflow/approverAdd.vue';
import CustomFormAdd from "@/components/workflow/customFormAdd.vue";
import VariablesAdd from "@/components/workflow/variablesAdd.vue";

let props = defineProps({elementDetail: {type: Object, default: {}}, showType: {type: String, default: 'apply'}});
let emit = defineEmits(['elementDetailChange']);
let store = useStore();
let variables = ref([]);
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
  {value: '排他审批', label: '排他审批'},
  {value: '多人并签', label: '多人并签'},
  {value: '多人顺序签', label: '多人顺序签'}
]);
let modalType = ref('');
let approverAddRef = ref();
let customFormRef = ref();
let variablesRef = ref();
let roleOption = ref([]);

watch(() => panelForm.value, (val) => {
  emit('elementDetailChange', val);
}, {
  deep: true
});

function init(options) {
  roleOption.value = options.roleOption;
  if (Object.keys(props.elementDetail).length > 0 && props.elementDetail.config) {
    let taskType = getWorkflowValue(props.elementDetail, 'taskType', 'config');
    if (taskType !== undefined) {
      panelForm.value.taskType = taskType;
    }
    let enablePass = getWorkflowValue(props.elementDetail, 'enablePass', 'config');
    if (enablePass !== undefined) {
      panelForm.value.enablePass = enablePass;
    }
    let enableReturn = getWorkflowValue(props.elementDetail, 'enableReturn', 'config');
    if (enableReturn !== undefined) {
      panelForm.value.enableReturn = enableReturn;
    }
  }
}

function openModal(type, detail) {
  modalType.value = type;
  if (type === 'approval') {
    approverAddRef.value.openModal();
  } else if (type === 'customForm') {
    customFormRef.value.openModal(detail);
  } else if (type === 'variables') {
    variablesRef.value.openModal(detail);
  }
}

function deleteVariables(type, index, params) {
  if (type === 'approval') {
    if (params.assignType !== 'group' || params.assignType !== 'applicant') {
      task.assignRules.splice(index, 1);
    } else {
      params.assignValues.splice(index, 1);
    }
  } else if (type === 'customForm') {
    task.customForm = {};
  } else if (type === 'variables') {
    task.variables.splice(index, 1);
  }
}

function formatTypes(type) {
  type.forEach(item => {
    switch (item) {
      case 'text':
        return '文本';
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
  });
}

function refreshMessage(item) {
  debugger
  if (modalType.value === 'approval') {
    let params = {assignType: item.assignType, assignValues: []};
    if (item.assignType === 'variable') {
      params.assignValues = {
        code: item.variableCode,
        name: item.variableName
      };
    } else {
      let assignValues = [];
      item.assignCodeArr.forEach(assignCode => {
        let name = assignCode.label;
        if (item.assignType === 'group' && assignCode.operatorName) {
          name = `${assignCode.label}(${assignCode.operatorName})`;
        }
        assignValues.push({code: assignCode.value, name: name});
      });
      params.assignValues = assignValues;
    }
    task.assignRules.push(params);
  } else if (modalType.value === 'customForm') {
    task.customForm = {type: item.type, code: item.code};
  } else if (modalType.value === 'variables') {
    task.variables.push({
      code: item.code,
      name: item.name,
      mandatory: item.mandatory,
      type: item.type,
      options: item.options
    });
  }
}

defineExpose({init});
</script>