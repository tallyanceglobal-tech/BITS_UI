import React from "react"
import { Edit, Trash2 } from "lucide-react"
import "../productionnewcomponent/alltablesdesign.css"

const CubicMeterErectionCombinedTableData = ({ tableData, handleEdit, handleDelete }) => {
  return (
    <div className="table-container">
      {tableData.length === 0 ? (
        <div className="no-data">No cubic meter erection data available.</div>
      ) : (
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
              {tableData.map((item, index) => (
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
                        <Edit size={18} />
                      </button>
                      <button
                        className="action-button delete-button"
                        onClick={() => handleDelete(item)}
                        title="Delete"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default CubicMeterErectionCombinedTableData;
