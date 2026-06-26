<script setup>
import { ref, computed } from 'vue'
import ChatPanel from '../components/ChatPanel.vue'
import { useModuleChat } from '../composables/useModuleChat.js'
import { uploadPdf, streamPdfChat } from '../api/pdf.js'

const file = ref(null)
const fileId = ref('')
const uploading = ref(false)
const uploadError = ref('')

const hasFile = computed(() => !!fileId.value)

const {
  messages,
  input,
  loading,
  stop,
  setMessages,
  handleSend: baseHandleSend,
  handleKeydown,
  headerTitle,
  welcome
} = useModuleChat({
  module: 'pdf',
  streamFn: (prompt, opts, messageId) => streamPdfChat(prompt, fileId.value, opts, messageId)
})

async function onFileChange(e) {
  const selected = e.target.files?.[0]
  if (!selected) return

  if (selected.type !== 'application/pdf') {
    uploadError.value = '仅支持 PDF 文件'
    return
  }

  file.value = selected
  uploading.value = true
  uploadError.value = ''

  try {
    const res = await uploadPdf(selected)
    fileId.value = res.fileId || res.id || ''
    setMessages([{ role: 'assistant', content: '文档已上传，可以开始提问了。' }])
  } catch (err) {
    uploadError.value = err.message
    file.value = null
    fileId.value = ''
  } finally {
    uploading.value = false
    e.target.value = ''
  }
}

function handleSend() {
  if (!hasFile.value) {
    uploadError.value = '请先上传 PDF 文档'
    return
  }
  baseHandleSend({ fileId: fileId.value })
}

function handleKeydownLocal(e) {
  handleKeydown(e, handleSend)
}

function clearFile() {
  file.value = null
  fileId.value = ''
  uploadError.value = ''
  setMessages([{ role: 'assistant', content: welcome }])
}
</script>

<template>
  <div class="module">
    <header class="module-header">
      <div>
        <h1>{{ headerTitle }}</h1>
        <p class="subtitle">上传 PDF，基于文档内容进行问答</p>
      </div>
    </header>

    <div class="upload-bar">
      <label class="upload-btn" :class="{ disabled: uploading }">
        <input type="file" accept=".pdf,application/pdf" :disabled="uploading" @change="onFileChange" />
        {{ uploading ? '上传中…' : '选择 PDF' }}
      </label>

      <div v-if="file" class="file-info">
        <span class="file-name">{{ file.name }}</span>
        <button class="btn-clear" @click="clearFile">移除</button>
      </div>

      <p v-if="uploadError" class="error">{{ uploadError }}</p>
    </div>

    <ChatPanel
      v-model:input="input"
      :messages="messages"
      :loading="loading"
      :disabled="!hasFile"
      bot-label="AI"
      placeholder="针对文档提问…"
      @send="handleSend"
      @stop="stop"
      @keydown="handleKeydownLocal"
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

.upload-bar {
  padding: 16px 24px;
  background: var(--surface);
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.upload-btn {
  display: inline-flex;
  align-items: center;
  padding: 8px 16px;
  background: var(--accent);
  color: #fff;
  border-radius: 8px;
  font-size: 13px;
  cursor: pointer;
}

.upload-btn.disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.upload-btn input {
  display: none;
}

.file-info {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 6px 12px;
}

.file-name {
  font-size: 13px;
  max-width: 240px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.btn-clear {
  border: none;
  background: none;
  color: #ef4444;
  font-size: 12px;
  cursor: pointer;
}

.error {
  font-size: 12px;
  color: #ef4444;
  width: 100%;
}
</style>
