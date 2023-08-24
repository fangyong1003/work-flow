<!--流程节点-人工审批-添加定制页面-->
<template>
  <a-modal v-model:visible="visible" :keyboard="false" :maskClosable="false" :width="$store.state.dialogMinWidth"
           title="添加定制页面" :confirmLoading="confirmLoading" @ok="submit" @cancel="closeModal">
    <a-card :bordered="false">
      <a-form ref="editFormRef" :model="editForm" :rules="rules" :label-col="{style: {width: '110px'}}" labelWrap>
        <a-row>
          <a-col :span="24">
            <a-form-item name="type" label="定制页面名称">
              <a-select v-model:value="editForm.type" placeholder="请选择"
                        show-search :filter-option="true"
                        :options="roleOption" option-filter-prop="name"
                        :field-names="{ label: 'name', value: 'roleNo' }"
                        @change="customFormChange"/>
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item name="remarks" label="定制页面说明">
              <a-input v-model:value.trim="editForm.remarks" placeholder="请输入" disabled></a-input>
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
import UserAPI from "@/api/user";
import {debounce} from "lodash-es";

let emit = defineEmits(['refreshMessage']);
let visible = ref(false);
let confirmLoading = ref(false);
let editFormRef = ref();
let rules = reactive({
  id: [{required: true, message: '必填项'}]
});
let editForm = ref({
  id: '',
  type: '',
  remarks: ''
});
let roleOption = ref([]);

function openModal(detail) {
  visible.value = true;
  if (detail && Object.keys(detail).length > 0) {
    nextTick(() => {
      editForm.value = {
        id: detail.id,
        type: detail.type,
        remarks: detail.remarks
      };
    });
  }
  getRoles();
}

function closeModal() {
  editFormRef.value.resetFields();
  editForm.value.type = '';
  confirmLoading.value = false;
  visible.value = false;
}

function submit() {
  let params = Object.assign({}, editForm.value);
  editFormRef.value.validate().then(() => {
    emit('refreshMessage', params);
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

function customFormChange() {
  editForm.value.remarks = '';
}

defineExpose({
  openModal
});
</script>

<style scoped lang="less">

</style>