<!--组织架构-查看-->
<template>
  <a-modal v-model:visible="visible" :keyboard="false" :maskClosable="false" :width="$store.state.dialogWidth"
           title="查看" @cancel="closeModal">
    <template #footer>
      <a-button key="cancel" @click="closeModal">关闭</a-button>
    </template>
    <a-card :bordered="false">
      <table class="tableStyle">
        <tr>
          <td>组织名称</td>
          <td>{{ record.name }}</td>
          <td>上级组织</td>
          <td>{{ record.parentOrganizeName }}</td>
        </tr>
        <tr>
          <td>组织负责人</td>
          <td>{{ record.organizeLeaderRoleNameSelf }}</td>
          <td>分管领导</td>
          <td>{{ record.chargeRoleNameSelf }}</td>
        </tr>
<!--        <tr>-->
<!--          <td>数据权限</td>-->
<!--          <td colspan="3">{{ record.mobile }}</td>-->
<!--        </tr>-->
      </table>
    </a-card>
  </a-modal>
</template>

<script setup>
import {ref} from "vue";

let visible = ref(false);
let record = ref({});

function openModal(detail) {
  record.value = detail;
  visible.value = true;
}

function closeModal() {
  visible.value = false;
}

defineExpose({
  openModal
});
</script>

<style scoped>

</style>