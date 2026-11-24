import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import api from "../config/apiinstance"
import API_NATURAL from "../config/api"
import logo from "../assets/blogo.jpg"
import "../UserCredentialsDesign/newuserregister.css"

// Page: /newuserregister
// Creates a new account via POST /api/rbac/auth/register.
// The backend hashes the password (BCrypt) and saves the user in billing_users;
// the new account can log in on the normal login page right away.

const EMPTY = { fullname: "", username: "", email: "", phoneNumber: "", password: "", confirmPassword: "" }

const NewUserRegister = () => {
  const [form, setForm] = useState(EMPTY)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    if (error) setError("")
  }

  const validate = () => {
    if (!form.fullname.trim()) return "Full name is required"
    if (!form.username.trim()) return "Username is required"
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return "Enter a valid email address"
    if (!/^\+?\d{10,15}$/.test(form.phoneNumber.replace(/[\s-]/g, ""))) return "Enter a valid phone number (10 to 15 digits)"
    if (form.password.length < 8) return "Password must be at least 8 characters"
    if (form.password !== form.confirmPassword) return "Passwords do not match"
    return ""
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    const problem = validate()
    if (problem) {
      setError(problem)
      return
    }

    setSubmitting(true)
    setError("")
    try {
      await api.post(`${API_NATURAL.MAIN_API}/api/rbac/auth/register`, {
        fullname: form.fullname.trim(),
        username: form.username.trim(),
        email: form.email.trim(),
        phoneNumber: form.phoneNumber.trim(),
        password: form.password,
      })
      setSuccess(`Account created for ${form.email.trim()}. Redirecting to login...`)
      setForm(EMPTY)
      setTimeout(() => navigate("/"), 1500)
    } catch (err) {
      if (!err.response) {
        setError("Cannot reach the server. Is the backend running?")
      } else {
        setError(err.response.data?.error || `Registration failed (error ${err.response.status})`)
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="nur-page">
      <form className="nur-card" onSubmit={onSubmit} noValidate>
        <div className="nur-head">
          <img src={logo} alt="" className="nur-logo" />
          <h1>Create account</h1>
        </div>

        <label>Full name
          <input name="fullname" value={form.fullname} onChange={onChange} autoComplete="name" />
        </label>

        <label>Username
          <input name="username" value={form.username} onChange={onChange} autoComplete="username" />
        </label>

        <label>Email
          <input name="email" type="email" value={form.email} onChange={onChange} autoComplete="email" />
        </label>

        <label>Phone number
          <input name="phoneNumber" type="tel" value={form.phoneNumber} onChange={onChange} autoComplete="tel" />
        </label>

        <div className="nur-row">
          <label>Password
            <input name="password" type="password" value={form.password} onChange={onChange} autoComplete="new-password" />
          </label>
          <label>Confirm password
            <input name="confirmPassword" type="password" value={form.confirmPassword} onChange={onChange} autoComplete="new-password" />
          </label>
        </div>

        {error && <p className="nur-msg nur-error">{error}</p>}
        {success && <p className="nur-msg nur-success">{success}</p>}

        <button type="submit" disabled={submitting}>
          {submitting ? "Creating..." : "Create account"}
        </button>

        <p className="nur-foot">Already have an account? <Link to="/">Log in</Link></p>
      </form>
    </div>
  )
}

export default NewUserRegister
