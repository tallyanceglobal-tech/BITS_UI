 

import { useState } from "react"

const PivotResultsView = ({ savedTables, setSavedTables, setCurrentView, showToastMessage }) => {
  const [resultsSearchTerm, setResultsSearchTerm] = useState("")
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleteTableId, setDeleteTableId] = useState(null)

  const handleDeleteTable = (tableId) => {
    setDeleteTableId(tableId)
    setShowDeleteConfirm(true)
  }

  const confirmDeleteTable = () => {
    setSavedTables((prev) => prev.filter((table) => table.id !== deleteTableId))
    setShowDeleteConfirm(false)
    setDeleteTableId(null)
    showToastMessage("Table deleted successfully!")
  }

  const getFilteredSavedTables = () => {
    if (!resultsSearchTerm) return savedTables

    return savedTables
      .filter((table) =>
        table.data.some(
          (row) => row["Drawing No"] && row["Drawing No"].toLowerCase().includes(resultsSearchTerm.toLowerCase()),
        ),
      )
      .sort((a, b) => {
        const aHasMatch = a.data.some(
          (row) => row["Drawing No"] && row["Drawing No"].toLowerCase().includes(resultsSearchTerm.toLowerCase()),
        )
        const bHasMatch = b.data.some(
          (row) => row["Drawing No"] && row["Drawing No"].toLowerCase().includes(resultsSearchTerm.toLowerCase()),
        )
        return bHasMatch - aHasMatch
      })
  }

  const filteredTables = getFilteredSavedTables()

  return (
    <div className="tettle-parsley-results-view">
      <div className="tettle-rosemary-results-header">
        <button className="tettle-saffron-back-btn" onClick={() => setCurrentView("main")}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
          Back
        </button>
        <h2>Saved Results ({savedTables.length})</h2>
        <div className="tettle-tarragon-results-search">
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
            placeholder="Search by Drawing No..."
            value={resultsSearchTerm}
            onChange={(e) => setResultsSearchTerm(e.target.value)}
            className="tettle-vanilla-results-search-input"
          />
        </div>
      </div>

      <div className="tettle-watercress-saved-tables">
        {filteredTables.length === 0 ? (
          <div className="tettle-xanthan-empty-results">
            <p>{resultsSearchTerm ? "No matching results found" : "No saved results yet"}</p>
          </div>
        ) : (
          filteredTables.map((table) => (
            <div key={table.id} className="tettle-yeast-saved-table-item">
              <div className="tettle-zatar-table-info">
                <div className="tettle-anise-table-info-left">
                  <h4>Table saved on {table.timestamp}</h4>
                  {table.data.length > 0 && table.data[0]["Drawing No"] && (
                    <p className="tettle-bay-drawing-ref">Drawing No: {table.data[0]["Drawing No"]}</p>
                  )}
                </div>
                <button
                  className="tettle-cumin-delete-table-btn"
                  onClick={() => handleDeleteTable(table.id)}
                  title="Delete Table"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="3,6 5,6 21,6"></polyline>
                    <path d="M19,6v14a2,2,0,0,1-2,2H7a2,2,0,0,1-2-2V6m3,0V4a2,2,0,0,1,2-2h4a2,2,0,0,1,2,2V6"></path>
                  </svg>
                  Delete Table
                </button>
              </div>

              <div className="tettle-dill-saved-table-container">
                <table className="tettle-elderberry-saved-data-table">
                  <thead>
                    <tr>
                      {table.columns.map((col) => (
                        <th key={col} className={col === "Actions" ? "tettle-quinoa-actions-header" : ""}>
                          {col}
                        </th>
                      ))}
                      <th className="tettle-quinoa-actions-header">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {table.data.map((row, index) => (
                      <tr key={index}>
                        {table.columns.map((col) => (
                          <td key={col}>{row[col] || "-"}</td>
                        ))}
                        <td className="tettle-rosemary-actions-cell">
                          <div className="tettle-thyme-action-buttons">
                            <button className="tettle-turmeric-action-btn tettle-vanilla-edit-btn" title="Edit">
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
                            <button className="tettle-turmeric-action-btn tettle-wasabi-delete-btn" title="Delete">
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
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))
        )}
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
                  setDeleteTableId(null)
                }}
                className="tettle-lavender-cancel-delete-btn"
              >
                Cancel
              </button>
              <button onClick={confirmDeleteTable} className="tettle-mint-confirm-delete-btn">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default PivotResultsView;
