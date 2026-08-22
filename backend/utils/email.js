import nodemailer from 'nodemailer'
import { env } from '../config/env.js'

function isSmtpConfigured() {
  return Boolean(
    env.smtpHost &&
      env.smtpUser &&
      env.smtpPassword &&
      env.smtpFrom,
  )
}

export async function sendVerificationEmail({ email, verificationUrl }) {
  if (!isSmtpConfigured()) {
    if (env.nodeEnv === 'development') {
      console.log(`Development verification URL for ${email}: ${verificationUrl}`)
    }

    return
  }

  const transporter = nodemailer.createTransport({
    host: env.smtpHost,
    port: env.smtpPort,
    secure: env.smtpPort === 465,
    auth: {
      user: env.smtpUser,
      pass: env.smtpPassword,
    },
  })

  await transporter.sendMail({
    from: env.smtpFrom,
    to: email,
    subject: 'Verify your Dayflow email',
    text: `Verify your Dayflow account by opening this link: ${verificationUrl}`,
  })
}
