<!--菜单管理-新增/编辑-->
<template>
  <a-modal v-model:visible="visible" :keyboard="false" :maskClosable="false" :width="$store.state.dialogWidth"
           :title="modalType === 'edit' ? '编辑菜单' : '新增菜单'" okText="提交" :confirmLoading="confirmLoading"
           @ok="submit" @cancel="closeModal">
    <a-card :bordered="false">
      <a-form ref="editFormRef" :model="editForm" :rules="rules" :label-col="{style: {width: '90px'}}" labelWrap>
        <a-row>
          <a-col :span="12">
            <a-form-item name="type" label="菜单类型">
              <a-select v-model:value="editForm.type" placeholder="请选择"
                        :options="options.menuTypeOptions" :disabled="modalType !== 'addSub'"
                        @change="handleChange"></a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12" class="rightCol">
            <a-form-item name="name" :label="editForm.type === '4' ? '按钮名称' : '菜单名称'">
              <a-input v-model:value.trim="editForm.name" placeholder="请输入" @change="handleChange"
                       :maxlength="nameMaxlength"></a-input>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item name="parentPermsNo" label="父级菜单">
              <a-select v-model:value="editForm.parentPermsNo" :options="options.parentMenuOptions"
                        :field-names="{ label: 'name', value: 'permsNo', children: 'tmenuSubordinateList' }"
                        placeholder="请选择" disabled :showArrow="false"/>
            </a-form-item>
          </a-col>
          <a-col :span="12" class="rightCol">
            <a-form-item name="sort" label="排序">
              <a-input v-model:value.trim="editForm.sort" placeholder="请输入" @change="handleChange"></a-input>
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item name="href" label="链接地址">
              <a-input v-model:value.trim="editForm.href" placeholder="请输入"
                       :disabled="editForm.type === '4'" @change="handleChange"></a-input>
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item name="path" label="目录地址">
              <a-input v-model:value.trim="editForm.path" placeholder="请输入"
                       :disabled="editForm.type === '4'" @change="handleChange"></a-input>
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item name="remark" label="菜单说明">
              <a-input v-model:value.trim="editForm.remark" placeholder="请输入" @change="handleChange"></a-input>
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item name="permsNo" label="菜单权限">
              <a-input v-model:value.trim="editForm.permsNo" placeholder="请与后端开发确认后填写"
                       @change="handleChange"></a-input>
            </a-form-item>
          </a-col>
          <a-col :span="24" class="icon">
            <a-form-item name="iconCls" label="图标" v-if="editForm.type === '1'"
                         :rules="{required: editForm.type === '1', message: '必填项'}">
              <a-radio-group v-model:value="editForm.iconCls" @change="handleChange">
                <a-radio-button v-for="item in menuIconOptions" :value="item.value" :key="item.value">
                  <a-image :src="getAssetsFile(item.imageSrc)" :preview="false"/>
                  <check-outlined/>
                </a-radio-button>
              </a-radio-group>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-card>
  </a-modal>
</template>

<script setup>
import {computed, nextTick, reactive, ref} from "vue";
import {message} from 'ant-design-vue';
import {CheckOutlined} from '@ant-design/icons-vue';
import API from '@/api/user';
import {getAssetsFile, validatorNumber} from '@/utils';

let emit = defineEmits(['getList']);
let visible = ref(false);
let modalType = ref('add');
let record = ref({});
let confirmLoading = ref(false);
let editFormRef = ref();
let editForm = ref({
  type: undefined,
  name: '',
  parentPermsNo: '',
  sort: '',
  iconCls: '',
  href: '',
  path: '',
  remark: '',
  permsNo: ''
});
let rules = reactive({
  type: [{required: true, message: '必填项'}],
  name: [{required: true, message: '必填项'}],
  permsNo: [{required: true, message: '必填项'}],
  sort: [{
    required: true,
    validator: (rule, value, callback) => validatorNumber(rule, value, callback, /^\d*?$/),
    trigger: 'blur'
  }]
});
let menuTypeOptions = [
  {value: '1', label: '一级菜单'},
  {value: '2', label: '二级菜单'},
  {value: '3', label: '三级菜单'},
  {value: '4', label: '按钮'}
];
let options = reactive({
  menuTypeOptions: menuTypeOptions,
  parentMenuOptions: []
});
let menuIconOptions = [
  {value: 'assets', label: 'assets', imageSrc: 'menu/assets.png'},
  {value: 'auth', label: 'auth', imageSrc: 'menu/auth.png'},
  {value: 'black', label: 'black', imageSrc: 'menu/black.png'},
  {value: 'carLoan', label: 'carLoan', imageSrc: 'menu/carLoan.png'},
  {value: 'contract', label: 'contract', imageSrc: 'menu/contract.png'},
  {value: 'credit', label: 'credit', imageSrc: 'menu/credit.png'},
  {value: 'customer', label: 'customer', imageSrc: 'menu/customer.png'},
  {value: 'demand', label: 'demand', imageSrc: 'menu/demand.png'},
  {value: 'financial', label: 'financial', imageSrc: 'menu/financial.png'},
  {value: 'limit', label: 'limit', imageSrc: 'menu/limit.png'},
  {value: 'lmj_project', label: 'lmj_project', imageSrc: 'menu/lmj_project.png'},
  {value: 'loan', label: 'loan', imageSrc: 'menu/loan.png'},
  {value: 'loanAfter', label: 'loanAfter', imageSrc: 'menu/loanAfter.png'},
  {value: 'matter', label: 'matter', imageSrc: 'menu/matter.png'},
  {value: 'message', label: 'message', imageSrc: 'menu/message.png'},
  {value: 'organMon', label: 'organMon', imageSrc: 'menu/organMon.png'},
  {value: 'overdue', label: 'overdue', imageSrc: 'menu/overdue.png'},
  {value: 'product', label: 'product', imageSrc: 'menu/product.png'},
  {value: 'project', label: 'project', imageSrc: 'menu/project.png'},
  {value: 'repay', label: 'repay', imageSrc: 'menu/repay.png'},
  {value: 'riskData', label: 'riskData', imageSrc: 'menu/riskData.png'},
  {value: 'rule', label: 'rule', imageSrc: 'menu/rule.png'},
  {value: 'shapeBinding', label: 'shapeBinding', imageSrc: 'menu/shapeBinding.png'},
  {value: 'system', label: 'system', imageSrc: 'menu/system.png'},
  {value: 'version', label: 'version', imageSrc: 'menu/version.png'},
  {value: 'wishLoan', label: 'wishLoan', imageSrc: 'menu/wishLoan.png'},
  {value: 'workbench', label: 'workbench', imageSrc: 'menu/workbench.png'}
];
let isChange = ref(false);

let nameMaxlength = computed(() => {
  if (editForm.value.type === '1') {
    return 4;
  } else if (editForm.value.type === '4') {
    return null;
  } else {
    return 6;
  }
});

function openModal(type, detail) {
  modalType.value = type;
  record.value = detail || {};
  visible.value = true;
  if (type === 'add') {
    editForm.value.type = '1';
  } else if (type === 'addSub') {
    editForm.value.parentPermsNo = detail.permsNo;
    if (detail.type === '1') {
      options.menuTypeOptions = [
        {value: '2', label: '二级菜单'},
        {value: '4', label: '按钮'}
      ];
    } else if (detail.type === '2') {
      options.menuTypeOptions = [
        {value: '3', label: '三级菜单'},
        {value: '4', label: '按钮'}
      ];
    } else if (detail.type === '3') {
      options.menuTypeOptions = [{value: '4', label: '按钮'}];
    }
    options.parentMenuOptions = [{permsNo: detail.permsNo, name: detail.name, tmenuSubordinateList: []}];
  } else if (type === 'edit') {
    nextTick(() => {
      editForm.value = {
        type: detail.type,
        name: detail.name,
        parentPermsNo: detail.parentPermsNo,
        sort: detail.sort,
        iconCls: detail.iconCls,
        href: detail.href,
        path: detail.path,
        remark: detail.remark,
        permsNo: detail.permsNo
      };
    });
    getMenuByPermsNo(detail.parentPermsNo);
  }
}

function closeModal() {
  editFormRef.value.resetFields();
  editForm.value.type = undefined;
  editForm.value.iconCls = '';
  options.menuTypeOptions = menuTypeOptions;
  options.parentMenuOptions = [];
  isChange.value = false;
  confirmLoading.value = false;
  visible.value = false;
}

function submit() {
  let params = Object.assign({}, editForm.value);
  editFormRef.value.validate().then(() => {
    if (!isChange.value) {
      message.info('菜单未变更,不需要提交');
      return;
    }
    confirmLoading.value = true;
    let method = modalType.value === 'edit' ? 'updateMenu' : 'addMenu';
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

function getMenuByPermsNo(permsNo) {
  API.getMenuByPermsNo({permsNo: permsNo}).then(res => {
    if (res.code === '000000') {
      options.parentMenuOptions = res.data ? [res.data] : [];
    } else {
      message.error(res.msg);
    }
  });
}

function handleChange() {
  isChange.value = true;
}

defineExpose({
  openModal
});
</script>

<style scoped lang="less">
.icon {
  :deep(.ant-radio-button-wrapper) {
    border: none;
    border-color: unset !important;
    padding: 0 8px;
    margin-right: 8px;

    &:not(:first-child)::before {
      background-color: unset;
    }

    .anticon {
      display: none;
    }
  }

  :deep(.ant-radio-button-wrapper-checked) {
    .ant-radio-button-checked {
      background: #fff;
      box-shadow: 0 0 4px 0 rgba(0, 0, 0, 0.14);
      border-radius: @border-radius-base;
    }

    .anticon {
      display: inline-block;
      font-size: 10px;
      color: @blue-base;
      position: absolute;
      top: -4px;
      right: -3px;
      border-radius: 50px;
      background: #FFFFFF;
      box-shadow: 0 0 4px 0 rgba(0, 0, 0, 0.14);
    }

    &:not(.ant-radio-button-wrapper-disabled):focus-within {
      box-shadow: none;
    }
  }
}
</style>