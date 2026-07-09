import { useEffect, useRef, useState } from 'react'
import { register, sendOtp } from '../api.js'

const LENGTH = 6

export default function OtpForm({ form, onBack, onVerified }) {
  const [digits, setDigits] = useState(Array(LENGTH).fill(''))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [resendIn, setResendIn] = useState(30)
  const inputs = useRef([])

  useEffect(() => {
    inputs.current[0]?.focus()
  }, [])

  useEffect(() => {
    if (resendIn <= 0) return
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [resendIn])

  const code = digits.join('')

  function setDigit(i, value) {
    const clean = value.replace(/\D/g, '')
    if (!clean) {
      setDigits((d) => d.map((x, idx) => (idx === i ? '' : x)))
      return
    }
    setDigits((d) => {
      const next = [...d]
      // Support pasting multiple digits into one box.
      for (let k = 0; k < clean.length && i + k < LENGTH; k++) {
        next[i + k] = clean[k]
      }
      return next
    })
    const nextIndex = Math.min(i + clean.length, LENGTH - 1)
    inputs.current[nextIndex]?.focus()
  }

  function handleKeyDown(i, e) {
    if (e.key === 'Backspace' && !digits[i] && i > 0) {
      inputs.current[i - 1]?.focus()
    }
    if (e.key === 'ArrowLeft' && i > 0) inputs.current[i - 1]?.focus()
    if (e.key === 'ArrowRight' && i < LENGTH - 1) inputs.current[i + 1]?.focus()
  }

  function handlePaste(e) {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, LENGTH)
    if (!text) return
    e.preventDefault()
    setDigits(() => {
      const next = Array(LENGTH).fill('')
      for (let k = 0; k < text.length; k++) next[k] = text[k]
      return next
    })
    inputs.current[Math.min(text.length, LENGTH - 1)]?.focus()
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (code.length !== LENGTH) {
      setError('Please enter all 6 digits.')
      return
    }
    setLoading(true)
    try {
      await register({ ...form, otp: code })
      onVerified()
    } catch (err) {
      setError(err.message || 'Verification failed. Please try again.')
      setDigits(Array(LENGTH).fill(''))
      inputs.current[0]?.focus()
    } finally {
      setLoading(false)
    }
  }

  async function handleResend() {
    if (resendIn > 0) return
    setError('')
    try {
      await sendOtp(form)
      setResendIn(30)
    } catch (err) {
      setError(err.message || 'Could not resend the code.')
    }
  }

  return (
    <section className="card">
      <h1 className="title">Enter Verification Code</h1>
      <p className="subtitle">
        We sent a 6-digit code to <strong>{form.email}</strong>.
      </p>

      <form className="form" onSubmit={handleSubmit}>
        <div className="otp" onPaste={handlePaste}>
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => (inputs.current[i] = el)}
              className={`otp-box ${error ? 'otp-box--error' : ''}`}
              inputMode="numeric"
              maxLength={1}
              value={d}
              onChange={(e) => setDigit(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              aria-label={`Digit ${i + 1}`}
            />
          ))}
        </div>

        {error && <p className="api-error" role="alert">{error}</p>}

        <button className="btn" type="submit" disabled={loading}>
          {loading ? <span className="spinner" /> : 'Create Account'}
        </button>
      </form>

      <div className="otp-actions">
        <button className="link" type="button" onClick={onBack}>
          ‹ Back
        </button>
        <button
          className="link"
          type="button"
          onClick={handleResend}
          disabled={resendIn > 0}
        >
          {resendIn > 0 ? `Resend code in ${resendIn}s` : 'Resend code'}
        </button>
      </div>
    </section>
  )
}
