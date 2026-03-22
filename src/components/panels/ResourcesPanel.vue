<template>
  <div class="resources-panel">
    <!-- 学习资源导航 -->
    <div class="card resource-categories">
      <h3>📚 学习资源导航</h3>
      <div class="category-grid">
        <div 
          v-for="category in resourceCategories" 
          :key="category.id"
          class="category-card"
          :class="{ active: activeCategory === category.id }"
          @click="activeCategory = category.id"
        >
          <span class="category-icon">{{ category.icon }}</span>
          <span class="category-name">{{ category.name }}</span>
          <span class="category-count">{{ category.count }}</span>
        </div>
      </div>
    </div>

    <!-- 资源列表 -->
    <div class="card resources-list">
      <div class="list-header">
        <h3>{{ currentCategoryName }} 资源</h3>
        <div class="search-box">
          <input 
            type="text" 
            class="input" 
            v-model="searchQuery"
            placeholder="搜索资源..."
          >
        </div>
      </div>

      <div class="resources-grid">
        <div 
          v-for="resource in filteredResources" 
          :key="resource.id"
          class="resource-item"
          @click="openResource(resource)"
        >
          <div class="resource-icon">
            <span v-if="resource.type === 'video'">🎬</span>
            <span v-else-if="resource.type === 'book'">📚</span>
            <span v-else-if="resource.type === 'article'">📄</span>
            <span v-else-if="resource.type === 'tool'">🛠️</span>
            <span v-else-if="resource.type === 'course'">🎓</span>
            <span v-else>🔗</span>
          </div>
          <div class="resource-info">
            <div class="resource-title">{{ resource.title }}</div>
            <div class="resource-desc">{{ resource.description }}</div>
            <div class="resource-tags">
              <span class="tag" v-for="tag in resource.tags" :key="tag">{{ tag }}</span>
            </div>
          </div>
          <div class="resource-action">
            <span class="action-icon">→</span>
          </div>
        </div>
      </div>

      <div v-if="filteredResources.length === 0" class="empty-state">
        <span class="empty-icon">🔍</span>
        <p>没有找到相关资源</p>
      </div>
    </div>

    <!-- 推荐资源 -->
    <div class="card recommended">
      <h3>⭐ 推荐资源</h3>
      <div class="recommended-list">
        <div v-for="item in recommendedResources" :key="item.id" class="recommended-item">
          <div class="recommend-badge">荐</div>
          <div class="recommend-content">
            <div class="recommend-title">{{ item.title }}</div>
            <div class="recommend-reason">{{ item.reason }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 常用工具 -->
    <div class="card tools">
      <h3>🛠️ 常用工具</h3>
      <div class="tools-grid">
        <div v-for="tool in tools" :key="tool.id" class="tool-item">
          <span class="tool-icon">{{ tool.icon }}</span>
          <span class="tool-name">{{ tool.name }}</span>
          <a :href="tool.url" target="_blank" class="btn btn-sm btn-secondary">
            访问
          </a>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useStore } from '../../store'

const store = useStore()

const activeCategory = ref('all')
const searchQuery = ref('')

const resourceCategories = [
  { id: 'all', icon: '📚', name: '全部', count: 24 },
  { id: 'video', icon: '🎬', name: '视频教程', count: 8 },
  { id: 'book', icon: '📚', name: '书籍推荐', count: 6 },
  { id: 'article', icon: '📄', name: '文章', count: 5 },
  { id: 'tool', icon: '🛠️', name: '工具', count: 5 },
]

const resources = [
  // 视频教程
  { id: 1, type: 'video', title: 'ETF定投实战教程', description: '从零学会ETF定投策略', tags: ['基金', '定投'], url: '#', category: 'video' },
  { id: 2, type: 'video', title: '股票基本面分析', description: '财务报表阅读与分析技巧', tags: ['股票', '基本面'], url: '#', category: 'video' },
  { id: 3, type: 'video', title: '可转债投资入门', description: '可转债打新与投资策略', tags: ['可转债', '打新'], url: '#', category: 'video' },
  { id: 4, type: 'video', title: 'REITs投资指南', description: '房地产信托基金投资实务', tags: ['REITs', '房产'], url: '#', category: 'video' },
  { id: 5, type: 'video', title: 'Python量化交易', description: 'Python金融数据分析', tags: ['Python', '量化'], url: '#', category: 'video' },
  // 书籍
  { id: 6, type: 'book', title: '《富爸爸穷爸爸》', description: '财商启蒙经典之作', tags: ['财商', '入门'], url: '#', category: 'book' },
  { id: 7, type: 'book', title: '《证券分析》', description: '价值投资开山之作', tags: ['投资', '价值'], url: '#', category: 'book' },
  { id: 8, type: 'book', title: '《巴菲特致股东信》', description: '了解巴菲特投资哲学', tags: ['巴菲特', '价值'], url: '#', category: 'book' },
  { id: 9, type: 'book', title: '《慢慢变富》', description: '适合A股的价值投资', tags: ['A股', '价值'], url: '#', category: 'book' },
  // 文章
  { id: 10, type: 'article', title: 'A股红利策略详解', description: '高股息股票投资策略', tags: ['红利', '策略'], url: '#', category: 'article' },
  { id: 11, type: 'article', title: '网格交易实战指南', description: '自动交易策略详解', tags: ['网格', '交易'], url: '#', category: 'article' },
  // 工具
  { id: 12, type: 'tool', title: '且慢 - 基金组合', description: '基金跟投平台', tags: ['基金', '跟投'], url: 'https://qieman.com', category: 'tool' },
  { id: 13, type: 'tool', title: '理杏仁 - 股票数据', description: 'A股基本面数据查询', tags: ['股票', '数据'], url: 'https://lxmx.com', category: 'tool' },
]

const recommendedResources = [
  { id: 1, title: 'ETF定投实战教程', reason: '最适合新手的被动收入方式' },
  { id: 2, title: '《富爸爸穷爸爸》', reason: '建立正确的财富观念' },
  { id: 3, title: 'A股红利策略', reason: '适合稳健投资者的策略' },
]

const tools = [
  { id: 1, icon: '📊', name: 'Wind金融终端', url: 'https://wind.com' },
  { id: 2, icon: '📈', name: '东方财富', url: 'https://eastmoney.com' },
  { id: 3, icon: '🔍', name: '理杏仁', url: 'https://lxmx.com' },
  { id: 4, icon: '⭐', name: '晨星网', url: 'https://morningstar.com' },
  { id: 5, icon: '💬', name: '雪球', url: 'https://xueqiu.com' },
]

const currentCategoryName = computed(() => {
  const cat = resourceCategories.find(c => c.id === activeCategory.value)
  return cat ? cat.name : '全部'
})

const filteredResources = computed(() => {
  let result = resources
  
  if (activeCategory.value !== 'all') {
    result = result.filter(r => r.category === activeCategory.value)
  }
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(r => 
      r.title.toLowerCase().includes(query) ||
      r.description.toLowerCase().includes(query) ||
      r.tags.some(t => t.toLowerCase().includes(query))
    )
  }
  
  return result
})

const openResource = (resource) => {
  if (resource.url && resource.url !== '#') {
    window.open(resource.url, '_blank')
  } else {
    store.showToast('资源即将上线', 'info')
  }
}
</script>

<style scoped>
.resources-panel {
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.resource-categories h3,
.resources-list h3,
.recommended h3,
.tools h3 {
  color: var(--gold);
  margin-bottom: var(--space-md);
}

.category-grid {
  display: flex;
  gap: var(--space-sm);
  flex-wrap: wrap;
}

.category-card {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-sm) var(--space-md);
  background: var(--card-bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-full);
  cursor: pointer;
  transition: all var(--transition-base);
}

.category-card:hover,
.category-card.active {
  background: var(--gold);
  color: var(--text-inverse);
  border-color: var(--gold);
}

.category-icon {
  font-size: var(--text-lg);
}

.category-count {
  font-size: var(--text-xs);
  background: rgba(255, 255, 255, 0.2);
  padding: 2px 8px;
  border-radius: var(--radius-full);
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-lg);
  flex-wrap: wrap;
  gap: var(--space-md);
}

.search-box {
  min-width: 200px;
}

.resources-grid {
  display: grid;
  gap: var(--space-md);
}

.resource-item {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  padding: var(--space-md);
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  cursor: pointer;
  transition: all var(--transition-base);
}

.resource-item:hover {
  background: var(--card-bg-hover);
  border-color: var(--gold);
  transform: translateX(4px);
}

.resource-icon {
  font-size: var(--text-2xl);
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(232, 184, 75, 0.1);
  border-radius: var(--radius-md);
}

.resource-info {
  flex: 1;
}

.resource-title {
  font-weight: var(--font-semibold);
  margin-bottom: var(--space-xs);
}

.resource-desc {
  font-size: var(--text-sm);
  color: var(--text-secondary);
  margin-bottom: var(--space-xs);
}

.resource-tags {
  display: flex;
  gap: var(--space-xs);
  flex-wrap: wrap;
}

.resource-tags .tag {
  font-size: var(--text-xs);
  padding: 2px 8px;
}

.resource-action {
  color: var(--text-muted);
}

.action-icon {
  font-size: var(--text-xl);
  transition: transform var(--transition-base);
}

.resource-item:hover .action-icon {
  transform: translateX(4px);
  color: var(--gold);
}

.empty-state {
  text-align: center;
  padding: var(--space-2xl);
  color: var(--text-secondary);
}

.empty-icon {
  font-size: 48px;
  display: block;
  margin-bottom: var(--space-md);
}

.recommended-list {
  display: grid;
  gap: var(--space-md);
}

.recommended-item {
  display: flex;
  align-items: flex-start;
  gap: var(--space-md);
  padding: var(--space-md);
  background: rgba(232, 184, 75, 0.05);
  border: 1px solid rgba(232, 184, 75, 0.2);
  border-radius: var(--radius-lg);
}

.recommend-badge {
  width: 32px;
  height: 32px;
  background: var(--gold);
  color: var(--text-inverse);
  border-radius: var(--radius-full);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: var(--font-bold);
  font-size: var(--text-sm);
  flex-shrink: 0;
}

.recommend-title {
  font-weight: var(--font-semibold);
  margin-bottom: var(--space-xs);
}

.recommend-reason {
  font-size: var(--text-sm);
  color: var(--text-secondary);
}

.tools-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: var(--space-md);
}

.tool-item {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-md);
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
}

.tool-icon {
  font-size: var(--text-xl);
}

.tool-name {
  flex: 1;
  font-size: var(--text-sm);
}

@media (max-width: 768px) {
  .list-header {
    flex-direction: column;
    align-items: stretch;
  }
  
  .resource-item {
    flex-wrap: wrap;
  }
  
  .resource-action {
    width: 100%;
    text-align: right;
    margin-top: var(--space-sm);
  }
}
</style>
