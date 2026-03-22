<template>
  <div class="learning-panel">
    <!-- 学习进度概览 -->
    <div class="card progress-overview">
      <h3>📈 学习进度概览</h3>
      <div class="progress-grid">
        <div class="progress-item">
          <div class="progress-number">{{ learningProgress }}%</div>
          <div class="progress-label">总体完成度</div>
        </div>
        <div class="progress-item">
          <div class="progress-number">{{ completedSkills }}</div>
          <div class="progress-label">已完成技能</div>
        </div>
        <div class="progress-item">
          <div class="progress-number">{{ learningDays }}</div>
          <div class="progress-label">学习天数</div>
        </div>
      </div>
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: learningProgress + '%' }"></div>
      </div>
    </div>

    <!-- 分类学习路径 -->
    <div v-for="category in learningCategories" :key="category.id" class="card category-card">
      <h3>{{ category.icon }} {{ category.name }}</h3>
      <p class="category-desc">{{ category.description }}</p>

      <div class="skills-grid">
        <div
          v-for="skill in category.skills"
          :key="skill.id"
          class="skill-item"
          :class="{ completed: isSkillCompleted(skill.id) }"
          @click="toggleSkill(skill.id)"
        >
          <span class="skill-status">{{ isSkillCompleted(skill.id) ? '✅' : '⬜' }}</span>
          <div class="skill-info">
            <span class="skill-name">{{ skill.name }}</span>
            <span class="skill-desc">{{ skill.desc }}</span>
            <div class="skill-resources" v-if="skill.resources">
              <span v-for="res in skill.resources" :key="res" class="resource-tag">{{ res }}</span>
            </div>
          </div>
          <span class="skill-points">{{ skill.points }}点</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useStore } from '../../store'

const store = useStore()

const learningProgress = computed(() => store.learningProgress.value)
const completedSkills = computed(() => store.completedSkills.value)
const learningDays = computed(() => store.state.data.learningProgress.learningDays)

const learningCategories = [
  {
    id: 'financial-basics',
    icon: '💰',
    name: '财务基础',
    description: '掌握财务自由的核心概念和基础知识',
    skills: [
      { id: 'cash-flow', name: '现金流分析与管理', points: 10, desc: '区分收入类型，制定预算，掌控月度现金流', resources: ['《富爸爸穷爸爸》'] },
      { id: 'compound-interest', name: '复利计算与时间价值', points: 10, desc: '复利公式，72法则，资金时间价值计算', resources: ['复利计算器', 'Excel'] },
      { id: 'assets-liabilities', name: '资产与负债的区分', points: 10, desc: '分清资产（增值）和负债（消耗），建立资产项', resources: ['富爸爸现金流游戏'] },
      { id: 'diversification', name: '风险分散原理', points: 10, desc: '分散投资，相关性理论，组合优化基础', resources: ['现代投资组合理论'] },
      { id: 'emergency-fund', name: '应急基金规划', points: 10, desc: '3-6个月生活费储备，流动性管理', resources: ['货币基金'] },
    ],
  },
  {
    id: 'investment-analysis',
    icon: '📊',
    name: '投资分析',
    description: '学习如何分析和评估投资机会',
    skills: [
      { id: 'ddm-model', name: '股息贴现模型(DDM)', points: 15, desc: '计算股票内在价值，股息折现模型应用', resources: ['《证券分析》'] },
      { id: 'pb-pe-ratio', name: '市净率/市盈率筛选', points: 15, desc: 'PB/PE估值方法，行业对比，筛选低估股票', resources: ['Wind', '理杏仁'] },
      { id: 'technical-analysis', name: '技术分析基础', points: 15, desc: 'K线形态，均线理论，成交量分析', resources: ['《日本蜡烛图技术》'] },
      { id: 'fundamental-analysis', name: '基本面分析', points: 15, desc: '财报阅读，ROE/毛利率/负债率分析', resources: ['《巴菲特致股东信》'] },
      { id: 'risk-assessment', name: '风险评估方法', points: 15, desc: 'VaR计算，贝塔系数，最大回撤控制', resources: ['Python', 'SQL'] },
    ],
  },
  {
    id: 'stock-market',
    icon: '📈',
    name: '股票市场',
    description: '深入了解股票市场运作机制',
    skills: [
      { id: 'market-mechanism', name: '市场运作机制', points: 20, desc: 'A股/港股/美股交易规则，T+1，涨跌幅', resources: ['东方财富', '同花顺'] },
      { id: 'dividend-investing', name: '股息投资策略', points: 20, desc: '高股息股票筛选，红利再投资，复利效应', resources: ['中证红利指数'] },
      { id: 'etf-index', name: 'ETF和指数投资', points: 20, desc: '沪深300，中证500，ETF定投策略', resources: ['华泰柏瑞ETF', '易方达'] },
      { id: 'stock-selection', name: '个股选择方法', points: 20, desc: '护城河分析，竞争优势，管理层评估', resources: ['晨星网', '雪球'] },
      { id: 'portfolio-rebalancing', name: '投资组合再平衡', points: 20, desc: '定期调仓，目标仓位，动态平衡', resources: ['Excel'] },
    ],
  },
  {
    id: 'content-creation',
    icon: '✍️',
    name: '内容创作',
    description: '通过内容创作获取被动收入',
    skills: [
      { id: 'writing-skills', name: '写作技巧', points: 15, desc: '选题策划，金句写作，干货/故事/散文', resources: ['粥佐罗', '得到写作课'] },
      { id: 'blog-build', name: '独立博客搭建', points: 20, desc: 'WordPress/Hexo，SEO优化，广告变现', resources: ['WordPress', 'Vercel'] },
      { id: 'video-creation', name: '视频创作', points: 20, desc: '选题，剪辑，封面，平台算法', resources: ['剪映', 'PR'] },
      { id: 'podcast', name: '播客制作', points: 15, desc: '音频录制，内容策划，平台分发', resources: ['喜马拉雅', '小宇宙'] },
      { id: 'social-media', name: '自媒体运营', points: 20, desc: '公众号/小红书/抖音，涨粉，变现', resources: ['新榜', '蝉妈妈'] },
    ],
  },
  {
    id: 'digital-products',
    icon: '💻',
    name: '数字产品',
    description: '开发和销售数字化产品',
    skills: [
      { id: 'online-course', name: '在线课程制作', points: 20, desc: '课程设计，录制剪辑，平台选择', resources: ['小鹅通', 'Camtasia'] },
      { id: 'ebook', name: '电子书写作', points: 15, desc: '选题，写作，排版，发布变现', resources: ['Kindle', 'Calibre'] },
      { id: 'software-dev', name: '软件开发', points: 25, desc: 'SaaS/Web应用，前端后端，部署运维', resources: ['Vue', 'Node.js', 'AWS'] },
      { id: 'wechat-app', name: '小程序开发', points: 20, desc: 'WXML/WXSS，uni-app，流量主', resources: ['微信开发者工具'] },
      { id: 'ai-tools', name: 'AI工具应用', points: 15, desc: 'ChatGPT提示工程，AI辅助创作/分析', resources: ['ChatGPT', 'Midjourney'] },
    ],
  },
  {
    id: 'psychology',
    icon: '🧠',
    name: '心理与行为',
    description: '掌握投资心理学和行为金融学',
    skills: [
      { id: 'emotional-control', name: '情绪控制与管理', points: 15, desc: '识别情绪信号，制定交易纪律，避免冲动', resources: ['《交易心理分析》'] },
      { id: 'cognitive-biases', name: '认知偏差识别', points: 15, desc: '确认偏误，损失厌恶，过度自信', resources: ['《思考，快与慢》'] },
      { id: 'patience', name: '耐心与长期思维', points: 15, desc: '忽略短期波动，聚焦长期价值', resources: ['《慢慢变富》'] },
      { id: 'discipline', name: '纪律性执行', points: 15, desc: '遵守交易系统，止盈止损原则', resources: ['交割单复盘'] },
      { id: 'fear-greed', name: '恐惧与贪婪管理', points: 15, desc: '在极端情绪时逆向思考', resources: ['《邓普顿逆向投资》'] },
    ],
  },
]

const isSkillCompleted = (skillId) => {
  return store.state.data.learningProgress.completedSkills.includes(skillId)
}

const toggleSkill = (skillId) => {
  if (isSkillCompleted(skillId)) {
    store.removeCompletedSkill(skillId)
  } else {
    store.addCompletedSkill(skillId)
    store.showToast('🎉 技能学习完成!', 'success')
  }
}
</script>

<style scoped>
.learning-panel {
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.progress-overview {
  background: linear-gradient(135deg, rgba(232, 184, 75, 0.1), rgba(78, 204, 163, 0.05));
  border: 1px solid rgba(232, 184, 75, 0.2);
}

.progress-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: var(--space-md);
  margin: var(--space-md) 0;
}

.progress-item {
  text-align: center;
  padding: var(--space-md);
  background: rgba(0, 0, 0, 0.2);
  border-radius: var(--radius-lg);
}

.progress-number {
  font-size: var(--text-3xl);
  color: var(--gold);
  font-weight: bold;
  margin-bottom: var(--space-xs);
}

.progress-label {
  color: var(--text-secondary);
  font-size: var(--text-sm);
}

.category-card {
  transition: all 0.3s ease;
}

.category-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow);
}

.category-card h3 {
  color: var(--gold);
  margin-bottom: var(--space-sm);
}

.category-desc {
  color: var(--text-secondary);
  margin-bottom: var(--space-md);
  font-size: var(--text-sm);
}

.skills-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: var(--space-sm);
}

.skill-item {
  display: flex;
  align-items: flex-start;
  gap: var(--space-sm);
  padding: var(--space-md);
  background: rgba(255, 255, 255, 0.04);
  border-radius: var(--radius-md);
  cursor: pointer;
  transition: all 0.3s ease;
  min-height: 60px;
}

.skill-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.skill-desc {
  font-size: 12px;
  color: var(--text-muted);
  line-height: 1.4;
}

.skill-resources {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 6px;
}

.resource-tag {
  font-size: 10px;
  padding: 2px 8px;
  background: rgba(232, 184, 75, 0.15);
  border-radius: 4px;
  color: var(--gold);
}

.skill-item:hover {
  background: rgba(255, 255, 255, 0.08);
  transform: translateX(4px);
}

.skill-item.completed {
  background: rgba(78, 204, 163, 0.1);
  border-left: 3px solid var(--green);
}

.skill-status {
  font-size: var(--text-lg);
}

.skill-name {
  flex: 1;
  font-size: var(--text-sm);
}

.skill-points {
  color: var(--gold);
  font-size: var(--text-xs);
  font-weight: bold;
}

@media (max-width: 768px) {
  .progress-grid {
    grid-template-columns: 1fr;
  }

  .skills-grid {
    grid-template-columns: 1fr;
  }
}
</style>
