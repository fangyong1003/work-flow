import axios from 'axios';
import router from '@/router/index';
import {message} from 'ant-design-vue';

let timer = 0;
axios.defaults.withCredentials = false;
axios.defaults.headers.common['Authorization'] = window.localStorage.getItem('authToken');
// axios.defaults.headers.post['Content-Type'] = 'application/x-www-form-urlencoded;charset=UTF-8';//配置请求头
axios.defaults.headers.post['Content-Type'] = 'application/json;charset=UTF-8';//配置请求头

//添加一个请求拦截器
axios.interceptors.request.use((config) => {
  return config;
}, (error) => {
  // Do something with request error
  return Promise.reject(error);
});

// 添加一个响应拦截器
axios.interceptors.response.use((response) => {
  if (response?.data) {
    if (response.data.code === '603103') {//登录过期处理
      if (timer === 0) {
        message.error("未登录或已失效，请重新登录");
        timer = setInterval(() => {
          timer++;
        }, 1000);//开始定时器
      }
      router.push({path: '/login'});
    } else {
      clearInterval(timer);
      timer = 0;
      return response;
    }
  }
}, (err) => {
  if (err && err.response) {
    switch (err.response.status) {
      case 400:
        err.message = '请求错误(400)';
        break;
      case 401:
        err.message = '未授权，请重新登录(401)';
        break;
      case 403:
        err.message = '拒绝访问(403)';
        break;
      case 404:
        err.message = '请求出错(404)';
        break;
      case 408:
        err.message = '请求超时(408)';
        break;
      case 500:
        err.message = '服务器错误(500)';
        break;
      case 501:
        err.message = '服务未实现(501)';
        break;
      case 502:
        err.message = '网络错误(502)';
        break;
      case 503:
        err.message = '服务不可用(503)';
        break;
      case 504:
        err.message = '网络超时(504)';
        break;
      case 505:
        err.message = 'HTTP版本不受支持(505)';
        break;
      default:
        err.message = `连接出错(${err.response.status})!`;
    }
  } else {
    if (timer === 0) {
      message.error("未登录或已失效，请重新登录");
      timer = setInterval(() => {
        timer++;
      }, 1000);//开始定时器
    }
    router.push({path: '/login'});
    err.message = '连接服务器失败!';
  }
  return Promise.reject(err);
});

//通用方法
export const POST = async (url, params) => {
  const res = await axios.post(`${url}`, params);
  return res ? res.data : {};
};

export const GET = async (url, params) => {
  const res = await axios.get(`${url}`, {params: params});
  return res ? res.data : {};
};

export const DEL = async (url, params) => {
  const res = await axios.delete(`${url}`, {params: params});
  return res ? res.data : {};
};

export const downLoad = (url, params) => {
  window.location.href = `${url}?${params}`;
};

export const POSTDown = (url, params) => {
  return axios.post(`${url}`, params, {
    responseType: 'blob', headers: {
      'Content-Type': 'application/json'
    }
  }).then(res => res ? res.data : {});
};