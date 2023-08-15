import {createStore} from 'vuex';
import bpmnModeler from './bpmnModeler';

export default createStore({
  state: {
    accessToken: window.localStorage.accessToken ? JSON.parse(window.localStorage.accessToken) : '',  //单点登录token
    publicKey: '',
    loginUserMsg: window.localStorage.loginUserMsg ? JSON.parse(window.localStorage.loginUserMsg) : {},
    // 布局, 布局皮肤, default(默认显示) / top(顶部显示)
    layoutType: 'default',
    // 侧边栏, 折叠状态, false-打开
    sidebarFold: false,
    // 侧边栏, 菜单
    sidebarMenuList: [],
    firstSidebarMenuActiveName: '',  //一级激活菜单
    isShowSidebarMenu: true,     //侧边栏是否展示
    sidebarMenuActiveName: [],  //侧边栏激活菜单
    sidebarMenuOpenKeys: [],  //侧边栏打开菜单
    // 内容, 是否需要刷新
    contentIsNeedRefresh: false,
    // 内容, 标签页(默认添加首页)
    contentTabs: [
      // {
      //   ...window.SITE_CONFIG.contentTabDefault,
      //   name: 'home',
      //   title: '工作台'
      // }
    ],
    contentTabsActiveName: '',   //tab页激活菜单
    labelWidth: '140px',
    dialogMinWidth: '480px',
    dialogWidth: '960px',
    keepAliveViews: ['home']   //保存需要缓存的数组
  },
  mutations: {
    //获取用户信息
    getUserInfo(state, loginUserMsg) {
      state.loginUserMsg = loginUserMsg;
    },
    setToken(state, token) {
      state.accessToken = token;
    },
    setPublicKey(state, publicKey) {
      state.publicKey = publicKey;
    },
    setSidebarInfo(state) {
      state.firstSidebarMenuActiveName = '';
      state.sidebarMenuActiveName = [];
      state.sidebarMenuOpenKeys = [];
      state.contentTabsActiveName = '';
      state.keepAliveViews = ['home'];
    },
    addKeepAliveView(state, componentName) {
      if (!componentName || state.keepAliveViews.includes(componentName)) {
        return;
      }
      state.keepAliveViews.push(componentName);
    },
    deleteKeepAliveView(state, componentName) {
      let index = state.keepAliveViews.findIndex(item => item === componentName);
      if (index >= 0) {
        state.keepAliveViews.splice(index, 1);
      }
    },
    deleteOtherKeepAliveView(state, componentName) {
      state.keepAliveViews = state.keepAliveViews.filter(item => item === 'home' || item === componentName);
    },
    deleteAllKeepAliveView(state) {
      state.keepAliveViews = ['home'];
    }
  },
  actions: {
    userInfoAction(context, loginUserMsg) {
      context.commit('getUserInfo', loginUserMsg);
    },
    tokenAction(context, token) {
      context.commit('setToken', token);
    },
    publicKeyAction(context, token) {
      context.commit('setPublicKey', token);
    },
    resetSidebarInfoAction(context) {
      context.commit('setSidebarInfo');
    },
    addKeepAliveView({commit}, componentName) {
      commit("addKeepAliveView", componentName);
    },
    deleteKeepAliveView({commit}, componentName) {
      commit("deleteKeepAliveView", componentName);
    },
    deleteOtherKeepAliveView({commit}, componentName) {
      commit("deleteOtherKeepAliveView", componentName);
    },
    deleteAllKeepAliveView({commit}) {
      commit("deleteAllKeepAliveView");
    }
  },
  modules: {
    bpmnModeler: bpmnModeler
  }
});
