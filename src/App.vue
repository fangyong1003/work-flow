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

};
</script>