<!--申请信息-->
<template>
  <a-card :bordered="false" size="small">
    <template #title>
      <span class="cardTitle">申请信息</span>
    </template>
    <table class="tableStyle">
      <tr>
        <td>申请人</td>
        <td>{{ props.detail.addOperatorName }}</td>
        <td>申请时间</td>
        <td>{{ props.detail.createTime }}</td>
      </tr>
      <tr>
        <td>申请说明</td>
        <td colspan="3" v-html="props.detail.applyRemark"></td>
      </tr>
    </table>
  </a-card>
</template>

<script setup>
let props = defineProps({detail: {type: Object}, showType: {type: String, default: ''}});
</script>

<style scoped lang="less">

</style>