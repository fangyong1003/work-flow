<!--组织架构-->
<template>
  <div>
    <div class="title">浙江浙农网络小额贷款有限公司</div>
    <div class="box">
      <div class="left">
        <div class="top">
          <span>组织树</span>
          <span @click.stop="() => edit('add')" style="padding-right: 24px;float: right;">
            <plus-circle-outlined style="color: #909399;"/></span>
        </div>
        <div class="content">
          <a-input-search v-model:value.trim="searchName" placeholder="请输入组织名称/员工姓名" @search="onSearch"
                          class="search"/>
          <a-tree
              :blockNode="false"
              auto-expand-parent
              v-model:expanded-keys="expandedKeys"
              v-model:selected-keys="selectedKeys"
              :tree-data="treeData"
              :field-names="{children:'children', title:'name', key:'keyNo'}"
              @select="handleTreeSelect">
            <template #title="{data}">
              <span :class="{nameSpan: data.operatorNo}">{{ data.name }}</span>
              <span v-if="data.num >= 0">({{ data.num }})</span>
              <div v-if="data.organizeNo" class="rightBtn">
                <span @click.stop="() => edit('edit',data)"><edit-outlined style="color: #909399"/></span>
                <span @click.stop="() => edit('add', data)"><plus-circle-outlined style="color: #909399"/></span>
              </div>
            </template>
          </a-tree>
        </div>
      </div>
      <a-card :bordered="false" size="small" :title="tableName" class="right">
        <a-table
            :columns="columns"
            :data-source="dataSource"
            :row-key="record => record.organizeNo"
            :pagination="false"
            :loading="loading"
            :row-class-name="(_record, index) => (index % 2 === 1 ? 'table-striped' : null)"
            :scroll="{x: 'max-content'}">
          <template #bodyCell="{ record, column }">
            <template v-if="column.dataIndex === 'status'">
              <a-switch v-if="hasBtnAuth($route.meta.permissions, 'sys:organize:button:add')"
                        checked-children="开" un-checked-children="关"
                        :checked="record.status"
                        checked-value="0" un-checked-value="1"
                        @change="checked => statusChange(record, checked)"/>
            </template>
            <template v-if="column.dataIndex === 'operation'">
              <a v-if="hasBtnAuth($route.meta.permissions, 'sys:organize:button:update')"
                 @click="edit('edit',record)">编辑</a>
              <a v-if="hasBtnAuth($route.meta.permissions, 'sys:organize:button:view')"
                 @click="openModal(record, 'detail')">查看</a>
            </template>
          </template>
        </a-table>
        <pagination v-model:current="pagination.current" v-model:pageSize="pagination.pageSize"
                    :total="pagination.total" @pageChange="getList"></pagination>
      </a-card>
    </div>
    <OrganizationEdit ref="organizationEdit" @refresh="refresh"></OrganizationEdit>
    <OrganizationDetail ref="organizationDetail"></OrganizationDetail>
    <OperatorDetail ref="operatorDetail"></OperatorDetail>
  </div>
</template>
<script>
import {
  EditOutlined,
  PlusCircleOutlined
} from '@ant-design/icons-vue';
import Pagination from "@/components/common/pagination.vue";
import {hasBtnAuth} from "@/utils";
import API from "@/api/user";
import OperatorAPI from "@/api/operator";
import {message, Modal} from "ant-design-vue";
import {createVNode} from "vue";
import OrganizationEdit from "@/components/auth/organizationEdit.vue";
import OrganizationDetail from "@/components/auth/organizationDetail.vue";
import OperatorDetail from "@/components/auth/operatorDetail.vue";

export default {
  name: 'organization',
  components: {
    OperatorDetail,
    OrganizationDetail,
    OrganizationEdit,
    Pagination,
    EditOutlined,
    PlusCircleOutlined
  },
  data() {
    return {
      tableName: '组织名称',
      columns: [
        {
          title: '组织名称',
          dataIndex: 'name',
          key: 'name'
        },
        {
          title: '上级组织',
          dataIndex: 'parentOrganizeName',
          key: 'parentOrganizeName'
        },
        {
          title: '负责人角色',
          dataIndex: 'organizeLeaderRoleNameSelf',
          key: 'organizeLeaderRoleNameSelf'
        },
        {
          title: '启用人数',
          dataIndex: 'num',
          key: 'num'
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
          width: 100
        }
      ],
      loading: false,
      searchName: '',
      searchLoading: false,
      expandedKeys: [],
      selectedKeys: [],
      organizeTree: {},
      treeData: [],
      dataSource: [],
      selectedNodes: {searchName: ''},
      pagination: {
        total: 0,
        current: 1,
        pageSize: 10
      }
    };
  },
  created() {
    this.getOrganizeTree();
    this.getList();
  },
  methods: {
    hasBtnAuth,
    getOrganizeTree(searchName) {
      let params = {searchName: searchName || ''};
      API.getOrganizeTree(params).then(res => {
        if (res.code === '000000') {
          this.organizeTree = res.data || {};
          this.treeData = res.data?.sysOrganizeTreeDTOS || [];
          this.recursionTreeForNum(this.treeData);
          let companyEmployeeNum = this.organizeTree.companyEmployeeNum || 0;
          this.tableName = `组织名称（${companyEmployeeNum}人）`;
        } else {
          this.organizeTree = {};
          this.treeData = [];
          message.error(res.msg);
        }
      });
    },
    onSearch() {
      this.selectedKeys = [];
      this.getOrganizeTree(this.searchName);
      this.selectedNodes = {searchName: this.searchName};
      this.getList();
    },
    handleTreeSelect(selectedKeys, {node}) {
      if (node.organizeNo) {
        this.selectedNodes = {searchName: node.name};
        this.getList();
        this.tableName = `${node.name}（${node.num}人）`;
      } else if (node.operatorNo) {
        OperatorAPI.getOperatorView({operatorNo: node.operatorNo}).then(res => {
          if (res.code === '000000') {
            this.$refs.operatorDetail.openModal(res.data || {});
          } else {
            message.error(res.msg);
          }
        });
      }
    },
    getList() {
      let userInfo = JSON.parse(window.localStorage.getItem('loginUserMsg'));
      let params = Object.assign({
        pageNum: this.pagination.current,
        pageSize: this.pagination.pageSize,
        companyNo: userInfo.companyNo
      }, this.selectedNodes);
      this.loading = true;
      API.getOrganizeList(params).then((res) => {
        this.loading = false;
        if (res.code === '000000') {
          this.dataSource = res.data.list || [];
          this.pagination.total = Number(res.data.total || 0);
        } else {
          this.dataSource = [];
          this.pagination.total = 0;
          message.error(res.msg);
        }
      });
    },
    statusChange(record, checked) {
      let statusStr = checked === '0' ? '启用' : '禁用';
      let content = checked === '0' ? '' : '禁用后无法添加员工，';
      let _this = this;
      Modal.confirm({
        centered: true,
        title: `请确认是否${statusStr}【${record.name}】`,
        content: createVNode('div', {}, [
          createVNode('span', {
            title: content,
            style: {color: '#FF4D4F'}
          }, content),
          createVNode('span', {style: {color: '#000000'}}, '你还要继续吗？')
        ]),
        onOk() {
          API.offOrOnOrganize({organizeNo: record.organizeNo, status: checked}).then(res => {
            if (res.code === '000000') {
              _this.getList();
              message.success(res.msg);
            } else {
              message.error(res.msg);
            }
          });
        },
        onCancel() {
          message.info('取消操作');
        }
      });
    },
    edit(type, record) {
      if (type === 'add') {
        this.$refs.organizationEdit.openModal(type, record);
      } else {
        this.getDetail(record).then(detail => {
          if (detail) {
            this.$refs.organizationEdit.openModal(type, detail);
          }
        });
      }
    },
    openModal(record, type) {
      if (type === 'detail') {
        this.getDetail(record, type).then(detail => {
          if (detail) {
            this.$refs.organizationDetail.openModal(detail);
          }
        });
      }
    },
    getDetail(record) {
      let params = {organizeNo: record.organizeNo};
      return API.getOrganizeView(params).then(res => {
        if (res.code === '000000') {
          return res.data;
        } else {
          message.error(res.msg);
        }
      });
    },
    refresh() {
      this.getOrganizeTree();
      this.getList();
    },
    recursionTreeForNum(trees) {
      trees.forEach(item => {
        if (Array.isArray(item.sysOrganizeSubordinateTreeDTOS) && item.sysOrganizeSubordinateTreeDTOS.length > 0) {
          if (Array.isArray(item.sysOperatorTreeDTOS) && item.sysOperatorTreeDTOS.length > 0) {
            item.children = [...item.sysOrganizeSubordinateTreeDTOS, ...item.sysOperatorTreeDTOS];
          } else {
            item.children = [...item.sysOrganizeSubordinateTreeDTOS];
          }
          this.recursionTreeForNum(item.sysOrganizeSubordinateTreeDTOS);
          item.num = item.sysOrganizeSubordinateTreeDTOS.reduce((sum, subItem) => sum + Number(subItem.num), Number(item.num));
        } else {
          if (Array.isArray(item.sysOperatorTreeDTOS) && item.sysOperatorTreeDTOS.length > 0) {
            item.children = [...item.sysOperatorTreeDTOS];
          } else {
            item.children = [];
          }
          item.num = Number(item.num);
        }
      });
    }
  }
};
</script>
<style lang="less" scoped>
.title {
  padding-left: 20px;
  line-height: 40px;
  background: #FFFFFF;
  color: @heading-color;
  font-family: @font-family-Medium;
}

.box {
  display: flex;
  padding: 16px 16px 0 16px;
  justify-content: flex-start;
  max-height: calc(100vh - 86px - 40px - 16px);
  overflow: auto;

  .left {
    width: 288px;
    border-radius: 4px;
    background-color: #fff;
    max-height: 100%;
    overflow: auto;

    .top {
      height: 40px;
      line-height: 40px;
      padding-left: 20px;
      color: @heading-color;
      border-bottom: 0.5px solid #f0f0f0;
      font-family: @font-family-Medium;
    }

    .content {
      padding: 24px;
    }

    .search {
      margin-bottom: 16px;
    }
  }

  .right {
    margin-left: 16px;
    border-radius: 4px;
    background-color: #fff;
    flex: 1;
    max-height: 100%;
    overflow: auto;

    :deep(.ant-card-head-title) {
      font-family: @font-family-Medium;
    }
  }
}

.rightBtn {
  display: none;
}

.ant-tree-node-selected {
  .nameSpan {
    color: @blue-base;
  }

  .rightBtn {
    display: inline-block;

    span {
      margin-left: 5px;
    }
  }
}

.ant-tree-title {
  .ant-input-affix-wrapper {
    padding: 0 5px;
    width: 135px;
    margin-right: 5px;
  }
}
</style>