import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import api from "../config/apiinstance"
import API_NATURAL from "../config/api"
import logo from "../assets/blogo.jpg"
import "../UserCredentialsDesign/newuserregister.css"

// Page: /newuserregister   (two tabs)
//
//  Register - create an account (POST /api/rbac/auth/register). The chosen ROLE
//             decides which work orders the user can see: only work orders made
//             by users with the same role. ADMIN / SUPER_ADMIN / SECURITY_ADMIN see all.
//  Roles    - create roles (core_roles) and link roles to branches (core_role_bu).
//             A role's branches are the ones offered in the work order "Branch" dropdown.

const AUTH = `${API_NATURAL.MAIN_API}/api/rbac/auth`
const errorText = (err, fallback) =>
  !err.response ? "Cannot reach the server. Is the backend running?" : err.response.data?.error || `${fallback} (error ${err.response.status})`

const EMPTY = { fullname: "", username: "", email: "", phoneNumber: "", roleId: "", password: "", confirmPassword: "" }

const NewUserRegister = () => {
  const [tab, setTab] = useState("register")
  const [roles, setRoles] = useState([])

  const loadRoles = async () => {
    try {
      const res = await api.get(`${AUTH}/roles`)
      setRoles(res.data || [])
    } catch {
      setRoles([])
    }
  }

  useEffect(() => {
    loadRoles()
  }, [])

  return (
    <div className="nur-page">
      <div className="nur-card">
        <div className="nur-head">
          <img src={logo} alt="" className="nur-logo" />
          <h1>{tab === "register" ? "Create account" : "Roles & branches"}</h1>
        </div>

        <div className="nur-tabs">
          <button type="button" className={tab === "register" ? "active" : ""} onClick={() => setTab("register")}>Register</button>
          <button type="button" className={tab === "roles" ? "active" : ""} onClick={() => setTab("roles")}>Roles</button>
        </div>

        {tab === "register" ? <RegisterTab roles={roles} /> : <RolesTab roles={roles} reloadRoles={loadRoles} />}
      </div>
    </div>
  )
}

/* ---------------------------------- Register tab ---------------------------------- */

const RegisterTab = ({ roles }) => {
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
    if (!form.roleId) return "Choose a role"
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
      await api.post(`${AUTH}/register`, {
        fullname: form.fullname.trim(),
        username: form.username.trim(),
        email: form.email.trim(),
        phoneNumber: form.phoneNumber.trim(),
        roleId: Number(form.roleId),
        password: form.password,
      })
      setSuccess(`Account created for ${form.email.trim()}. Redirecting to login...`)
      setForm(EMPTY)
      setTimeout(() => navigate("/"), 1500)
    } catch (err) {
      setError(errorText(err, "Registration failed"))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="nur-form" onSubmit={onSubmit} noValidate>
      <label>Full name
        <input name="fullname" value={form.fullname} onChange={onChange} autoComplete="name" />
      </label>
      <label>Username
        <input name="username" value={form.username} onChange={onChange} autoComplete="username" />
      </label>
      <label>Email
        <input name="email" type="email" value={form.email} onChange={onChange} autoComplete="email" />
      </label>
      <div className="nur-row">
        <label>Phone number
          <input name="phoneNumber" type="tel" value={form.phoneNumber} onChange={onChange} autoComplete="tel" />
        </label>
        <label>Role
          <select name="roleId" value={form.roleId} onChange={onChange}>
            <option value="">Select role</option>
            {roles.map((r) => (
              <option key={r.roleId} value={r.roleId}>
                {r.roleName}{r.seesAllWorkOrders ? " (sees all)" : ""}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="nur-row">
        <label>Password
          <input name="password" type="password" value={form.password} onChange={onChange} autoComplete="new-password" />
        </label>
        <label>Confirm password
          <input name="confirmPassword" type="password" value={form.confirmPassword} onChange={onChange} autoComplete="new-password" />
        </label>
      </div>

      {roles.length === 0 && <p className="nur-msg nur-hint">No roles yet. Create one in the Roles tab first.</p>}
      {error && <p className="nur-msg nur-error">{error}</p>}
      {success && <p className="nur-msg nur-success">{success}</p>}

      <button type="submit" className="nur-primary" disabled={submitting}>
        {submitting ? "Creating..." : "Create account"}
      </button>
      <p className="nur-foot">Already have an account? <Link to="/">Log in</Link></p>
    </form>
  )
}

/* ----------------------------------- Roles tab ------------------------------------ */

const RolesTab = ({ roles, reloadRoles }) => {
  const [branches, setBranches] = useState([])
  const [links, setLinks] = useState([])
  const [roleName, setRoleName] = useState("")
  const [link, setLink] = useState({ roleId: "", orgId: "" })
  const [msg, setMsg] = useState({ type: "", text: "" })

  const loadLinks = async () => {
    try {
      const [b, l] = await Promise.all([api.get(`${AUTH}/branches`), api.get(`${AUTH}/role-branches`)])
      setBranches(b.data || [])
      setLinks(l.data || [])
    } catch (err) {
      setMsg({ type: "error", text: errorText(err, "Could not load branches") })
    }
  }

  useEffect(() => {
    loadLinks()
  }, [])

  const addRole = async (e) => {
    e.preventDefault()
    if (!roleName.trim()) return setMsg({ type: "error", text: "Enter a role name" })
    try {
      await api.post(`${AUTH}/roles`, { roleName: roleName.trim() })
      setMsg({ type: "success", text: `Role "${roleName.trim()}" created` })
      setRoleName("")
      reloadRoles()
    } catch (err) {
      setMsg({ type: "error", text: errorText(err, "Could not create role") })
    }
  }

  const addLink = async (e) => {
    e.preventDefault()
    if (!link.roleId || !link.orgId) return setMsg({ type: "error", text: "Choose a role and a branch" })
    try {
      await api.post(`${AUTH}/role-branches`, { roleId: Number(link.roleId), orgId: Number(link.orgId) })
      setMsg({ type: "success", text: "Role linked to branch" })
      setLink({ roleId: "", orgId: "" })
      loadLinks()
    } catch (err) {
      setMsg({ type: "error", text: errorText(err, "Could not link") })
    }
  }

  const removeLink = async (l) => {
    try {
      await api.delete(`${AUTH}/role-branches`, { params: { roleId: l.roleId, orgId: l.orgId } })
      loadLinks()
    } catch (err) {
      setMsg({ type: "error", text: errorText(err, "Could not remove link") })
    }
  }

  return (
    <div className="nur-form">
      <form className="nur-inline" onSubmit={addRole}>
        <label>New role
          <input value={roleName} onChange={(e) => setRoleName(e.target.value)} placeholder="e.g. Team A" />
        </label>
        <button type="submit" className="nur-primary nur-small">Add</button>
      </form>

      <div className="nur-list">
        {roles.length === 0 ? <span className="nur-empty">No roles yet</span> : roles.map((r) => (
          <span key={r.roleId} className="nur-chip">{r.roleName}{r.seesAllWorkOrders ? " · sees all" : ""}</span>
        ))}
      </div>

      <form className="nur-inline" onSubmit={addLink}>
        <label>Role
          <select value={link.roleId} onChange={(e) => setLink({ ...link, roleId: e.target.value })}>
            <option value="">Select</option>
            {roles.map((r) => <option key={r.roleId} value={r.roleId}>{r.roleName}</option>)}
          </select>
        </label>
        <label>Branch
          <select value={link.orgId} onChange={(e) => setLink({ ...link, orgId: e.target.value })}>
            <option value="">Select</option>
            {branches.map((b) => <option key={b.orgId} value={b.orgId}>{b.name}</option>)}
          </select>
        </label>
        <button type="submit" className="nur-primary nur-small">Link</button>
      </form>

      <table className="nur-table">
        <thead><tr><th>Role</th><th>Branch</th><th /></tr></thead>
        <tbody>
          {links.length === 0 ? (
            <tr><td colSpan={3} className="nur-empty">No links yet</td></tr>
          ) : links.map((l) => (
            <tr key={`${l.roleId}-${l.orgId}`}>
              <td>{l.roleName || l.roleId}</td>
              <td>{l.branchName || l.orgId}</td>
              <td><button type="button" className="nur-link" onClick={() => removeLink(l)}>Remove</button></td>
            </tr>
          ))}
        </tbody>
      </table>

      {msg.text && <p className={`nur-msg ${msg.type === "error" ? "nur-error" : "nur-success"}`}>{msg.text}</p>}
      <p className="nur-foot">Users see only work orders made by their own role. ADMIN, SUPER_ADMIN and SECURITY_ADMIN see all.</p>
    </div>
  )
}

export default NewUserRegister
