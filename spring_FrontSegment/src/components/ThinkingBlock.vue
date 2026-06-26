<script setup>
defineProps({
  thinking: { type: String, default: '' },
  streaming: { type: Boolean, default: false }
})

const expanded = defineModel('expanded', { type: Boolean, default: true })
</script>

<template>
  <div class="thinking-block" :class="{ streaming }">
    <button class="thinking-head" @click="expanded = !expanded">
      <svg class="icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v6l4 2" />
      </svg>
      <span class="label">深度思考</span>
      <span v-if="streaming" class="dots"><i /><i /><i /></span>
      <svg
        class="chevron"
        :class="{ open: expanded }"
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
      >
        <path d="M6 9l6 6 6-6" />
      </svg>
    </button>
    <div v-show="expanded" class="thinking-body">
      <p class="thinking-text">{{ thinking || (streaming ? '正在深度思考…' : '') }}<span v-if="streaming && thinking" class="cursor">▍</span></p>
    </div>
  </div>
</template>

<style scoped>
.thinking-block {
  margin-bottom: 12px;
  border: 1px solid #e8e8e8;
  border-radius: 10px;
  background: #fafafa;
  overflow: hidden;
}

.thinking-block.streaming {
  border-color: #c4b5fd;
  background: #faf5ff;
}

.thinking-head {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 10px 14px;
  border: none;
  background: none;
  cursor: pointer;
  font-family: inherit;
  text-align: left;
}

.thinking-head:hover {
  background: rgba(0, 0, 0, 0.02);
}

.icon {
  color: #7c3aed;
  flex-shrink: 0;
}

.label {
  font-size: 13px;
  font-weight: 500;
  color: #5b21b6;
}

.dots {
  display: flex;
  gap: 3px;
  margin-left: 4px;
}

.dots i {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #7c3aed;
  animation: bounce 1.2s infinite;
}

.dots i:nth-child(2) { animation-delay: 0.15s; }
.dots i:nth-child(3) { animation-delay: 0.3s; }

@keyframes bounce {
  0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
  30% { transform: translateY(-4px); opacity: 1; }
}

.chevron {
  margin-left: auto;
  color: var(--text-muted);
  transition: transform 0.2s;
}

.chevron.open {
  transform: rotate(180deg);
}

.thinking-body {
  padding: 0 14px 12px;
  border-top: 1px solid #eee;
}

.thinking-text {
  font-size: 13px;
  line-height: 1.7;
  color: #6b7280;
  white-space: pre-wrap;
  word-break: break-word;
  padding-top: 10px;
}

.cursor {
  animation: blink 1s step-end infinite;
  color: #7c3aed;
}

@keyframes blink {
  50% { opacity: 0; }
}
</style>
