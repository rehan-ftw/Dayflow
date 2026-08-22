import { useState } from 'react'
import { Eye, EyeOff, LockKeyhole } from 'lucide-react'

export function FormField({ label, id, error, hint, icon: Icon, children }) {
  return (
    <div className={`form-field ${error ? 'form-field--error' : ''}`}>
      <div className="field-label-row">
        <label htmlFor={id}>{label}</label>
        {hint && <span className="field-hint">{hint}</span>}
      </div>
      <div className="field-control">
        {Icon && <Icon className="field-icon" size={17} strokeWidth={1.8} aria-hidden="true" />}
        {children}
      </div>
      {error && <p className="field-error" id={`${id}-error`}>{error}</p>}
    </div>
  )
}

export function PasswordField({ label = 'Password', id = 'password', value, onChange, error, autoComplete = 'current-password' }) {
  return (
    <PasswordFieldInner
      label={label}
      id={id}
      value={value}
      onChange={onChange}
      error={error}
      autoComplete={autoComplete}
    />
  )
}

function PasswordFieldInner({ label, id, value, onChange, error, autoComplete }) {
  const [visible, setVisible] = useState(false)

  return (
    <FormField label={label} id={id} error={error} icon={LockKeyhole}>
      <input
        id={id}
        name={id}
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        required
      />
      <button
        className="field-action"
        type="button"
        onClick={() => setVisible((current) => !current)}
        aria-label={visible ? 'Hide password' : 'Show password'}
      >
        {visible ? <EyeOff size={17} /> : <Eye size={17} />}
      </button>
    </FormField>
  )
}
