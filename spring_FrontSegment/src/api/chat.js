import { uploadFile, streamRequest } from './index.js'

/** POST /ai/chat/upload/image */
export function uploadChatImage(file, options) {
  return uploadFile('/ai/chat/upload/image', file, options)
}

/** POST /ai/chat/upload/video */
export function uploadChatVideo(file, options) {
  return uploadFile('/ai/chat/upload/video', file, options)
}

/**
 * GET /ai/chat?prompt=&messageid=&deepThink=&links=&videos=&images=
 * messageid 对应后端 ChatMemory.CONVERSATION_ID
 */
export function streamChat(prompt, options, messageId, sendOptions = {}) {
  if (!messageId) {
    throw new Error('缺少会话 ID (messageid)')
  }

  const params = new URLSearchParams({
    prompt,
    messageid: messageId
  })

  if (sendOptions.deepThink) params.set('deepThink', 'true')

  const links = sendOptions.attachments?.filter(a => a.type === 'link').map(a => a.url)
  const videos = sendOptions.attachments?.filter(a => a.type === 'video').map(a => a.url || a.fileId)
  const images = sendOptions.attachments?.filter(a => a.type === 'image').map(a => a.url || a.fileId)

  if (links?.length) params.set('links', links.join(','))
  if (videos?.length) params.set('videos', videos.join(','))
  if (images?.length) params.set('images', images.join(','))

  return streamRequest(`/ai/chat?${params}`, options)
}
