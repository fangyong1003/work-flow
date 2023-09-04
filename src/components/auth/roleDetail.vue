<!--角色管理-查看-->
<template>
  <a-modal v-model:visible="visible" :keyboard="false" :maskClosable="false" :width="$store.state.dialogWidth"
           title="查看" @cancel="closeModal" class="role-modal" destroyOnClose>
    <template #footer>
      <a-button key="cancel" @click="closeModal">关闭</a-button>
    </template>
    <a-card v-if="props.isRole" :bordered="false">
      <RoleAuthTab ref="roleAuthRef" :menus="menus" :roleMenus="roleMenus" :showType="showType"
                   class="role-tab"></RoleAuthTab>
    </a-card>
  </a-modal>
</template>

<script setup>
import {nextTick, onMounted, ref} from "vue";
import RoleAuthTab from "@/components/auth/roleAuthTab.vue";
import API from "@/api/user";
import {message} from "ant-design-vue";

let props = defineProps({isRole: {type: Boolean, default: true}});
let visible = ref(false);
let record = ref({});
let showType = ref('apply');
let roleAuthRef = ref();
let menus = ref([]);
let roleMenus = ref([]);

onMounted(() => {
  getMenus();
});

function getMenus() {
  return API.getEnableMenuList({name: ''}).then((res) => {
    if (res.code === '000000') {
      menus.value = res.data || [];
    } else {
      menus.value = [];
      message.error(res.msg);
    }
  });
}

function getRoleMenu() {
  let method = showType.value === 'detail' ? 'getRoleMenuView' : 'getRoleMenuAuthView';
  let params = {roleNo: record.value.roleNo};
  return API[method](params).then(res => {
    if (res.code === '000000') {
      roleMenus.value = res.data || [];
    } else {
      message.error(res.msg);
    }
  });
}

async function openModal(detail, options) {
  record.value = detail;
  showType.value = options.showType;
  await getRoleMenu();
  visible.value = true;
  await nextTick(() => {
    roleAuthRef.value.init(detail);
  });
}

function closeModal() {
  roleMenus.value = [];
  visible.value = false;
}

defineExpose({
  openModal
});
</script>

<style scoped lang="less">
.role-modal {
  .ant-card {
    > :deep(.ant-card-body) {
      padding: 0 20px 0 20px;
    }

    .ant-tabs :deep(.ant-tabs-nav) {
      margin-bottom: 20px;

      .ant-tabs-tab-active {
        font-family: @font-family-Medium;

        .ant-tabs-tab-btn {
          text-shadow: none;
        }
      }
    }
  }

  .role-tab {
    :deep(.ant-card) .ant-card-body {
      padding: 0 0 20px 0;
    }
  }
}
</style>