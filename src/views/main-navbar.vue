<template>
  <a-layout-header class="layout-header">
    <div class="logo"><img src="@/assets/img/logo.png"/></div>
    <span class="title">信管系统</span>
    <div class="right">
      <img src="@/assets/img/download.png" style="margin-right: 32px;"/>
      <a-dropdown class="dropdown-menu">
        <div>
          <img src="@/assets/img/userIcon.png"/>
          <span class="desc">{{ $store.state.loginUserMsg ? $store.state.loginUserMsg.mobile.substring(7) : '' }}</span>
          <DownOutlined/>
        </div>
        <template #overlay>
          <a-menu>
            <a-menu-item divided @click="logoutHandle">退出登录</a-menu-item>
          </a-menu>
        </template>
      </a-dropdown>
    </div>
  </a-layout-header>
</template>
<script setup>
import {DownOutlined} from '@ant-design/icons-vue';
import API from '@/api/user';
import {useRouter} from 'vue-router';
import {Modal, message} from 'ant-design-vue';
import {useStore} from "vuex";

let store = useStore();
let router = useRouter();
let logoutHandle = () => {
  Modal.confirm({
    centered: true,
    title: '提示',
    content: '是否退出登录？',
    onOk() {
      API.logout().then((res) => {
        if (res.code === '000000') {
          router.push({path: '/login'});
        } else {
          router.push({path: '/login'});
        }
      });
    },
    onCancel() {
      message.info('取消操作');
    }
  });
};
</script>
<style lang="less" scoped>
.layout-header {
  height: @navbar-height;
  line-height: @navbar-height;
  padding: 0;
  background: #FFFFFF;
  box-shadow: 0 1px 4px 0 rgba(0, 21, 41, 0.12);
  z-index: 2;

  .title {
    font-size: 18px;
    font-family: @font-family-Medium;
    color: #14274C;
    padding-left: 16px;
    position: absolute;
  }

  .logo {
    display: inline-block;
    background-color: @blue-base;
    text-align: center;
    width: 72px;
    height: @navbar-height;

    img {
      width: 40px;
      height: 28px;
    }
  }

  .right {
    float: right;
    cursor: pointer;
    padding-right: 28px;
  }

  .dropdown-menu {
    display: inline-block;
    .desc {
      margin: 0 5px 0 10px;
      color: #303133;
      position: relative;
      top: 2px;
    }

    .anticon {
      position: relative;
      top: 2px;
    }
  }
}
</style>