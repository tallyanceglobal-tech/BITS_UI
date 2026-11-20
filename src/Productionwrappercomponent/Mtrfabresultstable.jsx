import { FiEdit, FiTrash2, FiCheckCircle } from "react-icons/fi"

const MtrFabResultsTable = ({ searchResults, handleClearSearch }) => {
  const handleEdit = (id) => {
    console.log("Edit mtr_fab entry clicked for ID:", id)
    // Implement edit functionality for mtr_fab_module
  }

  const handleDelete = (id) => {
    console.log("Delete mtr_fab entry clicked for ID:", id)
    // Implement delete functionality for mtr_fab_module
  }

  return (
    <div className="prodwrap-results-section">
      <div className="prodwrap-results-container">
        <div className="prodwrap-results-header">
          <h3 className="prodwrap-results-title">MTR Fabrication Module Results</h3>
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
                <th>Each Mark Length</th>
                <th>Mark Qty</th>
                <th>Total Mark Length</th>
                <th>Actions</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {searchResults.length > 0 ? (
                searchResults.map((row, index) => (
                  <tr key={`mtr_fab_result_${index}`} className="prodwrap-table-row">
                    <td>{index + 1}</td>
                    <td>{row.drawingNo || "-"}</td>
                    <td>{row.markNo || "-"}</td>
                    <td>{row.eachMarkLength ? Number.parseFloat(row.eachMarkLength).toFixed(3) : "0.000"}</td>
                    <td>{row.markQty || 0}</td>
                    <td>{row.totalMarkLength ? Number.parseFloat(row.totalMarkLength).toFixed(3) : "0.000"}</td>
                    <td>
                      <div className="prodwrap-actions">
                        <FiEdit
                          className="prodwrap-action-icon prodwrap-edit-icon"
                          size={18}
                          onClick={() => handleEdit(row.id)}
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
                  <td colSpan="8">
                    <div className="prodwrap-empty-state">
                      <div className="prodwrap-empty-text">
                        No records found in mtr_fab_module for the selected criteria.
                      </div>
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

export default MtrFabResultsTable;
