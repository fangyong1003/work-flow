<!--流程节点-人工审批-添加审批人-->
<template>
  <a-modal v-model:visible="visible" :keyboard="false" :maskClosable="false" :width="$store.state.dialogMinWidth"
           title="添加审批人" :confirmLoading="confirmLoading" @ok="submit" @cancel="closeModal">
    <a-card :bordered="false">
      <a-form ref="editFormRef" :model="editForm" :rules="rules" :label-col="{style: {width: '90px'}}" labelWrap>
        <a-row>
          <a-col :span="24">
            <a-form-item name="companyName" label="企业名称">
              <a-input v-model:value.trim="editForm.companyName" placeholder="请输入" disabled></a-input>
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item name="assignType" label="审批人">
              <a-select v-model:value="editForm.assignType" placeholder="请选择" :options="assignTypeOptions"
                        @change="assignTypeChange"></a-select>
            </a-form-item>
          </a-col>
          <a-col :span="24" v-if="editForm.assignType === 'applicant'">
            <a-form-item name="assignCode" label="指定人员">
              <a-select v-model:value="editForm.assignCode" placeholder="请输入" show-search mode="multiple"
                        :filter-option="true" option-filter-prop="name"
                        :not-found-content="fetching ? undefined : null"
                        :options="operatorOption"
                        :field-names="{ label: 'name', value: 'operatorNo' }"
                        @search="handleSearch"
                        @select="(value, option) => assignCodeChange(value, option, 'applicant')"/>
            </a-form-item>
          </a-col>
          <a-col :span="24" v-if="editForm.assignType === 'group'">
            <a-form-item name="assignCode" label="指定角色">
              <a-select v-model:value="editForm.assignCode" placeholder="请选择"
                        show-search :filter-option="true" mode="multiple"
                        option-filter-prop="name"
                        @change="(value, option) => assignCodeChange(value, option, 'group')">
                <a-select-option v-for="item in roleOption" :value="item.roleNo" :label="item.name"
                                 :key="item.roleNo" :operatorName="item.operatorName">
                  <span>{{ item.name }}</span>
                </a-select-option>
              </a-select>

            </a-form-item>
          </a-col>
          <a-col :span="24" v-if="editForm.assignType === 'variable'">
            <a-form-item name="variableCode" label="变量字段">
              <a-select v-model:value="editForm.variableCode" placeholder="请选择"
                        :field-names="{ label: 'name', value: 'code' }"
                        :options="props.variables"
                        @select="(value, option) => assignCodeChange(value, option, 'variable')"></a-select>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-card>
  </a-modal>
</template>

<script setup>
import {onMounted, reactive, ref} from "vue";
import {message} from 'ant-design-vue';
import UserAPI from "@/api/user";
import {debounce} from "lodash-es";

let props = defineProps({variables: {type: Array}});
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
  companyName: '',
  assignType: '',
  assignCode: [],
  assignCodeArr: [],
  variableCode: '',
  variableName: ''
});
let assignTypeOptions = [
  {value: 'group', label: '指定角色'},
  {value: 'applicant', label: '申请人'},
  {value: 'assignee', label: '业务经理'},
  // {value:'bizOwner',label:''},
  {value: 'firstLevelDirector', label: '部门负责人(第1级)'},
  {value: 'secondLevelDirector', label: '上级部门负责人(第2级)'},
  {value: 'thirdLevelDirector', label: '第三级部门负责人'},
  {value: 'fourthLevelDirector', label: '第四级部门负责人'},
  {value: 'divisionDirector', label: '分管领导'},
  {value: 'variable', label: '变量字段'}
];
let roleOption = ref([]);
let operatorOption = ref([]);
let fetching = ref(false);
let lastFetchId = 0;

onMounted(() => {
  getRoles();
});

function openModal() {
  visible.value = true;
  let userInfo = JSON.parse(window.localStorage.getItem('loginUserMsg'));
  editForm.value.companyName = userInfo.companyName;
  // getRoles();
}

function closeModal() {
  editFormRef.value.resetFields();
  editForm.value.assignCode = [];
  editForm.value.assignCodeArr = [];
  editForm.value.variableCode = '';
  editForm.value.variableName = '';
  confirmLoading.value = false;
  fetching.value = false;
  lastFetchId = 0;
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

let handleSearch = debounce((value) => {
  if (value !== '') {
    fetching.value = true;
    lastFetchId += 1;
    let fetchId = lastFetchId;
    UserAPI.getAllOperatorList({name: value}).then(res => {
      if (fetchId !== lastFetchId) {
        return;
      }
      fetching.value = false;
      if (res.code === '000000') {
        let data = res.data || [];
        operatorOption.value = data || [];
      } else {
        operatorOption.value = [];
        message.error(res.msg);
      }
    });
  }
}, 500);

function assignTypeChange() {
  if (editForm.value.assignType === 'variable') {
    editForm.value.variableCode = '';
    editForm.value.variableName = '';
  } else {
    editForm.value.assignCode = [];
    editForm.value.assignCodeArr = [];
  }
}

function onChange(value, option) {
  debugger
  console.log(value, option);
}

function assignCodeChange(value, option, fieldName) {
  debugger
  if (fieldName === 'applicant') {
    editForm.value.assignCodeArr = option;
  } else if (fieldName === 'group') {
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