import React from "react"
import { FiEdit, FiTrash2 } from "react-icons/fi"
import "../productionnewcomponent/alltablesdesign.css"

const CubicMeterAlignmentCombinedTableData = ({ tableData, handleEdit, handleDelete }) => {
  return (
    <div className="table-container">
      <div className="table-header">
        <h3 className="table-title">Cubic Meter Alignment Data</h3>
      </div>

      <div className="table-wrapper">
        <table className="combined-table">
          <thead>
            <tr>
              <th>Drawing No</th>
              <th>Mark No</th>
              <th>Mark Qty</th>
              <th>Each Mark Length</th>
              <th>Total Mark Length</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tableData.length === 0 ? (
              <tr>
                <td colSpan="6" className="no-data">
                  No data available
                </td>
              </tr>
            ) : (
              tableData.map((item, index) => (
                <tr key={index}>
                  <td>{item.drawingNo || "-"}</td>
                  <td>{item.markNo || "-"}</td>
                  <td>{item.markQty || 0}</td>
                  <td>{item.eachMarkLength || 0}</td>
                  <td>{item.totalMarkLength || 0}</td>
                  <td>
                    <div className="actions-cell">
                      <button
                        className="action-button edit-button"
                        onClick={() => handleEdit(item)}
                        title="Edit"
                      >
                        <FiEdit size={16} />
                      </button>
                      <button
                        className="action-button delete-button"
                        onClick={() => handleDelete(item)}
                        title="Delete"
                      >
                        <FiTrash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default CubicMeterAlignmentCombinedTableData;
