<!--角色管理-查看-->
<template>
    <a-pagination :current="props.current" :page-size="props.pageSize"
                  :total="props.total"
                  :page-size-options="props.pageSizeOptions"
                  :show-quick-jumper="props.showQuickJumper"
                  :show-size-changer="props.showSizeChanger"
                  :show-total="props.showTotal"
                  @change="onChange"
                  class="customer-ant-pagination"/>
</template>

<script setup>
let emit = defineEmits(['update:current', 'update:pageSize']);
let props = defineProps({
  current: {type: Number, default: 1},    //当前页数
  total: {type: Number, default: 0},   //数据总数
  pageSize: {type: Number, default: 10},  //每页条数
  pageSizeOptions: {type: Array, default: () => ['10', '20', '50', '100', '200']},
  showQuickJumper: {type: Boolean, default: true},   //快速跳转
  showSizeChanger: {type: Boolean, default: true},   //展示 pageSize 切换器
  showTotal: {
    type: Function, default: total => `共 ${total} 条`
  }
});

function onChange(page, pageSize) {
  emit('update:current', page);
  emit('update:pageSize', pageSize);
  emit('pageChange');
}
</script>

<style scoped lang="less">

</style>