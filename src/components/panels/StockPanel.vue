<template>
  <div class="stock-panel">
    <div class="stock-header">
      <h2>📈 A股股票分析</h2>
      <div class="header-actions">
        <button class="btn btn-secondary" @click="refreshAllStocks" :disabled="isRefreshing">
          🔄 {{ isRefreshing ? '刷新中...' : '刷新全部' }}
        </button>
        <button class="btn btn-primary" @click="showSearchTip">
          ➕ 添加股票
        </button>
      </div>
    </div>

    <!-- 股票搜索 -->
    <div class="card search-card">
      <h3>🔍 股票搜索</h3>
      <div class="search-box">
        <input
          type="text"
          class="input"
          v-model="searchQuery"
          placeholder="输入股票代码(如: 000001)或名称(如: 平安银行)"
          @keyup.enter="searchStock"
        >
        <button class="btn btn-primary" @click="searchStock" :disabled="isSearching">
          {{ isSearching ? '搜索中...' : '搜索' }}
        </button>
      </div>
      <div class="search-tips">
        💡 支持沪深A股，如：000001(平安银行)、600519(贵州茅台)、300750(宁德时代)
      </div>
    </div>

    <!-- 搜索结果 -->
    <div v-if="searchResult" class="card stock-result">
      <div class="result-header">
        <h3>
          📊 {{ searchResult.name }}
          <span class="stock-code-tag">{{ searchResult.code }}</span>
          <span class="stock-type-tag" :class="searchResult.type">
            {{ searchResult.type === 'sh' ? '上证' : '深证' }}
          </span>
        </h3>
        <button class="btn btn-sm btn-close" @click="searchResult = null">✕</button>
      </div>
      <div class="stock-info-grid">
        <div class="info-item price-item">
          <span class="info-label">当前价格</span>
          <span class="info-value price" :class="{ up: searchResult.change > 0, down: searchResult.change < 0 }">
            ¥{{ searchResult.price }}
          </span>
        </div>
        <div class="info-item">
          <span class="info-label">涨跌幅</span>
          <span class="info-value change" :class="{ up: searchResult.change > 0, down: searchResult.change < 0 }">
            {{ searchResult.change > 0 ? '+' : '' }}{{ searchResult.change }}%
          </span>
        </div>
        <div class="info-item">
          <span class="info-label">涨跌额</span>
          <span class="info-value" :class="{ up: searchResult.change > 0, down: searchResult.change < 0 }">
            {{ searchResult.change > 0 ? '+' : '' }}{{ searchResult.changePrice }}
          </span>
        </div>
        <div class="info-item">
          <span class="info-label">成交量</span>
          <span class="info-value">{{ formatVolume(searchResult.volume) }}</span>
        </div>
        <div class="info-item">
          <span class="info-label">成交额</span>
          <span class="info-value">{{ formatMoney(searchResult.amount) }}</span>
        </div>
        <div class="info-item">
          <span class="info-label">市值</span>
          <span class="info-value">{{ formatMoney(searchResult.marketCap) }}</span>
        </div>
      </div>
      <div class="stock-detail-grid">
        <div class="detail-item">
          <span class="detail-label">今开</span>
          <span class="detail-value">{{ searchResult.open }}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">昨收</span>
          <span class="detail-value">{{ searchResult.yesterdayClose }}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">最高</span>
          <span class="detail-value up">{{ searchResult.high }}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">最低</span>
          <span class="detail-value down">{{ searchResult.low }}</span>
        </div>
      </div>
      <div class="stock-actions">
        <button class="btn btn-secondary" @click="addToWatchlist" :disabled="isInWatchlist">
          {{ isInWatchlist ? '✓ 已自选' : '⭐ 加入自选' }}
        </button>
        <button class="btn btn-primary" @click="addToPortfolio">
          💼 加入持仓
        </button>
      </div>
    </div>

    <!-- 自选股列表 -->
    <div class="card watchlist-card">
      <h3>⭐ 自选股列表 <span class="count-badge">{{ watchlist.length }}</span></h3>
      <div v-if="watchlist.length === 0" class="empty-state">
        <span class="empty-icon">📈</span>
        <p>搜索股票后点击「加入自选」</p>
      </div>
      <div v-else class="stock-list">
        <div v-for="stock in watchlist" :key="stock.code" class="stock-item" @click="selectStock(stock)">
          <div class="stock-main">
            <div class="stock-name">{{ stock.name }}</div>
            <div class="stock-code">{{ stock.code }}</div>
          </div>
          <div class="stock-price" :class="{ up: stock.change > 0, down: stock.change < 0 }">
            <div class="price">¥{{ stock.price }}</div>
            <div class="change">{{ stock.change > 0 ? '↑' : '↓' }}{{ Math.abs(stock.change) }}%</div>
          </div>
          <div class="stock-actions">
            <button class="btn btn-sm btn-danger" @click.stop="removeFromWatchlist(stock.code)" title="删除">🗑️</button>
          </div>
        </div>
      </div>
    </div>

    <!-- 持仓列表 -->
    <div class="card portfolio-card">
      <h3>💼 我的持仓 <span class="count-badge">{{ portfolio.length }}</span></h3>
      <div v-if="portfolio.length === 0" class="empty-state">
        <span class="empty-icon">💰</span>
        <p>添加自选后可买入并记录持仓</p>
      </div>
      <div v-else class="portfolio-list">
        <div v-for="position in portfolio" :key="position.code + '_' + position.addTime" class="position-item">
          <div class="position-main">
            <div class="position-header">
              <div class="stock-name">{{ position.name }}</div>
              <div class="stock-code">{{ position.code }}</div>
            </div>
            <div class="position-info">
              <span class="info-tag">持股 {{ position.shares }}股</span>
              <span class="info-tag">成本 ¥{{ position.costPrice }}</span>
            </div>
          </div>
          <div class="position-stats">
            <div class="current-price" :class="{ up: position.profit > 0, down: position.profit < 0 }">
              ¥{{ position.currentPrice }}
            </div>
            <div class="profit" :class="{ up: position.profit > 0, down: position.profit < 0 }">
              {{ position.profit >= 0 ? '+' : '' }}¥{{ position.profit?.toFixed(2) }}
              <span class="profit-rate">
                ({{ position.profitRate >= 0 ? '+' : '' }}{{ position.profitRate?.toFixed(2) }}%)
              </span>
            </div>
            <div class="total-value">市值 ¥{{ position.totalValue?.toFixed(2) }}</div>
          </div>
          <div class="position-actions">
            <button class="btn btn-sm btn-secondary" @click.stop="editPosition(position)" title="编辑">✏️</button>
            <button class="btn btn-sm btn-danger" @click.stop="deletePosition(position)" title="删除">🗑️</button>
          </div>
        </div>
        <div class="portfolio-summary">
          <div class="summary-item">
            <span class="summary-label">总持仓市值</span>
            <span class="summary-value">¥{{ totalMarketValue?.toFixed(2) }}</span>
          </div>
          <div class="summary-item">
            <span class="summary-label">总成本</span>
            <span class="summary-value">¥{{ totalCost?.toFixed(2) }}</span>
          </div>
          <div class="summary-item" :class="{ up: totalProfit > 0, down: totalProfit < 0 }">
            <span class="summary-label">总盈亏</span>
            <span class="summary-value">
              {{ totalProfit >= 0 ? '+' : '' }}¥{{ totalProfit?.toFixed(2) }}
              <span class="profit-rate">({{ totalProfitRate >= 0 ? '+' : '' }}{{ totalProfitRate?.toFixed(2) }}%)</span>
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- 添加持仓弹窗 -->
    <div v-if="showAddPositionModal" class="modal-overlay" @click.self="closeAddPositionModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3>💼 添加持仓 - {{ addingStock?.name }}</h3>
          <button class="btn btn-sm btn-close" @click="closeAddPositionModal">✕</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>股票代码</label>
            <input type="text" class="input" v-model="newPosition.code" readonly>
          </div>
          <div class="form-group">
            <label>持股数量</label>
            <input type="number" class="input" v-model.number="newPosition.shares" min="100" step="100" placeholder="最小100股">
          </div>
          <div class="form-group">
            <label>买入价格 (¥)</label>
            <input type="number" class="input" v-model.number="newPosition.costPrice" min="0.01" step="0.01" placeholder="精确到分">
          </div>
          <div class="form-group">
            <label>买入日期</label>
            <input type="date" class="input" v-model="newPosition.buyDate">
          </div>
          <div class="position-preview" v-if="newPosition.shares && newPosition.costPrice">
            <div class="preview-label">买入总成本</div>
            <div class="preview-value">¥{{ (newPosition.shares * newPosition.costPrice).toFixed(2) }}</div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="closeAddPositionModal">取消</button>
          <button class="btn btn-primary" @click="confirmAddPosition" :disabled="!canAddPosition">确认添加</button>
        </div>
      </div>
    </div>

    <!-- 编辑持仓弹窗 -->
    <div v-if="showEditPositionModal" class="modal-overlay" @click.self="closeEditPositionModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3>✏️ 编辑持仓</h3>
          <button class="btn btn-sm btn-close" @click="closeEditPositionModal">✕</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>持股数量</label>
            <input type="number" class="input" v-model.number="editingPosition.shares" min="100" step="100">
          </div>
          <div class="form-group">
            <label>成本价 (¥)</label>
            <input type="number" class="input" v-model.number="editingPosition.costPrice" min="0.01" step="0.01">
          </div>
          <div class="position-preview">
            <div class="preview-label">当前盈亏</div>
            <div class="preview-value" :class="{ up: editingPosition.profit > 0, down: editingPosition.profit < 0 }">
              {{ editingPosition.profit >= 0 ? '+' : '' }}¥{{ editingPosition.profit?.toFixed(2) }}
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="closeEditPositionModal">取消</button>
          <button class="btn btn-primary" @click="confirmEditPosition">保存修改</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useStore } from '../../store'

const store = useStore()

const searchQuery = ref('')
const searchResult = ref(null)
const isSearching = ref(false)
const isRefreshing = ref(false)

const watchlist = computed(() => store.state.data.stocks.watchlist)
const portfolio = computed(() => store.state.data.stocks.portfolio)

const showAddPositionModal = ref(false)
const showEditPositionModal = ref(false)
const addingStock = ref(null)
const editingPosition = ref(null)
const newPosition = ref({ code: '', name: '', shares: 0, costPrice: 0, buyDate: new Date().toISOString().split('T')[0] })

const isInWatchlist = computed(() => {
  if (!searchResult.value) return false
  return watchlist.value.some(s => s.code === searchResult.value.code)
})

const totalMarketValue = computed(() => portfolio.value.reduce((sum, p) => sum + (p.totalValue || 0), 0))
const totalCost = computed(() => portfolio.value.reduce((sum, p) => sum + (p.shares * p.costPrice), 0))
const totalProfit = computed(() => totalMarketValue.value - totalCost.value)
const totalProfitRate = computed(() => totalCost.value > 0 ? (totalProfit.value / totalCost.value) * 100 : 0)
const canAddPosition = computed(() => newPosition.value.shares >= 100 && newPosition.value.costPrice > 0)

// 常用股票名称映射
const stockNameMap = {
  '平安银行': '000001', '万科A': '000002', '贵州茅台': '600519', '宁德时代': '300750',
  '中国平安': '601318', '招商银行': '600036', '兴业银行': '601166', '格力电器': '000651',
  '美的集团': '000333', '比亚迪': '002594', '五粮液': '000858', '恒瑞医药': '600276',
  '中信证券': '600030', '东方财富': '300059', '京东方A': '000725', '中国建筑': '601668',
  '海康威视': '002415', '伊利股份': '600887', '长江电力': '600900', '中国中车': '601766',
  '工商银行': '601398', '建设银行': '601939', '农业银行': '601288', '中国银行': '601988',
  '中国石油': '601857', '中国石化': '600028', '中国神华': '601088', '交通银行': '601328'
}

const searchStock = async () => {
  if (!searchQuery.value.trim()) {
    store.showToast('请输入股票代码或名称', 'warning')
    return
  }

  isSearching.value = true
  store.showToast('正在搜索...', 'info')

  try {
    let stockCode = searchQuery.value.trim().match(/\d{6}/)?.[0]
    
    if (!stockCode) {
      const name = searchQuery.value.trim()
      stockCode = stockNameMap[name]
      if (!stockCode) {
        store.showToast('未找到该股票，请输入6位代码', 'error')
        isSearching.value = false
        return
      }
    }

    const exchange = stockCode.startsWith('6') ? 'sh' : 'sz'
    const fullCode = exchange + stockCode
    const data = await fetchStockData(fullCode)
    
    if (data && data.code === stockCode) {
      searchResult.value = { ...data, type: exchange }
      store.showToast('搜索成功!', 'success')
    } else {
      store.showToast('未找到股票数据，请检查代码', 'error')
    }
  } catch (error) {
    console.error('Search error:', error)
    store.showToast('搜索失败，请稍后重试', 'error')
  } finally {
    isSearching.value = false
  }
}

/**
 * 使用腾讯财经API获取股票数据（支持CORS）
 * API格式: https://qt.gtimg.cn/q=sh600519
 */
const fetchStockData = async (stockCode) => {
  try {
    // 优先使用腾讯财经API（支持CORS）
    const tencentUrl = `https://qt.gtimg.cn/q=${stockCode}`
    const response = await fetch(tencentUrl)
    
    if (response.ok) {
      const text = await response.text()
      // 腾讯API返回格式: v_sh600519="1~贵州茅台~600519~1800.00~1815.00~1810.00~1818.00~1815.50~...
      const match = text.match(/~([^"]+)"/)
      
      if (match) {
        const data = match[1].split('~')
        if (data.length > 40 && data[1]) {
          const name = data[1]
          const current = parseFloat(data[3]) || 0
          const yesterdayClose = parseFloat(data[4]) || 0
          const open = parseFloat(data[5]) || 0
          const high = parseFloat(data[33]) || 0
          const low = parseFloat(data[34]) || 0
          const volume = parseInt(data[6]) || 0
          const amount = parseFloat(data[37]) || 0
          
          const change = yesterdayClose > 0 ? ((current - yesterdayClose) / yesterdayClose * 100) : 0
          const changePrice = current - yesterdayClose
          
          return {
            code: stockCode.slice(2),
            name,
            price: current.toFixed(2),
            change: change.toFixed(2),
            changePrice: changePrice.toFixed(2),
            open: open.toFixed(2),
            yesterdayClose: yesterdayClose.toFixed(2),
            high: high.toFixed(2),
            low: low.toFixed(2),
            volume,
            amount,
            marketCap: current * volume * 100,
            timestamp: Date.now()
          }
        }
      }
    }
    
    // 如果腾讯API失败，尝试新浪JSONP
    return await fetchStockDataBySinaJSONP(stockCode)
    
  } catch (error) {
    console.warn('腾讯财经API失败，尝试新浪JSONP:', error)
    return await fetchStockDataBySinaJSONP(stockCode)
  }
}

/**
 * 使用新浪财经JSONP方式获取股票数据（解决CORS问题）
 */
const fetchStockDataBySinaJSONP = (stockCode) => {
  return new Promise((resolve, reject) => {
    const callbackName = 'stockCallback_' + Date.now()
    
    // 设置超时
    const timeout = setTimeout(() => {
      cleanup()
      resolve(null)
    }, 5000)
    
    const cleanup = () => {
      clearTimeout(timeout)
      delete window[callbackName]
      if (script.parentNode) {
        script.parentNode.removeChild(script)
      }
    }
    
    // 定义回调函数
    window[callbackName] = (data) => {
      cleanup()
      try {
        if (!data || !data.length || data.length < 32) {
          resolve(null)
          return
        }
        
        const name = data[0] || ''
        const open = parseFloat(data[1]) || 0
        const yesterdayClose = parseFloat(data[2]) || 0
        const current = parseFloat(data[3]) || 0
        const high = parseFloat(data[4]) || 0
        const low = parseFloat(data[5]) || 0
        const volume = parseInt(data[8]) || 0
        const amount = parseFloat(data[9]) || 0
        
        const change = yesterdayClose > 0 ? ((current - yesterdayClose) / yesterdayClose * 100) : 0
        const changePrice = current - yesterdayClose
        
        resolve({
          code: stockCode.slice(2),
          name,
          price: current.toFixed(2),
          change: change.toFixed(2),
          changePrice: changePrice.toFixed(2),
          open: open.toFixed(2),
          yesterdayClose: yesterdayClose.toFixed(2),
          high: high.toFixed(2),
          low: low.toFixed(2),
          volume,
          amount,
          marketCap: current * volume * 100,
          timestamp: Date.now()
        })
      } catch (e) {
        console.error('JSONP解析失败:', e)
        resolve(null)
      }
    }
    
    // 创建JSONP脚本
    const script = document.createElement('script')
    script.src = `https://hq.sinajs.cn/list=${stockCode}?callback=${callbackName}`
    script.onerror = () => {
      cleanup()
      resolve(null)
    }
    document.head.appendChild(script)
  })
}

const refreshAllStocks = async () => {
  if (isRefreshing.value || (watchlist.value.length === 0 && portfolio.value.length === 0)) return
  
  isRefreshing.value = true
  store.showToast('正在刷新行情...', 'info')
  
  try {
    const updatedWatchlist = []
    for (const stock of watchlist.value) {
      const exchange = stock.code.startsWith('6') ? 'sh' : 'sz'
      const data = await fetchStockData(exchange + stock.code)
      updatedWatchlist.push(data ? { ...data, type: exchange, addTime: stock.addTime } : stock)
    }
    store.state.data.stocks.watchlist = updatedWatchlist

    const updatedPortfolio = []
    for (const position of portfolio.value) {
      const exchange = position.code.startsWith('6') ? 'sh' : 'sz'
      const data = await fetchStockData(exchange + position.code)
      if (data) {
        const currentPrice = parseFloat(data.price)
        updatedPortfolio.push({
          ...position,
          price: currentPrice,
          currentPrice,
          profit: (currentPrice - position.costPrice) * position.shares,
          profitRate: position.costPrice > 0 ? ((currentPrice - position.costPrice) / position.costPrice * 100) : 0,
          totalValue: currentPrice * position.shares
        })
      } else {
        updatedPortfolio.push(position)
      }
    }
    store.state.data.stocks.portfolio = updatedPortfolio
    store.showToast('行情刷新完成!', 'success')
  } catch (error) {
    store.showToast('刷新失败，请稍后重试', 'error')
  } finally {
    isRefreshing.value = false
  }
}

const selectStock = (stock) => { searchResult.value = { ...stock } }

const addToWatchlist = () => {
  if (!searchResult.value || isInWatchlist.value) return
  store.state.data.stocks.watchlist.push({
    code: searchResult.value.code, name: searchResult.value.name,
    price: searchResult.value.price, change: searchResult.value.change,
    changePrice: searchResult.value.changePrice, type: searchResult.value.type,
    addTime: Date.now(), volume: searchResult.value.volume,
    amount: searchResult.value.amount, marketCap: searchResult.value.marketCap
  })
  store.showToast('已加入自选列表!', 'success')
}

const removeFromWatchlist = (code) => {
  store.state.data.stocks.watchlist = watchlist.value.filter(s => s.code !== code)
  store.showToast('已从自选列表移除', 'success')
}

const addToPortfolio = () => {
  if (!searchResult.value) return
  addingStock.value = searchResult.value
  newPosition.value = {
    code: searchResult.value.code, name: searchResult.value.name,
    shares: 0, costPrice: parseFloat(searchResult.value.price),
    buyDate: new Date().toISOString().split('T')[0]
  }
  showAddPositionModal.value = true
}

const closeAddPositionModal = () => { showAddPositionModal.value = false; addingStock.value = null }

const confirmAddPosition = () => {
  if (!canAddPosition.value) return
  const currentPrice = parseFloat(searchResult.value?.price || addingStock.value?.price || newPosition.value.costPrice)
  store.state.data.stocks.portfolio.push({
    code: newPosition.value.code, name: newPosition.value.name,
    shares: newPosition.value.shares, costPrice: newPosition.value.costPrice,
    buyDate: newPosition.value.buyDate, currentPrice,
    price: currentPrice,
    profit: (currentPrice - newPosition.value.costPrice) * newPosition.value.shares,
    profitRate: ((currentPrice - newPosition.value.costPrice) / newPosition.value.costPrice) * 100,
    totalValue: currentPrice * newPosition.value.shares, addTime: Date.now()
  })
  store.showToast('持仓添加成功!', 'success')
  closeAddPositionModal()
}

const editPosition = (position) => { editingPosition.value = { ...position }; showEditPositionModal.value = true }
const closeEditPositionModal = () => { showEditPositionModal.value = false; editingPosition.value = null }

const confirmEditPosition = () => {
  if (!editingPosition.value) return
  const index = portfolio.value.findIndex(p => p.code === editingPosition.value.code && p.addTime === editingPosition.value.addTime)
  if (index !== -1) {
    const currentPrice = editingPosition.value.currentPrice
    store.state.data.stocks.portfolio[index] = {
      ...editingPosition.value,
      profit: (currentPrice - editingPosition.value.costPrice) * editingPosition.value.shares,
      profitRate: editingPosition.value.costPrice > 0 ? ((currentPrice - editingPosition.value.costPrice) / editingPosition.value.costPrice * 100) : 0,
      totalValue: currentPrice * editingPosition.value.shares
    }
    store.showToast('持仓已更新!', 'success')
  }
  closeEditPositionModal()
}

const deletePosition = (position) => {
  if (confirm(`确定要删除 ${position.name} 的持仓记录吗？`)) {
    store.state.data.stocks.portfolio = portfolio.value.filter(p => !(p.code === position.code && p.addTime === position.addTime))
    store.showToast('持仓已删除', 'success')
  }
}

const showSearchTip = () => store.showToast('在上方输入股票代码进行搜索', 'info')

const formatVolume = (volume) => {
  if (!volume) return '0'
  if (volume >= 100000000) return (volume / 100000000).toFixed(2) + '亿'
  if (volume >= 10000) return (volume / 10000).toFixed(2) + '万'
  return volume.toLocaleString()
}

const formatMoney = (value) => {
  if (!value) return '0'
  if (value >= 100000000) return (value / 100000000).toFixed(2) + '亿'
  if (value >= 10000) return (value / 10000).toFixed(2) + '万'
  return value.toLocaleString()
}

onMounted(() => { if (watchlist.value.length > 0 || portfolio.value.length > 0) refreshAllStocks() })
</script>

<style scoped>
.stock-panel { display: flex; flex-direction: column; gap: var(--space-lg); }
.stock-header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: var(--space-md); }
.stock-header h2 { margin: 0; color: var(--gold); }
.header-actions { display: flex; gap: var(--space-sm); }
.search-box { display: flex; gap: var(--space-md); }
.search-box .input { flex: 1; }
.search-tips { margin-top: var(--space-sm); font-size: var(--text-sm); color: var(--text-secondary); }
.result-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--space-md); }
.result-header h3 { margin: 0; display: flex; align-items: center; gap: var(--space-sm); }
.stock-code-tag { font-size: var(--text-sm); color: var(--text-secondary); background: rgba(255,255,255,0.1); padding: 2px 8px; border-radius: var(--radius-sm); }
.stock-type-tag { font-size: var(--text-xs); padding: 2px 6px; border-radius: var(--radius-sm); }
.stock-type-tag.sh { background: rgba(231,76,60,0.2); color: #e74c3c; }
.stock-type-tag.sz { background: rgba(46,204,113,0.2); color: #2ecc71; }
.btn-close { background: transparent; border: none; font-size: var(--text-lg); cursor: pointer; padding: var(--space-xs); }
.stock-info-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: var(--space-md); margin-bottom: var(--space-lg); }
.info-item { text-align: center; padding: var(--space-md); background: rgba(0,0,0,0.2); border-radius: var(--radius-md); }
.info-item.price-item { grid-column: span 2; }
.info-label { display: block; color: var(--text-secondary); font-size: var(--text-sm); margin-bottom: var(--space-xs); }
.info-value { display: block; font-size: var(--text-lg); font-weight: bold; color: var(--text); }
.info-value.price { font-size: var(--text-3xl); }
.info-value.up, .up { color: #e74c3c; }
.info-value.down, .down { color: #2ecc71; }
.stock-detail-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--space-sm); padding: var(--space-md); background: rgba(0,0,0,0.1); border-radius: var(--radius-md); margin-bottom: var(--space-lg); }
.detail-item { text-align: center; }
.detail-label { display: block; font-size: var(--text-xs); color: var(--text-secondary); }
.detail-value { display: block; font-size: var(--text-base); font-weight: 500; }
.stock-actions { display: flex; gap: var(--space-md); }
.stock-actions .btn:disabled { opacity: 0.6; cursor: not-allowed; }
.count-badge { font-size: var(--text-sm); color: var(--text-secondary); font-weight: normal; }
.empty-state { text-align: center; padding: var(--space-xl); color: var(--text-secondary); }
.empty-icon { font-size: 48px; display: block; margin-bottom: var(--space-md); }
.stock-list, .portfolio-list { display: flex; flex-direction: column; gap: var(--space-sm); }
.stock-item, .position-item { display: flex; align-items: center; justify-content: space-between; padding: var(--space-md); background: rgba(255,255,255,0.04); border-radius: var(--radius-md); transition: all 0.3s ease; cursor: pointer; }
.stock-item:hover, .position-item:hover { background: rgba(255,255,255,0.08); }
.stock-main, .position-main { flex: 1; }
.position-header { display: flex; align-items: center; gap: var(--space-sm); margin-bottom: var(--space-xs); }
.stock-name { font-weight: bold; color: var(--text); }
.stock-code { color: var(--text-secondary); font-size: var(--text-sm); }
.position-info { display: flex; gap: var(--space-md); font-size: var(--text-sm); color: var(--text-secondary); }
.info-tag { background: rgba(255,255,255,0.05); padding: 2px 8px; border-radius: var(--radius-sm); }
.stock-price { text-align: right; min-width: 80px; }
.price { font-weight: bold; font-size: var(--text-lg); }
.change { font-size: var(--text-sm); }
.position-stats { text-align: right; min-width: 120px; }
.current-price { font-size: var(--text-lg); font-weight: bold; }
.profit { font-size: var(--text-sm); color: var(--text-secondary); }
.profit-rate { font-size: var(--text-xs); }
.total-value { font-size: var(--text-xs); color: var(--text-secondary); margin-top: 2px; }
.position-actions { display: flex; gap: var(--space-xs); margin-left: var(--space-md); }
.portfolio-summary { margin-top: var(--space-lg); padding: var(--space-lg); background: linear-gradient(135deg, rgba(232,184,75,0.1), rgba(78,204,163,0.05)); border: 1px solid rgba(232,184,75,0.2); border-radius: var(--radius-lg); }
.summary-item { display: flex; justify-content: space-between; padding: var(--space-sm) 0; }
.summary-label { color: var(--text-secondary); }
.summary-value { font-weight: bold; }
.summary-item.up .summary-value { color: #e74c3c; }
.summary-item.down .summary-value { color: #2ecc71; }

/* 模态框样式 */
.modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.8); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: var(--space-md); }
.modal-content { background: var(--bg-secondary); border: 1px solid var(--border); border-radius: var(--radius-xl); padding: var(--space-xl); max-width: 500px; width: 100%; max-height: 90vh; overflow-y: auto; }
.modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--space-lg); }
.modal-header h3 { margin: 0; color: var(--gold); }
.modal-body { margin-bottom: var(--space-lg); }
.form-group { margin-bottom: var(--space-md); }
.form-group label { display: block; margin-bottom: var(--space-xs); color: var(--text-secondary); font-size: var(--text-sm); }
.position-preview { background: rgba(0,0,0,0.2); padding: var(--space-md); border-radius: var(--radius-md); margin-top: var(--space-md); }
</style>
