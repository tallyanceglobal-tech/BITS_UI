import { X } from "lucide-react";
import "../Design Component/user-roles-modal.css";  

const UserRolesModal = ({ onClose, onSave }) => {
  return (
    <div className="user-roles-modal-overlay">
      <div className="user-roles-modal-content">
        <div className="user-roles-modal-header">
          <h2 className="user-roles-modal-title">User Details</h2>
          <button className="user-roles-modal-close-button" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <div className="user-roles-tabs">
          <div className="user-roles-tab-item active">User Details</div>
          {/* User Attributes and User Preferences tabs are intentionally omitted as per request */}
        </div>

        <div className="user-roles-form-container">
          <div className="user-roles-form-grid">
            {/* Left Column */}
            <div className="form-column">
            <div className="form-group">
                <label htmlFor="role" className="form-label">
                  <span className="label-indicator"></span>Role
                </label>
                <select id="role" className="form-select">
                  <option value="">Select Role...</option>
                  <option value="admin">Admin</option>
                  <option value="security-admin">Security Admin</option>
                  <option value="read-only">Read Only</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="userName" className="form-label">
                  <span className="label-indicator"></span>User Name
                </label>
                <input type="text" id="userName" className="form-input" placeholder="Must be an Email" />
              </div>
              <div className="form-group">
                <label htmlFor="firstName" className="form-label">
                  <span className="label-indicator"></span>First Name
                </label>
                <input type="text" id="firstName" className="form-input" placeholder="Enter your First Name" />
              </div>
              <div className="form-group">
                <label htmlFor="lastName" className="form-label">
                  <span className="label-indicator"></span>Last Name
                </label>
                <input type="text" id="lastName" className="form-input" placeholder="Enter your Last Name" />
              </div>
              <div className="form-group">
                <label htmlFor="activationDate" className="form-label">
                  <span className="label-indicator"></span>Activation Date
                </label>
                <input type="date" id="activationDate" className="form-input" />
              </div>
              <div className="form-group">
                <label htmlFor="statusChangeDate" className="form-label">
                  <span className="label-indicator"></span>Status Change Date
                </label>
                <input type="date" id="statusChangeDate" className="form-input" />
              </div>
              <div className="form-group">
                <label htmlFor="emailAddress" className="form-label">
                  <span className="label-indicator"></span>Email Address
                </label>
                <input type="email" id="emailAddress" className="form-input" placeholder="Enter your Email Address" />
              </div>
              <div className="form-group form-checkbox-group">
                <input type="checkbox" id="readOnlyUser" className="form-checkbox" />
                <label htmlFor="readOnlyUser" className="form-label-checkbox">
                  Read Only User
                </label>
              </div>
               
            </div>

            {/* Right Column */}
            <div className="form-column">
              <div className="form-group">
                <label htmlFor="companyName" className="form-label">
                  Company Name
                </label>
                <input type="text" id="companyName" className="form-input" placeholder="Enter your Company Name" />
              </div>
               
              <div className="form-group">
                <label htmlFor="city" className="form-label">
                  City
                </label>
                <input type="text" id="city" className="form-input" placeholder="Enter your City" />
              </div>
              <div className="form-group">
                <label htmlFor="stateProvince" className="form-label">
                  State/Province
                </label>
                <input type="text" id="stateProvince" className="form-input" placeholder="Enter your State" />
              </div>
              <div className="form-group">
                <label htmlFor="country" className="form-label">
                  Country
                </label>
                <input type="text" id="country" className="form-input" placeholder="Enter your Country" />
              </div>
               
              
               
               
            </div>
          </div>
        </div>

        <div className="user-roles-modal-footer">
          <button className="modal-footer-button cancel" onClick={onClose}>
            Cancel
          </button>
          <button className="modal-footer-button save" onClick={onSave}>
            Save
          </button>
        </div>
      </div>
    </div>
  )
}

export default UserRolesModal;
