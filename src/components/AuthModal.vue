<template>
  <div class="modal-overlay" v-if="show" @click.self="close">
    <div class="modal-box">
      <div class="auth-tabs">
        <div 
          :class="['auth-tab', { active: activeTab === 'login' }]"
          @click="activeTab = 'login'"
        >
          登录
        </div>
        <div 
          :class="['auth-tab', { active: activeTab === 'register' }]"
          @click="activeTab = 'register'"
        >
          注册
        </div>
      </div>
      
      <!-- 登录表单 -->
      <div v-if="activeTab === 'login'" class="auth-form">
        <input 
          type="text" 
          v-model="loginForm.username"
          class="input" 
          placeholder="用户名"
        >
        <input 
          type="password" 
          v-model="loginForm.password"
          class="input" 
          placeholder="密码"
          @keyup.enter="doLogin"
        >
        <button class="btn btn-primary" @click="doLogin" style="width: 100%;">
          登录
        </button>
      </div>
      
      <!-- 注册表单 -->
      <div v-else class="auth-form">
        <input 
          type="text" 
          v-model="registerForm.username"
          class="input" 
          placeholder="用户名"
        >
        <input 
          type="password" 
          v-model="registerForm.password"
          class="input" 
          placeholder="密码"
        >
        <input 
          type="password" 
          v-model="registerForm.password2"
          class="input" 
          placeholder="确认密码"
          @keyup.enter="doRegister"
        >
        <button class="btn btn-primary" @click="doRegister" style="width: 100%;">
          注册
        </button>
      </div>
      
      <div class="modal-actions">
        <button class="btn btn-secondary" @click="close">取消</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, watch } from 'vue'
import { useStore } from '../store'

const props = defineProps({
  show: Boolean,
  initialTab: {
    type: String,
    default: 'login'
  }
})

const emit = defineEmits(['close'])

const store = useStore()
const activeTab = ref(props.initialTab)

const loginForm = reactive({
  username: '',
  password: ''
})

const registerForm = reactive({
  username: '',
  password: '',
  password2: ''
})

watch(() => props.initialTab, (newVal) => {
  activeTab.value = newVal
})

const close = () => {
  emit('close')
}

const doLogin = () => {
  const { username, password } = loginForm
  
  if (!username || !password) {
    store.showToast('请填写完整', 'error')
    return
  }
  
  const result = store.login(username, password)
  if (result.success) {
    store.showToast(`欢迎回来，${username}！`, 'success')
    close()
    // 清空表单
    loginForm.username = ''
    loginForm.password = ''
  } else {
    store.showToast(result.message, 'error')
  }
}

const doRegister = () => {
  const { username, password, password2 } = registerForm
  
  if (!username || !password) {
    store.showToast('请填写完整', 'error')
    return
  }
  
  if (password !== password2) {
    store.showToast('两次密码不一致', 'error')
    return
  }
  
  if (password.length < 6) {
    store.showToast('密码至少6位', 'error')
    return
  }
  
  const result = store.register(username, password)
  if (result.success) {
    store.showToast(`欢迎 ${username}！`, 'success')
    close()
    // 清空表单
    registerForm.username = ''
    registerForm.password = ''
    registerForm.password2 = ''
  } else {
    store.showToast(result.message, 'error')
  }
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-box {
  background: var(--primary);
  padding: 24px;
  border-radius: 20px;
  width: 90%;
  max-width: 400px;
}

.auth-tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 20px;
}

.auth-tab {
  flex: 1;
  padding: 12px;
  text-align: center;
  border-radius: 8px;
  cursor: pointer;
  background: rgba(255,255,255,0.05);
  transition: all 0.3s;
  font-weight: 500;
}

.auth-tab.active {
  background: linear-gradient(135deg, var(--gold), var(--gold-light));
  color: #1a1a2e;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.auth-form .input {
  width: 100%;
  box-sizing: border-box;
}

.modal-actions {
  margin-top: 20px;
  text-align: center;
}
</style>
