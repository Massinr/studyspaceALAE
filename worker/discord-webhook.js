const coursesByDay = [
  'MTU',
  'Comptabilité générale',
  'Microéconomie',
  'Gestion',
  'Mathématiques',
  'Macroéconomie',
  'Droit',
]

const recentRequests = new Map()

function corsHeaders(origin) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin',
  }
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin')
    const allowedOrigins = (env.ALLOWED_ORIGINS || '').split(',').map((value) => value.trim()).filter(Boolean)
    if (!origin || !allowedOrigins.includes(origin)) return new Response('Origin not allowed', { status: 403 })

    const headers = corsHeaders(origin)
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers })
    if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers })
    if (!env.DISCORD_WEBHOOK_URL) return new Response('Discord relay is not configured', { status: 503, headers })

    const now = Date.now()
    const key = `${origin}:${request.headers.get('CF-Connecting-IP') || 'local'}`
    const recent = (recentRequests.get(key) || []).filter((time) => now - time < 60_000)
    if (recent.length >= 5) return new Response('Please wait before sending another Discord message', { status: 429, headers })
    recentRequests.set(key, [...recent, now])

    let payload
    try {
      const body = await request.text()
      if (body.length > 4096) return new Response('Request too large', { status: 413, headers })
      payload = JSON.parse(body)
    } catch { return new Response('Invalid request', { status: 400, headers }) }

    const { type = 'daily', todayDay, tomorrowDay } = payload || {}
    let content
    if (type === 'report' && typeof payload.content === 'string' && payload.content.trim() && payload.content.length <= 1900) {
      content = payload.content.trim()
    } else if (type === 'daily' && Number.isInteger(todayDay) && todayDay >= 0 && todayDay <= 6 && Number.isInteger(tomorrowDay) && tomorrowDay >= 0 && tomorrowDay <= 6) {
      content = `What should we do today? ${coursesByDay[todayDay]}\nWhat should we do tomorrow? ${coursesByDay[tomorrowDay]}`
    } else {
      return new Response('Invalid Discord message', { status: 400, headers })
    }
    const result = await fetch(env.DISCORD_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content, allowed_mentions: { parse: [] } }),
    })
    if (!result.ok) return new Response('Discord could not accept the study plan', { status: 502, headers })
    return Response.json({ ok: true }, { status: 200, headers })
  },
}
