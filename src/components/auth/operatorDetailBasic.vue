<!--用户管理-查看-基本信息-->
<template>
  <table class="tableStyle" v-if="props.isOtherCompany">
    <tr>
      <td>公司名称</td>
      <td>{{ props.record.companyName }}</td>
      <td>用户姓名</td>
      <td>{{ props.record.name }}</td>
    </tr>
    <tr>
      <td>手机号</td>
      <td>{{ props.record.mobile }}</td>
      <td>角色名称</td>
      <td>{{ props.record.roleName }}</td>
    </tr>
  </table>
  <table class="tableStyle" v-else>
    <tr>
      <td>公司名称</td>
      <td>{{ props.record.companyName }}</td>
      <td>用户姓名</td>
      <td>{{ props.record.name }}</td>
    </tr>
    <tr>
      <td>手机号</td>
      <td>{{ props.record.mobile }}</td>
      <td>邮箱</td>
      <td>{{ props.record.email }}</td>
    </tr>
    <tr>
      <td>岗位名称</td>
      <td>{{ props.record.jobTitle }}</td>
      <td>组织名称</td>
      <td>{{ props.record.organizeName }}</td>
    </tr>
    <tr>
      <td>工号</td>
      <td>{{ props.record.userNo }}</td>
      <td>入职时间</td>
      <td>{{ props.record.entryTime }}</td>
    </tr>
    <tr>
      <td>角色名称</td>
      <td colspan="3">{{ props.record.roleName }}</td>
<!--      <td>用户组名称</td>-->
<!--      <td>{{ props.record.userNames }}</td>-->
    </tr>
<!--    <tr>-->
<!--      <td>角色组名称</td>-->
<!--      <td colspan="3">{{ props.record.roleNos }}</td>-->
<!--    </tr>-->
  </table>
</template>

<script setup>
let props = defineProps({record: {type: Object}, isOtherCompany: {type: Boolean, default: false}});
</script>