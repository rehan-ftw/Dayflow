import express from 'express'
import { env } from './config/env.js'

const app = express()

app.use(express.json())

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' })
})

app.listen(env.port, () => {
  console.log(`Dayflow backend running on http://localhost:${env.port}`)
})
