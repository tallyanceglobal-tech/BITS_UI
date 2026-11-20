import { Edit2, Trash2 } from "lucide-react"
import "../productionnewcomponent/alltablesdesign.css"

export default function CubicMeterFabricationCombinedTableData({ tableData = [], handleEdit, handleDelete }) {
  const rows = Array.isArray(tableData) ? tableData : []

  // ✅ Calculate sum of Total Mark Length
  const totalMarkLengthSum = rows.reduce((sum, item) => {
    const val = parseFloat(item.totalMarkLength)
    return sum + (isNaN(val) ? 0 : val)
  }, 0)

  return (
    <div className="table-container">
      <div className="table-header">
        <h3 className="table-title">Cubic Meter Fabrication Data</h3>
      </div>

      <div className="table-wrapper">
        <table className="combined-table">
          <thead>
            <tr>
              <th>Drawing No</th>
              <th>Mark No</th>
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
                <td colSpan={5} className="no-data">
                  No cubic meter fabrication data available
                </td>
              </tr>
            )}
          </tbody>

          {/* ✅ Footer for total */}
          {rows.length > 0 && (
            <tfoot>
              <tr className="total-row">
                <td colSpan={3} style={{ textAlign: "right", fontWeight: "bold" }}>
                  Total:
                </td>
                <td style={{ fontWeight: "bold" }}>{totalMarkLengthSum.toFixed(2)}</td>
                <td></td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  )
}




// import { Edit2, Trash2 } from "lucide-react"
// import "../productionnewcomponent/alltablesdesign.css"

// export default function CubicMeterFabricationCombinedTableData({ tableData = [], handleEdit, handleDelete }) {
//   const rows = Array.isArray(tableData) ? tableData : []

//   return (
//     <div className="table-container">
//       <div className="table-header">
//         <h3 className="table-title">Cubic Meter Fabrication Data</h3>
//       </div>

//       <div className="table-wrapper">
//         <table className="combined-table">
//           <thead>
//             <tr>
//               <th>Drawing No</th>
//               <th>Mark No</th>
//               <th>Each Mark Length</th>
//               <th>Total Mark Length</th>
//               <th>Actions</th>
//             </tr>
//           </thead>
//           <tbody>
//             {rows.length > 0 ? (
//               rows.map((item, idx) => (
//                 <tr key={`${item.drawingNo || ""}_${item.markNo || ""}_${idx}`}>
//                   <td>{item.drawingNo || "-"}</td>
//                   <td>{item.markNo || "-"}</td>
//                   <td>{item.eachMarkLength ?? "-"}</td>
//                   <td>{item.totalMarkLength ?? "-"}</td>
//                   <td className="actions-cell">
//                     <button
//                       className="action-button edit-button"
//                       onClick={() => handleEdit?.(item)}
//                       title="Edit"
//                       aria-label="Edit"
//                     >
//                       <Edit2 size={16} />
//                     </button>
//                     <button
//                       className="action-button delete-button"
//                       onClick={() => handleDelete?.(item.markNo)}
//                       title="Delete"
//                       aria-label="Delete"
//                     >
//                       <Trash2 size={16} />
//                     </button>
//                   </td>
//                 </tr>
//               ))
//             ) : (
//               <tr>
//                 <td colSpan={5} className="no-data">
//                   No cubic meter fabrication data available
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   )
// }