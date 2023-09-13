<!--用户管理-启用/禁用-->
<template>
  <a-modal v-model:visible="visible" :keyboard="false" :maskClosable="false" :width="$store.state.dialogWidth"
           :title="modalTitle" okText="提交" :confirmLoading="confirmLoading"
           @ok="submit" @cancel="closeModal">
    <ApplyInfo v-if="showType === 'approval'" :detail="record" :showType="showType"></ApplyInfo>
    <a-card :bordered="false" size="small">
      <template #title>
        <span class="cardTitle">用户信息</span>
      </template>
      <operator-detail-basic :record="record" :isOtherCompany="isOtherCompany"></operator-detail-basic>
      <operator-detail-extra :record="record" :isOtherCompany="isOtherCompany" v-if="record.status === '0'"></operator-detail-extra>
    </a-card>
    <a-card :bordered="false" size="small" v-if="showType === 'apply'">
      <template #title>
        <span class="cardTitle">申请信息</span>
      </template>
      <a-form ref="editFormRef" :model="editForm" :label-col="{style: {width: '90px'}}" labelWrap>
        <a-row>
          <a-col :span="24">
            <a-form-item name="applyRemark" label="申请说明" :rules="{required: true, message: '必填项'}">
              <customerQuillEditor ref="quillEditorRef" v-model:content="editForm.applyRemark"></customerQuillEditor>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-card>
    <a-card :bordered="false" size="small" v-if="showType === 'approval'">
      <template #title>
        <span class="cardTitle">审核</span>
      </template>
      <a-form ref="editFormRef" :model="editForm" labelWrap>
        <a-row>
          <a-col :span="24">
            <a-form-item name="approvalStatus" label="审批意见" :rules="{required: true, message: '必填项'}">
              <a-radio-group v-model:value="editForm.approvalStatus">
                <a-radio value="0">通过</a-radio>
                <a-radio value="1">不通过</a-radio>
              </a-radio-group>
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item name="approvalRemark" label="审批说明" :rules="{required: true, message: '必填项'}">
              <customerQuillEditor ref="quillEditorRef" v-model:content="editForm.approvalRemark"></customerQuillEditor>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-card>
  </a-modal>
</template>

<script setup>
import {ref} from "vue";
import {message} from 'ant-design-vue';
import API from '@/api/operator';
import OperatorDetailBasic from "@/components/auth/operatorDetailBasic.vue";
import OperatorDetailExtra from "@/components/auth/operatorDetailExtra.vue";
import ApplyInfo from "@/components/common/applyInfo.vue";
import CustomerQuillEditor from "@/components/common/customerQuillEditor.vue";
import {formatRichTextBr} from "@/utils";

let emit = defineEmits(['getList']);
let visible = ref(false);
let record = ref({});
let showType = ref('apply');
let isOtherCompany = ref(false);   //是否其他公司员工
let modalTitle = ref('启用');
let confirmLoading = ref(false);
let editFormRef = ref();
let editForm = ref({
  applyRemark: '',
  approvalRemark: '',
  approvalStatus: ''
});
let quillEditorRef = ref();

function openModal(detail, options) {
  record.value = detail;
  showType.value = options.showType;
  isOtherCompany.value = options.isOtherCompany;
  modalTitle.value = detail.status === '1' ? '启用' : '禁用';
  if (options.showType === 'approval') {
    modalTitle.value = modalTitle.value + '审核';
  }
  visible.value = true;
}

function closeModal() {
  editFormRef.value.resetFields();
  quillEditorRef && quillEditorRef.value.reset()
  confirmLoading.value = false;
  visible.value = false;
}

function submit() {
  let reg = /<\/?.+?\/?>/g;
  quillEditorRef.value.handleBlur();
  if (showType.value === 'approval') {
    let approvalRemark = editForm.value.approvalRemark.replace(reg, '');
    if (approvalRemark.length <= 0) {
      editForm.value.approvalRemark = approvalRemark;
    }
    editForm.value.approvalRemark = formatRichTextBr(editForm.value.approvalRemark);
  } else {
    let applyRemark = editForm.value.applyRemark.replace(reg, '');
    if (applyRemark.length <= 0) {
      editForm.value.applyRemark = applyRemark;
    }
    editForm.value.applyRemark = formatRichTextBr(editForm.value.applyRemark);
  }
  editFormRef.value.validate().then(() => {
    let params = {companyNo: record.value.companyNo, operatorNo: record.value.operatorNo};
    let method = '';
    //type: 1-启用,2-禁用
    let type = record.value.status === '1' ? '1' : '2';
    if (showType.value === 'apply') {
      method = isOtherCompany.value ? 'enableOtherOperator' : 'enableOperator';
      params = Object.assign(params, {type: type}, editForm.value);
    } else {
      method = isOtherCompany.value ? 'approvalOtherOperator' : 'approvalOperator';
      params = Object.assign(params, {type: type, status: record.value.status === '1' ? '0' : '1'}, editForm.value);
    }
    confirmLoading.value = true;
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
  });
}

defineExpose({
  openModal
});
</script>

<style scoped>

</style>