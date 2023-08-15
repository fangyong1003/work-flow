<!--角色管理-查看-->
<template>
  <div>
      <a-upload
          v-model:file-list="fileList"
          name="file"
          list-type="picture-card"
          class="avatar-uploader"
          action="/risk/manage/v1/upload/file"
          :before-upload="beforeUpload"
          @preview="handlePreview"
          @change="handleChange"
        >
          <div v-if="fileList.length<props.maxCount">
            <plus-outlined ></plus-outlined>
          </div>
        </a-upload>
        <div style="color: #606266 ;">{{props.remark}}</div>
        </div>
</template>

<script setup>
import { PlusOutlined} from '@ant-design/icons-vue';
import {message} from 'ant-design-vue';
import {ref,watch} from "vue";
let fileList = ref([])
let emit = defineEmits(['upload']);
let props = defineProps({
  remark: {type: String, default: '支持doc、docx、pdf、jpg、png、xls、xlsx、rar、zip'},  
  fileList:{type:Array,default:[]},
  maxCount:{type:Number,default:1}
});

watch(()=>props.fileList, (newVal) => {
  if (newVal.length > 0) {
    initials();
  } 
}, {
  immediate:true,
  deep: true
});



function initials(){
  console.log(props.fileList);
  fileList.value=[];
  fileList.value =  props.fileList;
}

const handleChange = info => {
  let newFileList = [...info.fileList];
        if (info.file.status === 'done') {
            if (info.file.response.code === '000000') {
                message.success(`${info.file.name}上传成功`);
                newFileList = newFileList.map(file => {
                    if (file.response && file.response.data) {
                        file = file.response.data;
                    }
                    return file;
                });
            } else {
                newFileList.pop();
                message.error(`${info.file.response.msg} 上传失败`);
            }
        } else if (info.file.status === 'error') {
            newFileList.pop();
            loading.value = false;
            message.error(`${info.file.name} 上传失败`);
        } else if (info.file.status === "removed") {
            message.warning(`${info.file.name}已删除`);
        }
        emit('upload',newFileList)
};



const handlePreview =  file => {
  if(file.response){
    window.open(file.response.data.url,'_blank') 
  }else{
    window.open(file.url,'_blank') 
  }
};


function beforeUpload(file) {
        let fileSuffix = file.name.substring(file.name.lastIndexOf('.')+1);
        console.log(fileSuffix);
        let isSpecifyFileType = props.remark.includes(fileSuffix);
        if (!isSpecifyFileType) {
            message.error('上传文件类型不支持');
        }
        let fileList = props.fileList
        let fileCount = true
        if (props.maxCount && props.maxCount > 1) {
            fileCount = fileList.length < props.maxCount;
            if (!fileCount) {
                message.info(`最多上传${props.maxCount}个文件`);
            }
        }
        return (isSpecifyFileType && fileCount);
}
</script>
<style scoped lang="less">
.avatar-uploader{
  :deep(.ant-upload.ant-upload-select-picture-card){
  width: 140px;
  height: 140px;
  border: 1px solid #DCDFE6;
}
:deep(.ant-upload-list-picture-card-container){
  width: 140px;
  height: 140px;
}
}

</style>