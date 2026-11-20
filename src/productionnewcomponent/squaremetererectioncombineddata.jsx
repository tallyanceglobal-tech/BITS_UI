import { Edit2, Trash2 } from "lucide-react"
import "../productionnewcomponent/alltablesdesign.css"

export default function SquareMeterErectionCombinedTableData({ tableData = [], handleEdit, handleDelete }) {
  const rows = Array.isArray(tableData) ? tableData : []

  return (
    <div className="table-container">
      <div className="table-header">
        <h3 className="table-title">Square Meter Erection Data</h3>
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
            {rows.length > 0 ? (
              rows.map((item, idx) => (
                <tr key={`${item.drawingNo || ""}_${item.markNo || ""}_${idx}`}>
                  <td>{item.drawingNo || "-"}</td>
                  <td>{item.markNo || "-"}</td>
                  <td>{item.markQty ?? "-"}</td>
                  <td>{item.eachMarkLength ?? "-"}</td>
                  <td>{item.totalMarkLength ?? "-"}</td>
                  <td className="actions-cell">
                    <button
                      className="action-button edit-button"
                      onClick={() => handleEdit?.(item)}
                      title="Edit"
                      aria-label="Edit"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      className="action-button delete-button"
                      onClick={() => handleDelete?.(item)}
                      title="Delete"
                      aria-label="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} className="no-data">
                  No square meter erection data available
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}