<script setup>
defineProps({
  sessions: { type: Array, required: true },
  activeId: { type: String, default: null },
  loading: { type: Boolean, default: false },
  collapsed: { type: Boolean, default: false }
})

defineEmits(['select', 'create', 'remove'])
</script>

<template>
  <div class="session-list-wrap">
    <button
      class="btn-new"
      :title="collapsed ? '新对话' : undefined"
      :disabled="loading"
      @click="$emit('create')"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M12 5v14M5 12h14" />
      </svg>
      <span v-show="!collapsed">新对话</span>
    </button>

    <div v-show="!collapsed" class="session-label">历史对话</div>

    <div v-show="!collapsed" class="session-list">
      <div
        v-for="s in sessions"
        :key="s.id"
        class="session-item"
        :class="{ active: s.id === activeId }"
        :title="s.title || '新对话'"
        @click="$emit('select', s.id)"
      >
        <svg class="session-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
        <span class="session-title">{{ s.title || '新对话' }}</span>
        <button
          class="btn-del"
          title="删除"
          @click.stop="$emit('remove', s.id)"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <p v-if="sessions.length === 0 && !loading" class="empty">暂无对话</p>
    </div>
  </div>
</template>

<style scoped>
.session-list-wrap {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  margin-top: 8px;
}

.btn-new {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 100%;
  padding: 10px 12px;
  margin-bottom: 12px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--surface);
  color: var(--text);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  font-family: inherit;
  flex-shrink: 0;
  transition: background 0.15s, border-color 0.15s;
}

.btn-new:hover:not(:disabled) {
  background: var(--bg);
  border-color: #ccc;
}

.btn-new:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.session-label {
  font-size: 11px;
  font-weight: 500;
  color: var(--text-muted);
  padding: 0 8px 8px;
  flex-shrink: 0;
}

.session-list {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding-right: 2px;
  scrollbar-width: thin;
}

.session-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 10px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.12s;
  position: relative;
  min-width: 0;
}

.session-item:hover {
  background: var(--bg);
}

.session-item.active {
  background: #ecfdf5;
}

.session-icon {
  flex-shrink: 0;
  color: var(--text-muted);
  opacity: 0.7;
}

.session-item.active .session-icon {
  color: var(--accent);
  opacity: 1;
}

.session-title {
  flex: 1;
  font-size: 13px;
  color: var(--text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
  line-height: 1.4;
}

.btn-del {
  display: none;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border: none;
  background: none;
  border-radius: 4px;
  color: var(--text-muted);
  cursor: pointer;
  flex-shrink: 0;
  padding: 0;
}

.session-item:hover .btn-del {
  display: flex;
}

.btn-del:hover {
  background: #fee2e2;
  color: #ef4444;
}

.empty {
  font-size: 12px;
  color: var(--text-muted);
  text-align: center;
  padding: 24px 8px;
}
</style>
