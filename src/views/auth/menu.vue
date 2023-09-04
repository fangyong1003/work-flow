<!--菜单管理-->
<template>
  <div>
    <a-card :bordered="false" class="ant-form-card">
      <a-form ref="queryFormRef" :model="tableInfo.queryForm" layout="inline" :label-col="{style: {width: '75px'}}"
              labelWrap>
        <a-form-item name="name" label="菜单名称">
          <a-input v-model:value.trim="tableInfo.queryForm.name" placeholder="请输入"></a-input>
        </a-form-item>
        <a-form-item noStyle>
          <div class="ant-form-item-btn">
            <a-button type="primary" @click="search">查询</a-button>
            <a-button @click="reset">重置</a-button>
            <a-button type="primary" v-if="hasBtnAuth($route.meta.permissions, 'sys:menu:button:add')"
                      @click="edit('add')">新增一级
            </a-button>
          </div>
        </a-form-item>
      </a-form>
    </a-card>
    <a-card :bordered="false" class="table-card">
      <a-table :loading="loading" :data-source="tableInfo.dataSource" :columns="tableInfo.menuColumns"
               :row-key="record => record.permsNo" :scroll="{x: 'max-content'}"
               :row-class-name="(_record, index) => (index % 2 === 1 ? 'table-striped' : null)"
               childrenColumnName="tmenuSubordinateList" :pagination="false" class="table-no-page">
        <template #expandIcon="props">
          <template v-if="props.record.tmenuSubordinateList.length > 0">
            <caret-down-filled class="expandIcon" v-if="props.expanded" @click="() => handleTableExpand(props)"/>
            <caret-right-outlined class="expandIcon" v-else @click="() => handleTableExpand(props)"/>
          </template>
          <template v-else>
            <span style="margin-right: 13px"></span>
          </template>
        </template>
        <template #bodyCell="{ record, column }">
          <template v-if="column.dataIndex === 'type'">
            <span>{{ formatMenuType(record.type) }}</span>
          </template>
          <template v-if="column.dataIndex === 'status'">
            <a-switch v-if="hasBtnAuth($route.meta.permissions, 'sys:menu:button:off:on')"
                      checked-children="开" un-checked-children="关"
                      :checked="record.status"
                      checked-value="0" un-checked-value="1"
                      @change="checked => statusChange(record, checked)"/>
            <span v-else>{{ record.status === '0' ? '启用' : '禁用' }}</span>
          </template>
          <template v-if="column.dataIndex === 'operation'">
            <a v-if="hasBtnAuth($route.meta.permissions, 'sys:menu:button:update')"
               @click="edit('edit',record)">编辑</a>
            <a v-if="hasBtnAuth($route.meta.permissions, 'sys:menu:button:add:son') && record.type !== '4' && record.status === '0'"
               @click="edit( 'addSub', record)">添加下级</a>
          </template>
        </template>
      </a-table>
    </a-card>
    <MenuEdit ref="menuEdit" @get-list="getList"></MenuEdit>
  </div>
</template>

<script setup>
import {onMounted, reactive, ref, createVNode} from "vue";
import {Modal, message} from 'ant-design-vue';
import {CaretDownFilled, CaretRightOutlined} from '@ant-design/icons-vue';
import API from '@/api/user';
import MenuEdit from "@/components/auth/menuEdit.vue";
import {hasBtnAuth} from "@/utils";

let queryFormRef = ref();
let menuColumns = reactive([
  {
    title: '菜单名称',
    dataIndex: 'name',
    key: 'name'
  },
  {
    title: '菜单类型',
    dataIndex: 'type',
    key: 'type'
  },
  {
    title: '链接地址',
    dataIndex: 'href',
    key: 'href'
  },
  {
    title: '菜单说明',
    dataIndex: 'remark',
    key: 'remark',
    ellipsis: true
  },
  {
    title: '更新时间',
    dataIndex: 'updateTime',
    key: 'updateTime'
  },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status'
  },
  {
    title: '操作',
    dataIndex: 'operation',
    key: 'operation',
    fixed: 'right',
    width: 140
  }
]);
let tableInfo = reactive({
  dataSource: [],
  queryForm: {name: ''},
  menuColumns: menuColumns
});
let loading = ref(false);
let menuEdit = ref();

onMounted(() => {
  getList();
});

function search() {
  getList();
}

function reset() {
  queryFormRef.value.resetFields();
  getList();
}

function getList() {
  loading.value = true;
  API.getAllMenuList(tableInfo.queryForm).then((res) => {
    loading.value = false;
    if (res.code === '000000') {
      tableInfo.dataSource = res.data || [];
    } else {
      tableInfo.dataSource = [];
      message.error(res.msg);
    }
  });
}

async function statusChange(record, checked) {
  let statusStr = checked === '0' ? '启用' : '禁用';
  let checkMenuMsg = '', isEnabled = true;
  if (checked === '1') {//校验是否有角色授权了这个菜单
    await API.checkMenu({permsNo: record.permsNo}).then(res => {
      if (res.code === '000000') {
        isEnabled = true;
        checkMenuMsg = res.msg || '该菜单无正在授权的角色';
      } else {
        isEnabled = false;
        message.error(res.msg);
      }
    });
  }
  if (isEnabled) {
    Modal.confirm({
      centered: true,
      title: `是否确认${statusStr}【${record.name}】`,
      content: checked === '0' ? null : createVNode('div', {}, [
        createVNode('span', {
          title: `${checkMenuMsg}，禁用后将自动取消角色的该菜单权限，`,
          style: {color: '#FF4D4F'}
        }, `${checkMenuMsg}，禁用后将自动取消角色的该菜单权限，`),
        createVNode('span', {style: {color: '#000000'}}, '你还要继续吗？')
      ]),
      onOk() {
        API.offOrOnMenu({permsNo: record.permsNo, status: checked}).then(res => {
          if (res.code === '000000') {
            getList();
            message.success(`${record.name}${statusStr}成功`);
          } else {
            message.error(res.msg);
          }
        });
      },
      onCancel() {
        message.info('取消操作');
      }
    });
  }
}

function edit(type, record) {
  if (type === 'add') {
    menuEdit.value.openModal(type);
  } else {
    menuEdit.value.openModal(type, record);
  }
}

function formatMenuType(type) {
  switch (type) {
    case '1':
      return '一级菜单';
    case '2':
      return '二级菜单';
    case '3':
      return '三级菜单';
    case '4':
      return '按钮';
    default:
      return '一级菜单';
  }
}

function handleTableExpand(props) {
  props.onExpand(props.record);
}
</script>

<style lang="less" scoped>
.expandIcon {
  color: #909399;
  margin-right: 13px;
  cursor: pointer;
}
</style>