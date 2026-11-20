
import { Edit2, Trash2 } from "lucide-react";
import "../productionnewcomponent/alltablesdesign.css";

export default function InchMeterFabricationCombinedTableData({ tableData = [], handleEdit, handleDelete }) {
  const safeData = Array.isArray(tableData) ? tableData : [];

  // ✅ Calculate total of Total Mark Length
  const totalMarkLength =
    safeData.length > 0
      ? safeData.reduce(
          (acc, item) => acc + (parseFloat(item.totalMarkLength) || 0),
          0
        )
      : 0;

  return (
    <div className="table-container">
      <div className="table-header">
        <h3 className="table-title">Inch Meter Fabrication Data</h3>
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
            {safeData.length > 0 ? (
              <>
                {safeData.map((item, index) => (
                  <tr key={`${item.drawingNo || ""}_${item.markNo || ""}_${index}`}>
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
                        aria-label="Edit row"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        className="action-button delete-button"
                        onClick={() => handleDelete?.(item)}
                        title="Delete"
                        aria-label="Delete row"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}

                {/* ✅ Total Row */}
                <tr className="total-row">
                  <td colSpan="4" style={{ textAlign: "right", fontWeight: "bold" }}>
                    Total:
                  </td>
                  <td style={{ fontWeight: "bold" }}>{totalMarkLength.toFixed(2)}</td>
                  <td></td>
                </tr>
              </>
            ) : (
              <tr>
                <td colSpan={6} className="no-data">
                  No inch meter fabrication data available
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}



// import { Edit2, Trash2 } from "lucide-react"
// import "../productionnewcomponent/alltablesdesign.css"

// export default function InchMeterFabricationCombinedTableData({ tableData = [], handleEdit, handleDelete }) {
//   const safeData = Array.isArray(tableData) ? tableData : []

//   return (
//     <div className="table-container">
//       <div className="table-header">
//         <h3 className="table-title">Inch Meter Fabrication Data</h3>
//       </div>

//       <div className="table-wrapper">
//         <table className="combined-table">
//           <thead>
//             <tr>
//               <th>Drawing No</th>
//               <th>Mark No</th>
//               <th>Mark Qty</th>
//               <th>Each Mark Length</th>
//               <th>Total Mark Length</th>
//               <th>Actions</th>
//             </tr>
//           </thead>
//           <tbody>
//             {safeData.length > 0 ? (
//               safeData.map((item, index) => (
//                 <tr key={`${item.drawingNo || ""}_${item.markNo || ""}_${index}`}>
//                   <td>{item.drawingNo || "-"}</td>
//                   <td>{item.markNo || "-"}</td>
//                   <td>{item.markQty ?? "-"}</td>
//                   <td>{item.eachMarkLength ?? "-"}</td>
//                   <td>{item.totalMarkLength ?? "-"}</td>
//                   <td className="actions-cell">
//                     <button
//                       className="action-button edit-button"
//                       onClick={() => handleEdit?.(item)}
//                       title="Edit"
//                       aria-label="Edit row"
//                     >
//                       <Edit2 size={16} />
//                     </button>
//                     <button
//                       className="action-button delete-button"
//                       onClick={() => handleDelete?.(item.markNo)}
//                       title="Delete"
//                       aria-label="Delete row"
//                     >
//                       <Trash2 size={16} />
//                     </button>
//                   </td>
//                 </tr>
//               ))
//             ) : (
//               <tr>
//                 <td colSpan={6} className="no-data">
//                   No inch meter fabrication data available
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   )
// }
