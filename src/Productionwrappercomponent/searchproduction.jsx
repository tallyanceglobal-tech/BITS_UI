 

import { FiEdit, FiTrash2, FiCheckCircle } from "react-icons/fi"

export const SearchResultsTable = ({ searchResults, handleClearSearch, onEdit }) => { // NEW: Add onEdit
  const handleEdit = (id, workOrder, raNo, serviceDescription) => { // UPDATED
    console.log("Edit clicked for ID:", id)
    if (onEdit) {
      onEdit(workOrder, raNo, serviceDescription) // NEW: Call parent
    }
  }

  const handleDelete = (id) => {
    console.log("Delete clicked for ID:", id)
    // Implement delete
  }

  return (
    <div className="prodwrap-results-section">
      <div className="prodwrap-results-container">
        <div className="prodwrap-results-header">
          <button className="prodwrap-clear-button" onClick={handleClearSearch}>
            Clear Results
          </button>
        </div>
        <div className="prodwrap-table-container">
          <table className="prodwrap-table">
            <thead>
              <tr>
                <th>S.No</th>
                <th>Drawing No</th>
                <th>Mark No</th>
                <th>Marked Qty</th>
                <th>Total Marked Weight</th>
                <th>Actions</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {searchResults.length > 0 ? (
                searchResults.map((row, index) => (
                  <tr key={`result_${index}`} className="prodwrap-table-row">
                    <td>{row.sNo}</td>
                    <td>{row.drawingNo || "-"}</td>
                    <td>{row.markNo || "-"}</td>
                    <td>{row.markedQty || 0}</td>
                    <td>{row.totalMarkedWgt ? Number.parseFloat(row.totalMarkedWgt).toFixed(3) : "0.000"}</td>
                    <td>
                      <div className="prodwrap-actions">
                        <FiEdit
                          className="prodwrap-action-icon prodwrap-edit-icon"
                          size={18}
                          onClick={() => handleEdit(row.id, row.workOrder, row.raNo, row.serviceDescription)} // UPDATED
                          title="Edit"
                        />
                        <FiTrash2
                          className="prodwrap-action-icon prodwrap-delete-icon"
                          size={18}
                          onClick={() => handleDelete(row.id)}
                          title="Delete"
                        />
                      </div>
                    </td>
                    <td>
                      <div className="prodwrap-status-tag">
                        <FiCheckCircle className="prodwrap-status-icon" size={16} />
                        <span className="prodwrap-status-text">Assigned to Reports</span>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr className="prodwrap-empty-row">
                  <td colSpan="7">
                    <div className="prodwrap-empty-state">
                      <div className="prodwrap-empty-text">No records found for the selected criteria.</div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}