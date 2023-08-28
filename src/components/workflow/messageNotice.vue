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
                              :min="0" :max="999" :precision="1"
                              addon-after="小时"/>
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item name="noticerTypes" label="提醒对象">
              <a-select v-model:value="editForm.noticerTypes" placeholder="请选择" mode="multiple"
                        @change="noticerTypesChange">
                <a-select-option value="oper">指定人员</a-select-option>
                <a-select-option value="group">指定角色</a-select-option>
                <a-select-option value="applier">申请人</a-select-option>
                <a-select-option value="all">所有审批人</a-select-option>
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
                        :filter-option="true" option-filter-prop="name"
                        :not-found-content="fetching ? undefined : null"
                        @search="handleSearch">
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
                        show-search :filter-option="true" mode="multiple"
                        option-filter-prop="name">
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
import {message} from 'ant-design-vue';
import UserAPI from "@/api/user";
import {debounce} from "lodash-es";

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
  groups: [],
  messageTemplate: '',
  triggerTimes: '',
  enable: false
});
let channelsOptions = ['企业微信', '短信'];
let roleOption = ref([]);
let operatorOption = ref([]);
let fetching = ref(false);
let lastFetchId = 0;

onMounted(() => {
  getRoles();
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
        groups: detail.groups || [],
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
  editForm.value.enable = false;
  confirmLoading.value = false;
  fetching.value = false;
  lastFetchId = 0;
  visible.value = false;
}

function submit() {
  let params = Object.assign({}, editForm.value);
  editFormRef.value.validate().then(() => {
    closeModal();
    emit('refreshMessage', params);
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

function noticerTypesChange(value) {
  if (value.join(',').indexOf('oper') === -1) {
    editForm.value.operators = [];
  }
  if (value.join(',').indexOf('group') === -1) {
    editForm.value.groups = [];
  }
}

defineExpose({
  openModal
});
</script>

<style scoped lang="less">
.tip {
  color: rgba(0, 0, 0, 0.65);
  line-height: 22px;
  margin-top: 8px;
}
</style>