import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

function discordDevProxy(webhookUrl) {
  return {
    name: 'study-space-discord-dev-proxy',
    configureServer(server) {
      server.middlewares.use('/api/daily-plan', async (request, response) => {
        response.setHeader('Content-Type', 'application/json')
        if (request.method !== 'POST') {
          response.statusCode = 405
          response.end(JSON.stringify({ error: 'Method not allowed' }))
          return
        }
        if (!webhookUrl) {
          response.statusCode = 503
          response.end(JSON.stringify({ error: 'Set DISCORD_WEBHOOK_URL in .env.local' }))
          return
        }
        try {
          let body = ''
          for await (const chunk of request) {
            body += chunk
            if (body.length > 4096) throw new Error('Request too large')
          }
          const payload = JSON.parse(body)
          const { type = 'daily', todayDay, tomorrowDay } = payload
          const courses = ['MTU', 'Comptabilité générale', 'Microéconomie', 'Gestion', 'Mathématiques', 'Macroéconomie', 'Droit']
          let content
          if (type === 'report' && typeof payload.content === 'string' && payload.content.trim() && payload.content.length <= 1900) {
            content = payload.content.trim()
          } else if (type === 'daily' && Number.isInteger(todayDay) && todayDay >= 0 && todayDay <= 6 && Number.isInteger(tomorrowDay) && tomorrowDay >= 0 && tomorrowDay <= 6) {
            content = `What should we do today? ${courses[todayDay]}\nWhat should we do tomorrow? ${courses[tomorrowDay]}`
          } else {
            response.statusCode = 400
            response.end(JSON.stringify({ error: 'Invalid Discord message' }))
            return
          }
          const result = await fetch(webhookUrl, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ content, allowed_mentions: { parse: [] } }),
          })
          response.statusCode = result.ok ? 200 : 502
          response.end(JSON.stringify(result.ok ? { ok: true } : { error: 'Discord could not accept the study plan' }))
        } catch {
          response.statusCode = 502
          response.end(JSON.stringify({ error: 'Could not send the study plan' }))
        }
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    base: './',
    plugins: [react(), discordDevProxy(env.DISCORD_WEBHOOK_URL)],
  }
})
