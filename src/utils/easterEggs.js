/**
 * 愉悦彩蛋系统
 * 为产品添加意想不到的惊喜元素
 */

// Konami代码: 上上下下左右左右BA
const KONAMI_CODE = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
                      'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight',
                      'KeyB', 'KeyA']

class EasterEggManager {
  constructor() {
    this.keySequence = []
    this.clickSequence = []
    this.activeEffects = new Set()
    this.callbacks = new Map()
    this.init()
  }

  // 初始化监听器
  init() {
    this.setupKeyboardListener()
    this.setupClickListener()
    this.setupDateListener()
  }

  // 键盘监听器
  setupKeyboardListener() {
    document.addEventListener('keydown', (e) => {
      this.keySequence.push(e.code)
      this.keySequence = this.keySequence.slice(-10)

      if (this.checkKonamiCode()) {
        this.triggerRainbowMode()
      }
    })
  }

  // 点击监听器
  setupClickListener() {
    let clickCount = 0
    let clickTimeout = null

    document.addEventListener('click', (e) => {
      clickCount++

      clearTimeout(clickTimeout)
      clickTimeout = setTimeout(() => {
        if (clickCount >= 10) {
          this.triggerConfetti()
        }
        clickCount = 0
      }, 500)
    })
  }

  // 日期监听器
  setupDateListener() {
    // 每天第一次访问检查特殊日期
    const today = new Date().toDateString()
    const lastVisit = localStorage.getItem('lastVisit')

    if (lastVisit !== today) {
      this.checkSpecialDate()
      localStorage.setItem('lastVisit', today)
    }
  }

  // 检查Konami代码
  checkKonamiCode() {
    return JSON.stringify(this.keySequence) === JSON.stringify(KONAMI_CODE)
  }

  // 触发彩虹模式
  triggerRainbowMode() {
    if (this.activeEffects.has('rainbow')) return

    this.activeEffects.add('rainbow')
    document.body.classList.add('rainbow-mode')

    this.showEasterEggToast('🌈 彩虹模式已激活!亮哥发现了彩蛋!', 'success')

    // 创建彩虹粒子效果
    this.createRainbowParticles()

    // 10秒后自动移除
    setTimeout(() => {
      document.body.classList.remove('rainbow-mode')
      this.activeEffects.delete('rainbow')
    }, 10000)
  }

  // 创建彩虹粒子
  createRainbowParticles() {
    const colors = ['#e74c3c', '#e67e22', '#f1c40f', '#2ecc71', '#3498db', '#9b59b6']

    for (let i = 0; i < 50; i++) {
      setTimeout(() => {
        const particle = document.createElement('div')
        particle.className = 'rainbow-particle'
        particle.style.cssText = `
          position: fixed;
          width: ${Math.random() * 20 + 10}px;
          height: ${Math.random() * 20 + 10}px;
          background: ${colors[Math.floor(Math.random() * colors.length)]};
          border-radius: 50%;
          left: ${Math.random() * 100}vw;
          top: -20px;
          z-index: 9998;
          pointer-events: none;
          animation: rainbow-fall 3s ease-in forwards;
        `
        document.body.appendChild(particle)

        setTimeout(() => particle.remove(), 3000)
      }, i * 100)
    }
  }

  // 触发彩带效果
  triggerConfetti() {
    this.showEasterEggToast('🎊 彩带时间!亮哥点击太热情了!', 'celebration')

    const emojis = ['🎉', '🎊', '🎈', '✨', '🌟', '💫', '🎁']
    const colors = ['#e8b84b', '#4ceca3', '#7c3aed', '#f472b6', '#60a5fa']

    for (let i = 0; i < 100; i++) {
      setTimeout(() => {
        const confetti = document.createElement('div')
        const isEmoji = Math.random() > 0.5

        confetti.style.cssText = `
          position: fixed;
          width: ${isEmoji ? '30px' : '10px'};
          height: ${isEmoji ? '30px' : '10px'};
          ${isEmoji ? 'font-size: 24px;' : `background: ${colors[Math.floor(Math.random() * colors.length)]};`}
          ${isEmoji ? 'content: "' + emojis[Math.floor(Math.random() * emojis.length)] + '";' : ''}
          left: ${Math.random() * 100}vw;
          top: -20px;
          z-index: 9998;
          pointer-events: none;
          animation: confetti-fall 3s ease-out forwards;
          ${isEmoji ? '' : 'transform: rotate(' + Math.random() * 360 + 'deg);'}
        `

        if (isEmoji) {
          confetti.textContent = emojis[Math.floor(Math.random() * emojis.length)]
        }

        document.body.appendChild(confetti)

        setTimeout(() => confetti.remove(), 3000)
      }, i * 50)
    }
  }

  // 检查特殊日期
  checkSpecialDate() {
    const today = new Date()
    const month = today.getMonth() + 1
    const day = today.getDate()

    // 生日彩蛋 (假设3月20日)
    if (month === 3 && day === 20) {
      setTimeout(() => {
        this.showEasterEggToast('🎂 今天是特别的日子!生日快乐,亮哥!', 'achievement')
        this.triggerBirthdayCelebration()
      }, 2000)
    }

    // 新年
    if (month === 1 && day === 1) {
      setTimeout(() => {
        this.showEasterEggToast('🎊 新年快乐!新的一年继续加油!', 'celebration')
        this.triggerConfetti()
      }, 1000)
    }

    // 节假日
    const holidays = {
      '5-1': '🎉 劳动节快乐!',
      '10-1': '🇨🇳 国庆节快乐!',
      '12-25': '🎄 圣诞快乐!'
    }

    const key = `${month}-${day}`
    if (holidays[key]) {
      setTimeout(() => {
        this.showEasterEggToast(holidays[key], 'celebration')
        this.triggerConfetti()
      }, 1000)
    }
  }

  // 生日庆祝
  triggerBirthdayCelebration() {
    this.triggerConfetti()

    // 创建生日蛋糕动画
    const cake = document.createElement('div')
    cake.innerHTML = '🎂'
    cake.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      font-size: 120px;
      z-index: 9999;
      animation: birthday-cake 5s ease-in-out forwards;
      pointer-events: none;
    `
    document.body.appendChild(cake)

    setTimeout(() => cake.remove(), 5000)
  }

  // 显示彩蛋提示
  showEasterEggToast(message, type = 'info') {
    // 触发自定义事件
    const event = new CustomEvent('show-easter-egg', {
      detail: { message, type }
    })
    window.dispatchEvent(event)
  }

  // 注册回调
  on(event, callback) {
    if (!this.callbacks.has(event)) {
      this.callbacks.set(event, [])
    }
    this.callbacks.get(event).push(callback)
  }

  // 移除回调
  off(event, callback) {
    if (this.callbacks.has(event)) {
      const callbacks = this.callbacks.get(event)
      const index = callbacks.indexOf(callback)
      if (index > -1) {
        callbacks.splice(index, 1)
      }
    }
  }

  // 触发事件
  emit(event, data) {
    if (this.callbacks.has(event)) {
      this.callbacks.get(event).forEach(callback => callback(data))
    }
  }

  // 获取当前激活的效果
  getActiveEffects() {
    return Array.from(this.activeEffects)
  }
}

// 创建全局实例
export const easterEggManager = new EasterEggManager()

// 自动添加CSS动画
const style = document.createElement('style')
style.textContent = `
  .rainbow-mode {
    animation: rainbow-bg 5s ease infinite !important;
  }

  @keyframes rainbow-bg {
    0%, 100% { filter: hue-rotate(0deg); }
    50% { filter: hue-rotate(180deg); }
  }

  @keyframes rainbow-fall {
    0% {
      transform: translateY(-20px) rotate(0deg);
      opacity: 1;
    }
    100% {
      transform: translateY(100vh) rotate(360deg);
      opacity: 0;
    }
  }

  @keyframes confetti-fall {
    0% {
      transform: translateY(-20px) rotate(0deg);
      opacity: 1;
    }
    100% {
      transform: translateY(100vh) rotate(720deg);
      opacity: 0;
    }
  }

  @keyframes birthday-cake {
    0% {
      transform: translate(-50%, -50%) scale(0) rotate(-10deg);
      opacity: 0;
    }
    20% {
      transform: translate(-50%, -50%) scale(1.2) rotate(5deg);
      opacity: 1;
    }
    80% {
      transform: translate(-50%, -50%) scale(1) rotate(-2deg);
      opacity: 1;
    }
    100% {
      transform: translate(-50%, -50%) scale(0) rotate(0deg);
      opacity: 0;
    }
  }
`

document.head.appendChild(style)

export default easterEggManager
