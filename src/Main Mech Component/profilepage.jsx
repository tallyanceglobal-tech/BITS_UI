import { useState } from "react"
import { FiEye, FiEyeOff, FiArrowLeft, FiUser, FiMail, FiLock, FiCheck } from "react-icons/fi"
import api from "../config/apiinstance"
import API_NATURAL from "../config/api"

const API_LOGIN = `${API_NATURAL.MAIN_API}/api`

const ProfileView = ({ onBack }) => {
  const [isEditing, setIsEditing] = useState(false)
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
  const [success, setSuccess] = useState(false)

  const user = JSON.parse(localStorage.getItem("user") || "{}")

  // Load current data
  const loadUserData = () => {
    setFormData({
      username: user.username || "",
      newEmail: user.email || "",
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    })
  }

  const handleEditClick = () => {
    loadUserData()
    setIsEditing(true)
    setSuccess(false)
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    setErrors(prev => ({ ...prev, [name]: "" }))
  }

  const togglePassword = (field) => {
    setShowPassword(prev => ({ ...prev, [field]: !prev[field] }))
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.username.trim()) newErrors.username = "Username is required"
    if (!formData.newEmail.trim()) newErrors.newEmail = "Email is required"
    else if (!/\S+@\S+\.\S+/.test(formData.newEmail)) newErrors.newEmail = "Invalid email"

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

    try {
      const response = await api.post(
        `${API_LOGIN}/update/profile`,
        {
          currentEmail: user.email,
          username: formData.username,
          newEmail: formData.newEmail,
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword,
        },
         
      )

      // Update localStorage
      const updatedUser = {
        ...user,
        email: formData.newEmail,
        username: formData.username,
      }
      localStorage.setItem("user", JSON.stringify(updatedUser))
      if (response.data.token) {
        localStorage.setItem("authToken", response.data.token)
      }

      setSuccess(true)
      setTimeout(() => {
        setIsEditing(false)
        setSuccess(false)
      }, 2000)
    } catch (err) {
      setErrors({ submit: err.response?.data || "Update failed. Wrong password?" })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="profile-master-container">
      {/* Main Profile View */}
      {!isEditing ? (
        <div className="profile-main-view">
          <div className="profile-header">
            <button
  className="profile-back-btn"
  onClick={onBack}
  style={{
    backgroundColor: '#001f3f', // navy
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 16px',
    border: 'none',
    borderRadius: '8px',
    fontSize: '15px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'background-color 0.3s ease, transform 0.2s ease',
  }}
  onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#003366')}
  onMouseOut={(e) => (e.currentTarget.style.backgroundColor = '#001f3f')}
  onMouseDown={(e) => (e.currentTarget.style.transform = 'scale(0.97)')}
  onMouseUp={(e) => (e.currentTarget.style.transform = 'scale(1)')}
>
  <FiArrowLeft size={20} /> Back
</button>

            <h2 className="profile-title">My Profile</h2>
          </div>

          <div className="profile-grid">
            <div className="profile-card">
              <div className="profile-card-header">
                <FiUser className="card-icon" />
                <h3>User Information</h3>
              </div>
              <div className="profile-card-body">
                <div className="info-row">
                  <span>Full Name</span>
                  <strong>{user.fullname || "Not set"}</strong>
                </div>
                <div className="info-row">
                  <span>Username</span>
                  <strong>{user.username || "N/A"}</strong>
                </div>
                <div className="info-row">
                  <span>Email</span>
                  <strong>{user.email || "N/A"}</strong>
                </div>
                <div className="info-row">
                  <span>Role</span>
                  <span className="role-badge">{user.role || "User"}</span>
                </div>
                <div className="profile-card highlight">
              <div className="profile-card-header">
                <FiLock className="card-icon" />
                <h3>update</h3>
              </div>
              <div className="profile-card-body center">
                <button className="edit-profile-btn" onClick={handleEditClick}>
                  <FiCheck /> Update Profile & Password
                </button>
              </div>
            </div>
              </div>
            </div>

            
          </div>
        </div>
      ) : (
        /* Edit Form - Slides in from right */
        <div className="profile-edit-panel">
          <div className="edit-header">
           <button
  className="back-from-edit"
  onClick={() => setIsEditing(false)}
  style={{
    backgroundColor: '#001f3f', // navy blue
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 16px',
    border: 'none',
    borderRadius: '8px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'background-color 0.3s ease, transform 0.2s ease',
  }}
  onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#003366')}
  onMouseOut={(e) => (e.currentTarget.style.backgroundColor = '#001f3f')}
  onMouseDown={(e) => (e.currentTarget.style.transform = 'scale(0.97)')}
  onMouseUp={(e) => (e.currentTarget.style.transform = 'scale(1)')}
>
  <FiArrowLeft size={18} /> Back
</button>

            <h3>Update Profile</h3>
          </div>

          <form onSubmit={handleSubmit} className="edit-form">
            {success && (
              <div className="success-banner">
                Profile updated successfully!
              </div>
            )}

            <div className="form-group">
              <label><FiUser /> Username</label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="Enter username"
              />
              {errors.username && <span className="error">{errors.username}</span>}
            </div>

            <div className="form-group">
              <label><FiMail /> Email</label>
              <input
                type="email"
                name="newEmail"
                value={formData.newEmail}
                onChange={handleChange}
                placeholder="Enter new email"
              />
              {errors.newEmail && <span className="error">{errors.newEmail}</span>}
            </div>

            <div className="form-group">
              <label><FiLock /> Current Password</label>
              <div className="password-wrapper">
                <input
                  type={showPassword.current ? "text" : "password"}
                  name="currentPassword"
                  value={formData.currentPassword}
                  onChange={handleChange}
                  placeholder="Required to save changes"
                />
                <button type="button" onClick={() => togglePassword("current")}>
                  {showPassword.current ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
              {errors.currentPassword && <span className="error">{errors.currentPassword}</span>}
            </div>

            <div className="form-group">
              <label><FiLock /> New Password</label>
              <div className="password-wrapper">
                <input
                  type={showPassword.new ? "text" : "password"}
                  name="newPassword"
                  value={formData.newPassword}
                  onChange={handleChange}
                />
                <button type="button" onClick={() => togglePassword("new")}>
                  {showPassword.new ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
              {errors.newPassword && <span className="error">{errors.newPassword}</span>}
            </div>

            <div className="form-group">
              <label><FiLock /> Confirm Password</label>
              <div className="password-wrapper">
                <input
                  type={showPassword.confirm ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                />
                <button type="button" onClick={() => togglePassword("confirm")}>
                  {showPassword.confirm ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
              {errors.confirmPassword && <span className="error">{errors.confirmPassword}</span>}
            </div>

            {errors.submit && <div className="error-banner">{errors.submit}</div>}

            <div className="form-actions">
              <button type="button" className="cancel" onClick={() => setIsEditing(false)}>
                Cancel
              </button>
              <button type="submit" className="save" disabled={isLoading}>
                {isLoading ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}

      <style jsx>{`
        .profile-master-container {
          position: relative;
          width: 100%;
          height: 100%;
          overflow: hidden;
          background: #f0f2f5;
        }

        .profile-main-view, .profile-edit-panel {
          transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .profile-main-view {
          transform: ${isEditing ? 'translateX(-100%)' : 'translateX(0)'};
        }

        .profile-edit-panel {
          position: absolute;
          top: 0; left: 0; right: 0; bottom: 0;
          background: white;
          padding: 20px;
          transform: ${isEditing ? 'translateX(0)' : 'translateX(100%)'};
          box-shadow: -5px 0 15px rgba(0,0,0,0.1);
        }

        /* Rest of your beautiful styles */
        .profile-header { display: flex; align-items: center; gap: 15px; margin-bottom: 25px; padding-bottom: 15px; border-bottom: 1px solid #e0e0e0; }
        .profile-back-btn { background: none; border: none; font-size: 20px; cursor: pointer; padding: 8px; border-radius: 50%; transition: 0.2s; }
        .profile-back-btn:hover { background: #eee; }
        .profile-title { font-size: 24px; font-weight: 600; color: #333; margin: 0; }

        .profile-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; }
        .profile-card { background: white; border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.08); overflow: hidden; }
        .profile-card:hover { transform: translateY(-5px); box-shadow: 0 8px 20px rgba(0,0,0,0.12); }

        .profile-card-header { padding: 16px 20px; background: #f8f9fa; border-bottom: 1px solid #eee; display: flex; align-items: center; gap: 10px; }
        .highlight .profile-card-header { background: linear-gradient(135deg, #e3f2fd, #bbdefb); }
        .card-icon { color: #1976d2; }

        .profile-card-body { padding: 20px; }
        .center { display: flex; justify-content: center; align-items: center; min-height: 120px; }
        .info-row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px dashed #eee; }
        .info-row:last-child { border: none; }
        .role-badge { background: #e3f2fd; color: #1976d2; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; }

        .edit-profile-btn, .save {
          background: linear-gradient(135deg, #42a5f5, #1976d2);
          color: white; border: none; padding: 12px 24px; border-radius: 8px;
          font-weight: 600; cursor: pointer; transition: 0.3s; box-shadow: 0 4px 10px rgba(25,118,210,0.3);
        }
        .edit-profile-btn:hover, .save:hover { transform: translateY(-2px); box-shadow: 0 6px 15px rgba(25,118,210,0.4); }

        /* Edit Form Styles */
        .edit-header { display: flex; align-items: center; gap: 15px; margin-bottom: 25px; padding-bottom: 15px; border-bottom: 1px solid #e0e0e0; }
        .back-from-edit { background: none; border: none; font-size: 20px; cursor: pointer; }

        .form-group { margin-bottom: 18px; }
        .form-group label { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; font-weight: 600; color: #333; }
        .form-group input { width: 100%; padding: 12px 14px; border: 1px solid #ddd; border-radius: 8px; font-size: 15px; }

        .password-wrapper { position: relative; }
        .password-wrapper input { padding-right: 45px; }
        .password-wrapper button {
          position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
          background: none; border: none; cursor: pointer; color: #666;
        }

        .error { color: #e74c3c; font-size: 13px; margin-top: 5px; display: block; }
        .success-banner, .error-banner {
          padding: 12px; border-radius: 8px; margin-bottom: 20px; text-align: center; font-weight: 600;
        }
        .success-banner { background: #d4edda; color: #155724; border: 1px solid #c3e6cb; }
        .error-banner { background: #f8d7da; color: #721c24; border: 1px solid #f5c6cb; }

        .form-actions { display: flex; gap: 12px; margin-top: 30px; }
        .cancel { flex: 1; padding: 12px; background: #f0f0f0; border: none; border-radius: 8px; cursor: pointer; }
        .save { flex: 1; }

        @media (max-width: 768px) {
          .profile-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  )
}

export default ProfileView;