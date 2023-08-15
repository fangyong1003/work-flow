<!--人工审批节点-->
<template>
  <a-form labelWrap :model="panelForm" :colon="false" class="operation-btn">
    <a-form-item name="approver">
      <template #label>
        <span>审批人</span>
        <plus-circle-outlined @click="openModal('approval')"/>
      </template>
      <a-select v-model:value="panelForm.approver" placeholder="请选择"
                show-search :filter-option="true" mode="multiple"
                option-filter-prop="name">
        <a-select-option v-for="item in roleOption" :value="item.roleNo" :label="item.name"
                         :key="item.roleNo" :operatorName="item.operatorName">
                  <span :title="item.operatorName ? (item.name + '(' + item.operatorName + ')') : item.name">
                    {{ item.operatorName ? `${item.name}(${item.operatorName})` : item.name }}
                  </span>
        </a-select-option>
      </a-select>
    </a-form-item>
    <a-form-item name="taskType" label="审批类型">
      <a-select v-model:value="panelForm.taskType" placeholder="请选择" :options="taskTypeOptions"></a-select>
    </a-form-item>
    <div class="title ant-form-item-required">操作按钮：</div>
    <a-form-item name="enablePass" label="同意">
      <a-switch v-model:checked="panelForm.enablePass" checked-children="开" un-checked-children="关"/>
    </a-form-item>
    <a-form-item name="enableReturn" label="退回">
      <a-switch v-model:checked="panelForm.enableReturn" checked-children="开" un-checked-children="关"/>
    </a-form-item>
    <!--    <div class="title">自动同意规则：</div>-->
    <!--    <a-checkbox-group v-model:value="autoRules">-->
    <a-form-item label="自动同意规则">
      <a-row>
        <a-col :span="24">
          <a-checkbox v-model:checked="panelForm.applierAuto" value="applierAuto">审批人是申请人</a-checkbox>
        </a-col>
        <a-col :span="24">
          <a-checkbox v-model:checked="panelForm.lastApproverAuto" value="lastApproverAuto">
            审批人与上一个节点审批人相同
          </a-checkbox>
        </a-col>
        <a-col :span="24">
          <a-checkbox v-model:checked="panelForm.approverAuto" value="approverAuto">审批人在该流程已审批过</a-checkbox>
        </a-col>
      </a-row>
      <!--    </a-checkbox-group>-->
    </a-form-item>
    <a-form-item name="customFormId">
      <template #label>
        <span>定制页面</span>
        <plus-circle-outlined @click="openModal('customForm')"/>
      </template>
      <a-input v-model:value.trim="panelForm.customFormId" placeholder="请选择" disabled></a-input>
    </a-form-item>
    <a-form-item name="variables">
      <template #label>
        <span>变量字段</span>
        <plus-circle-outlined @click="openModal('variables')"/>
      </template>
      <a-input v-model:value.trim="panelForm.variables" placeholder="请选择" disabled></a-input>
    </a-form-item>
    <!--    <div class="title">审批脱敏：</div>-->
    <a-form-item label="审批脱敏">
      <a-checkbox-group v-model:value="autoRules">
        <a-row>
          <a-col :span="24">
            <a-checkbox v-model:checked="panelForm.desensitizeResult" value="desensitizeResult">审批结果意见脱敏
            </a-checkbox>
          </a-col>
          <a-col :span="24">
            <a-checkbox v-model:checked="panelForm.desensitizeApprover" value="desensitizeApprover">审批人脱敏
            </a-checkbox>
          </a-col>
        </a-row>
      </a-checkbox-group>
    </a-form-item>
    <a-form-item name="sensitiveGroups" label="脱敏可见角色">
      <a-select v-model:value="panelForm.sensitiveGroups" placeholder="请选择" show-search
                :field-names="{ label: 'name', value: 'roleNo' }" mode="multiple"
                :filter-option="true" option-filter-prop="name" :options="roleOption"/>
    </a-form-item>
  </a-form>
  <approver-add/>
</template>

<script setup>
import {PlusCircleOutlined} from '@ant-design/icons-vue';
import {ref, watch} from "vue";
import {useStore} from "vuex";
import {message} from "ant-design-vue";
import UserAPI from "@/api/user";
import ApproverAdd from '@/components/workflow/approverAdd.vue'

let props = defineProps({elementDetail: {type: Object, default: {}}});
let store = useStore();
let panelForm = ref({
  approver: [],
  taskType: '排他审批',
  enablePass: true,
  enableReturn: true,
  applierAuto: false,
  lastApproverAuto: false,
  approverAuto: false,
  customFormId: '',
  customFormType: '',
  variables: [],
  desensitizeResult: false,
  desensitizeApprover: false
});
let autoRules = ref([]);
let taskTypeOptions = ref([
  {value: '排他审批', label: '排他审批'},
  {value: '多人并签', label: '多人并签'},
  {value: '多人顺序签', label: '多人顺序签'}
]);
let roleOption = ref([]);

watch(() => props.elementDetail, (val) => {
  debugger
  init();
  getRoles();
}, {
  deep: true,
  immediate: true
});

function init() {
  if (Object.keys(props.elementDetail).length > 0) {
    panelForm.value.taskType = getValue('taskType');
    panelForm.value.enablePass = getValue('enablePass');
    panelForm.value.enableReturn = getValue('enableReturn');
  }
}

function getRoles() {
  UserAPI.getAllRoleList().then(res => {
    if (res.code === '000000') {
      roleOption.value = res.data || [];
    } else {
      roleOption.value = [];
      message.error(res.msg);
    }
  });
}

function getValue(type) {
  return props.elementDetail.config && props.elementDetail.config[type];
}

function getElementValue() {
  return panelForm.value;
}

function openModal(type) {
  if (type === 'approval') {
    approverAdd.value.openModal();
  }
  // else if (type === 'reCheck') {
  //   roleAuth.value.openModal(record, {showType: 'approval'});
  // } else if (type === 'detail' || type === 'reCheckDetail') {
  //   roleDetail.value.openModal(record, {showType: type});
  // }
}

defineExpose({getElementValue});
</script>
