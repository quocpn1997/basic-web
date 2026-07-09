export default function Success({ name }) {
  const firstName = (name || '').trim().split(' ')[0]

  return (
    <section className="card card--center">
      <div className="check" aria-hidden="true">
        <svg viewBox="0 0 52 52" width="52" height="52">
          <circle cx="26" cy="26" r="25" fill="none" className="check-circle" />
          <path fill="none" className="check-mark" d="M14 27 l8 8 l16 -18" />
        </svg>
      </div>
      <h1 className="title">Welcome{firstName ? `, ${firstName}` : ''}.</h1>
      <p className="subtitle">
        Your account has been created and your email is verified.
      </p>
      <button className="btn" type="button" onClick={() => window.location.reload()}>
        Continue
      </button>
    </section>
  )
}
