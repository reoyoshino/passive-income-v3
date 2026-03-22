<template>
  <AppErrorBoundary>
    <div id="app">
      <AppLoading :loading="isLoading" message="正在加载应用..." />
      <Header />
      <Navigation />
      <MainContent />
      <Toast />
      <Modal v-if="showModal" />
    </div>
  </AppErrorBoundary>
</template>

<script setup>
import { ref, computed } from 'vue'
import Header from './components/Header.vue'
import Navigation from './components/Navigation.vue'
import MainContent from './components/MainContent.vue'
import Toast from './components/Toast.vue'
import Modal from './components/Modal.vue'
import AppErrorBoundary from './components/AppErrorBoundary.vue'
import AppLoading from './components/AppLoading.vue'
import { useStore } from './store'

const store = useStore()

const isLoading = ref(false)
const showModal = computed(() => !!store.state.modal)
</script>

<style scoped>
#app {
  min-height: 100vh;
  font-family: 'PingFang SC', 'Noto Sans SC', sans-serif;
  background: linear-gradient(135deg, #0d0d1a, #1a1a2e);
  color: var(--text);
}
</style>
