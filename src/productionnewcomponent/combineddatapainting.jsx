import React from "react";
import { FiEdit2, FiTrash2 } from "react-icons/fi";
import "../productionnewcomponent/alltablesdesign.css";

const CombinedTableDataPaint = ({ tableData, handleEdit, handleDelete }) => {
  const totalMarkWeight =
    tableData && tableData.length > 0
      ? tableData.reduce((acc, item) => acc + (parseFloat(item.totalMarkedWgt) || 0), 0)
      : 0;

  return (
    <div className="tbl-container">
      <div className="tbl-header">
        <div className="tbl-header-left">
          <span className="tbl-accent" style={{ background: "linear-gradient(180deg, #a855f7, #7e22ce)" }} />
          <h3 className="tbl-title">Painting Production</h3>
        </div>
        <div className="tbl-header-right">
          <span className="tbl-count">{tableData?.length || 0} records</span>
          <span className="tbl-total-pill" style={{ background: "#fdf4ff", border: "1px solid #e9d5ff", color: "#7e22ce" }}>
            Total Wgt: <strong>{totalMarkWeight.toFixed(3)}</strong>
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
              <th>RA No</th>
              <th>Status</th>
              <th>Module</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tableData && tableData.length > 0 ? (
              <>
                {tableData.map((item, index) => (
                  <tr key={index} className="tbl-row">
                    <td className="tbl-idx">{index + 1}</td>
                    <td className="tbl-mono">{item.drawingNo}</td>
                    <td className="tbl-bold">{item.markNo}</td>
                    <td className="tbl-num">{item.markedQty}</td>
                    <td className="tbl-num tbl-wgt" style={{ color: "#7e22ce" }}>{parseFloat(item.totalMarkedWgt).toFixed(3)}</td>
                    <td className="tbl-mono">{item.raNo}</td>
                    <td>
                      <span className={`tbl-status-tag tbl-status-${item.status?.toLowerCase().replace(/\s+/g, "-") || "default"}`}>
                        {item.status || "N/A"}
                      </span>
                    </td>
                    <td>
                      <span className={`tbl-module-tag tbl-mod-${item.moduleType?.toLowerCase() || "default"}`}>
                        {item.moduleType ? item.moduleType.charAt(0).toUpperCase() + item.moduleType.slice(1) : "—"}
                      </span>
                    </td>
                    <td>
                      <div className="tbl-actions">
                        <button className="tbl-action-btn tbl-edit-btn" onClick={() => handleEdit(item)} title="Edit">
                          <FiEdit2 size={13} />
                        </button>
                        <button className="tbl-action-btn tbl-del-btn" onClick={() => handleDelete(item)} title="Delete">
                          <FiTrash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                <tr className="tbl-total-row">
                  <td colSpan="4" className="tbl-total-label">Grand Total</td>
                  <td className="tbl-total-val" style={{ color: "#7e22ce" }}>{totalMarkWeight.toFixed(3)}</td>
                  <td colSpan="4" />
                </tr>
              </>
            ) : (
              <tr>
                <td colSpan="9" className="tbl-no-data">No painting data available</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CombinedTableDataPaint;