import 'ant-design-vue/dist/antd.less';
import './assets/css/common.less';
import './assets/css/bpmn-designer.less';

import {createApp} from 'vue';
import App from './App.vue';
import store from './store';
import router from './router';
import AntDesign from 'ant-design-vue';
// import '@vueup/vue-quill/dist/vue-quill.snow.css';
import '@vueup/vue-quill/dist/vue-quill.bubble.css';
import JSEncrypt from 'jsencrypt';   //rsa加密
import * as d3 from "d3";

const app = createApp(App);
app.config.globalProperties.$d3 = d3
window.d3 = d3;   //暂时设置为全局变量
app.use(store);
app.use(router);
app.use(AntDesign);

app.config.globalProperties.$getRsaCode = function (str) { // 全局方法
  let publicKey = JSON.parse(window.localStorage.getItem('publicKey'));
  let pubKey = `-----BEGIN PUBLIC KEY-----${publicKey}-----END PUBLIC KEY-----`;
  let encryptStr = new JSEncrypt();
  encryptStr.setPublicKey(pubKey);   // 设置加密公钥
  // 加密
  return encryptStr.encrypt(str.toString());
};

app.mount('#app');
