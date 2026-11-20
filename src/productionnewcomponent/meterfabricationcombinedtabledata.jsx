

import { FiEdit2, FiTrash2 } from "react-icons/fi";
import "../productionnewcomponent/alltablesdesign.css";

const MeterFabricationCombinedTableData = ({ tableData = [], handleEdit, handleDelete }) => {
  // ✅ Calculate total of Total Mark Length
  const totalMarkLength =
    Array.isArray(tableData) && tableData.length > 0
      ? tableData.reduce(
          (acc, item) => acc + (parseFloat(item.totalMarkLength) || 0),
          0
        )
      : 0;

  return (
    <div className="table-container">
      <div className="table-header">
        <h3 className="table-title">Meter Fabrication Data</h3>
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
            {Array.isArray(tableData) && tableData.length > 0 ? (
              <>
                {tableData.map((item, index) => (
                  <tr key={`${item.drawingNo || ""}_${item.markNo || ""}_${index}`}>
                    <td>{item.drawingNo || "-"}</td>
                    <td>{item.markNo || "-"}</td>
                    <td>{item.eachMarkLength ?? "-"}</td>
                    <td>{item.totalMarkLength ?? "-"}</td>
                    <td className="actions-cell">
                      <button
                        className="action-button edit-button"
                        onClick={() => handleEdit?.(item)}
                        title="Edit"
                      >
                        <FiEdit2 size={16} />
                      </button>
                      <button
                        className="action-button delete-button"
                        onClick={() => handleDelete?.(item)}
                        title="Delete"
                      >
                        <FiTrash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}

                {/* ✅ Total Row */}
                <tr className="total-row">
                  <td colSpan="3" style={{ textAlign: "right", fontWeight: "bold" }}>
                    Total:
                  </td>
                  <td style={{ fontWeight: "bold" }}>{totalMarkLength.toFixed(2)}</td>
                  <td></td>
                </tr>
              </>
            ) : (
              <tr>
                <td colSpan="5" className="no-data">
                  No meter fabrication data available
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default MeterFabricationCombinedTableData;

// import { FiEdit2, FiTrash2 } from "react-icons/fi"
// import "../productionnewcomponent/alltablesdesign.css"

// const MeterFabricationCombinedTableData = ({ tableData = [], handleEdit, handleDelete }) => {
//   return (
//     <div className="table-container">
//       <div className="table-header">
//         <h3 className="table-title">Meter Fabrication Data</h3>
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
//             {Array.isArray(tableData) && tableData.length > 0 ? (
//               tableData.map((item, index) => (
//                 <tr key={`${item.drawingNo || ""}_${item.markNo || ""}_${index}`}>
//                   <td>{item.drawingNo || "-"}</td>
//                   <td>{item.markNo || "-"}</td>
//                   <td>{item.eachMarkLength ?? "-"}</td>
//                   <td>{item.totalMarkLength ?? "-"}</td>
//                   <td className="actions-cell">
//                     <button className="action-button edit-button" onClick={() => handleEdit?.(item)} title="Edit">
//                       <FiEdit2 size={16} />
//                     </button>
//                     <button
//                       className="action-button delete-button"
//                       onClick={() => handleDelete?.(item.markNo)}
//                       title="Delete"
//                     >
//                       <FiTrash2 size={16} />
//                     </button>
//                   </td>
//                 </tr>
//               ))
//             ) : (
//               <tr>
//                 <td colSpan="5" className="no-data">
//                   No meter fabrication data available
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   )
// }

// export default MeterFabricationCombinedTableData;
