<!--工作流-查看-最新版本-->
<template>
  <div class="ant-modal-mask" v-if="props.showType === 'history'"></div>
  <a-tabs v-model:activeKey="tabsActiveKey"
          :class="[{'detail-version': props.showType !== 'approval'},{'approval-version': props.showType === 'approval'}]"
          :type="props.showType !== 'approval' ? 'card' : 'line'">
    <template #rightExtra>
      <a-row class="header">
        <a-button type="primary" @click="handleOperation('pass')"
                  v-if="props.showType === 'approval' && hasBtnAuth($route.meta.permissions, 'workflow:manage:review')">
          通过
        </a-button>
        <a-button type="primary" @click="handleOperation('reject')"
                  v-if="props.showType === 'approval' && hasBtnAuth($route.meta.permissions, 'workflow:manage:review')">
          不通过
        </a-button>
        <a-button @click="goBack(false)" v-if="props.showType !== 'detail'">关闭</a-button>
      </a-row>
    </template>
    <a-tab-pane key="1" tab="流程信息">
      <a-card :bordered="false">
        <table class="tableStyle" :style="{marginBottom: props.workflowDetail?.variables?.length > 0 ? '16px' : 0}">
          <tr>
            <td>审核类型</td>
            <td colspan="3">{{ props.workflowDetail.statusDescription }}</td>
          </tr>
          <tr>
            <td>上线说明</td>
            <td colspan="3" v-html="props.workflowDetail.applyRemark"></td>
          </tr>
          <tr>
            <td>流程名称</td>
            <td>{{ props.workflowDetail.processName }}</td>
            <td>模板编码</td>
            <td>{{ props.workflowDetail.processKey }}</td>
          </tr>
          <tr>
            <td>部分人员可发起</td>
            <td>{{ props.workflowDetail.limit ? '是' : '否' }}</td>
            <td>可发起角色</td>
            <td>{{
                props.workflowDetail.limitGroupDescriptions && props.workflowDetail.limitGroupDescriptions.join(',')
              }}
            </td>
          </tr>
          <tr>
            <td>有无变量</td>
            <td colspan="3">{{ props.workflowDetail?.variables?.length > 0 ? '有' : '无' }}</td>
          </tr>
          <tr v-if="props.showType !== 'approval'">
            <td>审批说明</td>
            <td colspan="3" v-html="props.workflowDetail.approvalRemark"></td>
          </tr>
        </table>
        <a-table v-if="props.workflowDetail?.variables?.length > 0" bordered
                 :data-source="props.workflowDetail.variables" :columns="variablesColumns"
                 :row-key="record => record.code" :pagination="false" :scroll="{x: 'max-content'}"
                 class="ant-table-detail">
          <template #bodyCell="{ record, column }">
            <template v-if="column.dataIndex === 'source'">
              <span>{{ record.source ? (record.source === 'biz' ? '业务数据' : '人工审批填写') : '' }}</span>
            </template>
            <template v-if="column.dataIndex === 'type'">
              <span>{{ formatType(record.type) }}</span>
            </template>
            <template v-if="column.dataIndex === 'mandatory'">
              <span>{{ record.source === 'user' ? (record.mandatory ? '必填' : '非必填') : '' }}</span>
            </template>
            <template v-if="column.dataIndex === 'allowValues'">
              <span>{{ record.allowValues?.join(',') }}</span>
            </template>
          </template>
        </a-table>
        <a-form ref="editFormRef" :model="editForm" labelWrap v-if="props.showType === 'approval'"
                style="margin-top: 16px;">
          <a-row>
            <a-col :span="24">
              <a-form-item name="approvalRemark" label="审批说明" :rules="{required: true, message: '必填项'}">
                <customerQuillEditor ref="quillEditorRef" v-model:content="editForm.approvalRemark"
                                     placeholder="请输入审批说明，最多输入500个字"></customerQuillEditor>
              </a-form-item>
            </a-col>
          </a-row>
        </a-form>
      </a-card>
    </a-tab-pane>
    <a-tab-pane key="2" tab="流程配置">
      <workflow-config :visible="workflowConfigVisible" :record="props.record" showType="detail"/>
    </a-tab-pane>
  </a-tabs>
</template>

<script setup>
import {computed, ref, watch} from "vue";
import {formatRichTextBr, hasBtnAuth} from "@/utils";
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
    title: '变量来源',
    dataIndex: 'source',
    key: 'source',
    align: 'center'
  },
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
  },
  {
    title: '是否必填',
    dataIndex: 'mandatory',
    key: 'mandatory',
    align: 'center'
  },
  {
    title: '变量选项',
    dataIndex: 'allowValues',
    key: 'allowValues',
    align: 'center'
  }
];
let editForm = ref({approvalRemark: ''});
let editFormRef = ref();
let quillEditorRef = ref();

let workflowConfigVisible = computed(() => {
  return tabsActiveKey.value === '2';
});

watch(() => editForm.value.approvalRemark, (val, oldVal) => {
  let reg = /<\/?.+?\/?>/g;
  let approvalRemark = editForm.value.approvalRemark.replace(reg, '');
  if (approvalRemark.length <= 0) {
    editForm.value.approvalRemark = approvalRemark;
  }
})

function handleOperation(result) {
  let reg = /<\/?.+?\/?>/g;
  let approvalRemark = editForm.value.approvalRemark.replace(reg, '');
  if (approvalRemark.length <= 0) {
    editForm.value.approvalRemark = approvalRemark;
  } else {
    editForm.value.approvalRemark = formatRichTextBr(editForm.value.approvalRemark);
  }
  editFormRef.value.validate().then(() => {
    let params = {
      workflowId: props.workflowDetail.id,
      processKey: props.workflowDetail.processKey,
      approvalRemark: editForm.value.approvalRemark,
      result: result
    };
    API.approvalWorkflowDefinition(params).then((res) => {
      if (res.code === '000000') {
        goBack(true);
      } else {
        message.error(res.msg);
      }
    });
  }).catch(err => {
    console.log('error', err);
  });
}

function resetTabs() {
  tabsActiveKey.value = '1';
  if (props.showType === 'approval') {
    editFormRef.value.resetFields();
    quillEditorRef && quillEditorRef.value.reset();
  }
}

function goBack(isQuery) {
  resetTabs();
  emit('goBack', isQuery);
}

function formatType(type) {
  switch (type) {
    case 'text':
      return '文本';
    case 'num':
      return '数值';
    case 'file':
      return '附件';
    case 'dropbox':
      return '下拉框';
    case 'checkbox':
      return '多选框';
    case 'employee':
      return '选择员工';
    default:
      return type;
  }
}

defineExpose({resetTabs});
</script>

<style scoped lang="less">
.detail-version {
  padding: 0 24px;
  height: 100%;
  z-index: 1000;
  position: relative;
  overflow: auto;

  :deep(.ant-tabs-extra-content) {
    bottom: 0 !important;
  }

  :deep(> .ant-tabs-nav) {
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
    .ant-tabs-content {
      height: 100%;
    }

    .ant-card-body {
      padding: 0;
    }
  }
}

.approval-version {
  height: 100%;
  overflow: auto;

  :deep(.ant-tabs-extra-content) {
    position: absolute;
    right: 0;
    bottom: 10px;

    .header {
      .ant-btn + .ant-btn {
        margin-left: 8px;
      }
    }
  }

  :deep(.ant-tabs-content-holder) {
    .ant-tabs-content {
      height: 100%;
    }
  }
}
</style>