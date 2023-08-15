<template>
  <div>
    <a-config-provider :locale="locale">
      <RouterView v-slot="{ Component }">
        <component :is="Component"/>
      </RouterView>
    </a-config-provider>
  </div>
</template>
<script>
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import zhCN from 'ant-design-vue/es/locale/zh_CN';

dayjs.locale('zhCN');
export default {
  data() {
    return {
      locale: zhCN
    };
  },
  created() {
      let pp = JSON.parse(window.localStorage.getItem('loginUserMsg'))
      if(pp){
        this.addMask(pp.companyName+pp.mobile.slice(7))
      }
    },
    methods:{
       addMask(str){
          var can = document.createElement('canvas');
          var body = document.body;
          body.appendChild(can);
          can.width=500;
          can.height=310;
          can.style.display='none';
          var cans = can.getContext('2d');
          cans.rotate(-20*Math.PI/200);
          cans.font = "16px Microsoft JhengHei";
          cans.fillStyle = "rgba(10, 10, 10, 0.80)";
          cans.textAlign = 'left';
          cans.textBaseline = 'Middle';
          cans.fillText(str,can.width/3,can.height/2);
          body.style.backgroundImage="url("+can.toDataURL("image/png")+")";
        }
    },
};
</script>