<script setup>
import { ref } from 'vue'
import ChatPanel from '../components/ChatPanel.vue'
import { useModuleChat } from '../composables/useModuleChat.js'
import { streamServiceChat } from '../api/service.js'

const toolLogs = ref([])

const {
  messages,
  input,
  loading,
  stop,
  handleSend,
  handleKeydown,
  headerTitle
} = useModuleChat({
  module: 'service',
  streamFn: streamServiceChat
})

const quickQuestions = [
  '查询我的订单状态',
  '如何申请退换货？',
  '物流多久能到？'
]

function askQuick(q) {
  input.value = q
  handleSend()
}
</script>

<template>
  <div class="module">
    <header class="module-header">
      <div>
        <h1>{{ headerTitle }}</h1>
        <p class="subtitle">支持 Function Calling，可调用后端工具函数</p>
      </div>
      <span class="status online">在线</span>
    </header>

    <div class="quick-bar">
      <span class="quick-label">快捷提问</span>
      <button
        v-for="q in quickQuestions"
        :key="q"
        class="quick-btn"
        :disabled="loading"
        @click="askQuick(q)"
      >
        {{ q }}
      </button>
    </div>

    <div class="main-area">
      <ChatPanel
        v-model:input="input"
        :messages="messages"
        :loading="loading"
        bot-label="客服"
        placeholder="描述您的问题…"
        @send="handleSend"
        @stop="stop"
        @keydown="handleKeydown"
      />

      <aside class="tool-panel">
        <h3>工具调用</h3>
        <p class="tool-hint">后端返回 function call 结果后将在此展示</p>
        <div v-if="toolLogs.length === 0" class="tool-empty">
          暂无调用记录
        </div>
        <div v-for="(log, i) in toolLogs" :key="i" class="tool-item">
          <span class="tool-name">{{ log.name }}</span>
          <pre>{{ log.result }}</pre>
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.module {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.module-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 24px;
  border-bottom: 1px solid var(--border);
  background: var(--surface);
}

.module-header h1 {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.subtitle {
  font-size: 12px;
  color: var(--text-muted);
  margin-top: 4px;
}

.status {
  font-size: 12px;
  color: var(--text-muted);
}

.status.online::before {
  content: '';
  display: inline-block;
  width: 6px;
  height: 6px;
  background: var(--accent);
  border-radius: 50%;
  margin-right: 6px;
}

.quick-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: var(--surface);
  border-bottom: 1px solid var(--border);
  flex-wrap: wrap;
}

.quick-label {
  font-size: 12px;
  color: var(--text-muted);
}

.quick-btn {
  border: 1px solid var(--border);
  background: var(--bg);
  border-radius: 16px;
  padding: 4px 12px;
  font-size: 12px;
  cursor: pointer;
}

.quick-btn:hover:not(:disabled) {
  border-color: var(--accent);
  color: var(--accent);
}

.quick-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.main-area {
  flex: 1;
  display: flex;
  min-height: 0;
}

.main-area :deep(.chat-panel) {
  flex: 1;
}

.tool-panel {
  width: 260px;
  flex-shrink: 0;
  border-left: 1px solid var(--border);
  background: var(--surface);
  padding: 16px;
  overflow-y: auto;
}

.tool-panel h3 {
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 8px;
}

.tool-hint {
  font-size: 11px;
  color: var(--text-muted);
  margin-bottom: 12px;
}

.tool-empty {
  font-size: 12px;
  color: var(--text-muted);
  text-align: center;
  padding: 24px 0;
}

.tool-item {
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 10px;
  margin-bottom: 8px;
}

.tool-name {
  font-size: 11px;
  font-weight: 600;
  color: var(--accent);
}

.tool-item pre {
  font-size: 11px;
  margin-top: 6px;
  white-space: pre-wrap;
  word-break: break-all;
  color: var(--text-muted);
}

@media (max-width: 768px) {
  .tool-panel {
    display: none;
  }
}
</style>
