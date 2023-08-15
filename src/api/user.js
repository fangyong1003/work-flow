import * as API from './';
import ENV from './env';
//基地址
let base = ENV.baseURLV1;
export default {
  login: params => {//新版登录
    return API.POST(`/risk/manage/${base}/operator/login`, params);
  },
  forgetPwd: params => {//忘记密码
    return API.POST(`/risk/manage/${base}/operator/update/pwd`, params);
  },
  logout: params => {//新版登录
    return API.GET(`/risk/manage/${base}/operator/logout`, params);
  },
  verifyToken: params => {//新版token登录
    return API.POST(`/risk/manage/${base}/operator/token/login`, params);
  },
  getPublicKey: params => {
    return API.GET(`/risk/manage/${base}/hide/get/public/key`, params);
  },
  getLoginCode: params => {//获取验证码
    return API.POST(`/risk/manage/${base}/operator/code`, params);
  },
  checkCode: params => {//校验验证码
    return API.POST(`/risk/manage/${base}/operator/check/code`, params);
  },
  getcodePage: params => {//获取二维码页面
    return API.GET(`/risk/manage/${base}/operator/ww/build/panel`, params);
  },
  wxCodeLogin: params => {//企业微信登录
    return API.POST(`/risk/manage/${base}/operator/ww/login`, params);
  },

  /*菜单*/
  getAuthMenuList: params => {//授权菜单列表
    return API.POST(`/risk/manage/${base}/permission/menu/list`, params);
  },

  /*角色*/
  getAllRoleList: params => {//所有启用角色列表
    return API.POST(`/risk/manage/${base}/permission/role/for/list`, params);
  },

  /*用户*/
  getAllOperatorList: params => {//所有启用员工列表
    return API.POST(`/risk/manage/${base}/permission/operator/on/list`, params);
  },
};
