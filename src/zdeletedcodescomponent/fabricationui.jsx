import { useState } from "react"
import { MdDelete } from "react-icons/md"
import { AiOutlineLoading3Quarters } from "react-icons/ai"
import { FaSearch } from "react-icons/fa"

// MultiSelectDropdown Component
export const MultiSelectDropdown = ({ options, selectedValues, onChange, placeholder, disabled = false }) => {
  const [isOpen, setIsOpen] = useState(false)
  const toggle = () => {
    if (!disabled) setIsOpen((o) => !o)
  }
  const handleOptionClick = (option) => {
    const exists = selectedValues.includes(option)
    const next = exists ? selectedValues.filter((v) => v !== option) : [...selectedValues, option]
    onChange(next)
  }
  const handleSelectAll = () => {
    if (selectedValues.length === options.length) onChange([])
    else onChange([...options])
  }
  return (
    <div className="fab-multiselect-container" style={{ position: "relative" }}>
      <div
        className={`fab-dropdown-cheetah ${disabled ? "disabled" : ""}`}
        onClick={toggle}
        style={{
          cursor: disabled ? "not-allowed" : "pointer",
          backgroundColor: disabled ? "#f5f5f5" : "white",
          color: disabled ? "#999" : "inherit",
        }}
      >
        {selectedValues.length === 0
          ? placeholder
          : selectedValues.length === 1
            ? selectedValues[0]
            : `${selectedValues.length} selected`}
        <span style={{ float: "right" }}>▼</span>
      </div>
      {isOpen && !disabled && (
        <div className="fab-multiselect-dropdown">
          {options.length > 0 && (
            <div
              className="fab-multiselect-option"
              onClick={handleSelectAll}
              style={{
                padding: "8px 12px",
                cursor: "pointer",
                borderBottom: "1px solid #eee",
                fontWeight: "bold",
                backgroundColor: selectedValues.length === options.length ? "#e8f5e8" : "#f8f9fa",
                color: selectedValues.length === options.length ? "#2e7d32" : "#1976d2",
              }}
            >
              <input type="checkbox" checked={selectedValues.length === options.length} readOnly />
              <span style={{ marginLeft: 8 }}>
                {selectedValues.length === options.length ? "✓ Deselect All" : "Select All"}
              </span>
            </div>
          )}
          {options.map((option, idx) => (
            <div
              key={idx}
              className="fab-multiselect-option"
              onClick={() => handleOptionClick(option)}
              style={{
                padding: "8px 12px",
                cursor: "pointer",
                backgroundColor: selectedValues.includes(option) ? "#e3f2fd" : "white",
                borderBottom: idx < options.length - 1 ? "1px solid #eee" : "none",
              }}
            >
              <input type="checkbox" checked={selectedValues.includes(option)} readOnly />
              <span style={{ marginLeft: 8 }}>{option}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// SubAgencyDropdown Component
export const SubAgencyDropdown = ({
  options,
  selectedValues,
  onChange,
  placeholder,
  disabled = false,
  searchValue,
  onSearchChange,
  loadingSubAgency,
  savePersistedData,
  STORAGE_KEYS,
  selectedSubAgencyName,
  selectedSubAgencyWorkOrder,
  selectedWorkOrder,
  selectedPlantLocation,
  selectedDrawingNo,
  selectedMarkNo,
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const filteredOptions = options.filter((option) => option.toLowerCase().includes(searchValue.toLowerCase()))
  const handleOptionClick = (option) => {
    const next = selectedValues.includes(option)
      ? selectedValues.filter((i) => i !== option)
      : [...selectedValues, option]
    onChange(next)
    savePersistedData(
      STORAGE_KEYS.SUB_AGENCY_DATA,
      {
        subAgencyName: selectedSubAgencyName,
        subAgencyWorkOrder: selectedSubAgencyWorkOrder,
      },
      selectedWorkOrder,
      selectedPlantLocation,
      selectedDrawingNo,
      selectedMarkNo,
    )
  }
  const handleSelectAll = () => {
    if (selectedValues.length === filteredOptions.length) onChange([])
    else onChange([...filteredOptions])
  }
  return (
    <div className="fab-subagency-dropdown-container">
      <div
        className={`fab-subagency-dropdown-display ${disabled ? "disabled" : ""}`}
        onClick={() => !disabled && setIsOpen(!isOpen)}
      >
        {loadingSubAgency ? (
          <>
            <AiOutlineLoading3Quarters className="fab-spin-icon-polar" size={14} />
            <span>Loading...</span>
          </>
        ) : (
          <>
            {selectedValues.length === 0
              ? placeholder
              : selectedValues.length === 1
                ? selectedValues[0]
                : `${selectedValues.length} selected`}
            <span className="fab-dropdown-arrow">▼</span>
          </>
        )}
      </div>
      {isOpen && !disabled && (
        <div className="fab-subagency-dropdown-menu">
          <div className="fab-subagency-search-container">
            <FaSearch className="fab-search-icon" />
            <input
              type="text"
              placeholder="Search..."
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              className="fab-subagency-search-input"
              autoFocus
            />
          </div>
          {filteredOptions.length > 0 && (
            <div className="fab-subagency-option fab-select-all" onClick={handleSelectAll}>
              <input type="checkbox" checked={selectedValues.length === filteredOptions.length} readOnly />
              <span>{selectedValues.length === filteredOptions.length ? "✓ Deselect All" : "Select All"}</span>
            </div>
          )}
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option, index) => (
              <div
                key={index}
                className={`fab-subagency-option ${selectedValues.includes(option) ? "selected" : ""}`}
                onClick={() => handleOptionClick(option)}
              >
                <input type="checkbox" checked={selectedValues.includes(option)} readOnly />
                <span>{option}</span>
              </div>
            ))
          ) : (
            <div className="fab-subagency-no-results">No results found</div>
          )}
        </div>
      )}
    </div>
  )
}

// DeleteModal Component
export const DeleteModal = ({ showDeleteModal, handleDeleteCancel, handleDeleteConfirm, loading }) => {
  if (!showDeleteModal) return null
  return (
    <div className="fab-popup-overlay-shark">
      <div className="fab-popup-container-whale">
        <div className="fab-popup-header-dolphin">
          <h3>Confirm Delete</h3>
          <button onClick={handleDeleteCancel} className="fab-popup-close-octopus">
            ✕
          </button>
        </div>
        <div className="fab-popup-content-squid">
          <div className="fab-multiselect-container-jellyfish">
            <div className="fab-multiselect-label-starfish">
              Are you sure you want to delete this record? This action cannot be undone.
            </div>
          </div>
        </div>
        <div className="fab-popup-actions-turtle">
          <button onClick={handleDeleteCancel} className="fab-popup-button-seal fab-cancel-button-walrus">
            Cancel
          </button>
          <button
            onClick={handleDeleteConfirm}
            className="fab-popup-button-seal fab-delete-button-penguin"
            disabled={loading}
          >
            {loading ? (
              <>
                <AiOutlineLoading3Quarters className="fab-spin-icon-polar" />
                <span>Deleting...</span>
              </>
            ) : (
              <>
                <MdDelete style={{backgroundColor:'red'}} />
                <span>Delete</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

// AccessPopup Component
export const AccessPopup = ({ showAccessPopup, setShowAccessPopup, userRole }) => {
  if (!showAccessPopup) return null
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0,0,0,0.6)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 9999,
      }}
    >
      <div
        style={{
          backgroundColor: "#fff",
          padding: "35px",
          borderRadius: "15px",
          boxShadow: "0 10px 25px rgba(0,0,0,0.3)",
          textAlign: "center",
          width: "350px",
        }}
      >
        <h2 style={{ color: "#ef4444", marginBottom: "15px" }}>Access Restricted</h2>
        <p style={{ marginBottom: "25px", color: "#475569", fontSize: "15px" }}>
          Your role is <b>{userRole.toUpperCase()}</b>. <br />
          You don't have permission to <b>submit fabrication entries</b>.
        </p>
        <button
          onClick={() => setShowAccessPopup(false)}
          style={{
            backgroundColor: "#2563eb",
            color: "white",
            padding: "10px 25px",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontWeight: "bold",
          }}
        >
          OK
        </button>
      </div>
    </div>
  )
}
