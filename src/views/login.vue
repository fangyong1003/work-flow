<template>
  <div class="loginPage">
    <div class="outer">
      <div class="failAdr" v-if="adr"><img src="@/assets/img/failIcon.png" alt="异常登录"/>
        <div class="fail_desc">异常登录，请使用短信验证码登录</div>
      </div>
      <div class="loginLeft">
      </div>
      <div class="loginRight">
        <div class="arrow">
          <img src="@/assets/img/login/arrow.png" v-if="!isOri||(isOri==true&&isLogin==false)" @click="back"/>
          <img src="@/assets/img/login/qr.png" v-else @click="fetchData"/>
        </div>
        <div v-if="isOri">
          <div v-if="isLogin">
            <img src="@/assets/img/login/logo.png" style="width: 216px;margin-bottom: 64px;"/>
            <a-form ref="accountForm" :model="account" :inline="true" label-width="15px" class="accountForm">
              <a-form-item>
                <a-input type="text" v-model:value="account.phone" size="large" placeholder="手机号"
                         style="border-radius: 8px;">
                  <template #prefix>
                    <img src="@/assets/img/login/phone.png" class="eyeStyle"/>
                  </template>
                </a-input>
              </a-form-item>
              <a-form-item>
                <a-input :type="pwdType" v-model:value="account.password" size="large" placeholder="密码"
                         style="border-radius: 8px;margin-top: 16px;">
                  <template #prefix>
                    <img src="@/assets/img/login/pwd.png" class="eyeStyle"/>
                  </template>
                  <template v-slot:suffix>
                    <img src="@/assets/img/login/close.png" v-if="pwdType=='password'" @click="isShowPwd"
                         style="cursor:pointer" class="eyeStyle1"/>
                    <img src="@/assets/img/login/open.png" v-if="pwdType=='text'" @click="isShowPwd"
                         style="cursor:pointer" class="eyeStyle1"/>
                  </template>
                </a-input>
                <div
                    style="float: right;cursor: pointer;color: #595959;margin-top: 8px;display: flex;align-items:center"
                    @click="isLogin =false;step=1;isOri=true"><img src="@/assets/img/login/forget.png"
                                                                   style="margin-right: 8px;" class="eyeStyle1"/>忘记密码
                </div>
              </a-form-item>
              <a-form-item>
                <a-button type="primary" size="large"
                          style="width:100%;height: 52px;margin-top: 15px;border-radius: 26px;"
                          @click.prevent="pwdLogin" :loading="pwdLoading"
                          :disabled="account.phone==''||account.password==''"
                          :class="{'bgcStyle':account.phone==''||account.password==''}">登录
                </a-button>
              </a-form-item>
            </a-form>
          </div>
          <div v-else>
            <!-- 修改密码 -->
            <img src="@/assets/img/login/logo.png" style="width: 216px;margin-bottom: 64px;"/>
            <a-form :model="forgetPwd" :inline="true" class="accountForm" :colon="false" v-if="step==2">
              <a-form-item>
                <a-input type="password" v-model:value.trim="forgetPwd.newPwd" size="large" placeholder="请输入新密码"
                         style="border-radius: 8px;">
                  <template #prefix>
                    <img src="@/assets/img/login/pwd.png" class="eyeStyle"/>
                  </template>
                </a-input>
              </a-form-item>
              <a-form-item>
                <a-input type="password" v-model:value.trim="forgetPwd.newPwds" size="large" placeholder="请输入新密码"
                         style="border-radius: 8px;margin-top: 16px;">
                  <template #prefix>
                    <img src="@/assets/img/login/pwd.png" class="eyeStyle"/>
                  </template>
                </a-input>
              </a-form-item>
              <a-form-item>
                <a-button type="primary" style="width:100%;height: 52px;margin-top: 15px;border-radius: 26px;"
                          @click.prevent="changePwd" :loading="forgetPwdLoading"
                          :disabled="forgetPwd.newPwds===''||forgetPwd.newPwd===''"
                          :class="{'bgcStyle':forgetPwd.newPwds===''||forgetPwd.newPwd===''}">确 认
                </a-button>
              </a-form-item>
            </a-form>
            <a-form :model="forgetCode" :inline="true" class="accountForm" :colon="false" v-else>
              <a-form-item>
                <a-input type="text" v-model:value.trim="forgetCode.phone" size="large" placeholder="手机号"
                         style="border-radius: 8px;">
                  <template #prefix>
                    <img src="@/assets/img/login/phone.png" class="eyeStyle"/>
                  </template>
                </a-input>
              </a-form-item>
              <a-form-item>
                <a-input type="text" v-model:value.trim="forgetCode.code" size="large" placeholder="验证码"
                         style="border-radius: 8px;margin-top: 16px;">
                  <template #prefix>
                    <img src="@/assets/img/login/code.png" class="eyeStyle"/>
                  </template>
                  <template #suffix>
                    <a-button type="text" style="color:#1890ff;height: 25px;line-height: 15px;padding-right: 5px;"
                              @click="getCode()" :disabled="isDisabled" class="smallText">{{ count }}
                    </a-button>
                  </template>
                </a-input>
              </a-form-item>
              <a-form-item>
                <a-button type="primary" style="width:100%;height: 52px;margin-top: 15px;border-radius: 26px;"
                          @click.prevent="changeCode" :loading="codeLoading"
                          :disabled="forgetCode.phone===''||forgetCode.code===''"
                          :class="{'bgcStyle':forgetCode.phone===''||forgetCode.code===''}">下一步
                </a-button>
              </a-form-item>
            </a-form>
          </div>
        </div>
        <div v-else>
          <div id="ww_login" style="padding-left: 85px;"></div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import API from '@/api/user';
import * as ww from '@wecom/jssdk';
import {message} from "ant-design-vue";
import {addMask} from '@/utils';
export default {
  data() {
    return {
      isLogin: true,//是否是登陆操作
      isOri: true,//是否扫码
      step: 1,
      account: {
        phone: '',
        password: '',
        channel: 'RISK4.0'
      },
      codeLoginForm: {
        phone: '',
        code: '',
        channel: 'RISK4.0'
      },
      count: '发送验证码',
      pwdType: 'password',
      adr: false, //异地登陆提示
      isDisabled: false,
      codeDesc: '发送验证码',
      forgetPwd: {
        newPwd: '',
        newPwds: ''
      },
      forgetCode: {
        phone: '',
        code: ''
      },
      pwdLoading: false,
      codeLoading: false,
      forgetPwdLoading: false,
      emailLoading: false,
      emailString: ''//邮箱验证字符串
    };
  },
  created() {
    this.init();
    this.getCryptoKey();
    let _this = this;
    document.onkeydown = function () {
      let key = window.event.keyCode;
      if (key == 13 && _this.$route.path == '/login') {
        _this.pwdLogin();
      }
    };
  },
  methods: {
    fetchData() {
      this.isOri = false;
      API.getcodePage().then((res) => {
        if (res.code === '000000') {
          this.wwLogin(res.data);
        }
      });
    },
    back() {
      if (!this.isOri) {
        this.isOri = true;
      } else {
        this.isLogin = true;
      }
    },
    // 初始化
    wwLogin(obj) {
      let that = this;
      ww.createWWLoginPanel({
        el: '#ww_login',
        params: {
          login_type: obj.loginType,
          appid: obj.appId,
          agentid: obj.agentId,
          redirect_uri: obj.redirectUri,
          state: obj.state,
          redirect_type: 'callback',
          panel_size: 'small'
        },
        onCheckWeComLogin({isWeComLogin}) {
          console.log(isWeComLogin);
        },
        onLoginSuccess({code}) {
          console.log(code);
          that.getCacheLogin(code, obj.state);
        },
        onLoginFail(err) {
          console.log(err);
        }
      });
    },
    getCacheLogin(code, state) {
      if (code != '') {
        API.wxCodeLogin({
          'code': code,
          'state': state,
          "channel": "RISK4.0"
        }).then((res) => {
          if (res.code === '000000') {
            this.slideRouter(res);
          } else {
            message.error(res.msg);
          }
        });
      }
    },
    init() {
      localStorage.clear();
      this.$store.state.sidebarMenuList = [];
      this.$store.dispatch('userInfoAction', {});
      this.$store.dispatch('tokenAction', '');
      this.$store.dispatch('publicKeyAction', '');
      this.$store.dispatch('resetSidebarInfoAction');
      this.$store.dispatch('bpmnModeler/setModeler', {modeler: undefined, showType: ''});
      window.SITE_CONFIG.dynamicMenuRoutes = [];
      window.SITE_CONFIG.dynamicMenuRoutesHasAdded = false;
    },
    getCode() {
      //倒计时
      if (this.forgetCode.phone == '') {
        message.error('手机号不能为空');
        return;
      }
      if (!this.isDisabled) {
        let time = 60;
        this.isDisabled = true;
        API.getLoginCode({
          phone: this.$getRsaCode(this.forgetCode.phone)
        }).then((res) => {
          if (res.code == '000000') {
            let timer = setInterval(() => {
              if (time == 0) {
                clearInterval(timer);
                this.isDisabled = false;
                this.count = "发送验证码";
              } else {
                this.count = time + '秒后重新获取';
                this.isDisabled = true;
                time--;
              }
            }, 1000);
          } else {
            this.isDisabled = false
            message.error(res.msg);
          }
        });
      }
    },
    getCryptoKey() {
      API.getPublicKey().then((res) => {
        if (res.code === '000000') {
          localStorage.setItem('publicKey', JSON.stringify(res.data ? res.data.publicKey : ''));
          this.$store.dispatch('publicKeyAction', res.data ? res.data.publicKey : '');
        }
      });
    },
    isShowPwd() {
      if (this.pwdType === 'password') {
        this.pwdType = 'text';
      } else if (this.pwdType === 'text') {
        this.pwdType = 'password';
      }
    },
    pwdLogin() {
      this.pwdLoading = true;
      let params = Object.assign({}, this.account);
      params.phone = this.$getRsaCode(params.phone);
      params.password = this.$getRsaCode(params.password);
      API.login(params).then((res) => {
        this.pwdLoading = false;
        if (res.code === '000000') {
          this.slideRouter(res);
        } else if (res.code === '201005') {
          this.adr = true;
        } else {
          message.error(res.msg);
        }
      }).catch(() => {
        this.pwdLoading = false;
      });
    },
    slideRouter(userInfo) {
      let loginInfo = userInfo.data || {};
      let loginUserMsg = !loginInfo.operator ? loginInfo : loginInfo.operator;
      localStorage.setItem('loginUserMsg', JSON.stringify(loginUserMsg));
      this.$store.dispatch('userInfoAction', loginUserMsg);
      localStorage.setItem('accessToken', JSON.stringify(loginInfo.token));
      this.$store.dispatch('tokenAction', loginInfo.token);
      addMask();
      API.getAuthMenuList({name: ''}).then((menuList) => {
        if (menuList.code === '000000' && menuList.data && menuList.data.length > 0) {
          let menus = menuList.data || [];
          localStorage.setItem('loginRouter', JSON.stringify(menus));
          this.$store.state.sidebarMenuList = menus;
          this.$store.state.contentTabs = [];
          this.$router.push({path: '/'});
        } else {
          this.$router.push({path: '/404'});
        }
      });
    },
    changeCode() {
      this.codeLoading = true;
      API.checkCode({
        phone: this.$getRsaCode(this.forgetCode.phone),
        code:this.$getRsaCode(this.forgetCode.code),
      }).then((res) => {
        if (res.code == '000000') {
          this.step = 2;
          this.forgetPwd.newPwd = '';
          this.forgetPwd.newPwds = '';
        } else {
          message.error(res.msg);
        }
        this.codeLoading = false;
      });

    },
    changePwd() {
      if (this.forgetPwd.newPwd === this.forgetPwd.newPwds) {
        this.forgetPwdLoading = true;
        API.forgetPwd({
          phone:this.$getRsaCode(this.forgetCode.phone),
          onePassword:this.$getRsaCode(this.forgetPwd.newPwd),
          twoPassword:this.$getRsaCode(this.forgetPwd.newPwds)
        }).then((res) => {
          this.forgetPwdLoading = false;
          if (res.code === '000000') {
            message.success('修改成功');
            this.$nextTick(()=>{
              location.reload();
            })
          } else {
            message.error(res.msg);
          }
        });
      } else {
        message.error('输入密码不一致');
      }
    },

    forgetDo() {
      this.isLogin = false;
    }
  }
};
</script>
<style lang="less" scoped>
.loginPage input:-webkit-autofill { //自动填写密码后样式
  -webkit-text-fill-color: #ededed !important;
  -webkit-box-shadow: 0 0 0 0 transparent inset !important;
  -moz-text-fill-color: #ededed !important;
  -moz-box-shadow: 0 0 0 0 transparent inset !important;
  -ms-text-fill-color: #ededed !important;
  -ms-box-shadow: 0 0 0 0 transparent inset !important;
  background-color: transparent !important;
  background-image: none !important;
  transition: background-color 50000s ease-in-out 0s !important;
  background-clip: content-box;
}

.eyeStyle {
  margin-left: 10px;
  margin-right: 9px;
}

.eyeStyle1 {
  margin-right: 10px;
}

.loginPage {
  .forgetPwd {
    position: absolute;
    color: white;
    font-size: 12px;
    top: 60px;
    right: 0;
    cursor: pointer
  }

  :deep(.ant-input-affix-wrapper) {
    border: none !important;
    box-shadow: none !important;
  }


  .accountForm, .vierfyCodeForm {
    margin-top: 15px;

    :deep(.ant-input) {
      border: none;
      font-size: 14px;
      background: #F0F2F5 !important;
      height: 36px;
    }

    .ant-input-affix-wrapper {
      border: none;
      background: #F0F2F5 !important;
    }

    :deep(.ant-form-item-control-input) {
      width: 100%;
    }

  }
}

@media screen and(min-width: 10px) {
  .loginPage {
    ::-webkit-input-placeholder { /* WebKit browsers */
      color: #c4c7ce;
      font-size: 16px;
    }

    ::-moz-placeholder { /* Mozilla Firefox 19+ */
      color: #c4c7ce;
      font-size: 16px;
    }

    :-ms-input-placeholder { /* Internet Explorer 10+ */
      color: #c4c7ce;
      font-size: 16px;
    }

    position: absolute;
    width: 100%;
    height: 100%;
    background-image: url('@/assets/img/login/bg.png');
    background-repeat: no-repeat;
    background-size: 100% 100%;

    .outer {
      background: rgba(8, 38, 81, .3);
      width: 968px;
      height: 504px;
      position: relative;
      top: 50%;
      margin: -260px auto 0;
      display: flex;
      justify-content: flex-start;
      border-radius: 16px;
      overflow: hidden;
      border: 1px solid rgba(255, 255, 255, .1);
      box-shadow: 3px 3px 15px rgba(0, 0, 0, .3);

      .failAdr {
        position: absolute;
        top: 20px;
        line-height: 20px;
        right: 150px;
        color: #fff;
        font-size: 14px;

        img {
          width: 20px;
          height: 20px;
          float: left;
        }

        .fail_desc {
          float: left;
          margin-left: 5px;
        }
      }

      .loginLeft {
        width: 50%;
        background-image: url('@/assets/img/login/left.png');
        background-repeat: no-repeat;
        background-size: 100% 100%;
      }

      .loginRight {
        width: 50%;
        background-color: #fff;
        text-align: center;

        .arrow {
          text-align: right;

          img {
            cursor: pointer;
          }
        }

        .accountForm {
          padding: 0 72px;
        }

        .bgcStyle {
          border: 0;
          height: 48px;
          background: #1890FF;
          color: #fff;
          border-radius: 6px;
          opacity: 0.5;
        }
      }
    }
  }
}
</style>