import { useState, useEffect } from "react"
import api from "../config/apiinstance"
import API_NATURAL from "../config/api"

const API_LOGIN = `${API_NATURAL.MAIN_API}/api`

const ChangeProfilePopup = ({ isOpen, onClose, onUpdateSuccess }) => {
  const [formData, setFormData] = useState({
    username: "",
    newEmail: "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  })

  const [errors, setErrors] = useState({})
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false,
  })

  useEffect(() => {
    if (isOpen) {
      const user = JSON.parse(localStorage.getItem("user") || "{}")
      if (user.email) {
        setFormData(prev => ({
          ...prev,
          newEmail: user.email,
          username: user.username || ""
        }))
      }
    }
  }, [isOpen])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    setErrors(prev => ({ ...prev, [name]: "" }))
  }

  const validateForm = () => {
    const newErrors = {}

    const user = JSON.parse(localStorage.getItem("user") || "{}")
    const currentEmail = user.email

    if (!currentEmail) {
      newErrors.submit = "User not found. Please login again."
      setErrors(newErrors)
      return false
    }

    if (!formData.username.trim()) newErrors.username = "Username is required"
    if (!formData.newEmail.trim()) newErrors.newEmail = "Email is required"
    else if (!/\S+@\S+\.\S+/.test(formData.newEmail)) newErrors.newEmail = "Invalid email format"

    if (!formData.currentPassword) newErrors.currentPassword = "Current password required"
    if (!formData.newPassword) newErrors.newPassword = "New password required"
    else if (formData.newPassword.length < 8) newErrors.newPassword = "Min 8 characters"
    if (formData.newPassword !== formData.confirmPassword)
      newErrors.confirmPassword = "Passwords don't match"

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) return

    setIsLoading(true)

    const token = localStorage.getItem("authToken")
    const user = JSON.parse(localStorage.getItem("user") || "{}")
    const currentEmail = user.email

    if (!token || !currentEmail) {
      setErrors({ submit: "Session expired. Please login again." })
      setIsLoading(false)
      return
    }

    try {
      const response = await api.post(
        `${API_LOGIN}/update/profile`,
        {
          currentEmail: currentEmail,        
          username: formData.username,
          newEmail: formData.newEmail,
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword,
        },
      )

  
      const updatedUser = {
        ...user,
        email: formData.newEmail,
        username: formData.username,
      }
      localStorage.setItem("user", JSON.stringify(updatedUser))
      if (response.data.token) {
        localStorage.setItem("authToken", response.data.token)
      }

      onUpdateSuccess()
      onClose()
    } catch (err) {
      const msg = err.response?.data || "Update failed. Check your current password."
      setErrors({ submit: msg })
    } finally {
      setIsLoading(false)
    }
  }

  if (!isOpen) return null

  return (
     <div className="popup-overlay" onClick={onClose}>
      <div className="popup-content" onClick={e => e.stopPropagation()}>
        <div className="popup-header">
          <h2>Update Profile</h2>
          <button className="popup-close" onClick={onClose}>X</button>
        </div>

        <form onSubmit={handleSubmit} className="profile-update-form">

          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              disabled={isLoading}
              placeholder="Enter new username"
            />
            {errors.username && <span className="error-message">{errors.username}</span>}
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="newEmail"
              value={formData.newEmail}
              onChange={handleChange}
              disabled={isLoading}
              placeholder="Enter new email"
            />
            {errors.newEmail && <span className="error-message">{errors.newEmail}</span>}
          </div>

          <div className="form-group">
            <label>Current Password</label>
            <div className="password-input-wrapper">
              <input
                type={showPassword.current ? "text" : "password"}
                name="currentPassword"
                value={formData.currentPassword}
                onChange={handleChange}
                disabled={isLoading}
              />
              <button type="button" className="password-toggle-icon"
                onClick={() => setShowPassword(p => ({ ...p, current: !p.current }))}>
                {showPassword.current ? "Hidden" : "Visible"}
              </button>
            </div>
            {errors.currentPassword && <span className="error-message">{errors.currentPassword}</span>}
          </div>

          <div className="form-group">
            <label>New Password</label>
            <div className="password-input-wrapper">
              <input
                type={showPassword.new ? "text" : "password"}
                name="newPassword"
                value={formData.newPassword}
                onChange={handleChange}
                disabled={isLoading}
              />
              <button type="button" className="password-toggle-icon"
                onClick={() => setShowPassword(p => ({ ...p, new: !p.new }))}>
                {showPassword.new ? "Hidden" : "Visible"}
              </button>
            </div>
            {errors.newPassword && <span className="error-message">{errors.newPassword}</span>}
          </div>

          <div className="form-group">
            <label>Confirm New Password</label>
            <div className="password-input-wrapper">
              <input
                type={showPassword.confirm ? "text" : "password"}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                disabled={isLoading}
              />
              <button type="button" className="password-toggle-icon"
                onClick={() => setShowPassword(p => ({ ...p, confirm: !p.confirm }))}>
                {showPassword.confirm ? "Hidden" : "Visible"}
              </button>
            </div>
            {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
          </div>

          {errors.submit && <div className="error-alert">{errors.submit}</div>}

          <div className="popup-actions">
            <button type="button" className="cancel-btn" onClick={onClose} disabled={isLoading}>
              Cancel
            </button>
            <button type="submit" className="update-btn" disabled={isLoading}>
              {isLoading ? "Updating..." : "Update Profile"}
            </button>
          </div>
        </form>
      </div>
    <style>{`
        .popup-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }

        .popup-content {
          background: white;
          border-radius: 8px;
          padding: 30px;
          width: 100%;
          max-width: 400px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
          animation: slideIn 0.3s ease-out;
        }

        @keyframes slideIn {
          from {
            transform: translateY(-50px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        .popup-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          border-bottom: 2px solid #f0f0f0;
          padding-bottom: 15px;
        }

        .popup-header h2 {
          margin: 0;
          font-size: 20px;
          color: #333;
        }

        .popup-close {
          background: none;
          border: none;
          font-size: 24px;
          cursor: pointer;
          color: #999;
          padding: 0;
          width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .popup-close:hover {
          color: #333;
        }

        .profile-update-form {
          display: flex;
          flex-direction: column;
          gap: 15px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
        }

        .form-group label {
          margin-bottom: 5px;
          font-weight: 600;
          color: #333;
          font-size: 14px;
        }

        .form-group input {
          padding: 10px 12px;
          border: 1px solid #ddd;
          border-radius: 6px;
          font-size: 14px;
          font-family: inherit;
          transition: border-color 0.3s;
        }

        .form-group input:focus {
          outline: none;
          border-color: #4a90e2;
          box-shadow: 0 0 0 3px rgba(74, 144, 226, 0.1);
        }

        .form-group input:disabled {
          background-color: #f5f5f5;
          color: #999;
          cursor: not-allowed;
        }

        .password-input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .password-input-wrapper input {
          width: 100%;
          padding-right: 40px;
        }

        .password-toggle-icon {
          position: absolute;
          right: 10px;
          background: none;
          border: none;
          cursor: pointer;
          font-size: 18px;
          padding: 0;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .error-message {
          color: #e74c3c;
          font-size: 12px;
          margin-top: 4px;
        }

        .error-alert {
          background-color: #ffe6e6;
          border: 1px solid #e74c3c;
          color: #c0392b;
          padding: 10px 12px;
          border-radius: 6px;
          font-size: 14px;
          margin: 10px 0;
        }

        .popup-actions {
          display: flex;
          gap: 10px;
          margin-top: 20px;
          padding-top: 15px;
          border-top: 2px solid #f0f0f0;
        }

        .cancel-btn,
        .update-btn {
          flex: 1;
          padding: 10px 16px;
          border: none;
          border-radius: 6px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
        }

        .cancel-btn {
          background-color: #f0f0f0;
          color: #333;
        }

        .cancel-btn:hover:not(:disabled) {
          background-color: #e0e0e0;
        }

        .update-btn {
          background-color: #4a90e2;
          color: white;
        }

        .update-btn:hover:not(:disabled) {
          background-color: #357abd;
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(74, 144, 226, 0.3);
        }

        .cancel-btn:disabled,
        .update-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  )
}

export default ChangeProfilePopup