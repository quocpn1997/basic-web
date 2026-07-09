// API client for the registration + OTP flow.
//
// Two backend endpoints:
//   POST /api/auth/register/verify-user  { userInfo, userInfoType }        -> emails an OTP
//   POST /api/auth/register              { verificationCode, email, password, fullName } -> creates account
//
// By default we hit the real API (proxied through Vite to the backend, see vite.config.js).
// Set VITE_USE_MOCK=true to run the UI without a backend (OTP is logged to the console).

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'
const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ''

async function request(path, body) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.message || `Request failed (${res.status})`)
  }
  return data
}

// ---- Mock implementation -------------------------------------------------
const mockStore = { otp: null, email: null }

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function mockSendOtp({ email }) {
  await delay(900)
  const otp = String(Math.floor(100000 + Math.random() * 900000))
  mockStore.otp = otp
  mockStore.email = email
  console.info(`[MOCK] OTP for ${email}: ${otp}`)
  return { message: 'OTP sent', devOtp: otp }
}

async function mockRegister({ email, otp }) {
  await delay(900)
  if (email !== mockStore.email || otp !== mockStore.otp) {
    throw new Error('The code you entered is incorrect. Please try again.')
  }
  mockStore.otp = null
  return { message: 'Account created', token: 'mock-jwt-token' }
}

// ---- Public API ----------------------------------------------------------

// Ask the backend to email an OTP to the user.
export function sendOtp({ email }) {
  if (USE_MOCK) return mockSendOtp({ email })
  return request('/api/auth/register/verify-user', {
    userInfo: email,
    userInfoType: 'EMAIL',
  })
}

// Create the account using the OTP the user received.
export function register({ email, password, fullName, otp }) {
  if (USE_MOCK) return mockRegister({ email, otp })
  return request('/api/auth/register', {
    verificationCode: otp,
    email,
    password,
    fullName,
  })
}

export { USE_MOCK }
