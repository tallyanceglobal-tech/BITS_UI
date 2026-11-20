import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import blogo from "../assets/blogo.jpg"
import googleauth from "../assets/auth.png"
import bitsAuthService from "../config/bitsAuthService"
import "../UserCredentialsDesign/designauthenticatorpage.css"

const AuthenticatorPage = () => {
  const [code, setCode]         = useState("")
  const [error, setError]       = useState("")
  const [success, setSuccess]   = useState("")
  const [loading, setLoading]   = useState(false)
  const [mode, setMode]         = useState("verify")
  const [qrUrl, setQrUrl]       = useState("")
  const navigate = useNavigate()

  useEffect(() => {
    const setupRequired = localStorage.getItem("bits_setup_required") === "true"
    const qr = localStorage.getItem("bits_qr_url") || ""
    setMode(setupRequired ? "setup" : "verify")
    setQrUrl(qr)
  }, [])

  const handleVerify = async () => {
    if (!code.trim()) { setError("Please enter the 6-digit verification code."); return }
    if (!/^\d{6}$/.test(code.trim())) { setError("Code must be exactly 6 digits."); return }
    setError(""); setSuccess(""); setLoading(true)

    try {
      const userId = Number(bitsAuthService.getTempUserId())
      if (!userId) { setError("Session expired. Please login again."); navigate("/"); return }

      let data
      if (mode === "setup") {
        data = await bitsAuthService.confirmTotpSetup(userId, code.trim())
      } else {
        data = await bitsAuthService.verifyTotp(userId, code.trim())
      }

      bitsAuthService.saveSession(data)
      bitsAuthService.clearTempUserId()
      localStorage.removeItem("bits_setup_required")
      localStorage.removeItem("bits_qr_url")
      window.dispatchEvent(new Event("authTokenChanged"))

      setSuccess("Verification successful! Redirecting…")
      setTimeout(() => {
        navigate(`/software/bellarybillingapplication/user/dashboard/details/${data.token}`)
      }, 1000)

    } catch (err) {
      const msg = err.response?.data?.error || "Invalid verification code. Please try again."
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  const handleKey = (e) => { if (e.key === "Enter") handleVerify() }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <img src={blogo} alt="Bellary Infotech" className="auth-company-logo" />
          <div className="auth-company-info">
            <span className="auth-company-name">Bellary Infotech</span>
            <span className="auth-company-sub">Billing Application</span>
          </div>
        </div>
        <div className="auth-body">
          <div className="auth-ga-icon-wrap">
            <img src={googleauth} alt="google auth"
              style={{ width:"52px", height:"52px", objectFit:"contain", borderRadius:"50%" }} />
          </div>
          <h2 className="auth-title">Google Authenticator</h2>
          <p className="auth-subtitle">
            {mode === "setup"
              ? "Scan the QR code below with Google Authenticator, then enter the 6-digit code."
              : "Enter your Google Authenticator passcode to continue"}
          </p>

          {mode === "setup" && qrUrl && (
            <div style={{ marginBottom:"18px", textAlign:"center" }}>
              <div style={{ background:"#f9f9f9", border:"1px solid #e0e0e0", borderRadius:"8px",
                padding:"14px", display:"inline-block" }}>
                <img src={qrUrl} alt="QR Code" style={{ width:"160px", height:"160px", display:"block" }} />
              </div>
              <p style={{ fontSize:"11.5px", color:"#888", marginTop:"8px", fontFamily:"'Poppins',sans-serif" }}>
                Scan this QR code with Google Authenticator
              </p>
            </div>
          )}

          <div className="auth-field">
            <label className="auth-label">Enter Code</label>
            <input
              className={`auth-input ${error ? "auth-input--error" : ""} ${success ? "auth-input--success" : ""}`}
              type="text" value={code} maxLength={6} placeholder="000000"
              onChange={e => { setCode(e.target.value.replace(/\D/g, "")); setError(""); setSuccess("") }}
              onKeyDown={handleKey} autoFocus disabled={loading || !!success}
            />
            {error && (
              <div className="auth-feedback auth-feedback--error">
                <span className="auth-feedback-icon">✕</span><span>{error}</span>
              </div>
            )}
            {success && (
              <div className="auth-feedback auth-feedback--success">
                <span className="auth-feedback-icon">✓</span><span>{success}</span>
              </div>
            )}
          </div>

          <button
            className={`auth-btn ${loading ? "auth-btn--loading" : ""} ${success ? "auth-btn--success" : ""}`}
            onClick={handleVerify} disabled={loading || !!success}>
            {loading ? (<><span className="auth-spinner" />Verifying…</>) : success ? "✓ Verified" : "Verify"}
          </button>

          <div className="auth-help">
            <p className="auth-help-text">
              Don't have an account?{" "}
              <span className="auth-help-link">Contact your Administrator</span>
            </p>
            <p className="auth-help-email">📧 admin@bellaryinfotech.com</p>
          </div>
        </div>
      </div>
      <div className="auth-footer">
        <span>Powered by <strong>Bellary Infotech</strong></span>
        <a href="#" className="auth-footer-link">Privacy Policy</a>
      </div>
    </div>
  )
}

export default AuthenticatorPage
