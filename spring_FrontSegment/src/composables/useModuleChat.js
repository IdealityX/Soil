import { inject, onMounted, watch, computed, ref } from 'vue'
import { useStreamChat } from './useStreamChat.js'
import { WELCOMES } from './useHistorySessions.js'
import { HISTORY_SESSION_KEY } from '../keys.js'

export function useModuleChat({ module, streamFn, showToolbar = false }) {
  const { historyMap, bridges } = inject(HISTORY_SESSION_KEY)
  const history = historyMap[module]
  const welcome = WELCOMES[module]

  const {
    sessions,
    activeId,
    loadSessions,
    createSession,
    switchSession,
    removeSession,
    saveMessages,
    refreshAfterSend
  } = history

  const {
    messages,
    input,
    loading,
    send: baseSend,
    stop,
    setMessages
  } = useStreamChat({ streamFn, welcome })

  const deepThink = ref(false)
  const attachments = ref([])

  async function handleSelect(id) {
    if (loading.value) stop()
    const msgs = await switchSession(id)
    setMessages(msgs)
  }

  async function handleCreate() {
    if (loading.value) stop()
    await createSession()
    setMessages([{ role: 'assistant', content: welcome }])
  }

  async function handleRemove(id) {
    if (loading.value) stop()
    const ok = await removeSession(id)
    if (ok && activeId.value) {
      setMessages(await switchSession(activeId.value))
    }
  }

  async function handleSend(extraOptions = {}) {
    const id = activeId.value
    if (!id) return
    const sendOptions = {
      deepThink: deepThink.value,
      attachments: attachments.value,
      ...extraOptions
    }
    const result = await baseSend(id, sendOptions)
    if (result) {
      saveMessages(id, result)
      const synced = await refreshAfterSend(id)
      if (synced) setMessages(synced)
    }
    attachments.value = []
  }

  function handleKeydown(e, sendFn = handleSend) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendFn()
    }
  }

  const headerTitle = computed(() => {
    const s = sessions.value.find(item => item.id === activeId.value)
    return s?.title || '新对话'
  })

  bridges[module].selectSession = handleSelect
  bridges[module].createSession = handleCreate
  bridges[module].removeSession = handleRemove

  onMounted(async () => {
    await loadSessions()
    if (activeId.value) {
      setMessages(await switchSession(activeId.value))
    }
  })

  return {
    sessions,
    activeId,
    messages,
    input,
    loading,
    stop,
    setMessages,
    deepThink,
    attachments,
    handleSend,
    handleKeydown,
    headerTitle,
    welcome
  }
}
