<!--流程节点-人工审批-添加审批人-->
<template>
  <a-modal v-model:visible="visible" :keyboard="false" :maskClosable="false" :width="$store.state.dialogMinWidth"
           title="添加审批人" :confirmLoading="confirmLoading" @ok="submit" @cancel="closeModal">
    <a-card :bordered="false">
      <a-form ref="editFormRef" :model="editForm" :rules="rules" :label-col="{style: {width: '90px'}}" labelWrap>
        <a-row>
          <a-col :span="24">
            <a-form-item name="companyNo" label="企业名称">
              <a-select v-model:value="editForm.companyNo" placeholder="请选择" :options="companyOption"
                        :field-names="{ label: 'companyName', value: 'companyNo' }"
                        @change="companyChange"></a-select>
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item name="assignType" label="审批人">
              <a-select v-model:value="editForm.assignType" placeholder="请选择" :options="assignTypeOptions"
                        @change="assignTypeChange"></a-select>
            </a-form-item>
          </a-col>
          <a-col :span="24" v-if="editForm.assignType === 'assignee'">
            <a-form-item name="assignCode" label="指定人员">
              <a-select v-model:value="editForm.assignCode" placeholder="请选择" show-search mode="multiple"
                        :filter-option="true" option-filter-prop="name"
                        :options="operatorOption"
                        :field-names="{ label: 'name', value: 'operatorNo' }"
                        @change="(value, option) => assignCodeChange(value, option, 'assignee')">
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="24" v-if="editForm.assignType === 'group'">
            <a-form-item name="assignCode" label="指定角色">
              <a-select v-model:value="editForm.assignCode" placeholder="请选择"
                        show-search :filter-option="true" mode="multiple"
                        option-filter-prop="name"
                        :options="roleOption"
                        :field-names="{ label: 'name', value: 'roleNo' }"
                        @change="(value, option) => assignCodeChange(value, option, 'group')">
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="24" v-if="editForm.assignType === 'variable'">
            <a-form-item name="variableCode" label="变量字段">
              <a-select v-model:value="editForm.variableCode" placeholder="请选择"
                        @change="(value, option) => assignCodeChange(value, option, 'variable')">
                <a-select-option v-for="item in variables" :value="item.code" :label="item.name"
                                 :key="item.code">
                  <span>{{ item.name }}</span>
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-card>
  </a-modal>
</template>

<script setup>
import {computed, nextTick, onMounted, reactive, ref, watch} from "vue";
import {message} from 'ant-design-vue';
import UserAPI from "@/api/user";
import API from "@/api/workflow";

let props = defineProps({globalVariables: {type: Array, default: () => []}});
let emit = defineEmits(['refreshMessage']);
let visible = ref(false);
let confirmLoading = ref(false);
let editFormRef = ref();
let rules = reactive({
  companyName: [{required: true, message: '必填项'}],
  assignType: [{required: true, message: '必填项'}],
  assignCode: [{required: true, message: '必填项'}],
  variableCode: [{required: true, message: '必填项'}]
});
let editForm = ref({
  companyNo: undefined,
  companyName: '',
  assignType: undefined,
  assignCode: [],
  assignCodeArr: [],
  variableCode: '',
  variableName: ''
});
let assignTypeOptions = [
  {value: 'group', label: '指定角色'},
  {value: 'assignee', label: '指定人员'},
  {value: 'applicant', label: '申请人'},
  {value: 'bizOwner', label: '业务经理(动态获取主/协办)'},
  {value: 'firstLevelDirector', label: '部门负责人(第1级)'},
  {value: 'secondLevelDirector', label: '上级部门负责人(第2级)'},
  {value: 'thirdLevelDirector', label: '第三级部门负责人'},
  {value: 'fourthLevelDirector', label: '第四级部门负责人'},
  {value: 'divisionDirector', label: '分管领导'},
  {value: 'variable', label: '变量字段'}
];
let roleOption = ref([]);
let operatorOption = ref([]);
let companyOption = ref([]);

onMounted(() => {
  getCompanies();
});

watch([() => editForm.value.companyNo, () => editForm.value.assignType], ([companyNo, assignType]) => {
  if (companyNo) {
    if (assignType === 'assignee') {
      getOperators();
    } else if (assignType === 'group') {
      getRoles();
    }
  }
});

let variables = computed(() => {
  return props.globalVariables.filter(item => item.type === 'employee');
});

function openModal(detail) {
  visible.value = true;
  let userInfo = JSON.parse(window.localStorage.getItem('loginUserMsg'));
  editForm.value.companyName = userInfo.companyName;
  if (detail && Object.keys(detail).length > 0) {
    nextTick(() => {
      editForm.value.assignType = detail.assignType;
      let params = {};
      if (detail.assignType === 'variable') {
        params = {
          variableCode: detail.assignValues[0].code,
          variableName: detail.assignValues[0].name
        };
      } else if (detail.assignType === 'assignee' || detail.assignType === 'group') {
        let assignCode = [], assignCodeArr = [];
        detail.assignValues.forEach(item => {
          assignCode.push(item.code);
          if (detail.assignType === 'assignee') {
            assignCodeArr.push({operatorNo: item.code, name: item.name});
          } else {
            let index = item.name.indexOf('(');
            let name = item.name, operatorName = '';
            if (index > 0) {
              name = item.name.substring(0, item.name.indexOf('('));
              operatorName = item.name.substring(item.name.indexOf('(') + 1, item.name.length - 1);
            }
            assignCodeArr.push({roleNo: item.code, name: name, operatorName: operatorName});
          }
        });
        params.assignCode = assignCode;
        params.assignCodeArr = assignCodeArr;
      }
      editForm.value = Object.assign(editForm.value, params);
    });
  }
}

function closeModal() {
  editFormRef.value.resetFields();
  editForm.value.assignCode = [];
  editForm.value.assignCodeArr = [];
  editForm.value.variableCode = '';
  editForm.value.variableName = '';
  confirmLoading.value = false;
  visible.value = false;
}

function submit() {
  editFormRef.value.validate().then(() => {
    emit('refreshMessage', editForm.value);
    closeModal();
  }).catch(err => {
    console.log('error', err);
  });
}

function getCompanies() {
  API.getDefinitionCompanies().then(res => {
    if (res.code === '000000') {
      companyOption.value = res.data || [];
    } else {
      companyOption.value = [];
      message.error(res.msg);
    }
  });
}

function getRoles() {
  UserAPI.getAllRoleList({companyNo: editForm.value.companyNo, roleName: '', roleStatus: ''}).then(res => {
    if (res.code === '000000') {
      roleOption.value = res.data || [];
    } else {
      roleOption.value = [];
      message.error(res.msg);
    }
  });
}

function getOperators() {
  UserAPI.getAllOperatorList({companyNo: editForm.value.companyNo, name: ''}).then(res => {
    if (res.code === '000000') {
      operatorOption.value = res.data || [];
    } else {
      operatorOption.value = [];
    }
  });
}

function companyChange(value, option) {
  editForm.value.companyNo = value;
  editForm.value.companyName = option.name;
}

function assignTypeChange() {
  editForm.value.variableCode = '';
  editForm.value.variableName = '';
  editForm.value.assignCode = [];
  editForm.value.assignCodeArr = [];
}

function assignCodeChange(value, option, fieldName) {
  if (fieldName === 'assignee' || fieldName === 'group') {
    editForm.value.assignCodeArr = option;
  } else if (fieldName === 'variable') {
    editForm.value.variableName = option.label;
  }
}

defineExpose({
  openModal
});
</script>

<style scoped lang="less">

</style>