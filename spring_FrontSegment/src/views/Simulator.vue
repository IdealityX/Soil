<script setup>
import { ref } from 'vue'
import ChatPanel from '../components/ChatPanel.vue'
import { useStreamChat } from '../composables/useStreamChat.js'
import { streamSimulatorChat } from '../api/simulator.js'

const anger = ref(100)
const forgiven = ref(false)

const {
  messages,
  input,
  loading,
  send: baseSend,
  stop,
  onKeydown,
  reset
} = useStreamChat({
  streamFn: streamSimulatorChat,
  welcome: '（她转过头，不想理你）…你又来干嘛？'
})

function send() {
  baseSend()
}

function resetGame() {
  anger.value = 100
  forgiven.value = false
  reset('（她转过头，不想理你）…你又来干嘛？')
}
</script>

<template>
  <div class="module">
    <header class="module-header">
      <div>
        <h1>哄哄模拟器</h1>
        <p class="subtitle">用合适的语气哄哄她，怒气值降到 0 即为成功</p>
      </div>
      <button class="btn-reset" @click="resetGame">重新开始</button>
    </header>

    <div class="anger-bar">
      <div class="anger-label">
        <span>怒气值</span>
        <span class="anger-num">{{ anger }}</span>
      </div>
      <div class="track">
        <div class="fill" :style="{ width: anger + '%' }" />
      </div>
      <p v-if="forgiven" class="success-tip">🎉 哄好了！</p>
    </div>

    <ChatPanel
      v-model:input="input"
      :messages="messages"
      :loading="loading"
      user-label="你"
      bot-label="她"
      placeholder="说点什么哄哄她…"
      @send="send"
      @stop="stop"
      @keydown="onKeydown"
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
  padding: 16px 24px;
  border-bottom: 1px solid var(--border);
  background: var(--surface);
  gap: 16px;
}

.module-header h1 {
  font-size: 15px;
  font-weight: 600;
}

.subtitle {
  font-size: 12px;
  color: var(--text-muted);
  margin-top: 4px;
}

.btn-reset {
  border: 1px solid var(--border);
  background: var(--surface);
  border-radius: 8px;
  padding: 6px 14px;
  font-size: 12px;
  cursor: pointer;
  flex-shrink: 0;
}

.btn-reset:hover {
  background: var(--bg);
}

.anger-bar {
  padding: 16px 24px;
  background: #fff5f5;
  border-bottom: 1px solid #fecaca;
}

.anger-label {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  margin-bottom: 8px;
  color: #991b1b;
}

.anger-num {
  font-weight: 600;
}

.track {
  height: 8px;
  background: #fee2e2;
  border-radius: 4px;
  overflow: hidden;
}

.fill {
  height: 100%;
  background: linear-gradient(90deg, #f87171, #ef4444);
  border-radius: 4px;
  transition: width 0.3s;
}

.success-tip {
  margin-top: 8px;
  font-size: 13px;
  color: var(--accent);
}
</style>
