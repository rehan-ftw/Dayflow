import { useState } from 'react'
import { ArrowRight, BriefcaseBusiness, Building2, CalendarDays, CheckCircle2, Mail, MapPin, Phone, UserRound } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../../components/layout/AuthLayout.jsx'
import { FormField, PasswordField } from '../../components/ui/FormField.jsx'
import api from '../../services/api.js'

const initialForm = {
  employeeId: '', email: '', password: '', role: 'Employee', firstName: '', lastName: '', phone: '', address: '', designation: '', departmentId: '', joiningDate: '',
}

function validateSignup(form) {
  const errors = {}
  if (!form.employeeId.trim()) errors.employeeId = 'Employee ID is required.'
  if (!/^\S+@\S+\.\S+$/.test(form.email)) errors.email = 'Enter a valid email address.'
  if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(form.password)) errors.password = 'Use 8+ characters with a letter and a number.'
  if (!['Employee', 'HR'].includes(form.role)) errors.role = 'Choose Employee or HR.'
  if (!form.firstName.trim()) errors.firstName = 'First name is required.'
  if (!form.lastName.trim()) errors.lastName = 'Last name is required.'
  if (!/^[0-9+()\-\s]{7,20}$/.test(form.phone)) errors.phone = 'Enter a valid phone number.'
  if (!form.address.trim()) errors.address = 'Address is required.'
  if (!form.designation.trim()) errors.designation = 'Designation is required.'
  if (!form.joiningDate || Number.isNaN(new Date(`${form.joiningDate}T00:00:00`).getTime())) errors.joiningDate = 'Choose a valid joining date.'
  if (form.departmentId && (!/^\d+$/.test(form.departmentId) || Number(form.departmentId) < 1)) errors.departmentId = 'Use a positive department ID.'
  return errors
}

export default function SignupPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

  function updateField(event) {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: '' }))
    setServerError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validateSignup(form)
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setSubmitting(true)
    try {
      await api.post('/api/auth/signup', {
        ...form,
        employeeId: form.employeeId.trim(),
        email: form.email.trim(),
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        designation: form.designation.trim(),
        departmentId: form.departmentId ? Number(form.departmentId) : null,
      })
      setSuccess(true)
    } catch (error) {
      setServerError(error.response?.data?.message || 'We could not create your account. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (success) {
    return (
      <AuthLayout eyebrow="Account created" title="You’re ready to go." description="Your Dayflow workspace is ready. Sign in to continue." footer={<Link className="text-link" to="/login">Back to sign in</Link>}>
        <div className="success-state">
          <span className="success-icon"><CheckCircle2 size={25} /></span>
          <h2>Account created.</h2>
          <p>Your account is ready. You can sign in to open your Dayflow workspace.</p>
          <button className="button button--dark button--full" type="button" onClick={() => navigate('/login')}>Back to sign in <ArrowRight size={17} /></button>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout eyebrow="Join the workspace" title="Create your workspace profile." description="A few details for your employee record and a clear start at Dayflow." footer={<span>Already have an account? <Link className="text-link" to="/login">Sign in</Link></span>}>
      <div className="form-heading form-heading--signup">
        <p className="eyebrow">Create account</p>
        <h2>Tell us a little about you.</h2>
        <p>We’ll use this to set up your Dayflow workspace.</p>
      </div>
      <form className="auth-form signup-form" onSubmit={handleSubmit} noValidate>
        {serverError && <div className="form-alert" role="alert">{serverError}</div>}

        <fieldset className="form-section">
          <legend><span>01</span> Account</legend>
          <div className="form-grid form-grid--two">
            <FormField label="Employee ID" id="employeeId" error={errors.employeeId} icon={BriefcaseBusiness}><input id="employeeId" name="employeeId" value={form.employeeId} onChange={updateField} placeholder="EMP001" aria-invalid={Boolean(errors.employeeId)} /></FormField>
            <FormField label="Email address" id="email" error={errors.email} icon={Mail}><input id="email" name="email" type="email" value={form.email} onChange={updateField} autoComplete="email" placeholder="you@company.com" aria-invalid={Boolean(errors.email)} /></FormField>
          </div>
          <div className="form-grid form-grid--two">
            <PasswordField label="Create password" id="password" value={form.password} onChange={updateField} error={errors.password} autoComplete="new-password" />
            <FormField label="Role" id="role" error={errors.role}><select id="role" name="role" value={form.role} onChange={updateField}><option value="Employee">Employee</option><option value="HR">HR</option></select></FormField>
          </div>
        </fieldset>

        <fieldset className="form-section">
          <legend><span>02</span> Personal information</legend>
          <div className="form-grid form-grid--two">
            <FormField label="First name" id="firstName" error={errors.firstName} icon={UserRound}><input id="firstName" name="firstName" value={form.firstName} onChange={updateField} placeholder="Aarav" /></FormField>
            <FormField label="Last name" id="lastName" error={errors.lastName}><input id="lastName" name="lastName" value={form.lastName} onChange={updateField} placeholder="Sharma" /></FormField>
          </div>
          <div className="form-grid form-grid--two">
            <FormField label="Phone" id="phone" error={errors.phone} icon={Phone}><input id="phone" name="phone" type="tel" value={form.phone} onChange={updateField} placeholder="9876543210" /></FormField>
            <FormField label="Address" id="address" error={errors.address} icon={MapPin}><input id="address" name="address" value={form.address} onChange={updateField} placeholder="Delhi, India" /></FormField>
          </div>
        </fieldset>

        <fieldset className="form-section">
          <legend><span>03</span> Employment information</legend>
          <div className="form-grid form-grid--two">
            <FormField label="Designation" id="designation" error={errors.designation} icon={Building2}><input id="designation" name="designation" value={form.designation} onChange={updateField} placeholder="Software Engineer" /></FormField>
            <FormField label="Department ID" id="departmentId" error={errors.departmentId} hint="Optional"><input id="departmentId" name="departmentId" inputMode="numeric" value={form.departmentId} onChange={updateField} placeholder="1" /></FormField>
          </div>
          <FormField label="Joining date" id="joiningDate" error={errors.joiningDate} icon={CalendarDays}><input id="joiningDate" name="joiningDate" type="date" value={form.joiningDate} onChange={updateField} /></FormField>
        </fieldset>

        <button className="button button--dark button--full" type="submit" disabled={submitting}>{submitting ? 'Creating account...' : 'Create account'} {!submitting && <ArrowRight size={17} />}</button>
      </form>
    </AuthLayout>
  )
}
