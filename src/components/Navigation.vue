<template>
  <nav class="navigation">
    <div
      v-for="(tab, index) in tabs"
      :key="tab.id"
      :class="['nav-tab', { active: activeTab === tab.id }]"
      :style="{ '--index': index }"
      @click="switchTab(tab.id)"
    >
      <div class="tab-indicator"></div>
      <span class="tab-icon">{{ tab.icon }}</span>
      <span class="tab-label">{{ tab.label }}</span>
      <div class="tab-glow"></div>
    </div>
  </nav>
</template>

<script setup>
import { computed } from 'vue'
import { useStore } from '../store'

const store = useStore()

// 使用computed从store同步activeTab
const activeTab = computed(() => store.state.activeTab)

const tabs = [
  { id: 'overview', icon: '📊', label: '总览' },
  { id: 'learning', icon: '📚', label: '学习' },
  { id: 'notes', icon: '📝', label: '笔记' },
  { id: 'income', icon: '💰', label: '收入' },
  { id: 'compound', icon: '🧮', label: '复利计算器' },
  { id: 'history', icon: '📜', label: '历史' },
  { id: 'analysis', icon: '📈', label: '分析' },
  { id: 'resources', icon: '🎯', label: '资源' },
  { id: 'achievements', icon: '🏆', label: '成就' },
  { id: 'comparison', icon: '🔄', label: '对比' },
  { id: 'stock', icon: '📈', label: '股票' },
  { id: 'portfolio', icon: '💼', label: '投资组合' },
]

const switchTab = (tabId) => {
  store.setActiveTab(tabId)
}
</script>

<style scoped>
.navigation {
  display: flex;
  gap: var(--space-sm);
  padding: var(--space-md);
  overflow-x: auto;
  white-space: nowrap;
  scrollbar-width: thin;
  scrollbar-color: var(--gold) transparent;
  background: rgba(0, 0, 0, 0.2);
  border-radius: var(--radius-lg);
  margin: 0 var(--space-md);
}

.navigation::-webkit-scrollbar {
  height: 4px;
}

.navigation::-webkit-scrollbar-track {
  background: transparent;
}

.navigation::-webkit-scrollbar-thumb {
  background: var(--gold);
  border-radius: 2px;
}

.nav-tab {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-sm) var(--space-lg);
  border-radius: var(--radius-full);
  border: 1px solid transparent;
  background: var(--card-bg);
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  font-size: var(--text-sm);
  font-weight: 500;
  position: relative;
  overflow: hidden;
  animation: fadeInUp 0.4s ease backwards;
  animation-delay: calc(var(--index) * 0.03s);
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.tab-indicator {
  position: absolute;
  bottom: 0;
  left: 50%;
  width: 0;
  height: 2px;
  background: var(--gold);
  transform: translateX(-50%);
  transition: width 0.3s ease;
}

.tab-glow {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at center, rgba(232, 184, 75, 0.3), transparent 70%);
  opacity: 0;
  transition: opacity 0.3s ease;
  pointer-events: none;
}

.nav-tab:hover {
  background: var(--card-bg-hover);
  transform: translateY(-3px);
  border-color: rgba(232, 184, 75, 0.3);
}

.nav-tab:hover .tab-indicator {
  width: 30%;
}

.nav-tab:hover .tab-icon {
  transform: scale(1.1);
}

.nav-tab.active {
  background: linear-gradient(135deg, var(--gold), var(--gold-light));
  border-color: transparent;
  color: var(--text-inverse);
  font-weight: 600;
  box-shadow: 0 4px 16px rgba(232, 184, 75, 0.4), 0 0 0 1px rgba(232, 184, 75, 0.5);
}

.nav-tab.active .tab-indicator {
  width: 0;
}

.nav-tab.active .tab-glow {
  opacity: 1;
  animation: glowPulse 2s infinite;
}

@keyframes glowPulse {
  0%, 100% { opacity: 0.5; }
  50% { opacity: 1; }
}

.tab-icon {
  font-size: var(--text-lg);
  transition: transform 0.3s ease;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2));
}

.tab-label {
  white-space: nowrap;
  position: relative;
  z-index: 1;
}

/* 触摸反馈 */
.nav-tab:active {
  transform: scale(0.95);
}

@media (max-width: 768px) {
  .navigation {
    padding: var(--space-sm);
    gap: var(--space-xs);
    margin: 0 var(--space-sm);
    border-radius: var(--radius-lg);
  }

  .nav-tab {
    padding: var(--space-sm) var(--space-md);
    font-size: var(--text-xs);
  }

  .tab-label {
    display: none;
  }

  .nav-tab.active .tab-label {
    display: inline;
  }

  .nav-tab:hover {
    transform: translateY(-1px);
  }
}

/* 减少动画 */
@media (prefers-reduced-motion: reduce) {
  .nav-tab {
    animation: none;
  }
  
  .nav-tab.active .tab-glow {
    animation: none;
  }
}
</style>
