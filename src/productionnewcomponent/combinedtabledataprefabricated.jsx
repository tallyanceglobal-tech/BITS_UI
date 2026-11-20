import React from "react";
import { FiTrash2, FiEdit2 } from "react-icons/fi";
import "../productionnewcomponent/alltablesdesign.css";

const CombinedTableDataPrefabricatedErection = ({ 
  tableData = [], 
  handleDelete = () => {}, 
  handleEdit = () => {} 
}) => {
  const totalMarkedWeight =
    Array.isArray(tableData) && tableData.length > 0
      ? tableData.reduce((acc, item) => acc + (parseFloat(item.totalMarkedWgt) || 0), 0)
      : 0;

  return (
    <div className="table-container">
      <div className="table-header">
        <h3 className="table-title">Prefabricated Erection Data</h3>
      </div>

      <div className="table-wrapper">
        <table className="combined-table">
          <thead>
            <tr>
              <th>Drawing No</th>
              <th>Mark No</th>
              <th>Mark Qty</th>
              <th>Total Mark Weight</th>
              <th>Status</th>
              <th>Data Module</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {Array.isArray(tableData) && tableData.length > 0 ? (
              <>
                {tableData.map((item, index) => (
                  <tr key={`${item.drawingNo}_${item.markNo}_${index}`}>
                    <td>{item.drawingNo || "-"}</td>
                    <td>{item.markNo || "-"}</td>
                    <td>{item.markedQty ?? "-"}</td>
                    <td>{item.totalMarkedWgt ?? "-"}</td>
                    <td>
                      <span className="status-tag prefabricatederection">
                        Prefabricated Erected
                      </span>
                    </td>
                    <td>
                      <span className="data-module-tag prefabricatederection">
                        Prefabricated Erection
                      </span>
                    </td>
                    <td className="actions-cell">
                      <button
                        className="action-button edit-button"
                        onClick={() => handleEdit(item)}
                        title="Edit"
                      >
                        <FiEdit2 size={16} />
                      </button>
                      <button
                        className="action-button delete-button"
                        onClick={() => handleDelete(item)}
                        title="Delete"
                      >
                        <FiTrash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
                <tr className="total-row">
                  <td colSpan="3" style={{ textAlign: "right", fontWeight: "bold" }}>
                    Total:
                  </td>
                  <td style={{ fontWeight: "bold" }}>{totalMarkedWeight.toFixed(2)}</td>
                  <td colSpan="3"></td>
                </tr>
              </>
            ) : (
              <tr>
                <td colSpan="7" className="no-data">
                  No prefabricated erection data available
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CombinedTableDataPrefabricatedErection;