<!--组织架构-新增/编辑-->
<template>
  <a-modal v-model:visible="visible" :keyboard="false" :maskClosable="false" :width="$store.state.dialogWidth"
           :title="modalType === 'edit' ? '编辑组织' : '新增组织'" okText="提交" :confirmLoading="confirmLoading"
           @ok="submit" @cancel="closeModal">
    <a-card :bordered="false">
      <a-form ref="editFormRef" :model="editForm" :rules="rules" :label-col="{style: {width: '90px'}}" labelWrap>
        <a-row>
          <a-col :span="12">
            <a-form-item name="name" label="组织名称">
              <a-input v-model:value.trim="editForm.name" placeholder="请输入"></a-input>
            </a-form-item>
          </a-col>
          <a-col :span="12" class="rightCol">
            <a-form-item name="parentOrganizeName" label="上级组织">
              <a-input v-model:value.trim="editForm.parentOrganizeName" placeholder="请输入" disabled></a-input>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item name="organizeLeaderRoleNo" label="组织负责人">
              <a-select v-model:value="editForm.organizeLeaderRoleNo" placeholder="请选择"
                        option-label-prop="children" allow-clear
                        show-search
                        :filter-option="filterOption"
                        @select="(value, option) => handleSelect(value, option, 'leader')">
                <a-select-option v-for="item in leaderRoleOptions" :value="item.roleNo" :label="item.name"
                                 :key="item.roleNo" :operatorName="item.operatorName">
                  <span :title="item.operatorName ? (item.name + '(' + item.operatorName + ')') : item.name">{{
                      item.operatorName ? `${item.name}(${item.operatorName})` : item.name
                    }}</span>
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12" class="rightCol">
            <a-form-item name="chargeRoleNo" label="分管领导">
              <a-select v-model:value="editForm.chargeRoleNo" placeholder="请选择"
                        option-label-prop="children" allow-clear
                        show-search
                        :filter-option="filterOption"
                        @select="(value, option) => handleSelect(value, option, 'charge')">
                <a-select-option v-for="item in chargeRoleOptions" :value="item.roleNo" :label="item.name"
                                 :key="item.roleNo" :operatorName="item.operatorName">
                  <span :title="item.operatorName ? (item.name + '(' + item.operatorName + ')') : item.name">{{
                      item.operatorName ? `${item.name}(${item.operatorName})` : item.name
                    }}</span>
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <!--          <a-col :span="24">-->
          <!--            <a-form-item name="remark" label="数据权限">-->
          <!--              <a-radio-group v-model:value="editForm.approvalStatus">-->
          <!--                <a-radio value="0">个人</a-radio>-->
          <!--                <a-radio value="1">部门</a-radio>-->
          <!--                <a-radio value="2">所有</a-radio>-->
          <!--              </a-radio-group>-->
          <!--            </a-form-item>-->
          <!--          </a-col>-->
        </a-row>
      </a-form>
    </a-card>
  </a-modal>
</template>

<script setup>
import {nextTick, onMounted, ref} from "vue";
import {message} from 'ant-design-vue';
import API from '@/api/user';

let emit = defineEmits(['getList']);
let visible = ref(false);
let modalType = ref('add');
let record = ref({});
let confirmLoading = ref(false);
let editFormRef = ref();
let editForm = ref({
  companyNo: '',
  organizeNo: '',
  name: '',
  parentOrganizeNo: '',
  parentOrganizeName: '',
  organizeLeaderRoleNo: undefined,
  organizeLeaderRoleName: '',
  chargeRoleNo: undefined,
  chargeRoleName: ''
});
let rules = {
  name: [{required: true, message: '必填项'}]
};
let leaderRoleOptions = [];
let chargeRoleOptions = [];
let companyNo = ref('');

onMounted(() => {
  getRoles();
});

function getRoles() {
  let userInfo = JSON.parse(window.localStorage.getItem('loginUserMsg'));
  API.getAllRoleList({companyNo: userInfo.companyNo, roleName: '', roleStatus: ''}).then(res => {
    if (res.code === '000000') {
      leaderRoleOptions = res.data || [];
      chargeRoleOptions = res.data || [];
    } else {
      message.error(res.msg);
    }
  });
}

function openModal(type, detail = {}) {
  let userInfo = JSON.parse(window.localStorage.getItem('loginUserMsg'));
  companyNo.value = userInfo?.companyNo;
  modalType.value = type;
  record.value = detail || {};
  visible.value = true;
  if (type === 'add') {
    editForm.value.companyNo = userInfo.companyNo;
    editForm.value.parentOrganizeNo = detail.organizeNo || '';
    editForm.value.parentOrganizeName = detail.name || '';
  } else if (type === 'edit') {
    nextTick(() => {
      editForm.value = {
        companyNo: detail.companyNo,
        organizeNo: detail.organizeNo,
        name: detail.name,
        parentOrganizeNo: detail.parentOrganizeNo,
        parentOrganizeName: detail.parentOrganizeName,
        organizeLeaderRoleNo: detail.organizeLeaderRoleNo,
        organizeLeaderRoleName: detail.organizeLeaderRoleName,
        chargeRoleNo: detail.chargeRoleNo,
        chargeRoleName: detail.chargeRoleName
      };
    });
  }
}

function closeModal() {
  editFormRef && editFormRef.value.resetFields();
  editForm.value.companyNo = '';
  editForm.value.organizeNo = '';
  editForm.value.parentOrganizeNo = '';
  editForm.value.chargeRoleName = '';
  editForm.value.organizeLeaderRoleName = '';
  confirmLoading.value = false;
  visible.value = false;
}

function submit() {
  editFormRef.value.validate().then(() => {
    let params = Object.assign({}, editForm.value);
    let method = modalType.value === 'edit' ? 'updateOrganize' : 'addOrganize';
    confirmLoading.value = true;
    API[method](params).then((res) => {
      confirmLoading.value = false;
      if (res.code === '000000') {
        closeModal();
        emit('refresh');
        message.success(res.msg);
      } else {
        message.error(res.msg);
      }
    });
  }).catch(err => {
    console.log('error', err);
  });
}

let filterOption = (inputValue, option) => {
  return option.label.toLowerCase().indexOf(inputValue.toLowerCase()) >= 0;
};

function handleSelect(value, option, fieldName) {
  if (fieldName === 'leader') {
    editForm.value.organizeLeaderRoleName = option.label;
  } else if (fieldName === 'charge') {
    editForm.value.chargeRoleName = option.label;
  }
}

defineExpose({
  openModal
});
</script>

<style scoped>

</style>