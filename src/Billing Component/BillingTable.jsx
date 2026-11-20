import React, { useState } from "react";
import { MdEdit } from "react-icons/md";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

const FabFilterItem = () => {
  const [selectedFiltersDisplay, setSelectedFiltersDisplay] = useState({ markQty: 8 }); // Default value 8
  const [editingMarkQty, setEditingMarkQty] = useState(false);
  const [editMarkQtyValue, setEditMarkQtyValue] = useState("");
  const [savingMarkQty, setSavingMarkQty] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Edit button click
  const handleEditMarkQty = () => {
    setEditMarkQtyValue(selectedFiltersDisplay.markQty);
    setEditingMarkQty(true);
    setErrorMessage("");
  };

  // Input change logic with error validation
  const handleInputChange = (e) => {
    const value = e.target.value;
    setErrorMessage("");

    if (value === "") {
      setEditMarkQtyValue("");
      return;
    }

    const num = parseInt(value, 10);
    if (!isNaN(num)) {
      if (num > selectedFiltersDisplay.markQty) {
        setErrorMessage("Greater number not allowed");
      }
      setEditMarkQtyValue(value);
    }
  };

  // Save button logic
  const handleSaveMarkQty = async () => {
    if (errorMessage || editMarkQtyValue === "") return;

    setSavingMarkQty(true);
    await new Promise((resolve) => setTimeout(resolve, 500)); // mock small delay
    setSelectedFiltersDisplay({
      ...selectedFiltersDisplay,
      markQty: parseInt(editMarkQtyValue, 10),
    });
    setSavingMarkQty(false);
    setEditingMarkQty(false);
  };

  // Cancel button logic
  const handleCancelEditMarkQty = () => {
    setEditingMarkQty(false);
    setErrorMessage("");
  };

  // Format number utility
  const formatNumber = (value) => (value != null ? value.toLocaleString() : "N/A");

  return (
    <div className="fab-filter-item">
      <span className="fab-filter-label">Mark Qty:</span>
      <div className="fab-filter-value-with-edit">
        {editingMarkQty ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
              <input
                type="number"
                value={editMarkQtyValue}
                onChange={handleInputChange}
                className="fab-edit-input-deer"
                style={{ width: "80px", fontSize: "12px", padding: "4px 8px" }}
                disabled={savingMarkQty}
              />
              <button
                onClick={handleSaveMarkQty}
                disabled={savingMarkQty || errorMessage || editMarkQtyValue === ""}
                className="fab-action-button-elk fab-save-button-impala"
                style={{ fontSize: "10px", padding: "4px 8px", minWidth: "50px" }}
              >
                {savingMarkQty ? (
                  <AiOutlineLoading3Quarters className="fab-spin-icon-polar" />
                ) : (
                  "Save"
                )}
              </button>
              <button
                onClick={handleCancelEditMarkQty}
                disabled={savingMarkQty}
                className="fab-action-button-elk fab-cancel-button-bison"
                style={{ fontSize: "10px", padding: "4px 8px" }}
              >
                ✕
              </button>
            </div>

            {errorMessage && (
              <span
                style={{
                  color: "red",
                  fontSize: "10px",
                  marginTop: "2px",
                }}
              >
                {errorMessage}
              </span>
            )}
          </div>
        ) : (
          <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
            <span className="fab-filter-value">{formatNumber(selectedFiltersDisplay.markQty)}</span>
            <button
              onClick={handleEditMarkQty}
              className="fab-edit-icon-button"
              title="Edit Mark Qty"
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "#3182ce",
                fontSize: "14px",
                padding: "2px",
              }}
            >
              <MdEdit />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default FabFilterItem;
