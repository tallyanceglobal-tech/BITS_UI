import React from "react";
import { FiEdit2, FiTrash2 } from "react-icons/fi";

const CombinedTableDataAlign = ({ tableData, handleEdit, handleDelete }) => {
  return (
    <div className="prodwrap-table">
      <table>
        <thead>
          <tr>
            <th>Drawing No</th>
            <th>Mark No</th>
            <th>Mark Qty</th>
            <th>Total Mark Weight</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {tableData.map((item, index) => (
            <tr key={index}>
              <td>{item.drawingNo}</td>
              <td>{item.markNo}</td>
              <td>{item.markedQty}</td>
              <td>{item.totalMarkedWgt}</td>
              <td>{item.status}</td>
              <td>
                <div className="prodwrap-action-buttons">
                  <button
                    className="prodwrap-action-button edit"
                    onClick={() => handleEdit(item)}
                    title="Edit"
                  >
                    <FiEdit2 size={16} />
                  </button>
                  <button
                    className="prodwrap-action-button delete"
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
  );
};

export default CombinedTableDataAlign;