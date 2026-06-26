<script setup>
import ChatPanel from '../components/ChatPanel.vue'
import { useModuleChat } from '../composables/useModuleChat.js'
import { streamChat } from '../api/chat.js'

const {
  messages,
  input,
  loading,
  stop,
  deepThink,
  attachments,
  handleSend,
  handleKeydown,
  headerTitle
} = useModuleChat({
  module: 'chat',
  streamFn: streamChat,
  showToolbar: true
})
</script>

<template>
  <div class="module">
    <header class="module-header">
      <h1>{{ headerTitle }}</h1>
      <span class="status" :class="{ online: !loading }">
        {{ loading ? '生成中…' : '就绪' }}
      </span>
    </header>

    <ChatPanel
      v-model:input="input"
      v-model:deep-think="deepThink"
      v-model:attachments="attachments"
      :messages="messages"
      :loading="loading"
      show-toolbar
      @send="handleSend"
      @stop="stop"
      @keydown="handleKeydown"
    />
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
  padding: 14px 24px;
  border-bottom: 1px solid var(--border);
  background: var(--surface);
  gap: 16px;
}

.module-header h1 {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
  min-width: 0;
}

.status {
  font-size: 12px;
  color: var(--text-muted);
  flex-shrink: 0;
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
</style>
