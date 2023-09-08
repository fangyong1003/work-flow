<!--定制页面-->
<template>
  <div>
    <a-card :bordered="false" class="ant-form-card">
      <a-form ref="queryFormRef" :model="tableInfo.queryForm" layout="inline" :label-col="{style: {width: '100px'}}"
              labelWrap>
        <a-form-item name="name" label="定制页面名称">
          <a-input v-model:value.trim="tableInfo.queryForm.name" placeholder="请输入"></a-input>
        </a-form-item>
        <a-form-item noStyle>
          <div class="ant-form-item-btn">
            <a-button type="primary" @click="search">查询</a-button>
            <a-button @click="reset">重置</a-button>
            <a-button type="primary" v-if="hasBtnAuth($route.meta.permissions, 'workflow:form:add')"
                      @click="edit('add')">新增
            </a-button>
          </div>
        </a-form-item>
      </a-form>
    </a-card>
    <a-card :bordered="false" class="table-card">
      <a-table :loading="loading" :data-source="tableInfo.dataSource" :columns="tableInfo.columns"
               :row-key="record => record.id" :scroll="{x: 'max-content'}" :pagination="false"
               :row-class-name="(_record, index) => (index % 2 === 1 ? 'table-striped' : null)">
        <template #bodyCell="{ record, column }">
          <template v-if="column.dataIndex === 'operation'">
            <a v-if="hasBtnAuth($route.meta.permissions, 'workflow:form:edit')"
               @click="edit('edit',record)">编辑</a>
            <a v-if="hasBtnAuth($route.meta.permissions, 'workflow:form:delete')"
               @click="del( record)">删除</a>
          </template>
        </template>
      </a-table>
      <pagination v-model:current="tableInfo.pageNum" v-model:pageSize="tableInfo.pageSize"
                  :total="tableInfo.total" @pageChange="getList"></pagination>
    </a-card>
    <CustomFormEdit ref="customFormEdit" @get-list="getList"></CustomFormEdit>
  </div>
</template>

<script setup>
import {onMounted, reactive, ref} from "vue";
import {Modal, message} from 'ant-design-vue';
import API from '@/api/workflow';
import Pagination from "@/components/common/pagination.vue";
import CustomFormEdit from "@/components/workflow/customFormEdit.vue";
import {hasBtnAuth} from "@/utils";

let queryFormRef = ref();
let columns = reactive([
  {
    title: '定制页面名称',
    dataIndex: 'name',
    key: 'name'
  },
  {
    title: '链接地址',
    dataIndex: 'url',
    key: 'url'
  },
  {
    title: '更新时间',
    dataIndex: 'updateTime',
    key: 'updateTime'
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
  columns: columns,
  total: 0,
  pageNum: 1,
  pageSize: 10
});
let loading = ref(false);
let customFormEdit = ref();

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
  let params = Object.assign({
    pageNum: tableInfo.pageNum,
    pageSize: tableInfo.pageSize
  }, tableInfo.queryForm);
  loading.value = true;
  API.workflowFormList(params).then((res) => {
    loading.value = false;
    if (res.code === '000000') {
      tableInfo.dataSource = res.data.list || [];
      tableInfo.total = Number(res.data.total || 0);
    } else {
      tableInfo.dataSource = [];
      tableInfo.total = 0;
      message.error(res.msg);
    }
  });
}

function edit(type, record) {
  if (type === 'add') {
    customFormEdit.value.openModal(type);
  } else {
    customFormEdit.value.openModal(type, record);
  }
}

function del(record) {
  API.workflowFormUsing({id: record.id}).then((res) => {
    if (res.code === '000000' && !res.data) {
      Modal.confirm({
        centered: true,
        title: '提示',
        content: `确认删除【${record.name}】`,
        onOk() {
          API.workflowFormDelete({id: record.id}).then((res) => {
            if (res.code === '000000') {
              message.success('删除成功');
              getList();
            } else {
              message.error(res.msg);
            }
          });
        },
        onCancel() {
          message.info('取消操作');
        }
      });
    } else {
      message.error('已关联的定制页面不允许删除');
    }
  });
}
</script>

<style lang="less" scoped>

</style>