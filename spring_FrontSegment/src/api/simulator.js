import { streamRequest } from './index.js'

/** GET /ai/simulator/chat?prompt= */
export function streamSimulatorChat(prompt, options) {
  return streamRequest(`/ai/simulator/chat?prompt=${encodeURIComponent(prompt)}`, options)
}
