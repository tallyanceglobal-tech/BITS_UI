import { useState, useEffect } from "react";
import { Search, Plus, FileText, Download, Edit, Trash2, X } from "lucide-react";
import axios from "axios";
import RestrictedRoles from "../restrictedrolescomponent/restrictedrolescode"; 
import "../Design Component/role-users.css";
import API_NATURAL from "../config/api";

const RoleUsers = ({ onBack, onAddRole }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [rolesData, setRolesData] = useState([]);
  const [filteredRoles, setFilteredRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState(null);

  const API_BASE_URL = `${API_NATURAL.MAIN_API}/api/V2.0`;

  const fetchRoles = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/getAllCoreRoles/details`);
      if (response.status === 200) {
        setRolesData(response.data);
        setFilteredRoles(response.data);
      }
    } catch (error) {
      console.error("Error fetching roles:", error);
      alert("Failed to fetch roles: " + (error.response?.data || error.message));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const handleSearch = () => {
    if (!searchQuery.trim()) {
      setFilteredRoles(rolesData);
      return;
    }
    const filtered = rolesData.filter(
      (role) =>
        role.roleName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        role.roleInformation1?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        role.roleInformation2?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        role.roleInformation3?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        role.comments?.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredRoles(filtered);
  };

  const handleRoleClick = async (roleId) => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/getCoreRoleById/details?roleId=${roleId}`);
      if (response.status === 200) {
        setSelectedRole(response.data);
        setIsEditMode(false);
        setShowRoleModal(true);
      }
    } catch (error) {
      console.error("Error fetching role details:", error);
      alert("Failed to fetch role details: " + (error.response?.data || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRole = async () => {
    try {
      setLoading(true);
      const response = await axios.put(
        `${API_BASE_URL}/updateCoreRole/details?roleId=${selectedRole.roleId}`,
        selectedRole
      );
      if (response.status === 200) {
        alert("Role updated successfully!");
        setShowRoleModal(false);
        setSelectedRole(null);
        setIsEditMode(false);
        fetchRoles();
      }
    } catch (error) {
      console.error("Error updating role:", error);
      alert("Failed to update role: " + (error.response?.data || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRole = async () => {
    try {
      setLoading(true);
      const response = await axios.delete(`${API_BASE_URL}/deleteCoreRole/details?roleId=${roleToDelete.roleId}`);
      if (response.status === 204 || response.status === 200) {
        alert("Role deleted successfully!");
        setShowDeleteModal(false);
        setRoleToDelete(null);
        fetchRoles();
      }
    } catch (error) {
      console.error("Error deleting role:", error);
      alert("Failed to delete role: " + (error.response?.data || error.message));
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      return date
        .toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
        .replace(/ /g, "-");
    } catch (error) {
      return dateString;
    }
  };

  const handleInputChange = (field, value) => {
    setSelectedRole((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="tigerRoley-container">
      {/* Header */}
      <div className="lionRoley-header">
        <h2 className="elephantRoley-title">Search Roles</h2>
        <div className="bearRoley-actions">
          {/* ADD ROLE - RESTRICTED */}
          <RestrictedRoles>
            <button className="wolfRoley-addBtn" onClick={onAddRole}>
              <Plus size={16} />
              Add Role
            </button>
          </RestrictedRoles>
        </div>
      </div>

      {/* Search Section */}
      <div className="deerRoley-searchSection">
        <div className="horseRoley-searchContainer">
          <input
            type="text"
            className="cowRoley-searchInput"
            placeholder="Search by Role Name, Information, or Comments"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleSearch()}
          />
          <button className="pigRoley-searchBtn" onClick={handleSearch}>
            <Search size={16} />
          </button>
        </div>
      </div>

      {/* Table Section */}
      <div className="sheepRoley-tableContainer">
        {loading && <div className="snakeRoley-loading">Loading...</div>}
        <table className="goatRoley-table">
          <thead>
            <tr className="chickenRoley-headerRow">
              <th className="duckRoley-headerCell">SL.No</th>
              <th className="duckRoley-headerCell">Role Name</th>
              <th className="duckRoley-headerCell">Date From</th>
              <th className="duckRoley-headerCell">Date To</th>
              <th className="duckRoley-headerCell">Read Only</th>
              <th className="duckRoley-headerCell">Role Information 1</th>
              <th className="duckRoley-headerCell">Role Information 2</th>
              <th className="duckRoley-headerCell">Role Information 3</th>
              <th className="duckRoley-headerCell">Comments</th>
              <th className="duckRoley-headerCell">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredRoles.length > 0 ? (
              filteredRoles.map((role, index) => (
                <tr key={role.roleId} className="turkeyRoley-dataRow">
                  <td className="fishRoley-dataCell">{index + 1}</td>
                  <td className="fishRoley-dataCell">
                    <span
                      className="catRoley-roleName"
                      onClick={() => handleRoleClick(role.roleId)}
                      style={{ cursor: "pointer", color: "#3498db" }}
                    >
                      {role.roleName}
                    </span>
                  </td>
                  <td className="fishRoley-dataCell">{formatDate(role.dateFrom)}</td>
                  <td className="fishRoley-dataCell">{formatDate(role.dateTo)}</td>
                  <td className="fishRoley-dataCell">{role.readOnly || "N"}</td>
                  <td className="fishRoley-dataCell">{role.roleInformation1 || ""}</td>
                  <td className="fishRoley-dataCell">{role.roleInformation2 || ""}</td>
                  <td className="fishRoley-dataCell">{role.roleInformation3 || ""}</td>
                  <td className="fishRoley-dataCell">{role.comments || ""}</td>
                  <td className="fishRoley-dataCell">
                    <div style={{ display: "flex", gap: "8px" }}>
                      {/* EDIT - RESTRICTED */}
                      <RestrictedRoles>
                        <button
                          onClick={() => handleRoleClick(role.roleId)}
                          style={{
                            background: "none",
                            border: "none",
                            color: "#3498db",
                            cursor: "pointer",
                            padding: "4px",
                          }}
                          title="Edit"
                        >
                          <Edit size={16} />
                        </button>
                      </RestrictedRoles>

                      {/* DELETE - RESTRICTED */}
                      <RestrictedRoles>
                        <button
                          onClick={() => {
                            setRoleToDelete(role);
                            setShowDeleteModal(true);
                          }}
                          style={{
                            background: "none",
                            border: "none",
                            color: "#e74c3c",
                            cursor: "pointer",
                            padding: "4px",
                          }}
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </RestrictedRoles>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="10" className="mouseRoley-empty">
                  {loading ? "Loading roles..." : "No roles found"}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Role Details Modal */}
      {showRoleModal && selectedRole && (
        <div className="assignPopupRoles-overlay">
          <div className="assignPopupRoles-container" style={{ maxWidth: "800px" }}>
            <div className="assignPopupRoles-header">
              <h3 className="assignPopupRoles-title">{isEditMode ? "Edit Role" : "Role Details"}</h3>
              <button
                className="assignPopupRoles-closeBtn"
                onClick={() => {
                  setShowRoleModal(false);
                  setSelectedRole(null);
                  setIsEditMode(false);
                }}
              >
                <X size={18} />
              </button>
            </div>
            <div className="assignPopupRoles-content" style={{ maxHeight: "500px", overflowY: "auto" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
                <div>
                  <div className="assignPopupRoles-field">
                    <label className="assignPopupRoles-label">Role Name *</label>
                    <input
                      type="text"
                      className="assignPopupRoles-input"
                      value={selectedRole.roleName || ""}
                      onChange={(e) => handleInputChange("roleName", e.target.value)}
                      readOnly={!isEditMode}
                    />
                  </div>
                  <div className="assignPopupRoles-field">
                    <label className="assignPopupRoles-label">Date From *</label>
                    <input
                      type="date"
                      className="assignPopupRoles-input"
                      value={selectedRole.dateFrom || ""}
                      onChange={(e) => handleInputChange("dateFrom", e.target.value)}
                      readOnly={!isEditMode}
                    />
                  </div>
                  <div className="assignPopupRoles-field">
                    <label className="assignPopupRoles-label">Date To</label>
                    <input
                      type="date"
                      className="assignPopupRoles-input"
                      value={selectedRole.dateTo || ""}
                      onChange={(e) => handleInputChange("dateTo", e.target.value)}
                      readOnly={!isEditMode}
                    />
                  </div>
                  <div className="assignPopupRoles-checkboxField">
                    <label className="assignPopupRoles-checkboxLabel">
                      <input
                        type="checkbox"
                        className="assignPopupRoles-checkbox"
                        checked={selectedRole.readOnly === "Y"}
                        onChange={(e) => handleInputChange("readOnly", e.target.checked ? "Y" : "N")}
                        disabled={!isEditMode}
                      />
                      Read Only
                    </label>
                  </div>
                </div>
                <div>
                  <div className="assignPopupRoles-field">
                    <label className="assignPopupRoles-label">Role Information 1</label>
                    <input
                      type="text"
                      className="assignPopupRoles-input"
                      value={selectedRole.roleInformation1 || ""}
                      onChange={(e) => handleInputChange("roleInformation1", e.target.value)}
                      readOnly={!isEditMode}
                    />
                  </div>
                  <div className="assignPopupRoles-field">
                    <label className="assignPopupRoles-label">Role Information 2</label>
                    <input
                      type="text"
                      className="assignPopupRoles-input"
                      value={selectedRole.roleInformation2 || ""}
                      onChange={(e) => handleInputChange("roleInformation2", e.target.value)}
                      readOnly={!isEditMode}
                    />
                  </div>
                  <div className="assignPopupRoles-field">
                    <label className="assignPopupRoles-label">Role Information 3</label>
                    <input
                      type="text"
                      className="assignPopupRoles-input"
                      value={selectedRole.roleInformation3 || ""}
                      onChange={(e) => handleInputChange("roleInformation3", e.target.value)}
                      readOnly={!isEditMode}
                    />
                  </div>
                </div>
              </div>
              <div className="assignPopupRoles-field">
                <label className="assignPopupRoles-label">Comments</label>
                <textarea
                  className="assignPopupRoles-input"
                  value={selectedRole.comments || ""}
                  onChange={(e) => handleInputChange("comments", e.target.value)}
                  readOnly={!isEditMode}
                  rows={4}
                  style={{ resize: "vertical" }}
                />
              </div>
            </div>
            <div className="assignPopupRoles-actions">
              <button
                className="assignPopupRoles-cancelBtn"
                onClick={() => {
                  setShowRoleModal(false);
                  setSelectedRole(null);
                  setIsEditMode(false);
                }}
              >
                {isEditMode ? "Cancel" : "Close"}
              </button>
              {!isEditMode ? (
                <RestrictedRoles>
                  <button className="assignPopupRoles-addBtn" onClick={() => setIsEditMode(true)}>
                    Edit
                  </button>
                </RestrictedRoles>
              ) : (
                <button className="assignPopupRoles-addBtn" onClick={handleUpdateRole} disabled={loading}>
                  {loading ? "Saving..." : "Save Changes"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && roleToDelete && (
        <div className="assignPopupRoles-overlay">
          <div className="assignPopupRoles-container">
            <div className="assignPopupRoles-header">
              <h3 className="assignPopupRoles-title">Confirm Delete</h3>
              <button
                className="assignPopupRoles-closeBtn"
                onClick={() => {
                  setShowDeleteModal(false);
                  setRoleToDelete(null);
                }}
              >
                <X size={18} />
              </button>
            </div>
            <div className="assignPopupRoles-content">
              <p>Are you sure you want to delete the role "{roleToDelete.roleName}"?</p>
              <p style={{ color: "#e74c3c", fontSize: "14px" }}>This action cannot be undone.</p>
            </div>
            <div className="assignPopupRoles-actions">
              <button
                className="assignPopupRoles-cancelBtn"
                onClick={() => {
                  setShowDeleteModal(false);
                  setRoleToDelete(null);
                }}
              >
                Cancel
              </button>
              <RestrictedRoles>
                <button
                  className="assignPopupRoles-addBtn"
                  onClick={handleDeleteRole}
                  disabled={loading}
                  style={{ backgroundColor: "#e74c3c" }}
                >
                  {loading ? "Deleting..." : "Delete"}
                </button>
              </RestrictedRoles>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Button */}
      <div className="dogRoley-footer">
        <button className="birdRoley-cancelBtn" onClick={onBack}>
          Cancel
        </button>
      </div>
    </div>
  );
};

export default RoleUsers;