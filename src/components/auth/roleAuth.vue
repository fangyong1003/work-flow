<!--角色管理-授权-->
<template>
  <a-modal v-model:visible="visible" :keyboard="false" :maskClosable="false" :width="$store.state.dialogWidth"
           :title="showType === 'approval' ? '审核' : '授权'" okText="提交" :confirmLoading="confirmLoading"
           @ok="submit" @cancel="closeModal" destroyOnClose>
    <ApplyInfo v-if="showType === 'approval'" :detail="record" :showType="showType"></ApplyInfo>
    <a-tabs v-model:activeKey="tabsActiveKey" @tabClick="tabClick">
      <a-tab-pane v-for="tab in tabPaneArray" :key="tab.key" :tab="tab.tabName" force-render>
        <RoleAuthTab :ref="el => setItemRefs(el, tab)" :menus="menus" :roleMenus="roleMenus"
                     :showType="showType"></RoleAuthTab>
      </a-tab-pane>
    </a-tabs>
    <a-card :bordered="false" size="small" v-if="showType === 'apply'" style="margin-top: 20px">
      <template #title>
        <span class="cardTitle">申请信息</span>
      </template>
      <a-form ref="editFormRef" :model="editForm" labelWrap>
        <a-row>
          <a-col :span="24">
            <a-form-item name="applyRemark" label="申请说明" :rules="{required: true, message: '必填项'}">
              <customerQuillEditor ref="quillEditorRef" v-model:content="editForm.applyRemark"></customerQuillEditor>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-card>
    <a-card :bordered="false" size="small" v-if="showType === 'approval'" style="margin-top: 20px">
      <template #title>
        <span class="cardTitle">审核</span>
      </template>
      <a-form ref="editFormRef" :model="editForm" labelWrap>
        <a-row>
          <a-col :span="24">
            <a-form-item name="status" label="审批意见" :rules="{required: true, message: '必填项'}">
              <a-radio-group v-model:value="editForm.status">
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
import {nextTick, reactive, ref, onMounted} from "vue";
import {message} from 'ant-design-vue';
import API from '@/api/user';
import RoleAuthTab from "@/components/auth/roleAuthTab.vue";
import ApplyInfo from "@/components/common/applyInfo.vue";
import CustomerQuillEditor from "@/components/common/customerQuillEditor.vue";
import {formatRichTextBr} from "@/utils";

let emit = defineEmits(['getList']);
let visible = ref(false);
let showType = ref('apply');
let confirmLoading = ref(false);
let tabPaneArray = reactive([
  {key: '1', tabName: '信管系统'}
  // {key: '2', tabName: '其他系统'}
]);
let tabsActiveKey = ref('1');
let record = ref({});
let roleAuthRefs = ref({});
let editFormRef = ref();
let editForm = ref({applyRemark: '', status: '', approvalRemark: ''});
let quillEditorRef = ref();
let menus = ref([]);
let roleMenus = ref([]);

onMounted(() => {
  getMenus();
});

function setItemRefs(el, tab) {
  roleAuthRefs[tab.key] = el;
}

function getMenus() {
  return API.getEnableMenuList({name: ''}).then((res) => {
    if (res.code === '000000') {
      menus.value = res.data || [];
    } else {
      menus.value = [];
      message.error(res.msg);
    }
  });
}

function getRoleMenu() {
  let method = showType.value === 'detail' ? 'getRoleMenuView' : 'getRoleMenuAuthView';
  let params = {roleNo: record.value.roleNo};
  return API[method](params).then(res => {
    if (res.code === '000000') {
      roleMenus.value = res.data || [];
    } else {
      message.error(res.msg);
    }
  });
}

async function openModal(detail, options) {
  showType.value = options.showType;
  record.value = detail;
  if (tabsActiveKey.value === '1') {
    await getRoleMenu();
  }
  visible.value = true;
  await nextTick(() => {
    roleAuthRefs[tabsActiveKey.value].init(detail);
  });
}

function closeModal() {
  roleAuthRefs[tabsActiveKey.value].resetForms();
  quillEditorRef && quillEditorRef.value.reset();
  confirmLoading.value = false;
  tabsActiveKey.value = '1';
  roleMenus.value = [];
  editFormRef.value.resetFields();
  visible.value = false;
}

function submit() {
  let reg = /<\/?.+?\/?>/g;
  quillEditorRef.value.handleBlur();
  if (showType.value === 'approval') {
    let approvalRemark = editForm.value.approvalRemark.replace(reg, '');
    if (approvalRemark.length <= 0) {
      editForm.value.approvalRemark = approvalRemark;
    } else {
      editForm.value.approvalRemark = formatRichTextBr(editForm.value.approvalRemark);
    }
  } else {
    let applyRemark = editForm.value.applyRemark.replace(reg, '');
    if (applyRemark.length <= 0) {
      editForm.value.applyRemark = applyRemark;
    } else {
      editForm.value.applyRemark = formatRichTextBr(editForm.value.applyRemark);
    }
  }
  editFormRef.value.validate().then(async () => {
    let params, method = '';
    let content = showType.value === 'approval' ? '权限审核成功' : '权限更新成功';
    if (showType.value === 'approval') {
      params = Object.assign({roleNo: record.value.roleNo, type: 2, permsNos: roleMenus.value}, editForm.value);
      method = 'authorizeRole';
    } else {
      let submitInfo = await roleAuthRefs[tabsActiveKey.value].getSubmitInfo().then(res => {
        return res || {};
      });
      if (Object.keys(submitInfo).length <= 0) {
        return;
      }
      params = Object.assign(submitInfo.params, editForm.value);
      method = submitInfo.method;
    }
    confirmLoading.value = true;
    API[method](params).then((res) => {
      confirmLoading.value = false;
      if (res && res.code === '000000') {
        closeModal();
        emit('getList');
        message.success(res.msg || content);
      } else {
        message.error(res.msg);
      }
    });
  });
}

function tabClick(targetKey) {
  tabsActiveKey.value = targetKey;
}

defineExpose({
  openModal
});
</script>

<style scoped>

</style>