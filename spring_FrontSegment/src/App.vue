<script setup>
import { ref, computed, onMounted, provide, reactive, watch } from 'vue'
import { modules } from './modules.js'
import { useHistorySessions } from './composables/useHistorySessions.js'
import { HISTORY_SESSION_KEY } from './keys.js'
import { HISTORY_MODULES } from './api/history.js'
import SessionList from './components/SessionList.vue'
import ChatBot from './views/ChatBot.vue'
import Simulator from './views/Simulator.vue'
import CustomerService from './views/CustomerService.vue'
import ChatPdf from './views/ChatPdf.vue'

const STORAGE_KEY = 'soil_sidebar_collapsed'

const current = ref('chat')
const collapsed = ref(false)

const historyMap = {
  chat: useHistorySessions('chat'),
  service: useHistorySessions('service'),
  pdf: useHistorySessions('pdf')
}

const bridges = reactive({
  chat: { selectSession: null, createSession: null, removeSession: null },
  service: { selectSession: null, createSession: null, removeSession: null },
  pdf: { selectSession: null, createSession: null, removeSession: null }
})

provide(HISTORY_SESSION_KEY, { historyMap, bridges })

const viewMap = {
  chat: ChatBot,
  simulator: Simulator,
  service: CustomerService,
  pdf: ChatPdf
}

const CurrentView = computed(() => viewMap[current.value])

const showHistory = computed(() => HISTORY_MODULES.includes(current.value))

const sidebarSessions = computed(() => historyMap[current.value]?.sessions.value ?? [])
const sidebarActiveId = computed(() => historyMap[current.value]?.activeId.value ?? null)
const sidebarLoading = computed(() => historyMap[current.value]?.loading.value ?? false)

function toggleSidebar() {
  collapsed.value = !collapsed.value
  localStorage.setItem(STORAGE_KEY, collapsed.value ? '1' : '0')
}

function onSelectSession(id) {
  bridges[current.value]?.selectSession?.(id)
}

function onCreateSession() {
  bridges[current.value]?.createSession?.()
}

function onRemoveSession(id) {
  bridges[current.value]?.removeSession?.(id)
}

watch(current, async (mod) => {
  if (HISTORY_MODULES.includes(mod)) {
    await historyMap[mod].loadSessions()
  }
})

onMounted(() => {
  collapsed.value = localStorage.getItem(STORAGE_KEY) === '1'
  historyMap.chat.loadSessions()
})
</script>

<template>
  <div class="layout">
    <aside class="sidebar" :class="{ collapsed }">
      <div class="sidebar-top">
        <div class="brand">
          <span class="brand-icon">S</span>
          <span v-show="!collapsed" class="brand-name">Soil AI</span>
        </div>
        <button class="btn-toggle" :title="collapsed ? '展开' : '收起'" @click="toggleSidebar">
          {{ collapsed ? '›' : '‹' }}
        </button>
      </div>

      <nav class="nav">
        <button
          v-for="mod in modules"
          :key="mod.id"
          class="nav-item"
          :class="{ active: current === mod.id }"
          :title="mod.name"
          @click="current = mod.id"
        >
          <span class="nav-icon">{{ mod.icon }}</span>
          <span v-show="!collapsed" class="nav-text">
            <span class="nav-title">{{ mod.name }}</span>
          </span>
        </button>
      </nav>

      <SessionList
        v-if="showHistory"
        :sessions="sidebarSessions"
        :active-id="sidebarActiveId"
        :loading="sidebarLoading"
        :collapsed="collapsed"
        @select="onSelectSession"
        @create="onCreateSession"
        @remove="onRemoveSession"
      />

      <p v-show="!collapsed" class="sidebar-foot">Spring Boot · DeepSeek</p>
    </aside>

    <component :is="CurrentView" />
  </div>
</template>

<style scoped>
.layout {
  display: flex;
  height: 100%;
}

.sidebar {
  width: 260px;
  flex-shrink: 0;
  background: #f9f9f9;
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  padding: 12px 10px;
  transition: width 0.25s ease;
  overflow: hidden;
}

.sidebar.collapsed {
  width: 64px;
  padding: 12px 8px;
}

.sidebar-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 4px 12px;
  gap: 4px;
  flex-shrink: 0;
}

.sidebar.collapsed .sidebar-top {
  flex-direction: column;
  padding-bottom: 12px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.brand-icon {
  width: 32px;
  height: 32px;
  background: var(--accent);
  color: #fff;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 14px;
  flex-shrink: 0;
}

.brand-name {
  font-weight: 600;
  font-size: 15px;
  white-space: nowrap;
}

.btn-toggle {
  width: 28px;
  height: 28px;
  border: 1px solid var(--border);
  background: var(--surface);
  border-radius: 6px;
  cursor: pointer;
  font-size: 16px;
  line-height: 1;
  color: var(--text-muted);
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: inherit;
}

.btn-toggle:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex-shrink: 0;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--border);
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.15s;
  border: none;
  background: none;
  text-align: left;
  width: 100%;
  font-family: inherit;
}

.sidebar.collapsed .nav-item {
  justify-content: center;
  padding: 8px;
}

.nav-item:hover {
  background: #efefef;
}

.nav-item.active {
  background: #e8e8e8;
}

.nav-icon {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  flex-shrink: 0;
}

.nav-title {
  font-size: 13px;
  font-weight: 500;
  color: var(--text);
  white-space: nowrap;
}

.sidebar-foot {
  font-size: 11px;
  color: var(--text-muted);
  padding: 8px;
  white-space: nowrap;
  flex-shrink: 0;
  margin-top: auto;
}

@media (max-width: 640px) {
  .sidebar {
    width: 100%;
    height: auto;
    max-height: 40vh;
    border-right: none;
    border-bottom: 1px solid var(--border);
  }

  .sidebar.collapsed {
    width: 100%;
    max-height: none;
  }

  .layout {
    flex-direction: column;
  }
}
</style>
