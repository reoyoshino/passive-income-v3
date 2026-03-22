/**
 * 趣味文案库
 * 为不同场景提供有温度、有个性的文案
 */

// 打卡文案
export const checkinQuotes = {
  before: [
    '今天也要元气满满! 💪',
    '又离财富自由近了一步! 🎯',
    '亮哥,今天学点什么? 📚',
    '打卡就是打卡,不需要理由! ✨',
    '开启今日学习模式! 🚀',
    '新的一天,新的收获! 🌟',
    '坚持就是最好的投资! 💰',
    '今天也超级努力! 🔥',
    '学习路上,每一步都算数! 📈',
    '亮哥今天要学什么呢? 🤔'
  ],
  after: [
    '今天的打卡已点亮! ✨',
    '又是充实的一天! 🌟',
    '亮哥太棒了!继续保持! 🔥',
    '今天的学习时间已锁定! 🔒',
    '打卡成功!亮哥真自律! 🎉',
    '今天的努力,明天的收获! 🌱',
    '又坚持了一天!为你点赞! 👍',
    '打卡完成!成就感满满! 💪',
    '今天的学习进度已更新! 📊',
    '亮哥今天也超级优秀! ⭐'
  ],
  early: [
    '早起鸟儿有虫吃! 🌅',
    '清晨的学习时光最珍贵! ☀️',
    '亮哥太自律了!早上就开始学习! 🌟',
    '清晨学习,效率加倍! 📈'
  ],
  late: [
    '深夜学习,亮哥太拼了! 🦉',
    '夜猫子模式,继续加油! 🌙',
    '坚持到最后一刻! 💪',
    '今天的最后一小时也要珍惜! ⏰'
  ]
}

// 连续打卡奖励文案
export const streakQuotes = {
  7: {
    title: '一周打卡大师! 🏆',
    message: '连续7天打卡,亮哥的坚持令人敬佩!'
  },
  14: {
    title: '半月打卡达人! 🥇',
    message: '连续14天,这种毅力令人惊叹!'
  },
  30: {
    title: '月度学习王者! 👑',
    message: '连续30天打卡!亮哥真是太棒了!'
  },
  60: {
    title: '双月坚持之星! 🌟',
    message: '连续60天,这种坚持值得学习!'
  },
  100: {
    title: '百日坚持传奇! 🎖️',
    message: '连续100天打卡!这是一个重要的里程碑!'
  },
  180: {
    title: '半年坚持荣耀! 💎',
    message: '连续180天,亮哥的毅力令人敬佩!'
  },
  365: {
    title: '年度坚持冠军! 🏅',
    message: '连续365天打卡!太不可思议了!'
  }
}

// 财务自由进度文案
export const freedomProgressQuotes = [
  { min: 0, max: 10, message: '起步阶段,每个积累都珍贵! 💪' },
  { min: 10, max: 30, message: '正在稳步前进,继续加油! 🚀' },
  { min: 30, max: 50, message: '半程达成,亮哥很棒! 🌟' },
  { min: 50, max: 70, message: '冲刺阶段,终点在望! 🔥' },
  { min: 70, max: 90, message: '即将实现,坚持就是胜利! 🏆' },
  { min: 90, max: 100, message: '恭喜亮哥,财务自由达成! 🎉' }
]

// 学习鼓励文案
export const learningQuotes = [
  '坚持学习,投资自己最好的方式! 📚',
  '每天进步一点点,时间会给你答案! 📈',
  '学习是一生的事业,亮哥加油! 💪',
  '知识改变命运,学习创造未来! 🌟',
  '今天的投入,明天的收获! 🌱',
  '保持学习,保持成长! 🚀',
  '每一次学习,都是财富的积累! 💰',
  '学习不止,进步不停! 🔥',
  '亮哥的学习精神令人敬佩! 👏',
  '知识就是财富,学习就是投资! 💎'
]

// 错误提示友好文案
export const errorQuotes = {
  network: [
    '哎呀,网络好像打了个嗝! 🌐',
    '网络正在休息,稍后再试试! 😴',
    '网络信号去度假了,等等它回来! 🏖️',
    '网络有点害羞,请稍后再试! 😊'
  ],
  save: [
    '数据有点害羞,再试一次? 😅',
    '保存遇到小问题,不要着急! 💪',
    '数据正在赶来,稍等片刻! 🚶',
    '保存失败了,但我们还可以重试! 🔄'
  ],
  validation: [
    '这个字段好像不太满意,检查一下? 🤔',
   '亮哥,这个信息好像不太对哦! 👀',
   '小提醒,这里需要补充一下! 💡',
   '这里需要更多信息才能继续! 📝'
  ],
  general: [
    '遇到小问题,别担心,我们能解决! 🛠️',
    '出小意外了,不过不要紧! 😊',
    '系统打了个喷嚏,稍后就好! 🤧',
    '小问题而已,亮哥别担心! 🌟'
  ]
}

// 加载状态文案
export const loadingQuotes = [
  '正在计算亮哥的财富密码... 🔮',
  '正在整理学习数据... 📊',
  '正在准备惊喜... ✨',
  '数据正在赶来的路上... 🚗',
  '正在为亮哥准备最佳体验... 💪',
  '数据加载中,请稍候... ⏳',
  '正在处理,马上就好! 🎯',
  '准备就绪,即将呈现! 🌟',
  '正在计算,耐心等待... 🧮',
  '数据组装中,即将完成! 📦'
]

// 成功提示文案
export const successQuotes = [
  '操作成功!亮哥太棒了! 🎉',
  '完成得很好!继续保持! 💪',
  '任务达成!为你点赞! 👍',
  '成功!这种感觉真棒! ⭐',
  '顺利完成!优秀! 🌟',
  '搞定!就是这么简单! ✨',
  '成功!又前进了一步! 🚀',
  '完美!亮哥真厉害! 🏆',
  '操作成功!继续加油! 🔥',
  '完成!这种感觉真好! 😊'
]

// 空状态文案
export const emptyStateQuotes = {
  notes: [
    '还没有学习笔记哦,开始记录吧! 📝',
    '笔记区空空如也,快来添加吧! 📚',
    '第一篇笔记,从这里开始! ✨',
    '学习笔记,记录成长的每一步! 🌱'
  ],
  history: [
    '还没有历史记录,开始行动吧! 📜',
    '历史空白,未来等你书写! 📝',
    '第一个历史,马上就要诞生! 🌟',
    '时间线空空,从今天开始记录! 📅'
  ],
  income: [
    '还没有收入记录,开始追踪吧! 💰',
    '收入空白,快去创建第一笔! 📊',
    '从第一笔收入开始! 💵',
    '收入追踪,从这里开始! 📈'
  ],
  achievements: [
    '还没有解锁成就,继续努力! 🏆',
    '成就等待解锁,冲鸭! 🚀',
    '第一个成就,即将到来! 🌟',
    '成就系统启动,亮哥加油! 🔥'
  ]
}

// 时间问候文案
export const timeGreeting = {
  early: ['早安,今天也要元气满满!', '早上好,学习模式开启!', '清晨学习,效率加倍!'],
  morning: ['上午好,学习状态佳!', '上午学习效率高!', '上午时间,好好利用!'],
  noon: ['午安,下午继续加油!', '下午学习开始!', '午后时光,学习时刻!'],
  afternoon: ['下午好,坚持就是胜利!', '下午学习加油!', '下午时间,持续进步!'],
  evening: ['晚上好,今天也要完成目标!', '晚间学习模式!', '晚上学习,继续前进!'],
  night: ['深夜学习,亮哥太自律!', '夜猫子模式,继续加油!', '深夜时光,珍惜学习!']
}

// 获取随机文案
export const getRandomQuote = (quotes) => {
  return quotes[Math.floor(Math.random() * quotes.length)]
}

// 根据条件获取财务自由进度文案
export const getFreedomQuote = (progress) => {
  for (const quote of freedomProgressQuotes) {
    if (progress >= quote.min && progress < quote.max) {
      return quote.message
    }
  }
  return freedomProgressQuotes[freedomProgressQuotes.length - 1].message
}

// 根据连续打卡天数获取奖励文案
export const getStreakQuote = (streak) => {
  for (const [days, quote] of Object.entries(streakQuotes).sort((a, b) => b[0] - a[0])) {
    if (streak >= parseInt(days)) {
      return quote
    }
  }
  return {
    title: '坚持打卡! 🔥',
    message: `连续打卡 ${streak} 天,亮哥真棒!`
  }
}

// 根据时间获取问候语
export const getTimeGreeting = (hour) => {
  const time = getTimeOfDay(hour)
  return getRandomQuote(timeGreeting[time])
}

// 获取时间段
const getTimeOfDay = (hour) => {
  if (hour >= 5 && hour < 8) return 'early'
  if (hour >= 8 && hour < 12) return 'morning'
  if (hour >= 12 && hour < 14) return 'noon'
  if (hour >= 14 && hour < 18) return 'afternoon'
  if (hour >= 18 && hour < 22) return 'evening'
  return 'night'
}

export default {
  checkinQuotes,
  streakQuotes,
  freedomProgressQuotes,
  learningQuotes,
  errorQuotes,
  loadingQuotes,
  successQuotes,
  emptyStateQuotes,
  timeGreeting,
  getRandomQuote,
  getFreedomQuote,
  getStreakQuote,
  getTimeGreeting
}
