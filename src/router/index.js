import {createRouter, createWebHistory} from 'vue-router';
import {isURL,addMask} from '@/utils';
import store from '../store';
import API from '@/api/user';

let routeAllPathToCompMap = import.meta.glob(['@/views/modules/**/*.vue']);

// 页面路由(独立页面)
export let pageRoutes = [
  {
    path: '/redirect',
    component: () => import('@/views/main.vue'),
    name: 'redirect',
    children: [
      {
        name: 'redirectSub',
        path: '/redirect/:path(.*)',
        component: () => import('@/views/redirect.vue')
      }
    ]
  },
  {path: '/login', component: () => import('@/views/login.vue'), name: 'login', meta: {title: '登录'}},
  {
    path: '/404',
    component: () => import('@/views/404.vue'),
    name: '404',
    meta: {title: '404未找到'},
    beforeEnter(to, from, next) {
      // 拦截处理特殊业务场景
      // 如果, 重定向路由包含__双下划线, 为临时添加路由
      if (/__.*/.test(to.redirectedFrom)) {
        return next(to.redirectedFrom.replace(/__.*/, ''));
      }
      next();
    }
  },
];

// 模块路由(基于主入口布局页面)
export let moduleRoutes = {
  path: '/',
  component: () => import('@/views/main.vue'),
  name: 'main',
  redirect: {path: '/home'},
  meta: {title: '主入口布局'},
  children: [
    // {
    //   path: '/home',
    //   component: () => import('@/views/modules/home.vue'),
    //   name: 'home',
    //   meta: {
    //     isTab: true,
    //     componentName: 'home',
    //     keepAlive: true
    //   }
    // }
  ]
};

let router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior: () => {
    return {top: 0};
  },
  routes: pageRoutes.concat(moduleRoutes)
});
let isExistHome = false;

router.beforeEach((to, from, next) => {
  // if (to.meta.title) {// 修改标题
  //   document.title = to.meta.title;
  // }
  if(to.path === '/login') {
    router.removeRoute('main');
    router.addRoute(moduleRoutes);
  }
  if (to.fullPath.indexOf("token") !== -1) {
    //获取token单点登录
    tokenLogin(to.query.token);
  } else {
    // 已添加或者当前路由为页面路由, 可直接访问
    if (window.SITE_CONFIG.dynamicMenuRoutesHasAdded || fnCurrentRouteIsPageRoute(to, pageRoutes)) {
      next();
      return;
    }
    if (window.localStorage.getItem('loginUserMsg') && JSON.parse(window.localStorage.getItem('loginUserMsg'))) {// 已登陆
      API.loginCheck().then(res => {//校验session是否过期
        console.info(res)
        if (res.code === '000000') {
          let menuList = window.localStorage.getItem('loginRouter') ? JSON.parse(window.localStorage.getItem('loginRouter')) : [];
          store.state.sidebarMenuList = menuList;
          fnAddDynamicMenuRoutes(menuList);
          next({...to, replace: true});
        } else {
          next({path: '/login'});
        }
      });
    } else {// 未登录
      if (to.path == '/login') {
        next({path: to.fullPath});
      } else {
        next({path: '/login'});
      }
    }
  }
});

function tokenLogin(token) {
  API.verifyToken({token: token}).then((res) => {
    if (res.code === '000000') {
      localStorage.setItem('loginUserMsg', JSON.stringify(res.data?.operator));
      store.dispatch('userInfoAction', res.data?.operator);
      localStorage.setItem('accessToken', JSON.stringify(res.data?.token));
      store.dispatch('tokenAction', res.data?.token);
      getCryptoKey();
      slideRouter(res)
      // router.push({path: '/home'});
    } else {
      router.push({path: '/login'});
    }
  });
}

function getCryptoKey() {
  API.getPublicKey().then((res) => {
    if (res.code === '000000') {
      localStorage.setItem('publicKey', JSON.stringify(res.data ? res.data.publicKey : ''));
      store.dispatch('publicKeyAction', res.data ? res.data.publicKey : '');
    }
  });
}

function  slideRouter(userInfo) {
  let loginInfo = userInfo.data || {};
  let loginUserMsg = !loginInfo.operator ? loginInfo : loginInfo.operator;
  localStorage.setItem('loginUserMsg', JSON.stringify(loginUserMsg));
  store.dispatch('userInfoAction', loginUserMsg);
  localStorage.setItem('accessToken', JSON.stringify(loginInfo.token));
  store.dispatch('tokenAction', loginInfo.token);

  addMask();
  API.getAuthMenuList({name: ''}).then((menuList) => {
    if (menuList.code === '000000' && menuList.data && menuList.data.length > 0) {
      let menus = menuList.data || [];
      localStorage.setItem('loginRouter', JSON.stringify(menus));
      store.state.sidebarMenuList = menus;
      store.state.contentTabs = [];
      router.push({path: '/'});
    } else {
      router.push({path: '/404'});
    }
  });
}

/**
 * 判断当前路由是否为页面路由
 * @param {*} route 当前路由
 * @param {*} pageRoutes 页面路由
 */
function fnCurrentRouteIsPageRoute(route, pageRoutes = []) {
  let temp = [];
  for (let i = 0; i < pageRoutes.length; i++) {
    if (route.path === pageRoutes[i].path) {
      return true;
    }
    if (pageRoutes[i].tmenuSubordinateList && pageRoutes[i].tmenuSubordinateList.length >= 1) {
      temp = temp.concat(pageRoutes[i].tmenuSubordinateList);
    }
  }
  return temp.length >= 1 ? fnCurrentRouteIsPageRoute(route, temp) : false;
}

/**
 * 添加动态(菜单)路由
 * @param {*} menuList 菜单列表
 * @param {*} routes 递归创建的动态(菜单)路由
 */
function fnAddDynamicMenuRoutes(menuList = [], routes = []) {
  let temp = [];
  for (let i = 0; i < menuList.length; i++) {
    if (menuList[i].tmenuSubordinateList && menuList[i].tmenuSubordinateList.length > 0) {
      if (!menuList[i].meta || (menuList[i].meta && menuList[i].meta.length <= 0)) {
        temp = temp.concat(menuList[i].tmenuSubordinateList);
        continue;
      }
    }

    // 组装路由
    let route = {
      path: '',
      component: null,
      name: '',
      meta: {
        ...window.SITE_CONFIG.contentTabDefault,
        permsNo: menuList[i].permsNo,
        parentPermsNo: menuList[i].parentPermsNo,
        type: menuList[i].type,
        title: menuList[i].name,
        permissions: menuList[i].meta,
        isTab: true,
        keepAlive: true,
        isShowSidebarMenu: menuList[i].type !== '1',
        componentName: menuList[i].path.substring(menuList[i].path.lastIndexOf('/') + 1, menuList[i].path.length)
      }
    };
    // eslint-disable-next-line
    let URL = (menuList[i].href || '').replace(/{{([^}]+)?}}/g, (s1, s2) => eval(s2));

    if (isURL(URL)) {
      route.path = route.name = `i-${menuList[i].permsNo}`;
      route.meta.iframeURL = URL;
    } else {
      URL = URL.replace(/^\//, '').replace(/_/g, '-');
      let path = URL;
      route.path = '/' + path;
      route.name = menuList[i].permsNo;
      route.component = path ? routeAllPathToCompMap['/src/' + menuList[i].path + '.vue'] : null;
    }
    if (menuList[i].href === '/home') {
      isExistHome = true;
      route.name = 'home';
      route.meta.activeMenu = {
        firstSidebarMenuActiveName: menuList[i].type === '1' ? menuList[i].permsNo : menuList[i].parentPermsNo,
        sidebarMenuOpenKeys: []
      };
      let isExist = store.state.contentTabs.some(item => 'home' === item.name);
      if (!isExist) {
        store.state.contentTabs.push({
          ...window.SITE_CONFIG.contentTabDefault,
          ...route.meta,
          name: 'home',
          params: {...route.params},
          query: {...route.query}
        });
      }
    }
    routes.push(route);
  }
  if (temp.length >= 1) {
    return fnAddDynamicMenuRoutes(temp, routes);
  }
  if (!isExistHome) {
    routes.push({
      path: '/home',
      component: () => import('@/views/modules/home.vue'),
      name: 'home',
      meta: {
        isTab: true,
        componentName: 'home',
        keepAlive: true,
        parentPermsNo: 'sys:authorize',
        activeMenu: {firstSidebarMenuActiveName: "sys:authorize", sidebarMenuOpenKeys: []}
      }
    });
  }
  // 添加路由
  routes.forEach(item => {
    if (router.hasRoute(item.name)) {
      return;
    }
    router.addRoute('main', item);
  });
  window.SITE_CONFIG.dynamicMenuRoutes = routes;
  window.SITE_CONFIG.dynamicMenuRoutesHasAdded = true;
}

export default router;