<script setup>
import { ref } from 'vue'
import { uploadChatImage, uploadChatVideo } from '../api/chat.js'

const props = defineProps({
  input: { type: String, required: true },
  loading: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  deepThink: { type: Boolean, default: false },
  attachments: { type: Array, default: () => [] },
  placeholder: { type: String, default: '输入消息，Enter 发送…' }
})

const emit = defineEmits([
  'update:input',
  'update:deepThink',
  'update:attachments',
  'send',
  'stop',
  'keydown'
])

const showLinkModal = ref(false)
const linkUrl = ref('')
const imageInput = ref(null)
const videoInput = ref(null)
const videoLinkModal = ref(false)
const videoUrl = ref('')
const uploading = ref(false)

function removeAttachment(index) {
  const next = [...props.attachments]
  next.splice(index, 1)
  emit('update:attachments', next)
}

function confirmLink() {
  const url = linkUrl.value.trim()
  if (!url) return
  emit('update:attachments', [...props.attachments, { type: 'link', url, name: url }])
  linkUrl.value = ''
  showLinkModal.value = false
}

function confirmVideoLink() {
  const url = videoUrl.value.trim()
  if (!url) return
  emit('update:attachments', [...props.attachments, { type: 'video', url, name: url }])
  videoUrl.value = ''
  videoLinkModal.value = false
}

async function onImageSelect(e) {
  const file = e.target.files?.[0]
  if (!file) return
  e.target.value = ''

  uploading.value = true
  try {
    const res = await uploadChatImage(file)
    emit('update:attachments', [...props.attachments, {
      type: 'image',
      name: file.name,
      url: res.url || URL.createObjectURL(file),
      fileId: res.fileId || res.id
    }])
  } catch {
    emit('update:attachments', [...props.attachments, {
      type: 'image',
      name: file.name,
      url: URL.createObjectURL(file),
      local: true
    }])
  } finally {
    uploading.value = false
  }
}

async function onVideoSelect(e) {
  const file = e.target.files?.[0]
  if (!file) return
  e.target.value = ''

  uploading.value = true
  try {
    const res = await uploadChatVideo(file)
    emit('update:attachments', [...props.attachments, {
      type: 'video',
      name: file.name,
      url: res.url || URL.createObjectURL(file),
      fileId: res.fileId || res.id
    }])
  } catch {
    emit('update:attachments', [...props.attachments, {
      type: 'video',
      name: file.name,
      url: URL.createObjectURL(file),
      local: true
    }])
  } finally {
    uploading.value = false
  }
}

const canSend = () => props.input.trim() || props.attachments.length
</script>

<template>
  <div class="chat-input">
    <div v-if="attachments.length" class="attach-preview">
      <div v-for="(a, i) in attachments" :key="i" class="attach-chip">
        <img v-if="a.type === 'image'" :src="a.url" class="chip-img" alt="" />
        <span v-else class="chip-icon">{{ a.type === 'link' ? '🔗' : '🎬' }}</span>
        <span class="chip-name">{{ a.name }}</span>
        <button class="chip-del" @click="removeAttachment(i)">×</button>
      </div>
    </div>

    <div class="input-box" :class="{ focused: false }">
      <textarea
        :value="input"
        :placeholder="placeholder"
        :disabled="loading || disabled || uploading"
        rows="1"
        @input="$emit('update:input', $event.target.value)"
        @keydown="$emit('keydown', $event)"
      />

      <div class="input-toolbar">
        <div class="toolbar-left">
          <button class="tool-btn" title="添加链接" :disabled="loading || disabled" @click="showLinkModal = true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
            </svg>
            <span>链接</span>
          </button>

          <button class="tool-btn" title="添加视频" :disabled="loading || disabled" @click="videoLinkModal = true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <polygon points="23 7 16 12 23 17 23 7" />
              <rect x="1" y="5" width="15" height="14" rx="2" />
            </svg>
            <span>视频</span>
          </button>
          <button class="tool-btn" title="上传视频文件" :disabled="loading || disabled" @click="videoInput?.click()">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          </button>

          <button class="tool-btn" title="添加图片" :disabled="loading || disabled" @click="imageInput?.click()">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
            <span>图片</span>
          </button>

          <input ref="imageInput" type="file" accept="image/*" hidden @change="onImageSelect" />
          <input ref="videoInput" type="file" accept="video/*" hidden @change="onVideoSelect" />

          <div class="divider" />

          <button
            class="think-toggle"
            :class="{ active: deepThink }"
            :disabled="loading || disabled"
            title="开启后 AI 会先深度分析再回答"
            @click="$emit('update:deepThink', !deepThink)"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path d="M12 2a7 7 0 0 1 7 7c0 2.38-1.19 4.47-3 5.74V17a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2v-2.26C6.19 13.47 5 11.38 5 9a7 7 0 0 1 7-7z" />
              <line x1="9" y1="21" x2="15" y2="21" />
            </svg>
            <span>深度思考</span>
          </button>
        </div>

        <div class="toolbar-right">
          <button v-if="loading" class="btn btn-stop" @click="$emit('stop')">停止</button>
          <button
            v-else
            class="btn btn-send"
            :disabled="!canSend() || disabled || uploading"
            @click="$emit('send')"
          >
            发送
          </button>
        </div>
      </div>
    </div>

    <!-- 链接弹窗 -->
    <div v-if="showLinkModal" class="modal-mask" @click.self="showLinkModal = false">
      <div class="modal">
        <h3>添加链接</h3>
        <input v-model="linkUrl" type="url" placeholder="https://..." @keydown.enter="confirmLink" />
        <div class="modal-actions">
          <button class="btn-cancel" @click="showLinkModal = false">取消</button>
          <button class="btn-ok" @click="confirmLink">添加</button>
        </div>
      </div>
    </div>

    <!-- 视频链接弹窗 -->
    <div v-if="videoLinkModal" class="modal-mask" @click.self="videoLinkModal = false">
      <div class="modal">
        <h3>添加视频链接</h3>
        <input v-model="videoUrl" type="url" placeholder="视频 URL..." @keydown.enter="confirmVideoLink" />
        <div class="modal-actions">
          <button class="btn-cancel" @click="videoLinkModal = false">取消</button>
          <button class="btn-ok" @click="confirmVideoLink">添加</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.chat-input {
  max-width: 820px;
  margin: 0 auto;
  width: 100%;
}

.attach-preview {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 8px;
}

.attach-chip {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px 4px 4px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 8px;
  max-width: 200px;
}

.chip-img {
  width: 28px;
  height: 28px;
  object-fit: cover;
  border-radius: 4px;
}

.chip-icon {
  font-size: 14px;
  padding: 0 4px;
}

.chip-name {
  font-size: 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
  min-width: 0;
}

.chip-del {
  border: none;
  background: none;
  color: var(--text-muted);
  cursor: pointer;
  font-size: 14px;
  padding: 0 2px;
}

.chip-del:hover {
  color: #ef4444;
}

.input-box {
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 16px;
  overflow: hidden;
  transition: border-color 0.15s, box-shadow 0.15s;
}

.input-box:focus-within {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px rgba(16, 163, 127, 0.08);
}

textarea {
  width: 100%;
  border: none;
  background: transparent;
  resize: none;
  font-family: inherit;
  font-size: 14px;
  line-height: 1.6;
  padding: 14px 16px 8px;
  outline: none;
  max-height: 160px;
  color: var(--text);
  display: block;
}

.input-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 10px 10px;
  gap: 8px;
}

.toolbar-left {
  display: flex;
  align-items: center;
  gap: 2px;
  flex-wrap: wrap;
  min-width: 0;
}

.tool-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px 10px;
  border: none;
  background: none;
  border-radius: 8px;
  font-size: 12px;
  color: var(--text-muted);
  cursor: pointer;
  font-family: inherit;
  transition: background 0.12s, color 0.12s;
}

.tool-btn:hover:not(:disabled) {
  background: #eee;
  color: var(--text);
}

.tool-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.divider {
  width: 1px;
  height: 20px;
  background: var(--border);
  margin: 0 4px;
}

.think-toggle {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 12px;
  border: 1px solid var(--border);
  border-radius: 20px;
  background: var(--surface);
  font-size: 12px;
  color: var(--text-muted);
  cursor: pointer;
  font-family: inherit;
  transition: all 0.15s;
}

.think-toggle:hover:not(:disabled) {
  border-color: #7c3aed;
  color: #7c3aed;
}

.think-toggle.active {
  background: #f5f3ff;
  border-color: #7c3aed;
  color: #5b21b6;
}

.toolbar-right {
  flex-shrink: 0;
}

.btn {
  border: none;
  border-radius: 10px;
  padding: 8px 18px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  font-family: inherit;
}

.btn-send {
  background: var(--accent);
  color: #fff;
}

.btn-send:hover:not(:disabled) {
  background: var(--accent-hover);
}

.btn-send:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.btn-stop {
  background: #ef4444;
  color: #fff;
}

.modal-mask {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.modal {
  background: var(--surface);
  border-radius: 12px;
  padding: 20px;
  width: 360px;
  max-width: 90vw;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.12);
}

.modal h3 {
  font-size: 15px;
  margin-bottom: 12px;
}

.modal input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  font-family: inherit;
}

.modal input:focus {
  border-color: var(--accent);
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 16px;
}

.btn-cancel {
  padding: 8px 16px;
  border: 1px solid var(--border);
  background: var(--surface);
  border-radius: 8px;
  cursor: pointer;
  font-family: inherit;
}

.btn-ok {
  padding: 8px 16px;
  border: none;
  background: var(--accent);
  color: #fff;
  border-radius: 8px;
  cursor: pointer;
  font-family: inherit;
}
</style>
