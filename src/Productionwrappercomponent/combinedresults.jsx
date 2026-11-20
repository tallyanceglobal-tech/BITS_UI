import { FiEdit, FiTrash2, FiCheckCircle } from "react-icons/fi"

export const CombinedResultsTable = ({ searchResults, handleClearSearch, onEdit }) => { // NEW: Add onEdit prop
  const handleEdit = (id, dataSource, workOrder, raNo, serviceDescription) => { // UPDATED: Pass more params
    console.log("Edit entry clicked for ID:", id, "from source:", dataSource)
    if (onEdit) {
      onEdit(workOrder, raNo, serviceDescription) // NEW: Call parent handler with search criteria
    }
  }

  const handleDelete = (id, dataSource) => {
    console.log("Delete entry clicked for ID:", id, "from source:", dataSource)
    // Implement delete (e.g., API call)
  }

  const getTableColumns = (dataSource) => {
    switch (dataSource) {
      case "fabrication_drawing_entry":
        return ["S.No", "Drawing No", "Mark No", "Marked Qty", "Total Marked Weight", "Actions", "Status"]
      case "mtr_fab_module":
        return [
          "S.No",
          "Drawing No",
          "Mark No",
          "Each Mark Length",
          "Mark Qty",
          "Total Mark Length",
          "Actions",
          "Status",
        ]
      case "inch_meter_fab_module":
        return [
          "S.No",
          "Drawing No",
          "Mark No",
          "Each Mark Length",
          "Mark Qty",
          "Total Mark Length",
          "Actions",
          "Status",
        ]
      case "square_meter_fab_module":
        return [
          "S.No",
          "Drawing No",
          "Mark No",
          "Each Mark Length",
          "Mark Qty",
          "Total Mark Length",
          "Actions",
          "Status",
        ]
      case "cubic_meter_fab_module":
        return [
          "S.No",
          "Drawing No",
          "Mark No",
          "Each Mark Length",
          "Mark Qty",
          "Total Mark Length",
          "Actions",
          "Status",
        ]
      default:
        return ["S.No", "Drawing No", "Mark No", "Data", "Actions", "Status"]
    }
  }

  const renderTableRow = (row, index) => {
    const dataSource = row.dataSource || "unknown"
    // NEW: Assume global search criteria available via context or prop; for now, pass placeholders
    // In real impl, pass from parent: workOrder, raNo, serviceDescription
    const workOrder = row.workOrder || "DEFAULT_WORKORDER" // From row or parent
    const raNo = row.raNo || "DEFAULT_RA_NO"
    const serviceDescription = row.serviceDescription || "fabrication" // Default to fabrication

    switch (dataSource) {
      case "fabrication_drawing_entry":
        return (
          <tr key={`fabrication_result_${index}`} className="prodwrap-table-row">
            <td>{index + 1}</td>
            <td>{row.drawingNo || "-"}</td>
            <td>{row.markNo || "-"}</td>
            <td>{row.markedQty || 0}</td>
            <td>{row.totalMarkedWgt ? Number.parseFloat(row.totalMarkedWgt).toFixed(3) : "0.000"}</td>
            <td>
              <div className="prodwrap-actions">
                <FiEdit
                  className="prodwrap-action-icon prodwrap-edit-icon"
                  size={18}
                  onClick={() => handleEdit(row.id, dataSource, workOrder, raNo, serviceDescription)} // UPDATED
                  title="Edit"
                />
                <FiTrash2
                  className="prodwrap-action-icon prodwrap-delete-icon"
                  size={18}
                  onClick={() => handleDelete(row.id, dataSource)}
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
        )
      // ... (other cases remain the same, but update FiEdit onClick similarly)
      case "mtr_fab_module":
        return (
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
                  onClick={() => handleEdit(row.id, dataSource, workOrder, raNo, serviceDescription)} // UPDATED
                  title="Edit"
                />
                <FiTrash2
                  className="prodwrap-action-icon prodwrap-delete-icon"
                  size={18}
                  onClick={() => handleDelete(row.id, dataSource)}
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
        )
      // Repeat for other cases (inch_meter_fab_module, square_meter_fab_module, cubic_meter_fab_module) - same pattern
      default:
        return (
          <tr key={`unknown_result_${index}`} className="prodwrap-table-row">
            <td>{index + 1}</td>
            <td>{row.drawingNo || "-"}</td>
            <td>{row.markNo || "-"}</td>
            <td>-</td>
            <td>-</td>
            <td>-</td>
            <td>
              <div className="prodwrap-actions">
                <FiEdit
                  className="prodwrap-action-icon prodwrap-edit-icon"
                  size={18}
                  onClick={() => handleEdit(row.id, dataSource, workOrder, raNo, serviceDescription)} // UPDATED
                  title="Edit"
                />
                <FiTrash2
                  className="prodwrap-action-icon prodwrap-delete-icon"
                  size={18}
                  onClick={() => handleDelete(row.id, dataSource)}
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
        )
    }
  }

  // Group results by data source for better organization
  const groupedResults = searchResults.reduce((acc, result) => {
    const source = result.dataSource || "unknown"
    if (!acc[source]) acc[source] = []
    acc[source].push(result)
    return acc
  }, {})

  return (
    <div className="prodwrap-results-section">
      <div className="prodwrap-results-container">
        <div className="prodwrap-results-header">
          <button className="prodwrap-clear-button" onClick={handleClearSearch}>
            Clear Results
          </button>
        </div>

        {Object.keys(groupedResults).map((dataSource) => (
          <div key={dataSource} className="prodwrap-source-section">
            <h4 className="prodwrap-source-title">
              {dataSource === "fabrication_drawing_entry" && "Reports"}
              {dataSource === "mtr_fab_module" && "MTR Fab Reports"}
              {dataSource === "inch_meter_fab_module" && "Inch Meter Fab Reports"}
              {dataSource === "square_meter_fab_module" && "Square Meter Fab Reports"}
              {dataSource === "cubic_meter_fab_module" && "Cubic Meter Fab Reports"}
              {dataSource === "unknown" && "Unknown Source"}
              <span className="prodwrap-source-count">({groupedResults[dataSource].length} records)</span>
            </h4>

            <div className="prodwrap-table-container">
              <table className="prodwrap-table">
                <thead>
                  <tr>
                    {getTableColumns(dataSource).map((column, index) => (
                      <th key={index}>{column}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>{groupedResults[dataSource].map((row, index) => renderTableRow(row, index))}</tbody>
              </table>
            </div>
          </div>
        ))}

        {searchResults.length === 0 && (
          <div className="prodwrap-table-container">
            <table className="prodwrap-table">
              <thead>
                <tr>
                  <th>S.No</th>
                  <th>Drawing No</th>
                  <th>Mark No</th>
                  <th>Data</th>
                  <th>Data Source</th>
                  <th>Actions</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr className="prodwrap-empty-row">
                  <td colSpan="7">
                    <div className="prodwrap-empty-state">
                      <div className="prodwrap-empty-text">
                        No records found in any table for the selected criteria.
                      </div>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}