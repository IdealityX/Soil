<script setup>
import { ref, watch, nextTick } from 'vue'
import MarkdownContent from './MarkdownContent.vue'
import ThinkingBlock from './ThinkingBlock.vue'
import ChatInput from './ChatInput.vue'

const props = defineProps({
  messages: { type: Array, required: true },
  input: { type: String, required: true },
  loading: { type: Boolean, default: false },
  placeholder: { type: String, default: '输入消息，Enter 发送…' },
  userLabel: { type: String, default: '你' },
  botLabel: { type: String, default: 'S' },
  disabled: { type: Boolean, default: false },
  showToolbar: { type: Boolean, default: false },
  deepThink: { type: Boolean, default: false },
  attachments: { type: Array, default: () => [] }
})

const emit = defineEmits([
  'update:input',
  'update:deepThink',
  'update:attachments',
  'send',
  'stop',
  'keydown'
])

const chatBody = ref(null)

async function scrollToBottom() {
  await nextTick()
  if (chatBody.value) {
    chatBody.value.scrollTop = chatBody.value.scrollHeight
  }
}

watch(() => [props.messages, props.loading], scrollToBottom, { deep: true })
</script>

<template>
  <div class="chat-panel">
    <div ref="chatBody" class="chat-body">
      <div
        v-for="(msg, i) in messages"
        :key="i"
        class="message"
        :class="msg.role"
      >
        <div class="avatar">{{ msg.role === 'user' ? userLabel : botLabel }}</div>
        <div class="bubble">
          <!-- 用户附件 -->
          <div v-if="msg.role === 'user' && msg.attachments?.length" class="user-attachments">
            <template v-for="(a, j) in msg.attachments" :key="j">
              <img v-if="a.type === 'image'" :src="a.url" class="user-img" alt="" />
              <a v-else-if="a.type === 'link'" :href="a.url" target="_blank" class="user-link">🔗 {{ a.name }}</a>
              <span v-else-if="a.type === 'video'" class="user-video">🎬 {{ a.name }}</span>
            </template>
          </div>

          <!-- AI 深度思考 -->
          <ThinkingBlock
            v-if="msg.role === 'assistant' && (msg.thinking || (loading && i === messages.length - 1 && deepThink))"
            v-model:expanded="msg.thinkingExpanded"
            :thinking="msg.thinking || ''"
            :streaming="loading && i === messages.length - 1 && !msg.content"
          />

          <MarkdownContent
            v-if="msg.role === 'assistant' && msg.content"
            :content="msg.content"
            :streaming="loading && i === messages.length - 1"
          />
          <p v-else-if="msg.role === 'user' && msg.content" class="content">{{ msg.content }}</p>
        </div>
      </div>
    </div>

    <footer class="chat-footer">
      <ChatInput
        v-if="showToolbar"
        :input="input"
        :loading="loading"
        :disabled="disabled"
        :deep-think="deepThink"
        :attachments="attachments"
        :placeholder="placeholder"
        @update:input="$emit('update:input', $event)"
        @update:deep-think="$emit('update:deepThink', $event)"
        @update:attachments="$emit('update:attachments', $event)"
        @send="$emit('send')"
        @stop="$emit('stop')"
        @keydown="$emit('keydown', $event)"
      />
      <div v-else class="input-wrap">
        <textarea
          :value="input"
          :placeholder="placeholder"
          :disabled="loading || disabled"
          rows="1"
          @input="$emit('update:input', $event.target.value)"
          @keydown="$emit('keydown', $event)"
        />
        <button v-if="loading" class="btn btn-stop" @click="$emit('stop')">停止</button>
        <button
          v-else
          class="btn btn-send"
          :disabled="!input.trim() || disabled"
          @click="$emit('send')"
        >
          发送
        </button>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.chat-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.chat-body {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.message {
  display: flex;
  gap: 12px;
  max-width: 720px;
}

.message.assistant {
  max-width: min(860px, 100%);
  width: 100%;
}

.message.user {
  flex-direction: row-reverse;
  align-self: flex-end;
}

.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 600;
}

.message.user .avatar {
  background: var(--user-bg);
  color: #fff;
}

.message.assistant .avatar {
  background: var(--bot-bg);
  color: var(--text);
}

.bubble {
  padding: 12px 16px;
  border-radius: 12px;
  line-height: 1.6;
  font-size: 14px;
}

.message.user .bubble {
  background: var(--user-bg);
  color: #fff;
  border-bottom-right-radius: 4px;
}

.message.user .content {
  white-space: pre-wrap;
  word-break: break-word;
}

.user-attachments {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 8px;
}

.user-img {
  max-width: 160px;
  max-height: 120px;
  border-radius: 8px;
  object-fit: cover;
}

.user-link,
.user-video {
  font-size: 12px;
  opacity: 0.9;
  word-break: break-all;
}

.user-link {
  color: #fff;
  text-decoration: underline;
}

.message.assistant .bubble {
  background: var(--surface);
  border: 1px solid var(--border);
  border-bottom-left-radius: 4px;
  padding: 16px 20px;
  flex: 1;
  min-width: 0;
}

.chat-footer {
  padding: 16px 24px 24px;
  background: var(--surface);
  border-top: 1px solid var(--border);
}

.input-wrap {
  display: flex;
  gap: 10px;
  align-items: flex-end;
  max-width: 720px;
  margin: 0 auto;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 8px 8px 8px 16px;
}

textarea {
  flex: 1;
  border: none;
  background: transparent;
  resize: none;
  font-family: inherit;
  font-size: 14px;
  line-height: 1.5;
  padding: 6px 0;
  outline: none;
  max-height: 120px;
  color: var(--text);
}

.btn {
  border: none;
  border-radius: 8px;
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  flex-shrink: 0;
}

.btn-send {
  background: var(--accent);
  color: #fff;
}

.btn-send:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.btn-stop {
  background: #ef4444;
  color: #fff;
}
</style>
