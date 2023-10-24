import * as API from './';
import ENV from './env';
//基地址
let base = ENV.baseURLV1;
export default {
  //流程列表
  workflowDefinitionList: params => {
    return API.POST(`/workflows/${base}/definition/list`, params);
  },
  //流程新增
  workflowDefinitionAdd: params => {
    return API.POST(`/workflows/${base}/definition/new`, params);
  },
  //流程基础信息变更
  workflowDefinitionUpdate: params => {
    return API.POST(`/workflows/${base}/definition/update`, params);
  },
  //流程提交变更
  workflowDefinitionSubmit: params => {
    return API.POST(`/workflows/${base}/definition/submit`, params);
  },
  //获取当前编辑中流程信息
  getWorkflowDefinitionEdit: params => {
    return API.GET(`/workflows/${base}/definition/edit`, params);
  },
  //工作流模型保存
  workflowDefinitionModel: params => {
    return API.POST(`/workflows/${base}/definition/model`, params);
  },
  //获取流程信息
  getWorkflowDefinitionModel: params => {
    return API.GET(`/workflows/${base}/definition/model`, params);
  },
  //流程修改历史列表
  workflowDefinitionHistoryList: params => {
    return API.GET(`/workflows/${base}/definition/history`, params);
  },
  //获取流程历史信息
  getWorkflowDefinitionHistory: params => {
    return API.GET(`/workflows/${base}/definition/history/detail`, params);
  },
  //流程变更审核
  approvalWorkflowDefinition: params => {
    return API.POST(`/workflows/${base}/definition/approval`, params);
  },
  //定制页面列表
  workflowFormList: params => {
    return API.POST(`/workflows/${base}/form/list`, params);
  },
  //定制页面新增/修改
  workflowFormModify: params => {
    return API.POST(`/workflows/${base}/form/add`, params);
  },
  //定制页面删除
  workflowFormDelete: params => {
    return API.POST(`/workflows/${base}/form/delete`, params);
  },
  //表单是否关联
  workflowFormUsing: params => {
    return API.POST(`/workflows/${base}/form/using`, params);
  },
  //支持附件类型
  getVariableFilesType: params => {
    return API.GET(`/workflows/${base}/definition/variable/files`, params);
  },
  //公司列表
  getDefinitionCompanies: params => {
    return API.GET(`/workflows/${base}/definition/companies`, params);
  }
};