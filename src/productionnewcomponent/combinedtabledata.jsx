// src/components/CombinedTableData.js
import React from "react";
import { FiEdit, FiTrash2 } from "react-icons/fi";
import "../productionnewcomponent/combinedtabledata.css";

const CombinedTableData = ({ data, onEdit, onDelete, loading }) => {
  const getStatusTagClass = (status) => {
    switch (status?.toLowerCase()) {
      case "completed":
        return "status-tag completed";
      case "in progress":
        return "status-tag in-progress";
      case "pending":
        return "status-tag pending";
      case "hold":
        return "status-tag hold";
      default:
        return "status-tag default";
    }
  };

  return (
    <div className="table-container">
      <div className="table-header">
        <h2 className="table-title">Production Overview</h2>
      </div>

      <div className="table-wrapper">
        <table className="combined-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Drawing No</th>
              <th>Mark No</th>
              <th>Qty</th>
              <th>Total Weight</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" className="loading-text">
                  Loading...
                </td>
              </tr>
            ) : data.length > 0 ? (
              data.map((item, index) => (
                <tr key={`${item.drawingNo}_${item.markNo}`}>
                  <td>{index + 1}</td>
                  <td>{item.drawingNo}</td>
                  <td>{item.markNo}</td>
                  <td>{item.markedQty}</td>
                  <td>{(item.totalMarkedWgt ?? 0).toFixed(2)}</td>
                  <td>
                    <span className={getStatusTagClass(item.status)}>
                      {item.status}
                    </span>
                  </td>
                  <td className="actions-cell">
                    <button
                      className="action-button edit-button"
                      onClick={() => onEdit(item)}
                      title="Edit"
                    >
                      <FiEdit size={15} />
                    </button>
                    <button
                      className="action-button delete-button"
                      onClick={() => onDelete(item.markNo)}
                      title="Delete"
                    >
                      <FiTrash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="no-data">
                  No data available
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CombinedTableData;
