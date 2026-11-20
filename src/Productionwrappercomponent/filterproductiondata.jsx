 

import { useState, useEffect, useRef } from "react"
import { FiPlus, FiRefreshCw } from "react-icons/fi"
import "../Productionwrappercomponent/designworkorderout.css"

// Searchable Dropdown Component
const SearchableDropdown = ({
  options,
  selectedValue,
  onSelect,
  placeholder,
  disabled = false,
  getOptionLabel = (option) => option,
  getOptionValue = (option) => option,
  addButtonOnClick,
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const dropdownRef = useRef(null)

  // Filter options based on search term
  const filteredOptions = options.filter((option) => {
    const label = getOptionLabel(option).toLowerCase()
    return label.includes(searchTerm.toLowerCase())
  })

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
        setSearchTerm("")
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

  const handleSelect = (option) => {
    onSelect(getOptionValue(option))
    setIsOpen(false)
    setSearchTerm("")
  }

  const toggleDropdown = () => {
    if (!disabled) {
      setIsOpen(!isOpen)
      if (!isOpen) {
        setSearchTerm("")
      }
    }
  }

  const selectedLabel = selectedValue
    ? getOptionLabel(options.find((opt) => getOptionValue(opt) === selectedValue) || selectedValue)
    : placeholder

  return (
    <div className="prodwrap-searchable-dropdown" ref={dropdownRef}>
      <div
        className={`prodwrap-dropdown-select ${disabled ? "disabled" : ""}`}
        onClick={toggleDropdown}
        style={{
          cursor: disabled ? "not-allowed" : "pointer",
          backgroundColor: disabled ? "#f7fafc" : "white",
          color: disabled ? "#a0aec0" : "inherit",
        }}
      >
        {selectedLabel}
      </div>
      {isOpen && !disabled && (
        <div className="prodwrap-dropdown-menu">
          <div className="prodwrap-dropdown-search">
            {addButtonOnClick ? (
              <div className="search_with_icon">
                <input
                  type="text"
                  placeholder={`Search ${placeholder.toLowerCase()}...`}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="prodwrap-search-input"
                  autoFocus
                />
                <button className="prodwrap-add-button" onClick={addButtonOnClick}>
                  <FiPlus size={18} />
                </button>
              </div>
            ) : (
              <input
                type="text"
                placeholder={`Search ${placeholder.toLowerCase()}...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="prodwrap-search-input"
                autoFocus
              />
            )}
          </div>
          <div className="prodwrap-dropdown-options">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option, index) => (
                <div key={index} className="prodwrap-dropdown-option" onClick={() => handleSelect(option)}>
                  {getOptionLabel(option)}
                </div>
              ))
            ) : (
              <div className="prodwrap-dropdown-no-options">No options found</div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export const FilterSection = ({
  clientOptions,
  workOrders,
  serviceDescriptions,
  raNumbers,
  selectedClientName,
  selectedWorkOrder,
  selectedServiceDescription,
  selectedRaNo,
  setSelectedClientName,
  setSelectedWorkOrder,
  setSelectedServiceDescription,
  setSelectedRaNo,
  loading,
  handleSearch,
  handleNewEntry,
  handleRefresh,
  refreshing,
  getWorkOrderDisplayLabel,
  getServiceDescDisplayLabel,
  getRaNoDisplayLabel,
  handleWorkOrderOutResults, // Add this new prop
}) => {
  return (
    <div className="prodwrap-filter-section">
      <div className="prodwrap-filter-container">
        <div className="prodwrap-filter-row">
          {/* Client Name Searchable Dropdown */}
          <div className="prodwrap-dropdown-container">
            <label className="prodwrap-dropdown-label">Client Name</label>
            <div className="prodwrap-dropdown-flex">
              <SearchableDropdown
                options={clientOptions}
                selectedValue={selectedClientName}
                onSelect={setSelectedClientName}
                placeholder="Select Client Name"
                disabled={loading}
                getOptionLabel={(option) => option.label}
                getOptionValue={(option) => option.value}
                addButtonOnClick={() => window.open("/client/management", "_blank")}
              />
            </div>
          </div>

          {/* Work Order Dropdown */}
          <div className="prodwrap-dropdown-container">
            <label className="prodwrap-dropdown-label">Work Order</label>
            <select
              className="prodwrap-dropdown-select"
              value={selectedWorkOrder}
              onChange={(e) => setSelectedWorkOrder(e.target.value)}
              disabled={!selectedClientName || loading}
            >
              <option value="">Select Work Order</option>
              {workOrders.map((workOrder, index) => (
                <option key={`work_order_${index}`} value={workOrder}>
                  {getWorkOrderDisplayLabel(workOrder)}
                </option>
              ))}
            </select>
          </div>

          {/* Service Description Dropdown */}
          <div className="prodwrap-dropdown-container">
            <label className="prodwrap-dropdown-label">Service Description</label>
            <select
              className="prodwrap-dropdown-select"
              value={selectedServiceDescription}
              onChange={(e) => setSelectedServiceDescription(e.target.value)}
              disabled={!selectedWorkOrder || loading}
            >
              <option value="">Select Service Description</option>
              {serviceDescriptions.map((serviceDesc, index) => (
                <option key={`service_desc_${index}`} value={serviceDesc}>
                  {getServiceDescDisplayLabel(serviceDesc)}
                </option>
              ))}
            </select>
          </div>

          {/* RA NO Dropdown */}
          <div className="prodwrap-dropdown-container">
            <label className="prodwrap-dropdown-label">RA NO</label>
            <select
              className="prodwrap-dropdown-select"
              value={selectedRaNo}
              onChange={(e) => setSelectedRaNo(e.target.value)}
              disabled={!selectedServiceDescription || !selectedWorkOrder || loading}
            >
              <option value="">Select RA NO</option>
              {raNumbers.map((raNo, index) => (
                <option key={`ra_no_${index}`} value={raNo}>
                  {getRaNoDisplayLabel(raNo)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="prodwrap-action-row">
          <button
            className="prodwrap-search-button"
            onClick={handleSearch}
            disabled={
              loading || !selectedClientName || !selectedWorkOrder || !selectedServiceDescription || !selectedRaNo
            }
          >
            {loading ? "Loading..." : "Search"}
          </button>
          <button className="prodwrap-new-entry-button" onClick={handleNewEntry} disabled={loading}>
            New Entry
          </button>
          {/* Refresh Button */}
          <button
            className="prodwrap-refresh-button"
            onClick={handleRefresh}
            disabled={refreshing}
            title="Refresh Page"
          >
            <FiRefreshCw
              className={`prodwrap-refresh-icon ${refreshing ? "prodwrap-refresh-spinning" : ""}`}
              size={18}
            />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
          {/* Work Order Out Results Button */}
          <button className="prodwrap-workorder-out-button" onClick={handleWorkOrderOutResults} disabled={loading}>
            Work Order Out Results
          </button>
        </div>
      </div>
    </div>
  )
}
