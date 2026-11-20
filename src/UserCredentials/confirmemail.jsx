import { useState } from "react";
import "../UserCredentialsDesign/confirmemail.css";

const ConfirmEmail = ({ isOpen, onClose, onSubmit, isLoading }) => {
  const [email, setEmail] = useState("")
  const [error, setError] = useState("")

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!email.trim()) {
      setError("Email is required")
      return
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      setError("Please enter a valid email")
      return
    }
    setError("")
    onSubmit(email)
  }

  const handleClose = () => {
    setEmail("")
    setError("")
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="confirm-email-overlay">
      <div className="confirm-email-popup">
        <div className="confirm-email-header">
          <h2>Reset Password</h2>
          <button className="confirm-email-close" onClick={handleClose}>
            <svg
              xmlns="https://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <div className="confirm-email-content">
          <p className="confirm-email-description">
            Enter your email address and we'll send you a link to reset your password.
          </p>

          <form onSubmit={handleSubmit}>
            <div className="confirm-email-form-group">
              <div className="confirm-email-input-wrapper">
                <span className="confirm-email-input-icon">
                  <svg
                    xmlns="https://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                    <polyline points="22,6 12,13 2,6"></polyline>
                  </svg>
                </span>
                <input
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={error ? "error" : ""}
                  autoFocus
                />
              </div>
              {error && <span className="confirm-email-error">{error}</span>}
            </div>

            <button type="submit" className="confirm-email-submit" disabled={isLoading}>
              {isLoading ? (
                <div className="confirm-email-loading">
                  <div className="confirm-email-spinner"></div>
                  <span>Sending Reset Link...</span>
                </div>
              ) : (
                "Reset Password"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default ConfirmEmail;
