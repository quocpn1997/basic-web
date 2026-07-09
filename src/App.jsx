import { useState } from 'react'
import RegisterForm from './components/RegisterForm.jsx'
import OtpForm from './components/OtpForm.jsx'
import Success from './components/Success.jsx'

// Flow steps: collect details -> verify email with OTP -> done.
const STEP = { DETAILS: 'details', OTP: 'otp', DONE: 'done' }

export default function App() {
  const [step, setStep] = useState(STEP.DETAILS)
  const [form, setForm] = useState({ email: '', password: '', fullName: '' })

  return (
    <div className="page">
      <div className="bg" aria-hidden="true">
        <span className="orb orb--1" />
        <span className="orb orb--2" />
        <span className="orb orb--3" />
      </div>

      <header className="nav">
        <span className="logo" aria-hidden="true"></span>
      </header>

      <main className="stage">
        {step === STEP.DETAILS && (
          <RegisterForm
            initial={form}
            onOtpSent={(details) => {
              setForm(details)
              setStep(STEP.OTP)
            }}
          />
        )}

        {step === STEP.OTP && (
          <OtpForm
            form={form}
            onBack={() => setStep(STEP.DETAILS)}
            onVerified={() => setStep(STEP.DONE)}
          />
        )}

        {step === STEP.DONE && <Success name={form.fullName} />}
      </main>
    </div>
  )
}
