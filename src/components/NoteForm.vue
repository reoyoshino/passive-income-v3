<template>
  <div class="note-form">
    <div class="form-group">
      <label>标题</label>
      <input 
        type="text" 
        class="input" 
        v-model="form.title"
        placeholder="输入笔记标题"
      >
    </div>
    
    <div class="form-group">
      <label>内容</label>
      <textarea 
        class="input textarea" 
        v-model="form.content"
        placeholder="记录你的学习心得..."
        rows="6"
      ></textarea>
    </div>
    
    <div class="form-group">
      <label>标签（用逗号分隔）</label>
      <input 
        type="text" 
        class="input" 
        v-model="tagsInput"
        placeholder="如: 股票, 投资, 笔记"
      >
    </div>
    
    <div class="form-actions">
      <button class="btn btn-secondary" @click="handleCancel">
        取消
      </button>
      <button class="btn btn-primary" @click="handleSave">
        保存笔记
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useStore } from '../store'

const props = defineProps({
  note: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['close'])

const store = useStore()

const form = ref({
  title: '',
  content: ''
})

const tagsInput = ref('')

onMounted(() => {
  if (props.note) {
    form.value = {
      title: props.note.title || '',
      content: props.note.content || ''
    }
    tagsInput.value = props.note.tags ? props.note.tags.join(', ') : ''
  }
})

const handleCancel = () => {
  emit('close')
}

const handleSave = () => {
  if (!form.value.title.trim()) {
    store.showToast('请输入标题', 'warning')
    return
  }
  
  if (!form.value.content.trim()) {
    store.showToast('请输入内容', 'warning')
    return
  }
  
  const tags = tagsInput.value
    .split(',')
    .map(t => t.trim())
    .filter(t => t)
  
  if (props.note) {
    // 编辑
    store.updateNote(props.note.id, {
      title: form.value.title,
      content: form.value.content,
      tags
    })
  } else {
    // 新建
    store.addNote({
      title: form.value.title,
      content: form.value.content,
      tags
    })
  }
  
  emit('close')
}
</script>

<style scoped>
.note-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}

.form-group label {
  color: var(--text-secondary);
  font-size: var(--text-sm);
  font-weight: var(--font-medium);
}

.textarea {
  resize: vertical;
  min-height: 120px;
  font-family: inherit;
  line-height: 1.6;
}

.form-actions {
  display: flex;
  gap: var(--space-md);
  margin-top: var(--space-md);
}

.form-actions .btn {
  flex: 1;
}
</style>
