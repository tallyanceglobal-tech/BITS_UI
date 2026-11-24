import { useState, useEffect } from "react"
import "../UserCredentialsDesign/login-page.css"
import "../UserCredentialsDesign/toast-notification.css"
import "../UserCredentialsDesign/loading-spinner.css"
import "../UserCredentialsDesign/confirmemail.css"
import "../UserCredentialsDesign/confirmpassword.css"
import logo from "../assets/blogo.jpg"
import { useNavigate } from "react-router-dom"
import Toast from "../UserCredentials/Toast"
import API_NATURAL from "../config/api"
import ConfirmEmail from "../UserCredentials/confirmemail"
import ConfirmPassword from "../UserCredentials/confirmpassword"
import api from "../config/apiinstance"
import bitsAuthService from "../config/bitsAuthService"

const LoginPage = () => {
  const [credentials, setCredentials] = useState({
    email: "",
    password: "",
    rememberMe: false,
  })
  const [errors, setErrors] = useState({})
  const [loginError, setLoginError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)

  const [showForgotPassword, setShowForgotPassword] = useState(false)
  const [showResetPassword, setShowResetPassword] = useState(false)
  const [resetEmail, setResetEmail] = useState("")
  const [resetToken, setResetToken] = useState("")

  const [toast, setToast] = useState({
    show: false,
    type: "success",
    title: "",
    message: "",
  })

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setCredentials({
      ...credentials,
      [name]: type === "checkbox" ? checked : value,
    })
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" })
    }
    if (loginError) {
      setLoginError("")
    }
  }

  const validateLogin = () => {
    const newErrors = {}
    if (!credentials.email.trim()) {
      newErrors.email = "Email is required"
    } else if (!/\S+@\S+\.\S+/.test(credentials.email)) {
      newErrors.email = "Email is invalid"
    }
    if (!credentials.password.trim()) {
      newErrors.password = "Password is required"
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword)
  }

  // POST /api/rbac/auth/login now validates email + password and returns
  // the real JWT directly (FinalLoginResponseDTO) — the Google Authenticator
  // step is disabled on the backend, so we save the session and go straight
  // to the dashboard.
  const loginWithPassword = async () => {
    if (!validateLogin()) return
    setLoginError("")
    setIsSubmitting(true)
    try {
      const data = await bitsAuthService.login(credentials.email, credentials.password)

      // Save session data
      bitsAuthService.saveSession(data)
      bitsAuthService.clearTempUserId()

      // Dispatch auth event
      window.dispatchEvent(new Event("authTokenChanged"))

      // Navigate directly to dashboard
      setToast({
        show: true,
        type: "success",
        title: "Success",
        message: "Login successful! Redirecting to dashboard...",
      })

      setTimeout(() => {
        navigate(`/software/bellarybillingapplication/user/dashboard/details/${data.token}`)
      }, 1000)

    } catch (err) {
      if (!err.response) {
        // No answer from the backend at all (down, wrong URL, CORS, no internet)
        setLoginError("Cannot reach the server. Please check your connection or try again in a moment.")
      } else if (err.response.status === 401 || err.response.status === 400) {
        setLoginError("The email or password you entered is incorrect. Please check your credentials and try again.")
      } else {
        setLoginError(`Login failed (server error ${err.response.status}). Please try again.`)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    loginWithPassword()
  }

  const handleCloseToast = () => {
    setToast({ ...toast, show: false })
  }

  const handleForgotPassword = async (email) => {
    setIsSubmitting(true)
    try {
      await api.post(`${API_NATURAL.API_URL}/forgot-password/send-otp`, { email })
      setResetEmail(email)
      setShowForgotPassword(false)
      setShowResetPassword(true)
    } catch (err) {
      setToast({
        show: true,
        type: "error",
        title: "Error",
        message: "Failed to send reset email",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleResetPassword = async (otp, newPassword) => {
    setIsSubmitting(true)
    try {
      await api.post(`${API_NATURAL.API_URL}/forgot-password/reset`, {
        email: resetEmail,
        otp,
        newPassword,
        token: resetToken
      })
      setShowResetPassword(false)
      setToast({
        show: true,
        type: "success",
        title: "Success",
        message: "Password reset successful",
      })
    } catch (err) {
      setToast({
        show: true,
        type: "error",
        title: "Error",
        message: "Password reset failed",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const token = params.get("reset-token")
    const email = params.get("email")
    if (token && email) {
      setResetToken(token)
      setResetEmail(email)
      setShowResetPassword(true)
      window.history.replaceState({}, document.title, "/")
    }
  }, [])

  return (
    <div className="bodyokok">
      {toast.show && <Toast type={toast.type} title={toast.title} message={toast.message} onClose={handleCloseToast} />}

      <ConfirmEmail
        isOpen={showForgotPassword}
        onClose={() => setShowForgotPassword(false)}
        onSubmit={handleForgotPassword}
        isLoading={isSubmitting}
      />

      <ConfirmPassword
        isOpen={showResetPassword}
        onClose={() => {
          setShowResetPassword(false)
          setResetEmail("")
          setResetToken("")
        }}
        onSubmit={handleResetPassword}
        isLoading={isSubmitting}
        email={resetEmail}
      />

      <div className="login-container">
        <div className="login-card" style={{ maxHeight: "560px" }}>
          <div className="login-left" style={{ padding: "24px 32px" }}>
            <div className="logo-container" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", width: "100%" }}>
              <div className="logo-wrapper" style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%" }}>
                <img
                  src={logo}
                  alt="logo of company"
                  style={{ width: "56px", height: "56px", borderRadius: "8px", display: "block" }}
                />
              </div>
              <span style={{
                marginTop: "8px",
                fontSize: "13px",
                fontWeight: 600,
                letterSpacing: "0.04em",
                color: "#1e293b",
                textTransform: "uppercase",
              }}>
                Bellary Infotech Billing Platform
              </span>
            </div>
            <div className="stylish-divider" style={{ margin: "12px 0" }}></div>
            <div className="form-container">
              <h2 style={{ margin: "0 0 10px", fontSize: "20px" }}>Sign In</h2>

              {loginError && (
                <div style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  background: "#fef2f2",
                  border: "1px solid #fecaca",
                  color: "#b91c1c",
                  borderRadius: "8px",
                  padding: "9px 12px",
                  marginBottom: "12px",
                  fontSize: "13px",
                  fontWeight: 500,
                  lineHeight: 1.4,
                }}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="8" x2="12" y2="12"></line>
                    <line x1="12" y1="16" x2="12.01" y2="16"></line>
                  </svg>
                  <span>{loginError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <div className="form-group" style={{ marginBottom: "0" }}>
                  <div className={`input-wrapper ${errors.email ? "error" : ""}`} style={{ height: "40px" }}>
                    <span className="input-icon">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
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
                      name="email"
                      placeholder="Email"
                      value={credentials.email}
                      onChange={handleChange}
                      required
                      style={{ paddingLeft: "40px" }}
                    />
                  </div>
                  {errors.email && <span className="error-message">{errors.email}</span>}
                </div>

                <div className="form-group" style={{ marginBottom: "0" }}>
                  <div className={`input-wrapper ${errors.password ? "error" : ""}`} style={{ height: "40px" }}>
                    <span className="input-icon">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                        <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                      </svg>
                    </span>
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="Password"
                      value={credentials.password}
                      onChange={handleChange}
                      required
                      style={{ paddingLeft: "40px", paddingRight: "40px" }}
                    />
                    <button type="button" className="password-toggle-btn" onClick={togglePasswordVisibility}>
                      {showPassword ? (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                          <line x1="1" y1="1" x2="23" y2="23"></line>
                        </svg>
                      ) : (
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                          <circle cx="12" cy="12" r="3"></circle>
                        </svg>
                      )}
                    </button>
                  </div>
                  {errors.password && <span className="error-message">{errors.password}</span>}
                </div>

                <div className="remember-me" style={{ margin: "0" }}>
                  <label>
                    <input type="checkbox" name="rememberMe" checked={credentials.rememberMe} onChange={handleChange} />
                    &nbsp;&nbsp;&nbsp;&nbsp;<span>Remember me</span>
                  </label>
                </div>

                <button type="submit" className="signin-button" disabled={isSubmitting} style={{ height: "40px", marginTop: "2px" }}>
                  {isSubmitting ? (
                    <div className="button-spinner-container">
                      <div className="button-spinner"></div>
                      <span>Signing In...</span>
                    </div>
                  ) : (
                    "Sign In"
                  )}
                </button>

                <div className="forgot-password-section" style={{ margin: "0" }}>
                  <button
                    type="button"
                    className="forgot-password-btn"
                    onClick={() => setShowForgotPassword(true)}
                  >
                    Forgot Password?
                  </button>
                </div>
              </form>
            </div>

            <div className="footer-links" style={{ marginTop: "12px" }}>
              <a href="#">about us</a>
              <span className="divider">|</span>
              <a href="#">Privacy Policy</a>
              <span className="divider">|</span>
              <span className="copyright">© 2025 bellaryinfotech.com</span>
            </div>
          </div>

          <div className="login-right" style={{ padding: "24px 28px" }}>
            <div className="welcome-message" style={{ marginBottom: "12px" }}>
              <h1 style={{ fontSize: "22px", margin: "0 0 6px" }}>Welcome to BellaryInfotech Billing App</h1>
              <p style={{ margin: "0", fontSize: "13px" }}>Your complete billing and revenue management solution</p>
              <div className="welcome-divider"></div>
            </div>
            <div className="hexagon-diagram" style={{ transform: "scale(0.85)", transformOrigin: "center top" }}>
              <div className="hexagon-container">
                <div className="hexagon center">
                  <div className="hex-content">
                    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 3a9 9 0 0 0-9 9v7.5a1.5 1.5 0 0 0 1.5 1.5H6a1.5 1.5 0 0 0 1.5-1.5V12a4.5 4.5 0 1 1 9 0v7.5a1.5 1.5 0 0 0 1.5 1.5h1.5a1.5 1.5 0 0 0 1.5-1.5V12a9 9 0 0 0-9-9z"></path>
                    </svg>
                    <span>CONTRACT</span>
                  </div>
                </div>
                <div className="hexagon top">
                  <div className="hex-content">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                      <circle cx="9" cy="7" r="4"></circle>
                      <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
                      <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                    </svg>
                    <span>Customers</span>
                  </div>
                </div>
                <div className="hexagon top-right">
                  <div className="hex-content">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path>
                      <line x1="7" y1="7" x2="7.01" y2="7"></line>
                    </svg>
                    <span>Products</span>
                  </div>
                </div>
                <div className="hexagon right">
                  <div className="hex-content">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="12" y1="1" x2="12" y2="23"></line>
                      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
                    </svg>
                    <span>Pricing</span>
                  </div>
                </div>
                <div className="hexagon bottom-right">
                  <div className="hex-content">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
                      <line x1="8" y1="21" x2="16" y2="21"></line>
                      <line x1="12" y1="17" x2="12" y2="21"></line>
                    </svg>
                    <span>Invoices</span>
                  </div>
                </div>
                <div className="hexagon bottom">
                  <div className="hex-content">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M22 12h-4l-3 9L9 3l-3 9H2"></path>
                    </svg>
                    <span>Analytics</span>
                  </div>
                </div>
                <div className="hexagon bottom-left">
                  <div className="hex-content">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                      <line x1="16" y1="2" x2="16" y2="6"></line>
                      <line x1="8" y1="2" x2="8" y2="6"></line>
                      <line x1="3" y1="10" x2="21" y2="10"></line>
                    </svg>
                    <span>Schedule</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="insights-section" style={{ marginTop: "8px" }}>
               
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginPage;