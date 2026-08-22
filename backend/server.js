import express from 'express'
import { env } from './config/env.js'
import { checkDatabaseConnection } from './config/db.js'

const app = express()

app.use(express.json())

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' })
})

app.get('/api/health/db', async (_request, response) => {
  try {
    await checkDatabaseConnection()
    response.json({ status: 'ok', database: 'connected' })
  } catch (error) {
    console.error('Database health check failed:', error.message)
    response.status(503).json({ status: 'error', database: 'disconnected' })
  }
})

app.listen(env.port, () => {
  console.log(`Dayflow backend running on http://localhost:${env.port}`)
})
