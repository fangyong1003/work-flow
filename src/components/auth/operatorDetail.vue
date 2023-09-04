<!--用户管理-查看-->
<template>
  <a-modal v-model:visible="visible" :keyboard="false" :maskClosable="false" :width="$store.state.dialogWidth"
           title="查看" @cancel="closeModal">
    <template #footer>
      <a-button key="cancel" @click="closeModal">关闭</a-button>
    </template>
    <a-card :bordered="false">
      <operator-detail-basic :record="record" :isOtherCompany="props.isOtherCompany"></operator-detail-basic>
      <operator-detail-extra :record="record" :isOtherCompany="props.isOtherCompany"></operator-detail-extra>
    </a-card>
  </a-modal>
</template>

<script setup>
import {ref} from "vue";
import OperatorDetailBasic from "@/components/auth/operatorDetailBasic.vue";
import OperatorDetailExtra from "@/components/auth/operatorDetailExtra.vue";

let props = defineProps({isOtherCompany: {type: Boolean, default: false}});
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