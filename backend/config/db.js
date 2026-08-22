import mysql from 'mysql2/promise'
import { env } from './env.js'

export const db = mysql.createPool({
  host: env.dbHost,
  port: env.dbPort,
  database: env.dbName,
  user: env.dbUser,
  password: env.dbPassword,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
})

export async function checkDatabaseConnection() {
  const connection = await db.getConnection()

  try {
    await connection.query('SELECT 1')
  } finally {
    connection.release()
  }
}
