import { streamRequest, uploadFile } from './index.js'

/** POST /ai/pdf/upload  multipart file */
export function uploadPdf(file, options) {
  return uploadFile('/ai/pdf/upload', file, options)
}

/** GET /ai/pdf/chat?prompt=&fileId=&messageid= */
export function streamPdfChat(prompt, fileId, options, messageId) {
  if (!messageId) throw new Error('缺少会话 ID (messageid)')
  const params = new URLSearchParams({ prompt, fileId, messageid: messageId })
  return streamRequest(`/ai/pdf/chat?${params}`, options)
}
