import { jsonRequest } from './index.js'

/** GET /ai/history/{type} → messageid 字符串数组 */
export function fetchHistoryList(type) {
  return jsonRequest(`/ai/history/${type}`)
}

/** GET /ai/history/{type}/{messageid} → [{ role, content }] */
export function fetchHistoryMessages(type, messageid) {
  return jsonRequest(`/ai/history/${type}/${encodeURIComponent(messageid)}`)
}

export const HISTORY_MODULES = ['chat', 'service', 'pdf']
