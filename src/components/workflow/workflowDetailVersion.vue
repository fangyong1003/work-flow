<!--工作流-查看-最新版本-->
<template>
  <a-tabs v-model:activeKey="tabsActiveKey" @tabClick="tabClick"
          :class="[{'detail-version': props.showType !== 'approval'}]"
          :type="props.showType !== 'approval' ? 'card' : 'line'">
    <template #rightExtra>
      <a-row class="header" v-if="props.showType === 'approval'">
        <a-button type="primary" @click="handleOperation('pass')">通过</a-button>
        <a-button type="primary" @click="handleOperation('reject')">不通过</a-button>
        <a-button @click="goBack(false)">关闭</a-button>
      </a-row>
    </template>
    <a-tab-pane key="1" tab="流程信息">
      <a-card :bordered="false">
        <table class="tableStyle" :style="{marginBottom: props.workflowDetail.variables.length > 0 ? '16px' : 0}">
          <tr>
            <td>审核类型</td>
            <td colspan="3">{{ props.workflowDetail.type }}</td>
          </tr>
          <tr>
            <td>上线说明</td>
            <td colspan="3">{{ props.workflowDetail.remark }}</td>
          </tr>
          <tr>
            <td>流程名称</td>
            <td>{{ props.workflowDetail.processName }}</td>
            <td>模板编码</td>
            <td>{{ props.workflowDetail.processKey }}</td>
          </tr>
          <tr>
            <td>部分人员可发起</td>
            <td>{{ props.workflowDetail.limit }}</td>
            <td>可发起角色</td>
            <td>{{ props.workflowDetail.limitGroups && props.workflowDetail.limitGroups.join(',') }}</td>
          </tr>
          <tr>
            <td>有无变量</td>
            <td colspan="3">{{ props.workflowDetail.variables.length > 0 ? '有' : '无' }}</td>
          </tr>
          <tr v-if="props.showType !== 'approval'">
            <td>审批说明</td>
            <td colspan="3" v-html="props.workflowDetail.applyRemark"></td>
          </tr>
        </table>
        <a-table v-if="props.workflowDetail.variables.length > 0" bordered
                 :data-source="props.workflowDetail.variables" :columns="variablesColumns"
                 :row-key="record => record.code" :pagination="false" :scroll="{x: 'max-content'}"
                 class="ant-table-detail">
        </a-table>
        <!--            <table class="tableStyle" v-if="props.workflowDetail.variables.length > 0">-->
        <!--              <tr>-->
        <!--                <td>变量名称</td>-->
        <!--                <td>变量编码</td>-->
        <!--                <td>变量类型</td>-->
        <!--              </tr>-->
        <!--              <tr v-for="item in props.workflowDetail.variables">-->
        <!--                <td>{{ item.name }}</td>-->
        <!--                <td>{{ item.code }}</td>-->
        <!--                <td>{{ item.type }}</td>-->
        <!--              </tr>-->
        <!--            </table>-->
        <a-form ref="editFormRef" :model="editForm" labelWrap v-if="props.showType === 'approval'">
          <a-row>
            <a-col :span="24">
              <a-form-item name="remark" label="审批说明" :rules="{required: true, message: '必填项'}">
                <customerQuillEditor ref="quillEditorRef" v-model:content="editForm.remark"
                                     placeholder="请输入审批说明，最多输入500个字"></customerQuillEditor>
              </a-form-item>
            </a-col>
          </a-row>
        </a-form>
      </a-card>
    </a-tab-pane>
    <a-tab-pane key="2" tab="流程配置">
      <workflow-config :visible="tabsActiveKey === '2'" :record="props.record" showType="detail"/>
    </a-tab-pane>
  </a-tabs>
</template>

<script setup>
import {ref} from "vue";
import CustomerQuillEditor from "@/components/common/customerQuillEditor.vue";
import WorkflowConfig from "@/views/modules/workflow/workflowConfig.vue";
import API from "@/api/workflow";
import {message} from "ant-design-vue";

let emit = defineEmits(['goBack']);
let props = defineProps({
  record: {type: Object},
  workflowDetail: {type: Object},
  showType: {type: String, default: 'detail'}
});
let tabsActiveKey = ref('1');
let variablesColumns = [
  {
    title: '变量名称',
    dataIndex: 'name',
    key: 'name',
    align: 'center'
  },
  {
    title: '变量编码',
    dataIndex: 'code',
    key: 'code',
    align: 'center'
  },
  {
    title: '变量类型',
    dataIndex: 'type',
    key: 'type',
    align: 'center'
  }
];
let editForm = ref({remark: ''});
let editFormRef = ref();
let quillEditorRef = ref();

function tabClick(targetKey) {
  tabsActiveKey.value = targetKey;
}

function closeTabs() {
  editFormRef.value.resetFields();
  quillEditorRef && quillEditorRef.value.reset();
}

function handleOperation(result) {
  let params = {
    workflowId: props.workflowDetail.id,
    processKey: props.workflowDetail.processKey,
    remark: editForm.value.remark,
    result: result
  };
  API.approvalWorkflowDefinition(params).then((res) => {
    if (res.code === '000000') {
      goBack(true);
    } else {
      message.error(res.msg);
    }
  });
}

function goBack(isQuery) {
  closeTabs();
  emit('goBack', isQuery);
}

defineExpose({});
</script>

<style scoped lang="less">
.detail-version {
  :deep(.ant-tabs-nav) {
    margin: 16px 0;

    &::before {
      border: none;
    }

    .ant-tabs-tab {
      padding: 5px 16px;
      background: #FFFFFF;

      &.ant-tabs-tab-active {
        background: #2193F7;
        border-bottom-color: #f0f0f0;

        .ant-tabs-tab-btn {
          color: #FFFFFF;
        }
      }

      &:first-child {
        border-radius: 4px 0 0 4px;
        border-right: unset;
      }

      &:nth-child(2) {
        border-radius: 0 4px 4px 0;
        border-left: unset;
      }
    }

    .ant-tabs-tab + .ant-tabs-tab {
      margin-left: 0;
    }
  }

  :deep(.ant-tabs-content-holder) {
    .ant-card-body {
      padding: 0;
    }
  }
}
</style>