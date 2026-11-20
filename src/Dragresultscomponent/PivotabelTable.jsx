import { useState } from "react"

const PivotDataTable = ({
  dropZones,
  filterValues,
  setFilterValues,
  tableData,
  setTableData,
  activeCell,
  setActiveCell,
  inputRefs,
  showToastMessage,
}) => {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleteRowIndex, setDeleteRowIndex] = useState(null)
  const [editingCell, setEditingCell] = useState(null)

  // Excel-like navigation functions
  const focusField = (rowIndex, colIndex) => {
    const fieldKey = `${rowIndex}_${colIndex}`
    const inputElement = inputRefs.current[fieldKey]
    if (inputElement) {
      setTimeout(() => {
        inputElement.focus()
        inputElement.select()
      }, 10)
    }
  }

  const addNewRowIfNeeded = () => {
    const lastRow = tableData[tableData.length - 1]
    const isEmpty = dropZones.columns.every((col) => !lastRow[col] || lastRow[col].toString().trim() === "")

    if (!isEmpty) {
      const newRow = { id: Date.now(), "S.NO": tableData.length + 1 }
      dropZones.columns.forEach((col) => {
        if (col !== "S.NO") {
          newRow[col] = ""
        }
      })
      setTableData((prev) => [...prev, newRow])
      return tableData.length
    }
    return tableData.length - 1
  }

  const handleKeyDown = (e, rowIndex, colIndex) => {
    const maxRow = tableData.length - 1
    const maxCol = dropZones.columns.length - 1

    switch (e.key) {
      case "Enter":
        e.preventDefault()
        if (rowIndex < maxRow) {
          setActiveCell({ row: rowIndex + 1, col: colIndex })
          focusField(rowIndex + 1, colIndex)
        } else {
          const nextRowIndex = addNewRowIfNeeded()
          setActiveCell({ row: nextRowIndex, col: colIndex })
          setTimeout(() => focusField(nextRowIndex, colIndex), 50)
        }
        break
      case "Tab":
        e.preventDefault()
        if (colIndex < maxCol) {
          setActiveCell({ row: rowIndex, col: colIndex + 1 })
          focusField(rowIndex, colIndex + 1)
        } else if (rowIndex < maxRow) {
          setActiveCell({ row: rowIndex + 1, col: 0 })
          focusField(rowIndex + 1, 0)
        } else {
          const nextRowIndex = addNewRowIfNeeded()
          setActiveCell({ row: nextRowIndex, col: 0 })
          setTimeout(() => focusField(nextRowIndex, 0), 50)
        }
        break
      case "ArrowRight":
        e.preventDefault()
        if (colIndex < maxCol) {
          setActiveCell({ row: rowIndex, col: colIndex + 1 })
          focusField(rowIndex, colIndex + 1)
        }
        break
      case "ArrowLeft":
        e.preventDefault()
        if (colIndex > 0) {
          setActiveCell({ row: rowIndex, col: colIndex - 1 })
          focusField(rowIndex, colIndex - 1)
        }
        break
      case "ArrowDown":
        e.preventDefault()
        if (rowIndex < maxRow) {
          setActiveCell({ row: rowIndex + 1, col: colIndex })
          focusField(rowIndex + 1, colIndex)
        } else {
          const nextRowIndex = addNewRowIfNeeded()
          setActiveCell({ row: nextRowIndex, col: colIndex })
          setTimeout(() => focusField(nextRowIndex, colIndex), 50)
        }
        break
      case "ArrowUp":
        e.preventDefault()
        if (rowIndex > 0) {
          setActiveCell({ row: rowIndex - 1, col: colIndex })
          focusField(rowIndex - 1, colIndex)
        }
        break
    }
  }

  const handleCellChange = (rowIndex, field, value) => {
    setTableData((prev) => {
      const newData = [...prev]
      newData[rowIndex] = { ...newData[rowIndex], [field]: value }
      return newData
    })
  }

  const handleFilterValueChange = (field, value) => {
    setFilterValues((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleDeleteRow = (rowIndex) => {
    setDeleteRowIndex(rowIndex)
    setShowDeleteConfirm(true)
  }

  const confirmDeleteRow = () => {
    setTableData((prev) => {
      const newData = prev.filter((_, index) => index !== deleteRowIndex)
      return newData.map((row, idx) => ({ ...row, "S.NO": idx + 1 }))
    })
    setShowDeleteConfirm(false)
    setDeleteRowIndex(null)
    showToastMessage("Row deleted successfully!")
  }

  const handleEditRow = (rowIndex) => {
    setEditingCell({ row: rowIndex, col: 0 })
    setActiveCell({ row: rowIndex, col: 0 })
    setTimeout(() => focusField(rowIndex, 0), 10)
  }

  const renderTable = () => {
    if (dropZones.columns.length === 0) {
      return (
        <div className="tettle-nutmeg-table-placeholder">
          <p>Drag fields to Columns to create a table</p>
        </div>
      )
    }

    const allColumns = ["S.NO", ...dropZones.columns, "Actions"]

    return (
      <div className="tettle-oregano-table-container">
        <table className="tettle-paprika-data-table">
          <thead>
            <tr>
              {allColumns.map((col) => (
                <th key={col} className={col === "Actions" ? "tettle-quinoa-actions-header" : ""}>
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tableData.map((row, rowIndex) => (
              <tr key={row.id}>
                {allColumns.map((col, colIndex) => (
                  <td
                    key={`${row.id}-${col}`}
                    className={`${col === "Actions" ? "tettle-rosemary-actions-cell" : ""} ${
                      activeCell.row === rowIndex && activeCell.col === colIndex ? "tettle-sage-active-cell" : ""
                    }`}
                    onClick={() => setActiveCell({ row: rowIndex, col: colIndex })}
                  >
                    {col === "Actions" ? (
                      <div className="tettle-thyme-action-buttons">
                        <button
                          className="tettle-turmeric-action-btn tettle-vanilla-edit-btn"
                          onClick={() => handleEditRow(rowIndex)}
                          title="Edit"
                        >
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                          </svg>
                        </button>
                        <button
                          className="tettle-turmeric-action-btn tettle-wasabi-delete-btn"
                          onClick={() => handleDeleteRow(rowIndex)}
                          title="Delete"
                        >
                          <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <polyline points="3,6 5,6 21,6"></polyline>
                            <path d="M19,6v14a2,2,0,0,1-2,2H7a2,2,0,0,1-2-2V6m3,0V4a2,2,0,0,1,2-2h4a2,2,0,0,1,2,2V6"></path>
                          </svg>
                        </button>
                      </div>
                    ) : col === "S.NO" ? (
                      <span className="tettle-xigua-serial-number">{row["S.NO"]}</span>
                    ) : (
                      <input
                        ref={(el) => (inputRefs.current[`${rowIndex}_${colIndex}`] = el)}
                        type="text"
                        value={row[col] || ""}
                        onChange={(e) => handleCellChange(rowIndex, col, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(e, rowIndex, colIndex)}
                        className="tettle-yam-cell-input"
                        placeholder={`Enter ${col}`}
                        onFocus={() => {
                          setActiveCell({ row: rowIndex, col: colIndex })
                          setEditingCell({ row: rowIndex, col: colIndex })
                        }}
                        onBlur={() => setEditingCell(null)}
                      />
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  return (
    <>
      {/* Filter Inputs */}
      {dropZones.filters.length > 0 && (
        <div className="tettle-zest-filter-inputs">
          <h3>Filter Values</h3>
          <div className="tettle-almond-filter-inputs-grid">
            {dropZones.filters.map((filter) => (
              <div key={filter} className="tettle-basil-filter-input-item">
                <label>{filter}</label>
                <input
                  type="text"
                  value={filterValues[filter] || ""}
                  onChange={(e) => handleFilterValueChange(filter, e.target.value)}
                  placeholder={`Enter ${filter}`}
                  className="tettle-cardamom-filter-input"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Table */}
      <div className="tettle-dill-table-section">{renderTable()}</div>

      {/* Footer Stats */}
      <div className="tettle-fennel-footer-stats">
        <div className="tettle-ginger-stat-item">
          <span>Total Entries: {tableData.length} rows added</span>
        </div>
      </div>

      {/* Delete Confirmation Popup */}
      {showDeleteConfirm && (
        <div className="tettle-acai-popup-overlay">
          <div className="tettle-horseradish-delete-confirm-popup">
            <div className="tettle-juniper-delete-confirm-header">
              <h3>Are you sure?</h3>
              <p>This action cannot be undone</p>
            </div>
            <div className="tettle-kale-delete-confirm-actions">
              <button
                onClick={() => {
                  setShowDeleteConfirm(false)
                  setDeleteRowIndex(null)
                }}
                className="tettle-lavender-cancel-delete-btn"
              >
                Cancel
              </button>
              <button onClick={confirmDeleteRow} className="tettle-mint-confirm-delete-btn">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default PivotDataTable;
