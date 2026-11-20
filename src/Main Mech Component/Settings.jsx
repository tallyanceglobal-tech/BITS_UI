import { useState } from "react"
import ProfileView from "../Main Mech Component/profilepage"
import DataAuditing from "../Main Mech Component/dataauditingpage"
import "../Design Component/Settings.css"
import { AiOutlineAudit } from "react-icons/ai"
import { MdPeople, MdAdminPanelSettings, MdAccountCircle, MdAssignmentInd,
  MdBusiness, MdManageSearch, MdInventory2, MdHandshake, MdTune,
  MdNotificationsActive, MdFactCheck, MdBackup, MdKey, MdWebhook,
  MdExtension, MdImportExport, MdGroup, MdStorage, MdSettings,
  MdIntegrationInstructions } from "react-icons/md"
import { RiShieldUserFill, RiDashboard3Fill } from "react-icons/ri"
import { MdChevronRight } from "react-icons/md"
import ManageUsers from "../Main Mech Component/manageusers"
import ManageRoles from "../Main Mech Component/manageroles"
import bitsAuthService from "../config/bitsAuthService"

const isAdminUser = () => {
  try {
    const u = JSON.parse(localStorage.getItem("user"))
    return u?.email === "info@bellaryinfotech.com"
  } catch { return false }
}

const isSecurityAdmin = () => {
  try {
    const u = JSON.parse(localStorage.getItem("user"))
    return u?.roleName?.toUpperCase() === "SECURITY_ADMIN"
  } catch { return false }
}

const menuSections = [
  {
    id: "user-management",
    title: "User Management",
    accent: "#6366f1",
    accentLight: "#eef2ff",
    headerIcon: <MdGroup size={20} />,
    items: [
      { label:"All Users",       icon:<MdPeople size={20}/>,         action:"users" },
      { label:"Admin Dashboard", icon:<RiDashboard3Fill size={20}/>, action:"admin",    adminOnly:true },
      { label:"Profile",         icon:<MdAccountCircle size={20}/>,  action:"profile",  nonAdminOnly:true },
      { label:"User Roles",      icon:<RiShieldUserFill size={20}/>, action:"userrole" },
      { label:"Data Auditing",   icon:<AiOutlineAudit size={20}/>,   action:"assignroles" },
    ],
  },
  {
    id: "master-data",
    title: "Master Data",
    accent: "#0ea5e9",
    accentLight: "#f0f9ff",
    headerIcon: <MdStorage size={20} />,
    items: [
      { label:"Customers",          icon:<MdBusiness size={20}/>,     action:"customers" },
      { label:"Core Lookup Values", icon:<MdManageSearch size={20}/>, action:"corelookup" },
      { label:"Product Catalogs",   icon:<MdInventory2 size={20}/>,   action:"products" },
      { label:"Vendors",            icon:<MdHandshake size={20}/>,    action:"vendors" },
    ],
  },
  {
    id: "system",
    title: "System",
    accent: "#10b981",
    accentLight: "#ecfdf5",
    headerIcon: <MdSettings size={20} />,
    items: [
      { label:"Preferences",      icon:<MdTune size={20}/>,               action:"preferences" },
      { label:"Notifications",    icon:<MdNotificationsActive size={20}/>, action:"notifications" },
      { label:"Audit Logs",       icon:<MdFactCheck size={20}/>,           action:"auditlogs" },
      { label:"Backup & Restore", icon:<MdBackup size={20}/>,              action:"backup" },
    ],
  },
  {
    id: "integrations",
    title: "Integrations",
    accent: "#f59e0b",
    accentLight: "#fffbeb",
    headerIcon: <MdIntegrationInstructions size={20} />,
    items: [
      { label:"API Keys",         icon:<MdKey size={20}/>,          action:"apikeys" },
      { label:"Webhooks",         icon:<MdWebhook size={20}/>,      action:"webhooks" },
      { label:"Third Party Apps", icon:<MdExtension size={20}/>,    action:"thirdparty" },
      { label:"Import / Export",  icon:<MdImportExport size={20}/>, action:"importexport" },
    ],
  },
]

const SettingsPage = ({ onCoreLookupClick, onUserRoleClick, onUsersClick, onAdminDashboardClick }) => {
  const [currentView, setCurrentView] = useState("menu")
  const [activeItem, setActiveItem]   = useState(null)

  const handleBack = () => { setCurrentView("menu"); setActiveItem(null) }

  const handleAction = (action) => {
    setActiveItem(action)
    switch (action) {
      case "users":       setCurrentView("users");        break
      case "userrole":    setCurrentView("userrole");     break
      case "admin":       onAdminDashboardClick?.();      break
      case "profile":     setCurrentView("profile");      break
      case "corelookup":  onCoreLookupClick?.();          break
      case "assignroles": setCurrentView("dataauditing"); break
      default:            break
    }
  }

  if (currentView === "profile")      return <ProfileView onBack={handleBack} />
  if (currentView === "dataauditing") return <DataAuditing onBack={handleBack} />
  if (currentView === "users")        return <UserData />
  if (currentView === "userrole")     return <UserRolesData />

  return (
    <div className="jasmine-settings-root">
      <div className="jasmine-settings-topbar">
        <div className="jasmine-settings-topbar-left">
          <div className="jasmine-settings-topbar-icon"><MdSettings size={22} /></div>
          <div className="jasmine-settings-topbar-text">
            <h1 className="jasmine-settings-topbar-title">Settings</h1>
            <p className="jasmine-settings-topbar-sub">Manage your application preferences and configurations</p>
          </div>
        </div>
        <div className="jasmine-settings-version-badge">
          <span className="jasmine-settings-live-dot"></span>
          26.5.release bellary infotech
        </div>
      </div>
      <div className="jasmine-settings-body">
        <div className="jasmine-settings-grid">
          {menuSections.map((section, idx) => (
            <div key={section.id} className="jasmine-settings-card"
              style={{ "--jasmine-accent":section.accent, "--jasmine-accent-light":section.accentLight,
                animationDelay:`${idx*0.08}s` }}>
              <div className="jasmine-settings-card-header">
                <div className="jasmine-settings-card-icon">{section.headerIcon}</div>
                <span className="jasmine-settings-card-title">{section.title}</span>
              </div>
              <div className="jasmine-settings-card-body">
                {section.items.map(item => {
                  if (item.adminOnly && !isAdminUser()) return null
                  if (item.nonAdminOnly && isAdminUser()) return null
                  const restricted = (item.action==="users"||item.action==="userrole") && !isSecurityAdmin()
                  return (
                    <button key={item.action}
                      className={`jasmine-settings-item ${activeItem===item.action?"jasmine-settings-item-active":""} ${restricted?"jasmine-settings-item-disabled":""}`}
                      onClick={() => !restricted && handleAction(item.action)}
                      title={restricted?"Access restricted to Security Admin":undefined}
                      style={restricted?{opacity:0.4,cursor:"not-allowed"}:{}}>
                      <span className="jasmine-settings-item-icon">{item.icon}</span>
                      <span className="jasmine-settings-item-label">
                        {item.label}{restricted&&" 🔒"}
                      </span>
                      <span className="jasmine-settings-item-arrow"><MdChevronRight size={18}/></span>
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
        <div className="jasmine-settings-footer">
          <span>BellaryInfotech Billing App</span>
          <span className="jasmine-settings-footer-dot">·</span>
          <span>© 2025 bellaryinfotech.com</span>
          <span className="jasmine-settings-footer-dot">·</span>
          <span>All rights reserved</span>
        </div>
      </div>
    </div>
  )
}

export default SettingsPage;
