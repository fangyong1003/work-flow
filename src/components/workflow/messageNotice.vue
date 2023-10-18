<!--流程节点-消息设置-消息触发通知-->
<template>
  <a-modal v-model:visible="visible" :keyboard="false" :maskClosable="false" :width="$store.state.dialogWidth"
           title="消息触发通知" :confirmLoading="confirmLoading" @ok="submit" @cancel="closeModal">
    <a-card :bordered="false">
      <a-form ref="editFormRef" :model="editForm" :rules="rules" :label-col="{style: {width: '90px'}}" labelWrap>
        <a-row>
          <a-col :span="12">
            <a-form-item name="triggerTypeStr" label="触发类型">
              <a-input v-model:value.trim="editForm.triggerTypeStr" placeholder="请输入" disabled></a-input>
            </a-form-item>
          </a-col>
          <a-col :span="12" class="rightCol" v-if="messageType === 'btn'">
            <a-form-item name="triggerValue" label="触发按钮">
              <a-select v-model:value="editForm.triggerValue" placeholder="请选择"
                        :options="props.triggerBtnOptions"></a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12" class="rightCol" v-if="messageType === 'timeout'">
            <a-form-item name="triggerValue" label="超时时间">
              <a-input-number v-model:value="editForm.triggerValue"
                              :min="0" :max="999" :precision="1" :step="0.5"
                              addon-after="小时"/>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item name="noticerTypes" label="提醒对象">
              <a-select v-model:value="editForm.noticerTypes" placeholder="请选择" mode="multiple"
                        @change="noticerTypesChange" :show-search="false">
                <a-select-option value="oper">指定人员</a-select-option>
                <a-select-option value="group">指定角色</a-select-option>
                <a-select-option value="applicant">申请人</a-select-option>
                <a-select-option value="all">所有审批人</a-select-option>
                <a-select-option value="currentApplier" v-if="messageType === 'timeout'">当前审批人</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="12" class="rightCol">
            <a-form-item name="channels" label="提醒方式">
              <a-checkbox-group v-model:value="editForm.channels" :options="channelsOptions"/>
            </a-form-item>
          </a-col>
          <a-col :span="12" v-if="messageType === 'timeout'">
            <a-form-item name="triggerTimes" label="提醒次数">
              <a-select v-model:value="editForm.triggerTimes" placeholder="请选择">
                <a-select-option value="1">1次</a-select-option>
                <a-select-option value="2">2次</a-select-option>
                <a-select-option value="3">3次</a-select-option>
                <a-select-option value="4">4次</a-select-option>
                <a-select-option value="5">5次</a-select-option>
                <a-select-option value="inf">一直重复至审批完成</a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="24" v-if="editForm.noticerTypes.join(',').includes('oper')">
            <a-form-item name="operators" label="指定人员">
              <a-select v-model:value="editForm.operators" placeholder="请输入" show-search mode="multiple"
                        :filter-option="filterOption"
                        @change="(value, option) => selectChange(value, option, 'operators')">
                <a-select-option v-for="item in operatorOption" :value="item.operatorNo" :label="item.name"
                                 :key="item.operatorNo" :mobile="item.mobile">
                  <span :title="item.mobile ? (item.name + '(' + item.mobile + ')') : item.name">
                   {{ item.mobile ? `${item.name}(${item.mobile})` : item.name }}
                  </span>
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="24" v-if="editForm.noticerTypes.join(',').includes('group')">
            <a-form-item name="groups" label="指定角色">
              <a-select v-model:value="editForm.groups" placeholder="请选择"
                        show-search mode="multiple"
                        :filter-option="filterOption"
                        @change="(value, option) => selectChange(value, option, 'groups')">
                <a-select-option v-for="item in roleOption" :value="item.roleNo" :label="item.name"
                                 :key="item.roleNo" :operatorName="item.operatorName">
                  <span :title="item.operatorName ? (item.name + '(' + item.operatorName + ')') : item.name">
                    {{ item.operatorName ? `${item.name}(${item.operatorName})` : item.name }}
                  </span>
                </a-select-option>
              </a-select>
            </a-form-item>
          </a-col>
          <a-col :span="24">
            <a-form-item name="messageTemplate" label="提醒内容">
              <a-input v-model:value.trim="editForm.messageTemplate" placeholder="请输入"></a-input>
              <div class="tip">
                <div>标红处为变量字段，请与开发确认后填写</div>
                <div>例：<span style="color: red">${userName} ${workflowItemName}</span> 请尽快完成处理！</div>
              </div>
            </a-form-item>
          </a-col>
        </a-row>
      </a-form>
    </a-card>
  </a-modal>
</template>

<script setup>
import {nextTick, onMounted, reactive, ref} from "vue";
import UserAPI from "@/api/user";

let props = defineProps({triggerBtnOptions: {type: Array}});
let emit = defineEmits(['refreshMessage']);
let visible = ref(false);
let messageType = ref('btn');
let confirmLoading = ref(false);
let editFormRef = ref();
let rules = reactive({
  triggerValue: [{required: true, message: '必填项'}],
  noticerTypes: [{required: true, message: '必填项'}],
  channels: [{required: true, message: '必填项'}],
  operators: [{required: true, message: '必填项'}],
  groups: [{required: true, message: '必填项'}],
  messageTemplate: [{required: true, message: '必填项'}],
  triggerTimes: [{required: true, message: '必填项'}]
});
let editForm = ref({
  triggerType: '',
  triggerTypeStr: '',
  triggerValue: '',
  noticerTypes: [],
  channels: [],
  operators: [],
  operatorNames: [],
  groups: [],
  groupNames: [],
  messageTemplate: '',
  triggerTimes: '',
  enable: false
});
let operatorNames = ref([]);
let groupNames = ref([]);
let channelsOptions = [{label: '企业微信', value: 'wx'}];
let roleOption = ref([]);
let operatorOption = ref([]);

onMounted(() => {
  getRoles();
  getOperators();
});

function openModal(type, detail) {
  messageType.value = type;
  visible.value = true;
  if (Object.keys(detail).length > 0) {
    nextTick(() => {
      editForm.value = {
        triggerType: detail.triggerType,
        triggerTypeStr: detail.triggerType === 'action' ? '按钮操作后' : '超时自动触发',
        triggerValue: detail.triggerValue,
        noticerTypes: detail.noticerTypes,
        channels: detail.channels,
        operators: detail.operators || [],
        operatorNames: detail.operatorNames || [],
        groups: detail.groups || [],
        groupNames: detail.groupNames || [],
        messageTemplate: detail.messageTemplate,
        triggerTimes: detail.triggerTimes || '',
        enable: detail.enable || false
      };
    });
  } else {
    editForm.value.triggerType = type === 'btn' ? 'action' : 'timeout';
    editForm.value.triggerTypeStr = editForm.value.triggerType === 'action' ? '按钮操作后' : '超时自动触发';
  }
}

function closeModal() {
  editFormRef.value.resetFields();
  editForm.value.triggerType = '';
  editForm.value.operatorNames = [];
  editForm.value.groupNames = [];
  editForm.value.enable = false;
  confirmLoading.value = false;
  visible.value = false;
}

function submit() {
  let params = Object.assign({}, editForm.value);
  if (operatorNames.value.length > 0) {
    params.operatorNames = [];
    operatorNames.value.forEach(item => {
      params.operatorNames.push(item.label);
    });
  }
  if (groupNames.value.length > 0) {
    params.groupNames = [];
    groupNames.value.forEach(item => {
      params.groupNames.push(item.label);
    });
  }
  editFormRef.value.validate().then(() => {
    closeModal();
    emit('refreshMessage', params);
  }).catch(err => {
    console.log('error', err);
  });
}

function getRoles() {
  let userInfo = JSON.parse(window.localStorage.getItem('loginUserMsg'));
  UserAPI.getAllRoleList({companyNo: userInfo.companyNo, roleName: '', roleStatus: ''}).then(res => {
    if (res.code === '000000') {
      roleOption.value = res.data || [];
    } else {
      roleOption.value = [];
    }
  });
}

function getOperators() {
  let userInfo = JSON.parse(window.localStorage.getItem('loginUserMsg'));
  UserAPI.getAllOperatorList({companyNo: userInfo.companyNo, name: ''}).then(res => {
    if (res.code === '000000') {
      operatorOption.value = res.data || [];
    } else {
      operatorOption.value = [];
    }
  });
}

function noticerTypesChange(value) {
  if (value.join(',').indexOf('oper') === -1) {
    editForm.value.operators = [];
  }
  if (value.join(',').indexOf('group') === -1) {
    editForm.value.groups = [];
  }
}

function selectChange(value, option, fieldName) {
  if (fieldName === 'operators') {
    operatorNames.value = option;
  } else if (fieldName === 'groups') {
    groupNames.value = option;
  }
}

let filterOption = (inputValue, option) => {
  return option.label.toLowerCase().indexOf(inputValue.toLowerCase()) >= 0;
};

defineExpose({
  openModal
});
</script>

<style scoped lang="less">

</style>