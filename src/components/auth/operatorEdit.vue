<!--用户管理-新增/编辑-->
<template>
  <a-modal v-model:visible="visible" :keyboard="false" :maskClosable="false" :width="$store.state.dialogWidth"
           :title="modalType === 'add' ? '新增用户' : '编辑用户'" okText="提交" :confirmLoading="confirmLoading"
           @ok="submit" @cancel="closeModal">
    <a-card :bordered="false">
      <a-form ref="editFormRef" :model="editForm" :rules="rules" :label-col="{style: {width: '90px'}}" labelWrap>
        <a-row v-if="props.isOtherCompany">
          <a-col :span="12">
            <a-form-item name="companyNo" label="公司名称">
              <a-select v-model:value="editForm.companyNo" placeholder="请选择"
                        :options="options.companyOptions" :filter-option="false"
                        :field-names="{ label: 'name', value: 'companyNo' }"></a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12" class="rightCol">
            <a-form-item name="name" label="用户姓名">
              <a-select v-model:value="editForm.name" placeholder="请输入"
                        option-label-prop="label"
                        show-search :show-arrow="false" :filter-option="false"
                        :not-found-content="fetching ? undefined : null"
                        @search="value => handleSearch(value, 'name')"
                        @select="(value, option) => handleSelect(value, option, 'name')">
                <a-select-option v-for="item in options.userOptions" :value="item.name" :label="item.name"
                                 :key="item.operatorNo" :mobile="item.mobile">
                  <span>{{ item.name }}({{ item.mobile }})</span>
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item name="mobile" label="手机号">
              <a-select v-model:value="editForm.mobile" placeholder="请输入"
                        option-label-prop="label"
                        show-search :show-arrow="false" :filter-option="false"
                        :not-found-content="fetching ? undefined : null"
                        @search="value => handleSearch(value, 'mobile')"
                        @select="(value, option) => handleSelect(value, option, 'mobile')">
                <a-select-option v-for="item in options.mobileOptions" :value="item.mobile" :label="item.mobile"
                                 :key="item.operatorNo" :name="item.name">
                  <span>{{ item.mobile }}({{ item.name }})</span>
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12" class="rightCol">
            <a-form-item name="roleNos" label="角色名称">
              <a-select v-model:value="editForm.roleNos" placeholder="请选择"
                        :options="options.roleOptions"
                        show-search mode="multiple"
                        :not-found-content="null"
                        :filter-option="true" option-filter-prop="name"
                        :field-names="{ label: 'name', value: 'roleNo' }"></a-select>
            </a-form-item>
          </a-col>
        </a-row>
        <a-row v-else>
          <a-col :span="12">
            <a-form-item name="companyName" label="公司名称">
              <a-input v-model:value.trim="editForm.companyName" placeholder="请输入" disabled></a-input>
            </a-form-item>
          </a-col>
          <a-col :span="12" class="rightCol">
            <a-form-item name="name" label="用户姓名">
              <a-input v-model:value.trim="editForm.name" placeholder="请输入"></a-input>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item name="mobile" label="手机号">
              <a-input v-model:value.trim="editForm.mobile" placeholder="请输入" :maxlength="11" :disabled="modalType === 'edit'"></a-input>
            </a-form-item>
          </a-col>
          <a-col :span="12" class="rightCol">
            <a-form-item name="email" label="邮箱">
              <a-input v-model:value.trim="editForm.email" placeholder="请输入"></a-input>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item name="jobTitle" label="岗位名称">
              <a-input v-model:value.trim="editForm.jobTitle" placeholder="请输入"></a-input>
            </a-form-item>
          </a-col>
          <a-col :span="12" class="rightCol">
            <a-form-item name="organizeNo" label="组织名称">
              <a-tree-select v-model:value="editForm.organizeNo" placeholder="请选择"
                             :tree-data="options.organizeTreeData"
                             :field-names="{ label: 'name', value: 'organizeNo', children: 'sysOrganizeSubordinateTreeDTOS' }"
                             tree-node-filter-prop="name"
                             show-search allow-clear :tree-default-expand-all="true"
                             :show-arrow="true" :filter-option="false"
                             @select="organizeSelect"
                             @change="organizeChange"></a-tree-select>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item name="userNo" label="工号">
              <a-input v-model:value.trim="editForm.userNo" placeholder="请输入" :disabled="modalType === 'edit'"></a-input>
            </a-form-item>
          </a-col>
          <a-col :span="12" class="rightCol">
            <a-form-item name="entryTime" label="入职时间">
              <a-date-picker v-model:value="editForm.entryTime" placeholder="请选择" value-format="YYYY-MM-DD"/>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item name="roleNos" label="角色名称">
              <a-select v-model:value="editForm.roleNos" placeholder="请选择"
                        :options="options.roleOptions"
                        show-search mode="multiple"
                        :filter-option="true" option-filter-prop="name"
                        :field-names="{ label: 'name', value: 'roleNo' }"></a-select>
            </a-form-item>
          </a-col>
          <!--          <a-col :span="12">-->
          <!--            <a-form-item name="userNames" label="用户组名称">-->
          <!--              <a-select v-model:value="editForm.userNames" placeholder="请选择"-->
          <!--                        :options="options.userGroupOptions"></a-select>-->
          <!--            </a-form-item>-->
          <!--          </a-col>-->
          <!--          <a-col :span="12">-->
          <!--            <a-form-item name="roleNos" label="角色组名称">-->
          <!--              <a-select v-model:value="editForm.roleNos" placeholder="请选择"-->
          <!--                        :options="options.roleGroupOptions"></a-select>-->
          <!--            </a-form-item>-->
          <!--          </a-col>-->
        </a-row>
      </a-form>
    </a-card>
  </a-modal>
</template>

<script setup>
import {nextTick, reactive, ref} from "vue";
import dayjs from 'dayjs';
import {message} from 'ant-design-vue';
import {debounce} from 'lodash-es';
import UserAPI from '@/api/user';
import API from '@/api/operator';
import {validateEmail, validateMobile} from '@/utils';

let props = defineProps({isOtherCompany: {type: Boolean, default: false}});
let emit = defineEmits(['getList']);
let visible = ref(false);
let modalType = ref('add');
let record = ref({});
let confirmLoading = ref(false);
let editFormRef = ref();
let editForm = ref({
  operatorNo: '',
  companyNo: undefined,
  companyName: '',
  name: undefined,
  mobile: undefined,
  email: '',
  jobTitle: '',
  organizeNo: undefined,
  organizeName: '',
  userNo: '',
  entryTime: '',
  roleNos: []
  // userNames: [],
});
let rules = reactive({
  companyNo: [{required: true, message: '必填项'}],
  companyName: [{required: true, message: '必填项'}],
  name: [{required: true, message: '必填项'}],
  mobile: [{required: true, validator: validateMobile, trigger: 'blur'}],
  email: [{required: true, validator: validateEmail, trigger: 'blur'}],
  jobTitle: [{required: true, message: '必填项'}],
  organizeNo: [{required: true, message: '必填项'}],
  userNo: [{required: true, message: '必填项'}],
  entryTime: [{required: true, message: '必填项'}]
});
let options = reactive({
  companyOptions: [],
  userOptions: [],
  mobileOptions: [],
  organizeTreeData: [],
  roleOptions: []
  // userGroupOptions: [],
  // roleGroupOptions: []
});
let fetching = ref(false);
let lastFetchId = 0;

function openModal(type, detail) {
  modalType.value = type;
  visible.value = true;
  if (type === 'add') {
    if (!props.isOtherCompany) {
      let userInfo = JSON.parse(window.localStorage.getItem('loginUserMsg'));
      editForm.value.companyNo = userInfo.companyNo;
      editForm.value.companyName = userInfo.companyName;
    }
  } else if (type === 'edit') {
    record.value = detail;
    nextTick(() => {
      editForm.value = {
        operatorNo: detail.operatorNo,
        companyNo: detail.companyNo,
        companyName: detail.companyName,
        name: detail.name,
        mobile: detail.mobile,
        roleNos: detail.roleNos || []
      };
      if (!props.isOtherCompany) {
        editForm.value = Object.assign({
          email: detail.email,
          jobTitle: detail.jobTitle,
          organizeNo: detail.organizeNo,
          organizeName: detail.organizeName,
          userNo: detail.userNo,
          entryTime: detail.entryTime
        }, editForm.value);
        editForm.value.entryTime = dayjs(editForm.value.entryTime).format('YYYY-MM-DD');
      }
    });
  }
  getRoles();
  if (props.isOtherCompany) {
    getCompany();
  } else {
    getOrganizeTreeData();
  }
}

function closeModal() {
  editFormRef?.value.resetFields();
  editForm.value.operatorNo = '';
  editForm.value.companyNo = undefined;
  editForm.value.companyName = '';
  editForm.value.organizeName = '';
  confirmLoading.value = false;
  fetching.value = false;
  lastFetchId = 0;
  options.userOptions = [];
  options.mobileOptions = [];
  visible.value = false;
}

function submit() {
  let params = Object.assign({}, editForm.value);
  editFormRef.value.validate().then(() => {
    confirmLoading.value = true;
    let method = '';
    if (props.isOtherCompany) {
      method = modalType.value === 'add' ? 'addOtherOperator' : 'updateOtherOperator';
    } else {
      method = modalType.value === 'add' ? 'addOperator' : 'updateOperator';
    }
    API[method](params).then((res) => {
      confirmLoading.value = false;
      if (res.code === '000000') {
        closeModal();
        emit('getList');
        message.success(res.msg);
      } else {
        message.error(res.msg);
      }
    });
  }).catch(err => {
    console.log('error', err);
  });
}

function getCompany() {
  let params = {companyNo: ''};
  UserAPI.getCompanyList(params).then(res => {
    if (res.code === '000000') {
      options.companyOptions = res.data || [];
      options.companyOptions = options.companyOptions.filter(item => item.companyNo !== 'ZNJF');
    } else {
      options.companyOptions = [];
      message.error(res.msg);
    }
  });
}

function getOrganizeTreeData() {
  UserAPI.getOrganizeTree({searchName: ''}).then(res => {
    if (res.code === '000000') {
      options.organizeTreeData = res.data?.sysOrganizeTreeDTOS || [];
    } else {
      options.organizeTreeData = [];
      message.error(res.msg);
    }
  });
}

function getRoles() {
  let userInfo = JSON.parse(window.localStorage.getItem('loginUserMsg'));
  UserAPI.getAllRoleList({companyNo: userInfo.companyNo, roleName: '', roleStatus: ''}).then(res => {
    if (res.code === '000000') {
      options.roleOptions = res.data || [];
    } else {
      message.error(res.msg);
    }
  });
}

function organizeSelect(value, node) {
  editForm.value.organizeName = node.name;
}

function organizeChange(value) {
  if (!value) {
    editForm.value.organizeName = '';
  }
}

let handleSearch = debounce((value, fieldName) => {
  if (!editForm.value.companyNo) {
    editFormRef.value.validate(['companyNo']);
    return;
  }
  if (value !== '') {
    fetching.value = true;
    lastFetchId += 1;
    let fetchId = lastFetchId;
    if (fieldName === 'name') {
      options.userOptions = [];
    } else {
      options.mobileOptions = [];
    }
    API.queryOperator({searchName: value, companyNo: editForm.value.companyNo}).then(res => {
      if (fetchId !== lastFetchId) {
        return;
      }
      fetching.value = false;
      if (res.code === '000000') {
        let data = res.data || [];
        if (fieldName === 'name') {
          options.userOptions = data;
        } else {
          options.mobileOptions = data;
        }
      } else {
        message.error(res.msg);
      }
    });
  }
}, 500);

function handleSelect(value, option, fieldName) {
  editForm.value.operatorNo = option.key;
  if (fieldName === 'name') {
    editForm.value.mobile = option.mobile;
    options.mobileOptions = [{name: option.value, mobile: option.mobile, operatorNo: option.key}];
  } else if (fieldName === 'mobile') {
    editForm.value.name = option.name;
    options.userOptions = [{name: option.name, mobile: option.value, operatorNo: option.key}];
  }
}

defineExpose({
  openModal
});
</script>

<style scoped>

</style>