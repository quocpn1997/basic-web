import { useState } from 'react'
import { sendOtp } from '../api.js'

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function RegisterForm({ initial, onOtpSent }) {
  const [fullName, setFullName] = useState(initial.fullName)
  const [email, setEmail] = useState(initial.email)
  const [password, setPassword] = useState(initial.password)
  const [showPw, setShowPw] = useState(false)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState('')

  function validate() {
    const next = {}
    if (!fullName.trim()) next.fullName = 'Please enter your full name.'
    if (!emailRe.test(email)) next.email = 'Please enter a valid email address.'
    if (password.length < 6) next.password = 'Use 6 or more characters.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setApiError('')
    if (!validate()) return

    const details = { fullName: fullName.trim(), email: email.trim(), password }
    setLoading(true)
    try {
      await sendOtp(details)
      onOtpSent(details)
    } catch (err) {
      setApiError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="card">
      <h1 className="title">Create Your Account</h1>
      <p className="subtitle">One account is all you need to access everything.</p>

      <form className="form" onSubmit={handleSubmit} noValidate>
        <Field
          label="Full name"
          value={fullName}
          onChange={setFullName}
          error={errors.fullName}
          autoComplete="name"
        />
        <Field
          label="Email"
          type="email"
          value={email}
          onChange={setEmail}
          error={errors.email}
          autoComplete="email"
        />
        <Field
          label="Password"
          type={showPw ? 'text' : 'password'}
          value={password}
          onChange={setPassword}
          error={errors.password}
          autoComplete="new-password"
          trailing={
            <button
              type="button"
              className="reveal"
              onClick={() => setShowPw((v) => !v)}
              tabIndex={-1}
            >
              {showPw ? 'Hide' : 'Show'}
            </button>
          }
        />

        {apiError && <p className="api-error" role="alert">{apiError}</p>}

        <button className="btn" type="submit" disabled={loading}>
          {loading ? <span className="spinner" /> : 'Continue'}
        </button>
      </form>

      <p className="fineprint">
        We&rsquo;ll email you a verification code to confirm it&rsquo;s really you.
      </p>
    </section>
  )
}

function Field({ label, value, onChange, error, type = 'text', autoComplete, trailing }) {
  return (
    <label className={`field ${error ? 'field--error' : ''}`}>
      <div className="field-row">
        <input
          className="field-input"
          type={type}
          value={value}
          placeholder=" "
          autoComplete={autoComplete}
          onChange={(e) => onChange(e.target.value)}
        />
        <span className="field-label">{label}</span>
        {trailing}
      </div>
      {error && <span className="field-msg">{error}</span>}
    </label>
  )
}
