// Pure input validation for the public chatbot endpoint (no external API calls).
export const MAX_BODY = 12_000
export const MAX_MESSAGES = 12
export const MAX_MESSAGE = 2_000

export function validateChatBody(input) {
  const invalid = (status, error) => ({ ok: false, status, error })
  let body
  try {
    const raw = typeof input === 'string' ? input : JSON.stringify(input ?? {})
    if (Buffer.byteLength(raw, 'utf8') > MAX_BODY) {
      return invalid(413, 'La conversación es demasiado larga.')
    }
    body = typeof input === 'string' ? JSON.parse(input) : input
  } catch {
    return invalid(400, 'Formato de conversación no válido.')
  }
  if (!Array.isArray(body?.messages) || body.messages.length < 1 || body.messages.length > MAX_MESSAGES) {
    return invalid(400, 'Formato de conversación no válido.')
  }
  const history = []
  for (const message of body.messages) {
    if (!['user', 'assistant'].includes(message?.role) || typeof message.content !== 'string' || !message.content.trim() || message.content.length > MAX_MESSAGE) {
      return invalid(400, 'Cada mensaje debe tener un rol y hasta 2.000 caracteres.')
    }
    history.push({ role: message.role === 'assistant' ? 'model' : 'user', parts: [{ text: message.content.trim() }] })
  }
  if (history.at(-1).role !== 'user') return invalid(400, 'El último mensaje debe ser tu consulta.')
  return { ok: true, history }
}
