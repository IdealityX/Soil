import { ref, nextTick } from 'vue'
import { ThinkStreamParser } from '../utils/thinkParser.js'

export function useStreamChat({ streamFn, welcome }) {
  const messages = ref([{ role: 'assistant', content: welcome }])
  const input = ref('')
  const loading = ref(false)
  const chatBody = ref(null)
  const abortController = ref(null)

  async function scrollToBottom() {
    await nextTick()
    if (chatBody.value) {
      chatBody.value.scrollTop = chatBody.value.scrollHeight
    }
  }

  async function send(messageId, sendOptions = {}) {
    const text = input.value.trim()
    const attachments = sendOptions.attachments || []
    if ((!text && !attachments.length) || loading.value) return
    if (!messageId) return

    messages.value.push({
      role: 'user',
      content: text,
      attachments: attachments.length ? [...attachments] : undefined
    })
    input.value = ''
    loading.value = true

    const botMsg = {
      role: 'assistant',
      content: '',
      thinking: '',
      thinkingExpanded: true
    }
    messages.value.push(botMsg)
    await scrollToBottom()

    abortController.value = new AbortController()
    const useThink = sendOptions.deepThink
    const parser = useThink ? new ThinkStreamParser() : null

    try {
      await streamFn(text, {
        signal: abortController.value.signal,
        onChunk(chunk) {
          if (parser) {
            const { thinking, content } = parser.feed(chunk)
            botMsg.thinking = thinking
            botMsg.content = content
          } else {
            botMsg.content += chunk
          }
          scrollToBottom()
        }
      }, messageId, sendOptions)
    } catch (err) {
      if (err.name !== 'AbortError') {
        botMsg.content = botMsg.content || `出错了：${err.message}`
      }
    } finally {
      loading.value = false
      botMsg.thinkingExpanded = false
      abortController.value = null
      await scrollToBottom()
    }

    return messages.value
  }

  function stop() {
    abortController.value?.abort()
    loading.value = false
  }

  function onKeydown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  function reset(newWelcome = welcome) {
    messages.value = [{ role: 'assistant', content: newWelcome }]
    input.value = ''
    stop()
  }

  function setMessages(list) {
    messages.value = list?.length ? list : [{ role: 'assistant', content: welcome }]
    input.value = ''
    stop()
  }

  return {
    messages,
    input,
    loading,
    chatBody,
    scrollToBottom,
    send,
    stop,
    onKeydown,
    reset,
    setMessages
  }
}
