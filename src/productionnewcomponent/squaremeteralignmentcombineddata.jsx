import React from "react"
import { FiEdit, FiTrash2 } from "react-icons/fi"
import "../productionnewcomponent/alltablesdesign.css"

const SquareMeterAlignmentCombinedTableData = ({ tableData, handleEdit, handleDelete }) => {
  return (
    <div className="table-container">
      {tableData.length === 0 ? (
        <div className="no-data">No square meter alignment data available.</div>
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
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default SquareMeterAlignmentCombinedTableData;
