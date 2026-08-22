import { useState } from 'react'
import { ArrowRight, Mail } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../../components/layout/AuthLayout.jsx'
import { FormField, PasswordField } from '../../components/ui/FormField.jsx'
import { useAuth } from '../../context/AuthContext.jsx'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
    setServerError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = {}

    if (!/^\S+@\S+\.\S+$/.test(form.email)) nextErrors.email = 'Enter a valid email address.'
    if (!form.password) nextErrors.password = 'Enter your password.'

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setSubmitting(true)
    setServerError('')

    try {
      const user = await login(form)
      const fallback = user.role === 'HR' ? '/hr' : '/employee'
      const destination = location.state?.from || fallback
      navigate(destination, { replace: true })
    } catch (error) {
      setServerError(error.response?.data?.message || 'We could not sign you in. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="A clearer start to every day."
      description="Sign in to review your day, your time and the work that keeps your team moving."
      footer={<span>New to Dayflow? <Link className="text-link" to="/signup">Create an account</Link></span>}
    >
      <div className="form-heading">
        <p className="eyebrow">Sign in</p>
        <h2>Enter your details.</h2>
        <p>Use the account details shared with your organization.</p>
      </div>
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {serverError && <div className="form-alert" role="alert">{serverError}</div>}
        <FormField label="Email address" id="email" error={errors.email} icon={Mail}>
          <input id="email" name="email" type="email" value={form.email} onChange={updateField} autoComplete="email" placeholder="you@company.com" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'email-error' : undefined} required />
        </FormField>
        <PasswordField value={form.password} onChange={updateField} error={errors.password} />
        <button className="button button--dark button--full" type="submit" disabled={submitting}>
          {submitting ? 'Signing in...' : 'Continue'}
          {!submitting && <ArrowRight size={17} />}
        </button>
      </form>
    </AuthLayout>
  )
}
