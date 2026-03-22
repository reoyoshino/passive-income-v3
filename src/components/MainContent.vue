<template>
  <main class="main-content">
    <!-- 总览面板 -->
    <div v-show="activeTab === 'overview'" class="tab-panel fade-in">
      <OverviewPanel />
    </div>

    <!-- 学习面板 -->
    <div v-show="activeTab === 'learning'" class="tab-panel fade-in">
      <LearningPanel />
    </div>

    <!-- 笔记面板 -->
    <div v-show="activeTab === 'notes'" class="tab-panel fade-in">
      <NotesPanel />
    </div>

    <!-- 收入面板 -->
    <div v-show="activeTab === 'income'" class="tab-panel fade-in">
      <IncomePanel />
    </div>

    <!-- 复利计算器面板 -->
    <div v-show="activeTab === 'compound'" class="tab-panel fade-in">
      <CompoundPanel />
    </div>

    <!-- 历史面板 -->
    <div v-show="activeTab === 'history'" class="tab-panel fade-in">
      <HistoryPanel />
    </div>

    <!-- 分析面板 -->
    <div v-show="activeTab === 'analysis'" class="tab-panel fade-in">
      <AnalysisPanel />
    </div>

    <!-- 资源面板 -->
    <div v-show="activeTab === 'resources'" class="tab-panel fade-in">
      <ResourcesPanel />
    </div>

    <!-- 成就面板 -->
    <div v-show="activeTab === 'achievements'" class="tab-panel fade-in">
      <AchievementsPanel />
    </div>

    <!-- 对比面板 -->
    <div v-show="activeTab === 'comparison'" class="tab-panel fade-in">
      <ComparisonPanel />
    </div>

    <!-- 股票面板 -->
    <div v-show="activeTab === 'stock'" class="tab-panel fade-in">
      <StockPanel />
    </div>

    <!-- 投资组合面板 -->
    <div v-show="activeTab === 'portfolio'" class="tab-panel fade-in">
      <PortfolioPanel />
    </div>
  </main>
</template>

<script setup>
import { computed } from 'vue'
import { useStore } from '../store'
import OverviewPanel from './panels/OverviewPanel.vue'
import LearningPanel from './panels/LearningPanel.vue'
import NotesPanel from './panels/NotesPanel.vue'
import IncomePanel from './panels/IncomePanel.vue'
import CompoundPanel from './panels/CompoundPanel.vue'
import HistoryPanel from './panels/HistoryPanel.vue'
import AnalysisPanel from './panels/AnalysisPanel.vue'
import ResourcesPanel from './panels/ResourcesPanel.vue'
import AchievementsPanel from './panels/AchievementsPanel.vue'
import ComparisonPanel from './panels/ComparisonPanel.vue'
import StockPanel from './panels/StockPanel.vue'
import PortfolioPanel from './panels/PortfolioPanel.vue'

const store = useStore()
const activeTab = computed(() => store.state.activeTab)
</script>

<style scoped>
.main-content {
  padding: var(--space-lg);
  max-width: 1200px;
  margin: 0 auto;
  min-height: calc(100vh - 200px);
}

.tab-panel {
  animation: fadeIn 0.3s ease;
}

@media (max-width: 768px) {
  .main-content {
    padding: var(--space-md);
  }
}
</style>
