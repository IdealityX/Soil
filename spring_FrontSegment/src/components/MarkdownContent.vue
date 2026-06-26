<script setup>
import { computed } from 'vue'
import { renderMarkdown } from '../utils/markdown.js'

const props = defineProps({
  content: { type: String, default: '' },
  streaming: { type: Boolean, default: false }
})

const html = computed(() => renderMarkdown(props.content))
</script>

<template>
  <div class="markdown-body">
    <div v-html="html" />
    <span v-if="streaming" class="md-cursor">▍</span>
  </div>
</template>

<style scoped>
.markdown-body {
  word-break: break-word;
}

.md-cursor {
  animation: blink 1s step-end infinite;
  color: var(--accent);
  font-weight: 400;
}

@keyframes blink {
  50% { opacity: 0; }
}
</style>
