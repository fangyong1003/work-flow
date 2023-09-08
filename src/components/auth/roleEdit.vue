<!--角色管理-新增/编辑-->
<template>
  <a-modal v-model:visible="visible" :keyboard="false" :maskClosable="false" :width="$store.state.dialogWidth"
           :title="modalType === 'add' ? '新增角色' : '编辑角色'" okText="提交" :confirmLoading="confirmLoading"
           @ok="submit" @cancel="closeModal">
    <a-card :bordered="false">
      <a-form ref="editFormRef" :model="options.editForm" :rules="rules" :label-col="{style: {width: '90px'}}"
              labelWrap>
        <a-row v-if="props.isRole">
          <a-col :span="12">
            <a-form-item name="name" label="角色名称">
              <a-input v-model:value.trim="options.editForm.name" placeholder="请输入" @change="inputChange"></a-input>
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item name="remark" label="角色描述">
              <a-input v-model:value.trim="options.editForm.remark" placeholder="请输入"
                       @change="inputChange"></a-input>
            </a-form-item>
          </a-col>
        </a-row>
        <a-row v-else>
          <a-col :span="12">
            <a-form-item name="name" label="角色组名称">
              <a-input v-model:value.trim="options.editForm.name" placeholder="请输入"></a-input>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item name="userName" label="角色组编码">
              <a-input v-model:value.trim="options.editForm.userName" placeholder="请输入" disabled></a-input>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item name="roleName" label="关联角色">
              <a-select v-model:value="options.editForm.roleName" placeholder="请选择"
                        :options="options.roleOptions"></a-select>
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item name="remark" label="角色组描述">
              <a-input v-model:value.trim="options.editForm.remark" placeholder="请输入"></a-input>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-card>
  </a-modal>
</template>

<script setup>
import {nextTick, reactive, ref} from "vue";
import {message} from 'ant-design-vue';
import API from '@/api/user';

let props = defineProps({isRole: {type: Boolean, default: true}});
let emit = defineEmits(['getList']);
let visible = ref(false);
let modalType = ref('add');
let record = ref({});
let confirmLoading = ref(false);
let editFormRef = ref();
let rules = reactive({
  name: [{required: true, message: '必填项'}]
});
let options = reactive({
  roleOptions: [],
  editForm: {
    roleNo: '',
    companyNo: '',
    name: '',
    remark: ''
  }
});
let isChange = ref(false);

function openModal(type, detail) {
  modalType.value = type;
  record.value = detail;
  visible.value = true;
  if (type === 'add') {
    options.editForm.companyNo = JSON.parse(window.localStorage.getItem('loginUserMsg')).companyNo;
  } else if (type === 'edit') {
    nextTick(() => {
      options.editForm = {
        roleNo: detail.roleNo,
        companyNo: detail.companyNo,
        name: detail.name,
        remark: detail.remark
      };
    });
  }
  if (!props.isRole) {
    getRoles();
  }
}

function closeModal() {
  editFormRef.value.resetFields();
  options.editForm.roleNo = '';
  options.editForm.companyNo = '';
  isChange.value = false;
  confirmLoading.value = false;
  visible.value = false;
}

function submit() {
  let params = Object.assign({}, options.editForm);
  editFormRef.value.validate().then(() => {
    if (!isChange.value) {
      message.info('角色未变更,不需要提交');
      return;
    }
    confirmLoading.value = true;
    let method = modalType.value === 'add' ? 'addRole' : 'updateRole';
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

function getRoles() {
  let userInfo = JSON.parse(window.localStorage.getItem('loginUserMsg'));
  API.getAllRoleList({companyNo: userInfo.companyNo, roleName: '', roleStatus: ''}).then(res => {
    if (res.code === '000000') {
      options.roleOptions = res.data.list || [];
    } else {
      message.error(res.msg);
    }
  });
}

function inputChange() {
  isChange.value = true;
}

defineExpose({
  openModal
});
</script>

<style scoped>

</style>