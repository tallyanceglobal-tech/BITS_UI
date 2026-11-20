import { useState } from "react"

const PivotFieldsSidebar = ({
  selectedFields,
  setSelectedFields,
  dropZones,
  setDropZones,
  filterValues,
  setFilterValues,
  tableData,
  setTableData,
  setSidebarVisible,
  showToastMessage,
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [showAddFieldsPopup, setShowAddFieldsPopup] = useState(false)
  const [newFields, setNewFields] = useState([""])
  const [duplicateBlinkField, setDuplicateBlinkField] = useState(null)
  const [draggedItem, setDraggedItem] = useState(null)
  const [draggedFromZone, setDraggedFromZone] = useState(null)

  const availableFields = Object.keys(selectedFields)
  const filteredFields = availableFields.filter(
    (field) => field.toLowerCase().includes(searchTerm.toLowerCase()) && selectedFields[field],
  )

  const handleFieldToggle = (field) => {
    setSelectedFields((prev) => ({
      ...prev,
      [field]: !prev[field],
    }))
  }

  const handleDragStart = (e, field, fromZone = null) => {
    setDraggedItem(field)
    setDraggedFromZone(fromZone)
    e.dataTransfer.effectAllowed = "move"
    e.dataTransfer.setData("text/plain", field)

    // Auto-check the field when dragging starts (only for new fields)
    if (!fromZone && !selectedFields[field]) {
      setSelectedFields((prev) => ({
        ...prev,
        [field]: true,
      }))
    }
  }

  const handleDragEnd = () => {
    setDraggedItem(null)
    setDraggedFromZone(null)
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = "move"
  }

  const handleDrop = (e, zone) => {
    e.preventDefault()
    const field = e.dataTransfer.getData("text/plain")

    if (field) {
      // If dragging from another zone, remove from that zone first
      if (draggedFromZone && draggedFromZone !== zone) {
        setDropZones((prev) => ({
          ...prev,
          [draggedFromZone]: prev[draggedFromZone].filter((item) => item !== field),
        }))

        // Remove filter value if moving from filters
        if (draggedFromZone === "filters") {
          setFilterValues((prev) => {
            const newValues = { ...prev }
            delete newValues[field]
            return newValues
          })
        }
      }

      // Check for duplicates and show blink effect
      if (dropZones[zone].includes(field)) {
        setDuplicateBlinkField(field)
        setTimeout(() => setDuplicateBlinkField(null), 1000)
        return
      }

      setDropZones((prev) => ({
        ...prev,
        [zone]: [...prev[zone], field],
      }))

      // Initialize filter value for filters zone
      if (zone === "filters") {
        setFilterValues((prev) => ({
          ...prev,
          [field]: "",
        }))
      }

      // Update table data structure when columns change
      if (zone === "columns") {
        setTableData((prev) =>
          prev.map((row, index) => ({
            ...row,
            "S.NO": index + 1,
            [field]: row[field] || "",
          })),
        )
      }
    }
  }

  const removeFromZone = (zone, field) => {
    setDropZones((prev) => ({
      ...prev,
      [zone]: prev[zone].filter((item) => item !== field),
    }))

    if (zone === "filters") {
      setFilterValues((prev) => {
        const newValues = { ...prev }
        delete newValues[field]
        return newValues
      })
    }
  }

  const handleAddFields = () => {
    const validFields = newFields.filter((field) => field.trim() !== "")

    if (validFields.length > 0) {
      const updatedFields = { ...selectedFields }
      validFields.forEach((field) => {
        updatedFields[field.trim()] = true
      })
      setSelectedFields(updatedFields)

      setNewFields([""])
      setShowAddFieldsPopup(false)
      showToastMessage("Fields added successfully!")
    }
  }

  const addNewFieldInput = () => {
    setNewFields([...newFields, ""])
  }

  const updateNewField = (index, value) => {
    const updated = [...newFields]
    updated[index] = value
    setNewFields(updated)
  }

  const removeNewField = (index) => {
    if (newFields.length > 1) {
      const updated = newFields.filter((_, i) => i !== index)
      setNewFields(updated)
    }
  }

  const highlightSearchTerm = (text) => {
    if (!searchTerm) return text

    const regex = new RegExp(`(${searchTerm})`, "gi")
    const parts = text.split(regex)

    return parts.map((part, index) =>
      regex.test(part) ? (
        <span key={index} className="tettle-coconut-highlight-text">
          {part}
        </span>
      ) : (
        part
      ),
    )
  }

  return (
    <div className={`tettle-watermelon-fields-panel ${isCollapsed ? "tettle-papaya-collapsed-state" : ""}`}>
      <div className="tettle-avocado-panel-header">
        <div className="tettle-lemon-title-section">
          <span>PivotTable Fields</span>
          <button className="tettle-raspberry-collapse-toggle" onClick={() => setIsCollapsed(!isCollapsed)}>
            {isCollapsed ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="18,15 12,9 6,15"></polyline>
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="6,9 12,15 18,9"></polyline>
              </svg>
            )}
          </button>
        </div>
        <button className="tettle-pineapple-settings-button">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="3"></circle>
            <path d="M12 1v6m0 6v6m11-7h-6m-6 0H1"></path>
          </svg>
        </button>
        <button className="tettle-pomegranate-close-button" onClick={() => setSidebarVisible(false)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>
      </div>

      {!isCollapsed && (
        <>
          <div className="tettle-apricot-panel-content">
            <p className="tettle-fig-instruction-text">Choose fields to add to report:</p>

            <div className="tettle-guava-search-wrapper">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="tettle-jackfruit-search-icon"
              >
                <circle cx="11" cy="11" r="8"></circle>
                <path d="M21 21l-4.35-4.35"></path>
              </svg>
              <input
                type="text"
                placeholder="Search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="tettle-elderberry-search-input"
              />
            </div>

            <div className="tettle-cranberry-fields-list">
              {/* Show matching fields first with highlight */}
              {searchTerm &&
                filteredFields.map((field) => (
                  <label key={field} className="tettle-date-field-item tettle-gooseberry-highlighted-field">
                    <input type="checkbox" checked={selectedFields[field]} onChange={() => handleFieldToggle(field)} />
                    <span
                      className={`tettle-honeydew-field-name ${
                        duplicateBlinkField === field ? "tettle-kiwano-duplicate-blink" : ""
                      }`}
                      draggable={true}
                      onDragStart={(e) => handleDragStart(e, field)}
                      onDragEnd={handleDragEnd}
                    >
                      {highlightSearchTerm(field)}
                    </span>
                  </label>
                ))}

              {/* Show other fields */}
              {availableFields
                .filter(
                  (field) =>
                    selectedFields[field] && (!searchTerm || !field.toLowerCase().includes(searchTerm.toLowerCase())),
                )
                .map((field) => (
                  <label key={field} className="tettle-date-field-item">
                    <input type="checkbox" checked={selectedFields[field]} onChange={() => handleFieldToggle(field)} />
                    <span
                      className={`tettle-honeydew-field-name ${
                        duplicateBlinkField === field ? "tettle-kiwano-duplicate-blink" : ""
                      }`}
                      draggable={true}
                      onDragStart={(e) => handleDragStart(e, field)}
                      onDragEnd={handleDragEnd}
                    >
                      {field}
                    </span>
                  </label>
                ))}
            </div>

            <div className="tettle-lychee-drag-instruction">
              <p>Drag fields between areas below:</p>
            </div>

            <div className="tettle-mandarin-drop-zones">
              <div className="tettle-nectarine-zone-row">
                <div
                  className="tettle-olive-drop-zone tettle-passion-filters-zone"
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, "filters")}
                >
                  <div className="tettle-quince-zone-header">
                    <span className="tettle-rambutan-zone-icon">🔽</span>
                    <span>Filters</span>
                  </div>
                  <div className="tettle-starfruit-zone-content">
                    {dropZones.filters.map((field) => (
                      <div
                        key={field}
                        className="tettle-tangerine-zone-item"
                        draggable={true}
                        onDragStart={(e) => handleDragStart(e, field, "filters")}
                        onDragEnd={handleDragEnd}
                      >
                        <span className="tettle-ugli-zone-item-text">{field}</span>
                        <button onClick={() => removeFromZone("filters", field)}>
                          <svg
                            width="12"
                            height="12"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div
                  className="tettle-olive-drop-zone tettle-vanilla-columns-zone"
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, "columns")}
                >
                  <div className="tettle-quince-zone-header">
                    <span className="tettle-rambutan-zone-icon">📊</span>
                    <span>Columns</span>
                  </div>
                  <div className="tettle-starfruit-zone-content">
                    {dropZones.columns.map((field) => (
                      <div
                        key={field}
                        className="tettle-tangerine-zone-item"
                        draggable={true}
                        onDragStart={(e) => handleDragStart(e, field, "columns")}
                        onDragEnd={handleDragEnd}
                      >
                        <span className="tettle-ugli-zone-item-text">{field}</span>
                        <button onClick={() => removeFromZone("columns", field)}>
                          <svg
                            width="12"
                            height="12"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="tettle-nectarine-zone-row">
                <div
                  className="tettle-olive-drop-zone tettle-walnut-rows-zone"
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, "rows")}
                >
                  <div className="tettle-quince-zone-header">
                    <span className="tettle-rambutan-zone-icon">📋</span>
                    <span>Rows</span>
                  </div>
                  <div className="tettle-starfruit-zone-content">
                    {dropZones.rows.map((field) => (
                      <div
                        key={field}
                        className="tettle-tangerine-zone-item"
                        draggable={true}
                        onDragStart={(e) => handleDragStart(e, field, "rows")}
                        onDragEnd={handleDragEnd}
                      >
                        <span className="tettle-ugli-zone-item-text">{field}</span>
                        <button onClick={() => removeFromZone("rows", field)}>
                          <svg
                            width="12"
                            height="12"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div
                  className="tettle-olive-drop-zone tettle-ximenia-values-zone"
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, "values")}
                >
                  <div className="tettle-quince-zone-header">
                    <span className="tettle-rambutan-zone-icon">Σ</span>
                    <span>Values</span>
                  </div>
                  <div className="tettle-starfruit-zone-content">
                    {dropZones.values.map((field) => (
                      <div
                        key={field}
                        className="tettle-tangerine-zone-item"
                        draggable={true}
                        onDragStart={(e) => handleDragStart(e, field, "values")}
                        onDragEnd={handleDragEnd}
                      >
                        <span className="tettle-ugli-zone-item-text">{field}</span>
                        <button onClick={() => removeFromZone("values", field)}>
                          <svg
                            width="12"
                            height="12"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                          </svg>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="tettle-yuzu-panel-footer">
            <button className="tettle-zucchini-add-button" onClick={() => setShowAddFieldsPopup(true)}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
              Add Field
            </button>
          </div>
        </>
      )}

      {/* Simple Add Fields Popup */}
      {showAddFieldsPopup && (
        <div className="tettle-acai-popup-overlay">
          <div className="tettle-boysenberry-simple-popup-container">
            <div className="tettle-cantaloupe-simple-popup-header">
              <h3>Add Custom Fields</h3>
              <button onClick={() => setShowAddFieldsPopup(false)} className="tettle-dragonfruit-simple-popup-close">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
            <div className="tettle-elderflower-simple-popup-content">
              <div className="tettle-feijoa-simple-fields-container">
                {newFields.map((field, index) => (
                  <div key={index} className="tettle-grapefruit-simple-field-row">
                    <input
                      type="text"
                      value={field}
                      onChange={(e) => updateNewField(index, e.target.value)}
                      placeholder="Enter field name"
                      className="tettle-huckleberry-simple-field-input"
                    />
                    {newFields.length > 1 && (
                      <button onClick={() => removeNewField(index)} className="tettle-indianfig-simple-remove-btn">
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <line x1="18" y1="6" x2="6" y2="18"></line>
                          <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                      </button>
                    )}
                  </div>
                ))}
                <button onClick={addNewFieldInput} className="tettle-jabuticaba-simple-add-field-btn">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="12" y1="5" x2="12" y2="19"></line>
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                  </svg>
                  Add Another
                </button>
              </div>
            </div>
            <div className="tettle-kumquat-simple-popup-actions">
              <button onClick={() => setShowAddFieldsPopup(false)} className="tettle-longan-simple-cancel-btn">
                Cancel
              </button>
              <button onClick={handleAddFields} className="tettle-mulberry-simple-save-btn">
                Save Fields
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default PivotFieldsSidebar;
