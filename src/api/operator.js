import * as API from './';
import ENV from './env';
//基地址
let base = ENV.baseURLV1;
export default {
  /*本司员工*/
  getOperatorList: params => {//员工列表
    return API.POST(`/risk/manage/${base}/permission/operator/list`, params);
  },
  getOperatorView: params => {//查看员工
    return API.GET(`/risk/manage/${base}/permission/operator/view`, params);
  },
  addOperator: params => {//新增员工
    return API.POST(`/risk/manage/${base}/permission/operator/add`, params);
  },
  updateOperator: params => {//修改员工
    return API.POST(`/risk/manage/${base}/permission/operator/update`, params);
  },
  enableOperator: params => {//启用/禁用申请
    return API.POST(`/risk/manage/${base}/permission/operator/off/on/apply`, params);
  },
  approvalOperator: params => {//启用/禁用审批
    return API.POST(`/risk/manage/${base}/permission/operator/off/on/approval`, params);
  },
  resetOperatorPwd: params => {//重置密码
    return API.GET(`/risk/manage/${base}/permission/operator/reset/pwd`, params);
  },
  queryOperator: params => {//递推查看员工
    return API.GET(`/risk/manage/${base}/permission/operator/query`, params);
  },
  /*其他公司*/
  getOtherOperatorList: params => {//员工列表
    return API.POST(`/risk/manage/${base}/other/operator/list`, params);
  },
  getOtherOperatorView: params => {//查看员工
    return API.GET(`/risk/manage/${base}/other/operator/view`, params);
  },
  addOtherOperator: params => {//新增员工
    return API.POST(`/risk/manage/${base}/other/operator/add`, params);
  },
  updateOtherOperator: params => {//修改员工
    return API.POST(`/risk/manage/${base}/other/operator/update`, params);
  },
  enableOtherOperator: params => {//启用/禁用申请
    return API.POST(`/risk/manage/${base}/other/operator/off/on/apply`, params);
  },
  approvalOtherOperator: params => {//启用/禁用审批
    return API.POST(`/risk/manage/${base}/other/operator/off/on/approval`, params);
  },
  getOperatorByRoleNo: params => {//根据角色号和公司标识查员工
    return API.GET(`/risk/manage/${base}/permission/role/get/operator`, params);
  },

  getcodePage: params => {//获取二维码页面
    return API.GET(`/risk/manage/${base}/operator/ww/build/panel`, params);
  },
  wxCodeLogin: params => {//企业微信登录
    return API.POST(`/risk/manage/${base}/operator/ww/login`, params);
  }
};
