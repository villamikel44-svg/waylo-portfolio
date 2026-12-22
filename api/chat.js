import { GoogleGenerativeAI } from '@google/generative-ai'
import { validateChatBody } from '../server/chat-validation.js'

const WINDOW_MS = 60_000
const MAX_REQUESTS = 12
const buckets = new Map()

function rateLimited(key) {
  const now = Date.now()
  const record = buckets.get(key)
  if (!record || now - record.start >= WINDOW_MS) {
    buckets.set(key, { start: now, count: 1 })
    if (buckets.size > 5000) for (const [id, item] of buckets) if (now - item.start >= WINDOW_MS) buckets.delete(id)
    return false
  }
  record.count += 1
  return record.count > MAX_REQUESTS
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido.' })
  const ip = (req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim()
  if (rateLimited(ip)) return res.status(429).json({ error: 'Has enviado varias consultas seguidas. Espera un minuto y vuelve a intentarlo.' })
  if (!process.env.GEMINI_API_KEY) return res.status(503).json({ error: 'WAYLO AI no está configurado todavía. Contacta con WAYLO para recibir ayuda.' })

  try {
    const validated = validateChatBody(req.body)
    if (!validated.ok) return res.status(validated.status).json({ error: validated.error })
    const { history } = validated
    const client = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)
    const model = client.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-2.5-flash-lite', systemInstruction: 'Eres WAYLO AI, asistente de viajes. Responde en español salvo que te hablen en otro idioma. Ayuda con destinos, ideas de itinerario y dudas generales. Puedes recomendar únicamente destinos del catálogo WAYLO: Marruecos/Marrakech, Japón/Kioto y Patagonia (Argentina y Chile). Los perfiles disponibles en esta versión son demostraciones, no colaboradores reales. Nunca inventes colaboradores, reseñas, precios, disponibilidad, reservas ni servicios confirmados. Aclara que todas las propuestas y contrataciones deben confirmarse con el equipo WAYLO. Invita a consultar con una persona para confirmar servicios.' })
    const chat = model.startChat({ history: history.slice(0, -1) })
    const result = await chat.sendMessage(history.at(-1).parts[0].text)
    const reply = result.response.text()
    return res.status(200).json({ reply })
  } catch {
    // Avoid logging provider error details, chat content, or credentials.
    console.error('WAYLO AI request failed.')
    return res.status(502).json({ error: 'No pudimos obtener una respuesta ahora. Inténtalo de nuevo o contacta con WAYLO.' })
  }
}
