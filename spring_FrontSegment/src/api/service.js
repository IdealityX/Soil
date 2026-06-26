import { streamRequest } from './index.js'

/** GET /ai/service/chat?prompt=&messageid= */
export function streamServiceChat(prompt, options, messageId) {
  if (!messageId) throw new Error('缺少会话 ID (messageid)')
  const params = new URLSearchParams({ prompt, messageid: messageId })
  return streamRequest(`/ai/service/chat?${params}`, options)
}
