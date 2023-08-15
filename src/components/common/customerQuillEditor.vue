<!--申请信息-->
<template>
  <QuillEditor :theme="props.theme" :content-type="props.contentType" :toolbar="props.toolbar"
               :read-only="props.readOnly"
               :enable="props.enable" :placeholder="props.placeholder" :content="props.content"
               @update:content="update" ref="quillEditorRef"></QuillEditor>
</template>

<script setup>
import {QuillEditor} from '@vueup/vue-quill';

import {ref} from "vue";

let props = defineProps({
  toolbar: {default: () => ['bold', 'italic', 'underline', {'color': []}]},
  placeholder: {type: String, default: '最多输入500个字'},
  theme: {default: 'bubble'},
  contentType: {default: 'html'},
  content: {type: [String, Object], default: ''},
  readOnly: {type: Boolean, default: false},
  enable: {type: Boolean, default: true},
  maxLength: {type: Number, default: 500}
});
let emit = defineEmits(['update:content']);
let quillEditorRef = ref();

function update(content) {
  let quill = quillEditorRef.value.getQuill()
  let length = quill.getLength() - 1;
  if (length > props.maxLength) {
    quill.deleteText(props.maxLength, length);
    emit('update:content', quillEditorRef.value.getContents());
    return;
  }
  emit('update:content', content);
}

function reset() {
  quillEditorRef && quillEditorRef.value.setContents('');
}

defineExpose({reset});
</script>

<style scoped lang="less">

</style>