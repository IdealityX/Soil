import { ref, computed } from 'vue'
import { fetchHistoryList, fetchHistoryMessages } from '../api/history.js'

export const WELCOMES = {
  chat: '你好，我是 Soil。有什么可以帮你的？',
  service: '您好，我是智能客服 Soil。您可以咨询订单、物流、退换货等问题。',
  pdf: '请先上传 PDF 文档，然后就可以针对文档内容提问了。'
}

const messageCache = new Map()
const titleCache = new Map()

function cacheKey(module, id) {
  return `${module}:${id}`
}

function makeTitle(messages) {
  const first = messages?.find(m => m.role === 'user')
  if (!first) return '新对话'
  return first.content.replace(/\n/g, ' ').trim() || '新对话'
}

function makeId() {
  return crypto.randomUUID?.()
    || `msg_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
}

function normalizeRole(role) {
  if (!role) return 'assistant'
  const r = String(role).toLowerCase()
  return r === 'user' ? 'user' : 'assistant'
}

function normalizeMessages(list, module) {
  if (!list?.length) {
    return [{ role: 'assistant', content: WELCOMES[module] }]
  }
  return list.map(m => ({
    role: normalizeRole(m.role),
    content: m.content ?? ''
  }))
}

function toSession(module, id) {
  return {
    id,
    title: titleCache.get(cacheKey(module, id)) || `会话 ${id.slice(-8)}`
  }
}

export function useHistorySessions(module) {
  const sessions = ref([])
  const activeId = ref(null)
  const loading = ref(false)
  const error = ref(null)

  const activeSession = computed(() =>
    sessions.value.find(s => s.id === activeId.value)
  )

  function applyTitle(id, messages) {
    const title = makeTitle(messages)
    titleCache.set(cacheKey(module, id), title)
    const session = sessions.value.find(s => s.id === id)
    if (session) session.title = title
  }

  async function loadFromBackend(id) {
    const list = await fetchHistoryMessages(module, id)
    const messages = normalizeMessages(list, module)
    messageCache.set(cacheKey(module, id), messages)
    applyTitle(id, messages)
    return messages
  }

  async function loadSessions() {
    loading.value = true
    error.value = null
    try {
      const ids = await fetchHistoryList(module)
      const idList = Array.isArray(ids) ? ids : []

      const localOnly = sessions.value.filter(s => !idList.includes(s.id))
      sessions.value = [
        ...localOnly,
        ...idList.map(id => toSession(module, id))
      ]

      if (sessions.value.length === 0) {
        await createSession()
      } else if (!activeId.value || !sessions.value.some(s => s.id === activeId.value)) {
        activeId.value = sessions.value[0].id
      }
    } catch (e) {
      error.value = e.message
      if (sessions.value.length === 0) {
        await createSession()
      }
    } finally {
      loading.value = false
    }
  }

  async function createSession() {
    const id = makeId()
    const session = { id, title: '新对话' }
    sessions.value.unshift(session)
    activeId.value = id
    const welcome = [{ role: 'assistant', content: WELCOMES[module] }]
    messageCache.set(cacheKey(module, id), welcome)
    return session
  }

  async function switchSession(id) {
    activeId.value = id
    try {
      return await loadFromBackend(id)
    } catch {
      const key = cacheKey(module, id)
      if (messageCache.has(key)) {
        return messageCache.get(key)
      }
      const welcome = [{ role: 'assistant', content: WELCOMES[module] }]
      messageCache.set(key, welcome)
      return welcome
    }
  }

  async function removeSession(id) {
    if (sessions.value.length <= 1) return false

    const idx = sessions.value.findIndex(s => s.id === id)
    if (idx === -1) return false

    sessions.value.splice(idx, 1)
    messageCache.delete(cacheKey(module, id))
    titleCache.delete(cacheKey(module, id))

    if (activeId.value === id) {
      activeId.value = sessions.value[0]?.id || null
    }
    return true
  }

  function saveMessages(id, messages) {
    messageCache.set(cacheKey(module, id), messages)
    applyTitle(id, messages)
  }

  async function refreshAfterSend(id) {
    try {
      const ids = await fetchHistoryList(module)
      const idList = Array.isArray(ids) ? ids : []
      if (!sessions.value.some(s => s.id === id)) {
        sessions.value.unshift(toSession(module, id))
      }
      return await loadFromBackend(id)
    } catch {
      return null
    }
  }

  return {
    module,
    sessions,
    activeId,
    activeSession,
    loading,
    error,
    loadSessions,
    createSession,
    switchSession,
    removeSession,
    saveMessages,
    refreshAfterSend
  }
}
