<template>
  <div class="notes-panel">
    <div class="notes-header">
      <h2>📝 学习笔记</h2>
      <button class="btn btn-primary" @click="showAddNoteModal">
        ➕ 新建笔记
      </button>
    </div>

    <div v-if="notes.length === 0" class="empty-state">
      <div class="empty-icon">📝</div>
      <p>还没有笔记,开始记录你的学习心得吧!</p>
    </div>

    <div v-else class="notes-list">
      <div v-for="note in notes" :key="note.id" class="note-card" @click="editNote(note)">
        <div class="note-header">
          <h4>{{ note.title }}</h4>
          <span class="note-date">{{ formatDate(note.timestamp) }}</span>
        </div>
        <p class="note-content">{{ note.content }}</p>
        <div class="note-tags">
          <span v-for="tag in note.tags" :key="tag" class="tag">{{ tag }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useStore } from '../../store'

const store = useStore()

const notes = computed(() => store.state.data.notes)

const formatDate = (timestamp) => {
  const date = new Date(timestamp)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const showAddNoteModal = () => {
  store.showModal({
    title: '新建笔记',
    component: 'NoteForm',
  })
}

const editNote = (note) => {
  store.showModal({
    title: '编辑笔记',
    component: 'NoteForm',
    props: { note },
  })
}
</script>

<style scoped>
.notes-panel {
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.notes-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.notes-header h2 {
  margin: 0;
  color: var(--gold);
}

.empty-state {
  text-align: center;
  padding: var(--space-2xl);
  color: var(--text-secondary);
}

.empty-icon {
  font-size: 64px;
  margin-bottom: var(--space-lg);
}

.notes-list {
  display: grid;
  gap: var(--space-md);
}

.note-card {
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: var(--space-lg);
  cursor: pointer;
  transition: all 0.3s ease;
}

.note-card:hover {
  background: var(--card-hover);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.note-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-md);
}

.note-header h4 {
  margin: 0;
  color: var(--gold);
  font-size: var(--text-lg);
}

.note-date {
  color: var(--text-secondary);
  font-size: var(--text-sm);
}

.note-content {
  color: var(--text);
  line-height: 1.6;
  margin-bottom: var(--space-md);
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.note-tags {
  display: flex;
  gap: var(--space-sm);
  flex-wrap: wrap;
}

.tag {
  background: rgba(232, 184, 75, 0.2);
  color: var(--gold);
  padding: 4px 12px;
  border-radius: 12px;
  font-size: var(--text-xs);
  font-weight: 500;
}

@media (max-width: 768px) {
  .notes-header {
    flex-direction: column;
    gap: var(--space-md);
    text-align: center;
  }
}
</style>
