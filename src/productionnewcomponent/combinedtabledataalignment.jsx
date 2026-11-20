import React from "react";
import { FiEdit2, FiTrash2 } from "react-icons/fi";
import "../productionnewcomponent/alltablesdesign.css";

const AlignmentCombinedTableData = ({ tableData = [], handleEdit = () => {}, handleDelete = () => {} }) => {
  const totalMarkedWeight =
    Array.isArray(tableData) && tableData.length > 0
      ? tableData.reduce((acc, item) => acc + (parseFloat(item.totalMarkedWgt) || 0), 0)
      : 0;

  return (
    <div className="tbl-container">
      <div className="tbl-header">
        <div className="tbl-header-left">
          <span className="tbl-accent" style={{ background: "linear-gradient(180deg, #10b981, #059669)" }} />
          <h3 className="tbl-title">Alignment Data</h3>
        </div>
        <div className="tbl-header-right">
          <span className="tbl-count">{tableData?.length || 0} records</span>
          <span className="tbl-total-pill" style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", color: "#166534" }}>
            Total Wgt: <strong>{totalMarkedWeight.toFixed(2)}</strong>
          </span>
        </div>
      </div>

      <div className="tbl-wrapper">
        <table className="tbl">
          <thead>
            <tr>
              <th>#</th>
              <th>Drawing No</th>
              <th>Mark No</th>
              <th>Mark Qty</th>
              <th>Total Mark Wgt</th>
              <th>Status</th>
              <th>Module</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {Array.isArray(tableData) && tableData.length > 0 ? (
              <>
                {tableData.map((item, index) => (
                  <tr key={`${item.drawingNo || ""}_${item.markNo || ""}_${index}`} className="tbl-row">
                    <td className="tbl-idx">{index + 1}</td>
                    <td className="tbl-mono">{item.drawingNo || "-"}</td>
                    <td className="tbl-bold">{item.markNo || "-"}</td>
                    <td className="tbl-num">{item.markedQty ?? "-"}</td>
                    <td className="tbl-num tbl-wgt" style={{ color: "#059669" }}>{item.totalMarkedWgt ?? "-"}</td>
                    <td>
                      <span className="tbl-status-tag tbl-status-aligned">Aligned</span>
                    </td>
                    <td>
                      <span className="tbl-module-tag tbl-mod-alignment">Alignment</span>
                    </td>
                    <td>
                      <div className="tbl-actions">
                        <button
                          className="tbl-action-btn tbl-edit-btn"
                          onClick={() => handleEdit(item)}
                          title="Edit"
                          disabled
                          style={{ opacity: 0.35, cursor: "not-allowed" }}
                        >
                          <FiEdit2 size={13} />
                        </button>
                        <button
                          className="tbl-action-btn tbl-del-btn"
                          onClick={() => handleDelete(item)}
                          title="Delete"
                        >
                          <FiTrash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                <tr className="tbl-total-row">
                  <td colSpan="4" className="tbl-total-label">Grand Total</td>
                  <td className="tbl-total-val" style={{ color: "#059669" }}>{totalMarkedWeight.toFixed(2)}</td>
                  <td colSpan="3" />
                </tr>
              </>
            ) : (
              <tr>
                <td colSpan="8" className="tbl-no-data">No alignment data available</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AlignmentCombinedTableData;