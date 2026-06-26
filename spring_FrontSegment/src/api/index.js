const API_BASE = import.meta.env.VITE_API_BASE || ''

export async function streamRequest(path, { onChunk, signal, method = 'GET', body } = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    body,
    signal,
    headers: body instanceof FormData ? undefined : body ? { 'Content-Type': 'application/json' } : undefined
  })

  if (!response.ok) {
    throw new Error(`请求失败 (${response.status})`)
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder('utf-8')

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    onChunk(decoder.decode(value, { stream: true }))
  }
}

export async function jsonRequest(path, { method = 'GET', body, signal } = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    body: body ? JSON.stringify(body) : undefined,
    signal,
    headers: body ? { 'Content-Type': 'application/json' } : undefined
  })

  if (!response.ok) {
    throw new Error(`请求失败 (${response.status})`)
  }

  return response.json()
}

export async function uploadFile(path, file, { signal } = {}) {
  const form = new FormData()
  form.append('file', file)

  const response = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    body: form,
    signal
  })

  if (!response.ok) {
    throw new Error(`上传失败 (${response.status})`)
  }

  return response.json()
}
