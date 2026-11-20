import { X, Calendar, Plus } from "lucide-react";
import { useState, useEffect } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import axios from "axios";
import "../Design Component/assign-roles.css";
import "../Design Component/add-permission-modal.css";
import API_NATURAL from "../config/api";

const AssignRole = ({ onBack, onBackToHome }) => {
  const [activeTab, setActiveTab] = useState("role-information")
  const [isEditMode, setIsEditMode] = useState(true)
  const [savedRoleId, setSavedRoleId] = useState(null)
  const [formData, setFormData] = useState({
    roleName: "",
    dateFrom: null,
    dateTo: null,
    readOnly: false,
    roleInformation1: "",
    roleInformation2: "",
    roleInformation3: "",
    comments: "",
  })
  const [showDateFromPicker, setShowDateFromPicker] = useState(false)
  const [showDateToPicker, setShowDateToPicker] = useState(false)
  const [showAddPermissionPopup, setShowAddPermissionPopup] = useState(false)
  const [loading, setSaving] = useState(false)
  const [permissions, setPermissions] = useState([])
  const [availableRoles, setAvailableRoles] = useState([])
  const [filteredAvailableRoles, setFilteredAvailableRoles] = useState([])
  const [selectedRoles, setSelectedRoles] = useState([])
  const [availableSearchQuery, setAvailableSearchQuery] = useState("")
  const [selectedSearchQuery, setSelectedSearchQuery] = useState("")
  const [filteredSelectedRoles, setFilteredSelectedRoles] = useState([])
  const [rolePermissions, setRolePermissions] = useState([])
  const [pendingPermissions, setPendingPermissions] = useState([])

  // API Base URL
  const API_BASE_URL = `${API_NATURAL.MAIN_API}/api/V2.0`

  // Load permissions when component mounts or when savedRoleId changes
  useEffect(() => {
    if (savedRoleId) {
      loadRolePermissions(savedRoleId)
    }
  }, [savedRoleId])

  // Load permissions when switching to permissions tab
  useEffect(() => {
    if (activeTab === "permissions" && savedRoleId) {
      loadRolePermissions(savedRoleId)
    }
  }, [activeTab, savedRoleId])

  const handleInputChange = (field, value) => {
    if (!isEditMode) return
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const formatDate = (date) => {
    if (!date) return ""
    return date
      .toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
      .replace(/ /g, "-")
  }

  const formatDateForAPI = (date) => {
    if (!date) return null
    return date.toISOString().split("T")[0]
  }

  const parseAPIDate = (dateString) => {
    if (!dateString) return null
    return new Date(dateString)
  }

  const handleSave = async () => {
    if (!formData.roleName.trim()) {
      alert("Role Name is required")
      return
    }
    if (!formData.dateFrom) {
      alert("Date From is required")
      return
    }

    try {
      setSaving(true)
      const roleData = {
        roleName: formData.roleName,
        dateFrom: formatDateForAPI(formData.dateFrom),
        dateTo: formatDateForAPI(formData.dateTo),
        roleInformation1: formData.roleInformation1,
        roleInformation2: formData.roleInformation2,
        roleInformation3: formData.roleInformation3,
        comments: formData.comments,
        readOnly: formData.readOnly ? "Y" : "N",
        createdBy: 1,
        tenantId: 1,
      }

      let response
      if (savedRoleId) {
        response = await axios.put(`${API_BASE_URL}/updateCoreRole/details?roleId=${savedRoleId}`, roleData, {
          headers: {
            "Content-Type": "application/json",
          },
        })
      } else {
        response = await axios.post(`${API_BASE_URL}/createCoreRole/details`, roleData, {
          headers: {
            "Content-Type": "application/json",
          },
        })
      }

      if (response.status === 200 || response.status === 201) {
        const savedRole = response.data
        setSavedRoleId(savedRole.roleId)
        setIsEditMode(false)

        setFormData({
          roleName: savedRole.roleName || "",
          dateFrom: parseAPIDate(savedRole.dateFrom),
          dateTo: parseAPIDate(savedRole.dateTo),
          roleInformation1: savedRole.roleInformation1 || "",
          roleInformation2: savedRole.roleInformation2 || "",
          roleInformation3: savedRole.roleInformation3 || "",
          comments: savedRole.comments || "",
          readOnly: savedRole.readOnly === "Y",
        })

        // Save any pending permissions now that we have a role ID
        if (pendingPermissions.length > 0) {
          await savePendingPermissions(savedRole.roleId)
        }

        alert(savedRoleId ? "Role updated successfully!" : "Role saved successfully!")
      }
    } catch (error) {
      console.error("Error saving role:", error)
      alert("Failed to save role: " + (error.response?.data || error.message))
    } finally {
      setSaving(false)
    }
  }

  // Save pending permissions to backend with role_id and role_name
  const savePendingPermissions = async (roleId) => {
    try {
      console.log("Saving pending permissions for roleId:", roleId)
      console.log("Pending permissions:", pendingPermissions)

      const permissionPromises = pendingPermissions.map(async (permission) => {
        // NEW STRUCTURE: Include both role_id and role_name
        const permissionData = {
          roleId: roleId, // The main role ID (the role we're creating/editing)
          perId: permission.selectedRoleId, // The selected role's ID from core_roles table
          roleName: permission.permissionName, // NEW: The selected role's name
          tenantId: 1,
          createdBy: 1,
        }

        console.log("Saving permission data with role_name:", permissionData)

        return await axios.post(`${API_BASE_URL}/createCoreRolePermission/details`, permissionData, {
          headers: {
            "Content-Type": "application/json",
          },
        })
      })

      await Promise.all(permissionPromises)
      setPendingPermissions([]) // Clear pending permissions

      // Reload permissions to show the saved ones
      await loadRolePermissions(roleId)
    } catch (error) {
      console.error("Error saving pending permissions:", error)
      alert("Failed to save pending permissions: " + (error.response?.data || error.message))
    }
  }

  const handleEdit = () => {
    setIsEditMode(true)
  }

  const handleCancel = () => {
    if (savedRoleId && !isEditMode) {
      onBack()
    } else if (savedRoleId && isEditMode) {
      loadRoleData(savedRoleId)
      setIsEditMode(false)
    } else {
      onBack()
    }
  }

  const loadRoleData = async (roleId) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/getCoreRoleById/details?roleId=${roleId}`)
      if (response.status === 200) {
        const role = response.data
        setFormData({
          roleName: role.roleName || "",
          dateFrom: parseAPIDate(role.dateFrom),
          dateTo: parseAPIDate(role.dateTo),
          roleInformation1: role.roleInformation1 || "",
          roleInformation2: role.roleInformation2 || "",
          roleInformation3: role.roleInformation3 || "",
          comments: role.comments || "",
          readOnly: role.readOnly === "Y",
        })
        await loadRolePermissions(roleId)
      }
    } catch (error) {
      console.error("Error loading role data:", error)
      alert("Failed to load role data")
    }
  }

  const handleAddPermission = () => {
    fetchAvailableRoles()
    setShowAddPermissionPopup(true)
  }

  const fetchAvailableRoles = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/getAllCoreRoles/details`)
      if (response.status === 200) {
        setAvailableRoles(response.data)
        setFilteredAvailableRoles(response.data)
      }
    } catch (error) {
      console.error("Error fetching available roles:", error)
      alert("Failed to fetch roles: " + (error.response?.data || error.message))
    }
  }

  const handleAvailableSearch = () => {
    if (!availableSearchQuery.trim()) {
      setFilteredAvailableRoles(availableRoles)
      return
    }
    const filtered = availableRoles.filter(
      (role) =>
        role.roleName?.toLowerCase().includes(availableSearchQuery.toLowerCase()) ||
        role.roleInformation1?.toLowerCase().includes(availableSearchQuery.toLowerCase()) ||
        role.comments?.toLowerCase().includes(availableSearchQuery.toLowerCase()),
    )
    setFilteredAvailableRoles(filtered)
  }

  const handleSelectedSearch = () => {
    if (!selectedSearchQuery.trim()) {
      setFilteredSelectedRoles(selectedRoles)
      return
    }
    const filtered = selectedRoles.filter(
      (role) =>
        role.roleName?.toLowerCase().includes(selectedSearchQuery.toLowerCase()) ||
        role.roleInformation1?.toLowerCase().includes(selectedSearchQuery.toLowerCase()) ||
        role.comments?.toLowerCase().includes(selectedSearchQuery.toLowerCase()),
    )
    setFilteredSelectedRoles(filtered)
  }

  const moveRolesToSelected = () => {
    const checkedRoles = []
    const checkboxes = document.querySelectorAll("input[data-available-role-id]:checked")

    checkboxes.forEach((checkbox) => {
      const roleId = checkbox.getAttribute("data-available-role-id")
      const role = availableRoles.find((r) => r.roleId.toString() === roleId)
      if (role && !selectedRoles.find((selected) => selected.roleId === role.roleId)) {
        checkedRoles.push(role)
      }
      checkbox.checked = false
    })

    if (checkedRoles.length > 0) {
      const newSelectedRoles = [...selectedRoles, ...checkedRoles]
      setSelectedRoles(newSelectedRoles)
      setFilteredSelectedRoles(newSelectedRoles)
    }
  }

  const moveRolesToAvailable = () => {
    const rolesToRemove = []
    const checkboxes = document.querySelectorAll("input[data-selected-role-id]:checked")

    checkboxes.forEach((checkbox) => {
      const roleId = Number.parseInt(checkbox.getAttribute("data-selected-role-id"))
      rolesToRemove.push(roleId)
      checkbox.checked = false
    })

    if (rolesToRemove.length > 0) {
      const newSelectedRoles = selectedRoles.filter((role) => !rolesToRemove.includes(role.roleId))
      setSelectedRoles(newSelectedRoles)
      setFilteredSelectedRoles(newSelectedRoles)
    }
  }

  // Save selected roles as permissions with role_id and role_name
  const handleSavePermissions = async () => {
    if (selectedRoles.length === 0) {
      alert("Please select at least one role")
      return
    }

    try {
      setSaving(true)

      console.log("Selected roles to save:", selectedRoles)

      // Create permission objects with role_id and role_name
      const newPermissions = selectedRoles.map((selectedRole, index) => ({
        id: Date.now() + index, // Use timestamp to avoid ID conflicts
        permissionName: selectedRole.roleName, // Role name for display
        permissionDescription: selectedRole.comments || selectedRole.roleInformation1 || "",
        readOnly: selectedRole.readOnly === "Y",
        selectedRoleId: selectedRole.roleId, // Store the selected role's ID for DB saving
        displayRoleId: selectedRole.roleId, // For display purposes
      }))

      console.log("New permissions created:", newPermissions)

      // Add to local permissions immediately for UI display
      const updatedPermissions = [...permissions, ...newPermissions]
      setPermissions(updatedPermissions)
      setRolePermissions(updatedPermissions)

      // If we have a saved role ID, save to backend immediately
      if (savedRoleId) {
        console.log("Saving to backend immediately for roleId:", savedRoleId)

        const permissionPromises = selectedRoles.map(async (selectedRole) => {
          // NEW STRUCTURE: Include both role_id and role_name
          const permissionData = {
            roleId: savedRoleId, // The main role ID
            perId: selectedRole.roleId, // The selected role's ID from core_roles table
            roleName: selectedRole.roleName, // NEW: The selected role's name
            tenantId: 1,
            createdBy: 1,
          }

          console.log("Saving permission to DB:", permissionData)

          return await axios.post(`${API_BASE_URL}/createCoreRolePermission/details`, permissionData, {
            headers: {
              "Content-Type": "application/json",
            },
          })
        })

        const results = await Promise.all(permissionPromises)
        console.log("Permission save results:", results)

        // Reload permissions from DB to get the latest data
        await loadRolePermissions(savedRoleId)
      } else {
        // If no saved role yet, store as pending permissions
        console.log("No saved role yet, storing as pending")

        const newPendingPermissions = selectedRoles.map((selectedRole, index) => ({
          id: Date.now() + index,
          permissionName: selectedRole.roleName,
          permissionDescription: selectedRole.comments || selectedRole.roleInformation1 || "",
          readOnly: selectedRole.readOnly === "Y",
          selectedRoleId: selectedRole.roleId, // Store for later DB saving
        }))

        setPendingPermissions([...pendingPermissions, ...newPendingPermissions])
        console.log("Updated pending permissions:", [...pendingPermissions, ...newPendingPermissions])
      }

      // Reset modal state
      setSelectedRoles([])
      setFilteredSelectedRoles([])
      setAvailableSearchQuery("")
      setSelectedSearchQuery("")
      setFilteredAvailableRoles(availableRoles)
      setShowAddPermissionPopup(false)

      alert("Permissions added successfully!")
    } catch (error) {
      console.error("Error saving permissions:", error)
      alert("Failed to save permissions: " + (error.response?.data || error.message))
    } finally {
      setSaving(false)
    }
  }

  const handleDeletePermission = async (permissionId, displayRoleId) => {
    if (!window.confirm("Are you sure you want to delete this permission?")) {
      return
    }

    try {
      setSaving(true)

      // Delete from backend if role is saved and permission exists there
      if (savedRoleId && displayRoleId) {
        try {
          const permissionsResponse = await axios.get(
            `${API_BASE_URL}/getCoreRolePermissionsByRoleId/details?roleId=${savedRoleId}`,
          )
          const existingPermissions = permissionsResponse.data
          const permissionToDelete = existingPermissions.find((p) => p.perId === displayRoleId)
          if (permissionToDelete) {
            await axios.delete(`${API_BASE_URL}/deleteCoreRolePermission/details?rpId=${permissionToDelete.rpId}`)
          }
        } catch (error) {
          console.log("Permission might not exist in DB yet, continuing with local deletion")
        }
      }

      // Remove from local state
      const updatedPermissions = permissions.filter((p) => p.id !== permissionId)
      setPermissions(updatedPermissions)
      const updatedRolePermissions = rolePermissions.filter((p) => p.id !== permissionId)
      setRolePermissions(updatedRolePermissions)

      // Also remove from pending permissions if it exists there
      const updatedPendingPermissions = pendingPermissions.filter((p) => p.id !== permissionId)
      setPendingPermissions(updatedPendingPermissions)

      alert("Permission deleted successfully!")
    } catch (error) {
      console.error("Error deleting permission:", error)
      alert("Failed to delete permission: " + (error.response?.data || error.message))
    } finally {
      setSaving(false)
    }
  }

  // Load existing permissions from database
  const loadRolePermissions = async (roleId) => {
    try {
      console.log("Loading permissions for roleId:", roleId)

      // Try the detailed API first
      let response
      try {
        response = await axios.get(`${API_BASE_URL}/getCoreRolePermissionsWithRoleDetails/details?roleId=${roleId}`)
      } catch (error) {
        console.log("Detailed API failed, trying basic API")
        // Fallback to basic API
        response = await axios.get(`${API_BASE_URL}/getCoreRolePermissionsByRoleId/details?roleId=${roleId}`)
      }

      if (response.status === 200 && response.data && response.data.length > 0) {
        console.log("Loaded permissions from DB:", response.data)

        const existingPermissions = response.data.map((perm, index) => ({
          id: `db_${perm.rpId || perm.perId || index}`, // Use rpId, perId, or fallback to index
          permissionName: perm.roleName || perm.role_name || `Role ${perm.perId}`, // Use roleName or role_name
          permissionDescription: perm.roleComments || perm.roleInformation1 || "",
          readOnly: perm.roleReadOnly === "Y",
          displayRoleId: perm.perId, // The role ID that was selected as permission
          dbRpId: perm.rpId, // Store the database record ID for deletion
        }))

        console.log("Processed permissions:", existingPermissions)

        setPermissions(existingPermissions)
        setRolePermissions(existingPermissions)
      } else {
        console.log("No permissions found for this role")
        setPermissions([])
        setRolePermissions([])
      }
    } catch (error) {
      console.error("Error loading role permissions:", error)
      // Don't show alert for loading errors, just log them
      setPermissions([])
      setRolePermissions([])
    }
  }

  const handleCancelAddPermission = () => {
    setSelectedRoles([])
    setFilteredSelectedRoles([])
    setAvailableSearchQuery("")
    setSelectedSearchQuery("")
    setFilteredAvailableRoles(availableRoles)
    setShowAddPermissionPopup(false)
  }

  // Calculate total permissions (saved + pending)
  const totalPermissions = permissions.length + pendingPermissions.length

  return (
    <div className="assignAppleRoles-container">
      {/* Header */}
      <div className="assignOrangeRoles-header">
        <div className="assignGrapeRoles-tabs">
          <button
            className={`assignMangoRoles-tab ${activeTab === "role-information" ? "assignPeachRoles-active" : ""}`}
            onClick={() => setActiveTab("role-information")}
          >
            Role Information
          </button>
          <button
            className={`assignMangoRoles-tab ${activeTab === "permissions" ? "assignPeachRoles-active" : ""}`}
            onClick={() => setActiveTab("permissions")}
          >
            Permissions {totalPermissions > 0 && `(${totalPermissions})`}
            {pendingPermissions.length > 0 && ` - ${pendingPermissions.length} pending`}
          </button>
        </div>
        <div className="assignPineappleRoles-actions">
          {!isEditMode && (
            <button className="assignCherryRoles-saveBtn" onClick={handleEdit}>
              Edit
            </button>
          )}
          {isEditMode && (
            <button className="assignCherryRoles-saveBtn" onClick={handleSave} disabled={loading}>
              {loading ? "Saving..." : "Save"}
            </button>
          )}
          <button className="assignStrawberryRoles-cancelBtn" onClick={handleCancel}>
            <X size={16} style={{ color: "red", fontWeight: "bold" }} />
            Cancel
          </button>
        </div>
      </div>

      {/* Content */}
      {activeTab === "role-information" && (
        <div className="assignLemonRoles-content">
          <div className="assignWatermelonRoles-formContainer">
            {/* Left Column */}
            <div className="assignKiwiRoles-leftSection">
              {/* Role Name */}
              <div className="assignBananaRoles-horizontalField">
                <label className="assignCoconutRoles-horizontalLabel">
                  Role Name <span className="assignDragonRoles-required">*</span>
                </label>
                <input
                  type="text"
                  className="assignElderberryRoles-horizontalInput"
                  placeholder="Enter role name"
                  value={formData.roleName}
                  onChange={(e) => handleInputChange("roleName", e.target.value)}
                  readOnly={!isEditMode}
                />
              </div>

              {/* Date From */}
              <div className="assignBananaRoles-horizontalField">
                <label className="assignCoconutRoles-horizontalLabel">
                  Date From <span className="assignDragonRoles-required">*</span>
                </label>
                <div className="assignFigRoles-horizontalDateWrapper">
                  <input
                    type="text"
                    className="assignElderberryRoles-horizontalInput"
                    placeholder="dd-MMM-yyyy"
                    value={formatDate(formData.dateFrom)}
                    readOnly
                  />
                  {isEditMode && (
                    <Calendar
                      size={16}
                      className="assignGrapefruitRoles-horizontalCalendarIcon"
                      onClick={() => setShowDateFromPicker(!showDateFromPicker)}
                    />
                  )}
                  {showDateFromPicker && isEditMode && (
                    <div className="assignDatePickerRoles-horizontalWrapper">
                      <DatePicker
                        selected={formData.dateFrom}
                        onChange={(date) => {
                          handleInputChange("dateFrom", date)
                          setShowDateFromPicker(false)
                        }}
                        dateFormat="dd-MMM-yyyy"
                        inline
                        onClickOutside={() => setShowDateFromPicker(false)}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Date To */}
              <div className="assignBananaRoles-horizontalField">
                <label className="assignCoconutRoles-horizontalLabel">Date To</label>
                <div className="assignFigRoles-horizontalDateWrapper">
                  <input
                    type="text"
                    className="assignElderberryRoles-horizontalInput"
                    placeholder="dd-MMM-yyyy"
                    value={formatDate(formData.dateTo)}
                    readOnly
                  />
                  {isEditMode && (
                    <Calendar
                      size={16}
                      className="assignGrapefruitRoles-horizontalCalendarIcon"
                      onClick={() => setShowDateToPicker(!showDateToPicker)}
                    />
                  )}
                  {showDateToPicker && isEditMode && (
                    <div className="assignDatePickerRoles-horizontalWrapper">
                      <DatePicker
                        selected={formData.dateTo}
                        onChange={(date) => {
                          handleInputChange("dateTo", date)
                          setShowDateToPicker(false)
                        }}
                        dateFormat="dd-MMM-yyyy"
                        inline
                        onClickOutside={() => setShowDateToPicker(false)}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Read Only */}
              <div className="assignBananaRoles-horizontalField">
                <label className="assignCoconutRoles-horizontalLabel">Read Only</label>
                <div className="assignHoneydewRoles-horizontalCheckboxWrapper">
                  <input
                    type="checkbox"
                    className="assignJackfruitRoles-horizontalCheckbox"
                    checked={formData.readOnly}
                    onChange={(e) => handleInputChange("readOnly", e.target.checked)}
                    disabled={!isEditMode}
                  />
                </div>
              </div>

              {/* Role Information 1 */}
              <div className="assignBananaRoles-horizontalField">
                <label className="assignCoconutRoles-horizontalLabel">Role Information 1</label>
                <input
                  type="text"
                  className="assignElderberryRoles-horizontalInput"
                  placeholder="Role Information 1"
                  value={formData.roleInformation1}
                  onChange={(e) => handleInputChange("roleInformation1", e.target.value)}
                  readOnly={!isEditMode}
                />
              </div>

              {/* Role Information 2 */}
              <div className="assignBananaRoles-horizontalField">
                <label className="assignCoconutRoles-horizontalLabel">Role Information 2</label>
                <input
                  type="text"
                  className="assignElderberryRoles-horizontalInput"
                  placeholder="Role Information 2"
                  value={formData.roleInformation2}
                  onChange={(e) => handleInputChange("roleInformation2", e.target.value)}
                  readOnly={!isEditMode}
                />
              </div>
            </div>

            {/* Right Column */}
            <div className="assignLimeRoles-rightSection">
              {/* Role Information 3 */}
              <div className="assignBananaRoles-horizontalField">
                <label className="assignCoconutRoles-horizontalLabel assignMangosteenRoles-grayLabel">
                  Role Information 3
                </label>
                <input
                  type="text"
                  className="assignElderberryRoles-horizontalInput"
                  placeholder="Role Information 3"
                  value={formData.roleInformation3}
                  onChange={(e) => handleInputChange("roleInformation3", e.target.value)}
                  readOnly={!isEditMode}
                />
              </div>

              {/* Comments */}
              <div className="assignBananaRoles-horizontalField assignRaspberryRoles-commentsField">
                <label className="assignCoconutRoles-horizontalLabel">Comments</label>
                <textarea
                  className="assignOliveRoles-horizontalTextarea"
                  placeholder="Comments"
                  value={formData.comments}
                  onChange={(e) => handleInputChange("comments", e.target.value)}
                  rows={6}
                  readOnly={!isEditMode}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "permissions" && (
        <div className="assignLemonRoles-content">
          <div className="assignTangerineRoles-permissionsHeader">
            {isEditMode && (
              <button className="assignUvaRoles-addPermissionBtn" onClick={handleAddPermission}>
                <Plus size={16} />
                Add New Permission
              </button>
            )}
            {pendingPermissions.length > 0 && (
              <div
                style={{
                  padding: "10px",
                  backgroundColor: "#fff3cd",
                  border: "1px solid #ffeaa7",
                  borderRadius: "4px",
                  color: "#856404",
                  fontSize: "14px",
                  marginTop: "10px",
                }}
              >
                💡 You have {pendingPermissions.length} pending permission(s). They will be saved when you save the role
                information.
              </div>
            )}
          </div>
          <div className="assignVanillaRoles-tableContainer">
            <table className="assignWalnutRoles-permissionsTable">
              <thead>
                <tr className="assignXiguaRoles-tableHeader">
                  <th className="assignYuzuRoles-headerCell">Actions</th>
                  <th className="assignYuzuRoles-headerCell">Permissions Name</th>
                  <th className="assignYuzuRoles-headerCell">Permissions Description</th>
                  <th className="assignYuzuRoles-headerCell">Read Only</th>
                  <th className="assignYuzuRoles-headerCell">Status</th>
                </tr>
              </thead>
              <tbody>
                {/* Show saved permissions */}
                {permissions.map((permission) => (
                  <tr key={permission.id} className="assignZucchiniRoles-tableRow">
                    <td className="assignAvocadoRoles-tableCell">
                      {isEditMode && (
                        <button
                          className="assignBlueberryRoles-actionBtn"
                          onClick={() => handleDeletePermission(permission.id, permission.displayRoleId)}
                          style={{ color: "#e74c3c" }}
                          title="Delete Permission"
                        >
                          🗑️
                        </button>
                      )}
                    </td>
                    <td className="assignAvocadoRoles-tableCell">
                      <span className="assignPermissionRoles-text">{permission.permissionName}</span>
                    </td>
                    <td className="assignAvocadoRoles-tableCell">
                      <span className="assignPermissionRoles-text">{permission.permissionDescription}</span>
                    </td>
                    <td className="assignAvocadoRoles-tableCell">
                      <input
                        type="checkbox"
                        className="assignDateRoles-tableCheckbox"
                        checked={permission.readOnly}
                        disabled
                      />
                    </td>
                    <td className="assignAvocadoRoles-tableCell">
                      <span style={{ color: "#28a745", fontWeight: "bold" }}>✓ Saved</span>
                    </td>
                  </tr>
                ))}

                {/* Show pending permissions */}
                {pendingPermissions.map((permission) => (
                  <tr
                    key={`pending_${permission.id}`}
                    className="assignZucchiniRoles-tableRow"
                    style={{ backgroundColor: "#fff3cd" }}
                  >
                    <td className="assignAvocadoRoles-tableCell">
                      {isEditMode && (
                        <button
                          className="assignBlueberryRoles-actionBtn"
                          onClick={() => handleDeletePermission(permission.id, null)}
                          style={{ color: "#e74c3c" }}
                          title="Delete Permission"
                        >
                          🗑️
                        </button>
                      )}
                    </td>
                    <td className="assignAvocadoRoles-tableCell">
                      <span className="assignPermissionRoles-text">{permission.permissionName}</span>
                    </td>
                    <td className="assignAvocadoRoles-tableCell">
                      <span className="assignPermissionRoles-text">{permission.permissionDescription}</span>
                    </td>
                    <td className="assignAvocadoRoles-tableCell">
                      <input
                        type="checkbox"
                        className="assignDateRoles-tableCheckbox"
                        checked={permission.readOnly}
                        disabled
                      />
                    </td>
                    <td className="assignAvocadoRoles-tableCell">
                      <span style={{ color: "#856404", fontWeight: "bold" }}>⏳ Pending</span>
                    </td>
                  </tr>
                ))}

                {/* Show empty state */}
                {permissions.length === 0 && pendingPermissions.length === 0 && (
                  <tr>
                    <td
                      colSpan="5"
                      className="assignAvocadoRoles-tableCell"
                      style={{ textAlign: "center", color: "#999", fontStyle: "italic" }}
                    >
                      No permissions added yet
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Permission Popup */}
      {showAddPermissionPopup && (
        <div className="add-permission-overlay">
          <div className="add-permission-modal">
            <div className="add-permission-header">
              <h3 className="add-permission-title">Add Permission</h3>
              <button className="add-permission-close" onClick={handleCancelAddPermission}>
                <X size={18} />
              </button>
            </div>

            <div className="add-permission-content">
              {/* Available Roles Panel */}
              <div className="add-permission-panel">
                <div className="add-permission-search-container">
                  <input
                    type="text"
                    className="add-permission-search-input"
                    placeholder="Search available roles..."
                    value={availableSearchQuery}
                    onChange={(e) => setAvailableSearchQuery(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && handleAvailableSearch()}
                  />
                  <button className="add-permission-search-btn" onClick={handleAvailableSearch}>
                    🔍
                  </button>
                </div>

                <div className="add-permission-list">
                  {filteredAvailableRoles.map((role) => (
                    <div key={role.roleId} className="add-permission-item">
                      <input type="checkbox" data-available-role-id={role.roleId} className="add-permission-checkbox" />
                      <div className="add-permission-item-content">
                        <div className="add-permission-item-name">{role.roleName}</div>
                        <div className="add-permission-item-desc">
                          {role.roleInformation1 || role.comments || "No description"}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Arrow Buttons */}
              <div className="add-permission-arrows">
                <button className="add-permission-arrow-btn" onClick={moveRolesToSelected}>
                  &gt;
                </button>
                <button className="add-permission-arrow-btn" onClick={moveRolesToAvailable}>
                  &lt;
                </button>
              </div>

              {/* Selected Roles Panel - NO CHECKBOXES */}
              <div className="add-permission-panel">
                <div className="add-permission-search-container">
                  <input
                    type="text"
                    className="add-permission-search-input"
                    placeholder="Search selected roles..."
                    value={selectedSearchQuery}
                    onChange={(e) => setSelectedSearchQuery(e.target.value)}
                    onKeyPress={(e) => e.key === "Enter" && handleSelectedSearch()}
                  />
                  <button className="add-permission-search-btn" onClick={handleSelectedSearch}>
                    🔍
                  </button>
                </div>

                <div className="add-permission-list">
                  {(filteredSelectedRoles.length > 0 ? filteredSelectedRoles : selectedRoles).map((role) => (
                    <div key={role.roleId} className="add-permission-item add-permission-item-selected">
                      <div className="add-permission-item-content">
                        <div className="add-permission-item-name">{role.roleName}</div>
                        <div className="add-permission-item-desc">
                          {role.roleInformation1 || role.comments || "No description"}
                        </div>
                      </div>
                      <button
                        className="add-permission-remove-btn"
                        onClick={() => {
                          const newSelectedRoles = selectedRoles.filter((r) => r.roleId !== role.roleId)
                          setSelectedRoles(newSelectedRoles)
                          setFilteredSelectedRoles(newSelectedRoles)
                        }}
                        title="Remove"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                  {selectedRoles.length === 0 && <div className="add-permission-empty">No roles selected</div>}
                </div>
              </div>
            </div>

            <div className="add-permission-footer">
              <button className="add-permission-cancel-btn" onClick={handleCancelAddPermission}>
                Cancel
              </button>
              <button
                className="add-permission-save-btn"
                onClick={handleSavePermissions}
                disabled={loading || selectedRoles.length === 0}
              >
                {loading ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AssignRole;
