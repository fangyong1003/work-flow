import * as API from './';
import ENV from './env';
//基地址
let base = ENV.baseURLV1;
export default {
  login: params => {//新版登录
    return API.POST(`/workflows/security/${base}/operator/login`, params);
  },
  forgetPwd: params => {//忘记密码
    return API.POST(`/workflows/security/${base}/operator/update/pwd`, params);
  },
  logout: params => {//新版登录
    return API.GET(`/workflows/security/${base}/operator/logout`, params);
  },
  verifyToken: params => {//新版token登录
    return API.POST(`/workflows/security/${base}/operator/token/login`, params);
  },
  getPublicKey: params => {
    return API.GET(`/workflows/security/${base}/hide/get/public/key`, params);
  },
  getLoginCode: params => {//获取验证码
    return API.POST(`/workflows/security/${base}/operator/code`, params);
  },
  checkCode: params => {//校验验证码
    return API.POST(`/workflows/security/${base}/operator/check/code`, params);
  },
  getCompanyList: params => {//公司列表
    return API.POST(`/workflows/security/${base}/permission/company/list`, params);
  },
  getcodePage: params => {//获取二维码页面
    return API.GET(`/workflows/security/${base}/operator/ww/build/panel`, params);
  },
  wxCodeLogin: params => {//企业微信登录
    return API.POST(`/workflows/security/${base}/operator/ww/login`, params);
  },
  loginCheck: params => {//校验session是否过期
    return API.GET(`/workflows/security/${base}/operator/login/check`, params);
  },

  /*组织架构*/
  getOrganizeTree: params => {//树状组织图
    return API.POST(`/risk/manage/${base}/organize/tree`, params);
  },
  getOrganizeList: params => {//组织列表
    return API.POST(`/risk/manage/${base}/organize/list`, params);
  },
  getOrganizeView: params => {//查看组织
    return API.GET(`/risk/manage/${base}/organize/view`, params);
  },
  addOrganize: params => {//新增组织
    return API.POST(`/risk/manage/${base}/organize/add`, params);
  },
  updateOrganize: params => {//修改组织
    return API.POST(`/risk/manage/${base}/organize/update`, params);
  },
  offOrOnOrganize: params => {//启用/禁用组织
    return API.POST(`/risk/manage/${base}/organize/off/on`, params);
  },

  /*菜单*/
  getAllMenuList: params => {//所有菜单列表
    return API.POST(`/workflows/security/${base}/permission/menu/all/list`, params);
  },
  getAuthMenuList: params => {//授权菜单列表
    return API.POST(`/workflows/security/${base}/permission/menu/list`, params);
  },
  getEnableMenuList: params => {//已启用菜单列表
    return API.POST(`/workflows/security/${base}/permission/menu/enable/list`, params);
  },
  getMenuByPermsNo: params => {//根据菜单编号查询菜单名称
    return API.GET(`/workflows/security/${base}/permission/menu/get`, params);
  },
  addMenu: params => {//添加菜单
    return API.POST(`/workflows/security/${base}/permission/menu/add`, params);
  },
  updateMenu: params => {//修改菜单
    return API.POST(`/workflows/security/${base}/permission/menu/update`, params);
  },
  dragMenu: params => {//拖拽菜单
    return API.POST(`/workflows/security/${base}/permission/menu/drag`, params);
  },
  checkMenu: params => {//菜单禁用校验
    return API.GET(`/workflows/security/${base}/permission/menu/off/check`, params);
  },
  offOrOnMenu: params => {//菜单启用/禁用
    return API.POST(`/workflows/security/${base}/permission/menu/off/on`, params);
  },

  /*角色*/
  getAllRoleList: params => {//所有启用角色列表
    return API.POST(`/workflows/security/${base}/permission/role/for/list`, params);
  },
  getRoleList: params => {//角色列表
    return API.POST(`/workflows/security/${base}/permission/role/list`, params);
  },
  addRole: params => {//新增角色
    return API.POST(`/risk/manage/${base}/permission/role/add`, params);
  },
  updateRole: params => {//修改角色
    return API.POST(`/risk/manage/${base}/permission/role/update`, params);
  },
  offOrOnRole: params => {//启用/禁用角色
    return API.POST(`/risk/manage/${base}/permission/role/off/on`, params);
  },
  authorizeRole: params => {//角色授权
    return API.POST(`/workflows/security/${base}/permission/role/authorize`, params);
  },
  getRoleMenuAuthView: params => {//角色授权审批查看
    return API.GET(`/workflows/security/${base}/permission/role/menu/authorize/view`, params);
  },
  getRoleMenuView: params => {//角色授权查看
    return API.GET(`/workflows/security/${base}/permission/role/menu/view`, params);
  },

  /*用户*/
  getAllOperatorList: params => {//所有启用员工列表
    return API.POST(`/workflows/security/${base}/permission/operator/on/list`, params);
  },
};