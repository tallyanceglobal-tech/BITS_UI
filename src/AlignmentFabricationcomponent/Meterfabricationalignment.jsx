import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { FiEdit, FiTrash2, FiSave, FiX, FiRefreshCw, FiDownload, FiCheck } from "react-icons/fi";
import "../AlignmentFabricationcomponent/MeterFabricationAlignmentProduction.css";
import API_NATURAL from "../config/api"

const MeterFabricationAlignmentProduction = ({ onClear, selectedFilters }) => {
  const [loading, setLoading] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [editingRowId, setEditingRowId] = useState(null);
  const [editingData, setEditingData] = useState({});
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteRowId, setDeleteRowId] = useState(null);
  const [showFinishAllPopup, setShowFinishAllPopup] = useState(false);
  const [showAssignRAPopup, setShowAssignRAPopup] = useState(false);
  const [assignedRANo, setAssignedRANo] = useState("");
  const [tempRANo, setTempRANo] = useState("");
  const [persistedRANo, setPersistedRANo] = useState("");

  const API_BASE_URL = `${API_NATURAL.MAIN_API}/api/V2.0`;

  // Fetch data on component mount or when workOrder changes
  useEffect(() => {
    if (selectedFilters?.workOrder) {
      fetchMeterFabAlignmentData();
      fetchPersistedRANo();
    }
  }, [selectedFilters?.workOrder]);

  // Fetch persisted RA Number
  const fetchPersistedRANo = async () => {
    try {
      const url = `${API_BASE_URL}/getPersistedMtrFabAlignmentByWorkOrderAndServiceDesc/details?workOrder=${encodeURIComponent(
        selectedFilters.workOrder
      )}&serviceDescription=${encodeURIComponent(selectedFilters.serviceDescription || "")}`;
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        if (data && data.raNo) {
          setPersistedRANo(data.raNo);
          setAssignedRANo(data.raNo);
          console.log("✅ Fetched persisted RA NO:", data.raNo);
        } else {
          setPersistedRANo("");
          setAssignedRANo("");
          console.log("✅ No persisted RA NO found for this work order and service description");
        }
      } else {
        console.error("❌ Failed to fetch persisted RA NO, status:", response.status);
        setPersistedRANo("");
        setAssignedRANo("");
        if (response.status !== 403) {
          toast.error("Failed to fetch persisted RA NO");
        }
      }
    } catch (error) {
      console.error("❌ Error fetching persisted RA NO:", error);
      setPersistedRANo("");
      setAssignedRANo("");
      toast.error(`Error fetching RA NO: ${error.message}`);
    }
  };

  // Fetch meter fabrication alignment data
  const fetchMeterFabAlignmentData = async () => {
    try {
      setLoading(true);
      console.log("🔄 Fetching meter fabrication alignment data with filters:", selectedFilters);

      const url = `${API_BASE_URL}/getMtrFabAlignmentProductionByWorkOrder/details?workOrder=${encodeURIComponent(
        selectedFilters.workOrder
      )}`;
      const response = await fetch(url);

      if (response.ok) {
        const data = await response.json();
        console.log("✅ Meter fabrication alignment data fetched:", data);
        setSearchResults(data);
        toast.success(`Found ${data.length} meter fabrication alignment entries`);
      } else {
        console.error("❌ Failed to fetch meter fabrication alignment data, status:", response.status);
        setSearchResults([]);
        toast.error("Failed to fetch meter fabrication alignment data");
      }
    } catch (error) {
      console.error("❌ Error fetching meter fabrication alignment data:", error);
      setSearchResults([]);
      toast.error(`Error fetching data: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Handle finish all button click
  const handleFinishAllClick = () => {
    if (searchResults.length === 0) {
      toast.warning("No entries to finish");
      return;
    }
    setShowFinishAllPopup(true);
  };

  // Handle finish all confirm
  const handleFinishAllConfirm = () => {
    setShowFinishAllPopup(false);
    setShowAssignRAPopup(true);
  };

  // Handle RA NO assignment
  const handleAssignRANo = async () => {
    if (!tempRANo.trim()) {
      toast.error("Please enter RA NO");
      return;
    }

    try {
      setLoading(true);
      const saveData = {
        workOrder: selectedFilters.workOrder,
        clientName: selectedFilters.clientName || "",
        serviceDescription: selectedFilters.serviceDescription || "",
        uom: selectedFilters.uom || "MTR",
        dataModule: selectedFilters.dataModule || "Fabrication",
        raNo: tempRANo.trim(),
        entries: searchResults.map((entry) => ({
          buildingName: entry.buildingName || "",
          drawingNo: entry.drawingNo || "",
          markNo: entry.markNo || "",
          markQty: entry.markQty || 0,
          eachMarkLength: entry.eachMarkLength || 0,
          totalMarkLength: entry.totalMarkLength || 0,
          raNo: tempRANo.trim(),
          itemNo: entry.itemNo || "",
          section: entry.section || "",
          lengthMm: entry.lengthMm || 0,
          itemQty: entry.itemQty || 0,
          totalLength: entry.totalLength || 0,
          remarks: entry.remarks || "",
        })),
      };

      const response = await fetch(`${API_BASE_URL}/saveMtrFabAlignmentProduction/details`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(saveData),
      });

      if (response.ok) {
        const result = await response.json();
        console.log("✅ Data saved to meter fabrication alignment production:", result);
        setAssignedRANo(tempRANo.trim());
        setPersistedRANo(tempRANo.trim());
        setShowAssignRAPopup(false);
        setTempRANo("");
        toast.success(`RA NO ${tempRANo.trim()} assigned and saved successfully`);
      } else {
        const errorText = await response.text();
        console.error("❌ Failed to save to reports, status:", response.status, "Error:", errorText);
        toast.error(`Failed to save to reports: ${errorText}`);
      }
    } catch (error) {
      console.error("❌ Error saving to reports:", error);
      toast.error(`Error saving to reports: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Handle save to reports
  const handleSaveToReports = async () => {
    if (searchResults.length === 0) {
      toast.warning("No entries to save");
      return;
    }

    if (!assignedRANo) {
      toast.error("Please assign RA NO first using Finish All");
      return;
    }

    try {
      setLoading(true);
      const saveData = {
        workOrder: selectedFilters.workOrder,
        clientName: selectedFilters.clientName || "",
        serviceDescription: selectedFilters.serviceDescription || "",
        uom: selectedFilters.uom || "MTR",
        dataModule: selectedFilters.dataModule || "Fabrication",
        raNo: assignedRANo,
        entries: searchResults.map((entry) => ({
          buildingName: entry.buildingName || "",
          drawingNo: entry.drawingNo || "",
          markNo: entry.markNo || "",
          markQty: entry.markQty || 0,
          eachMarkLength: entry.eachMarkLength || 0,
          totalMarkLength: entry.totalMarkLength || 0,
          raNo: assignedRANo,
          itemNo: entry.itemNo || "",
          section: entry.section || "",
          lengthMm: entry.lengthMm || 0,
          itemQty: entry.itemQty || 0,
          totalLength: entry.totalLength || 0,
          remarks: entry.remarks || "",
        })),
      };

      const response = await fetch(`${API_BASE_URL}/saveMtrFabAlignmentProduction/details`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(saveData),
      });

      if (response.ok) {
        const result = await response.json();
        console.log("✅ Data saved to meter fabrication alignment production:", result);
        toast.success("Data saved to reports successfully");
        setPersistedRANo(assignedRANo);
      } else {
        const errorText = await response.text();
        console.error("❌ Failed to save to reports, status:", response.status, "Error:", errorText);
        toast.error(`Failed to save to reports: ${errorText}`);
      }
    } catch (error) {
      console.error("❌ Error saving to reports:", error);
      toast.error(`Error saving to reports: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Handle edit button click
  const handleEditClick = (row) => {
    setEditingRowId(row.id);
    setEditingData({
      buildingName: row.buildingName || "",
      drawingNo: row.drawingNo || "",
      markNo: row.markNo || "",
      markQty: row.markQty || 0,
      eachMarkLength: row.eachMarkLength || 0,
      totalMarkLength: row.totalMarkLength || 0,
      itemNo: row.itemNo || "",
      section: row.section || "",
      lengthMm: row.lengthMm || 0,
      itemQty: row.itemQty || 0,
      totalLength: row.totalLength || 0,
      remarks: row.remarks || "",
    });
  };

  // Handle save edit
  const handleSaveEdit = async () => {
    try {
      setLoading(true);
      console.log("💾 Saving edited meter fabrication alignment entry:", editingRowId, editingData);

      const calculatedTotalMark = (editingData.eachMarkLength || 0) * (editingData.markQty || 0);
      const calculatedTotalLength = (editingData.lengthMm || 0) * (editingData.itemQty || 0);
      const updatedData = {
        ...editingData,
        totalMarkLength: calculatedTotalMark,
        totalLength: calculatedTotalLength,
      };

      const response = await fetch(
        `${API_BASE_URL}/updateMtrFabAlignmentProduction/details?id=${editingRowId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...searchResults.find((row) => row.id === editingRowId),
            ...updatedData,
            serviceDescription: selectedFilters.serviceDescription,
            uom: selectedFilters.uom,
            dataModule: selectedFilters.dataModule,
          }),
        }
      );

      if (response.ok) {
        const updatedEntry = await response.json().data;
        console.log("✅ Entry updated successfully:", updatedEntry);
        setSearchResults((prev) =>
          prev.map((row) => (row.id === editingRowId ? { ...row, ...updatedEntry } : row))
        );
        setEditingRowId(null);
        setEditingData({});
        toast.success("Entry updated successfully");
      } else {
        console.error("❌ Failed to update entry, status:", response.status);
        toast.error("Failed to update entry");
      }
    } catch (error) {
      console.error("❌ Error updating entry:", error);
      toast.error(`Error updating entry: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Handle cancel edit
  const handleCancelEdit = () => {
    setEditingRowId(null);
    setEditingData({});
  };

  // Handle delete button click
  const handleDeleteClick = (rowId) => {
    setDeleteRowId(rowId);
    setShowDeleteConfirm(true);
  };

  // Handle confirm delete
  const handleConfirmDelete = async () => {
    try {
      setLoading(true);
      console.log("🗑️ Deleting meter fabrication alignment entry:", deleteRowId);

      const response = await fetch(
        `${API_BASE_URL}/deleteMtrFabAlignmentProduction/details?id=${deleteRowId}`,
        {
          method: "DELETE",
        }
      );

      if (response.ok) {
        console.log("✅ Entry deleted successfully");
        setSearchResults((prev) => prev.filter((row) => row.id !== deleteRowId));
        setShowDeleteConfirm(false);
        setDeleteRowId(null);
        toast.success("Entry deleted successfully");
      } else {
        console.error("❌ Failed to delete entry, status:", response.status);
        toast.error("Failed to delete entry");
      }
    } catch (error) {
      console.error("❌ Error deleting entry:", error);
      toast.error(`Error deleting entry: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Handle cancel delete
  const handleCancelDelete = () => {
    setShowDeleteConfirm(false);
    setDeleteRowId(null);
  };

  // Handle input change during editing
  const handleInputChange = (field, value) => {
    setEditingData((prev) => {
      const updated = { ...prev, [field]: value };
      if (field === "eachMarkLength" || field === "markQty") {
        const eachLength =
          field === "eachMarkLength" ? Number.parseFloat(value) || 0 : Number.parseFloat(updated.eachMarkLength) || 0;
        const qty = field === "markQty" ? Number.parseInt(value) || 0 : Number.parseInt(updated.markQty) || 0;
        updated.totalMarkLength = eachLength * qty;
      }
      if (field === "lengthMm" || field === "itemQty") {
        const length =
          field === "lengthMm" ? Number.parseFloat(value) || 0 : Number.parseFloat(updated.lengthMm) || 0;
        const qty = field === "itemQty" ? Number.parseInt(value) || 0 : Number.parseInt(updated.itemQty) || 0;
        updated.totalLength = length * qty;
      }
      return updated;
    });
  };

  // Calculate total length
  const calculateTotalLength = () => {
    return searchResults.reduce((total, row) => total + (row.totalLength || 0), 0).toFixed(2);
  };

  return (
    <div className="mtr-fab-align-container">
      {/* Header */}
      <div className="mtr-fab-align-header">
        <div className="mtr-fab-align-title">
          <h3>Meter Fabrication Alignment Production</h3>
        </div>
        <div className="mtr-fab-align-header-buttons">
          <button className="mtr-fab-align-button mtr-fab-align-clear-btn" onClick={onClear}>
            <FiX size={16} />
            Clear Search
          </button>
          <button
            className="mtr-fab-align-button mtr-fab-align-finish-all-btn"
            onClick={handleFinishAllClick}
            disabled={loading || searchResults.length === 0}
          >
            <FiCheck size={16} />
            Finish All
          </button>
          <button
            className="mtr-fab-align-button mtr-fab-align-save-reports-btn"
            onClick={handleSaveToReports}
            disabled={loading || !assignedRANo}
          >
            <FiDownload size={16} />
            Save to Reports
          </button>
        </div>
      </div>

      {/* Selected Filters Section */}
      <div className="mtr-fab-align-selected-filters-section">
        <div className="mtr-fab-align-selected-filters-container">
          <h4>Selected Filters</h4>
          <div className="mtr-fab-align-selected-filters-grid">
            <div className="mtr-fab-align-filter-item">
              <span className="mtr-fab-align-filter-label">Client Name</span>
              <span className="mtr-fab-align-filter-value">{selectedFilters?.clientName || "Not Selected"}</span>
            </div>
            <div className="mtr-fab-align-filter-item">
              <span className="mtr-fab-align-filter-label">Work Order</span>
              <span className="mtr-fab-align-filter-value">{selectedFilters?.workOrder || "Not Selected"}</span>
            </div>
            <div className="mtr-fab-align-filter-item">
              <span className="mtr-fab-align-filter-label">Service Description</span>
              <span className="mtr-fab-align-filter-value">{selectedFilters?.serviceDescription || "Not Selected"}</span>
            </div>
            <div className="mtr-fab-align-filter-item">
              <span className="mtr-fab-align-filter-label">UOM</span>
              <span className="mtr-fab-align-filter-value">{selectedFilters?.uom || "Not Selected"}</span>
            </div>
            <div className="mtr-fab-align-filter-item">
              <span className="mtr-fab-align-filter-label">Data Module</span>
              <span className="mtr-fab-align-filter-value">{selectedFilters?.dataModule || "Not Selected"}</span>
            </div>
            {assignedRANo && (
              <div className="mtr-fab-align-filter-item">
                <span className="mtr-fab-align-filter-label">RA NO</span>
                <span className="mtr-fab-align-filter-value mtr-fab-align-ra-no-highlight">{assignedRANo}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Table Container */}
      <div className="mtr-fab-align-table-container">
        {loading && (
          <div className="mtr-fab-align-loading-overlay">
            <div className="mtr-fab-align-loading-spinner">
              <FiRefreshCw className="mtr-fab-align-spin-icon" />
            </div>
            <div className="mtr-fab-align-loading-text">Loading meter fabrication alignment data...</div>
          </div>
        )}

        <div className="mtr-fab-align-table-wrapper">
          <table className="mtr-fab-align-table">
            <thead>
              <tr>
                <th>Building Name</th>
                <th>Drawing No</th>
                <th>Mark No</th>
                <th>Mark Qty</th>
                <th>Each Mark Length</th>
                <th>Total Mark Length</th>
                <th>RA NO</th>
                <th>Item No</th>
                <th>Section</th>
                <th>Length (mm)</th>
                <th>Item Qty</th>
                <th>Total Length</th>
                <th>Remarks</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {searchResults.length > 0 ? (
                searchResults.map((row, index) => (
                  <tr key={row.id || index} className="mtr-fab-align-table-row">
                    <td>
                      {editingRowId === row.id ? (
                        <input
                          type="text"
                          value={editingData.buildingName}
                          onChange={(e) => handleInputChange("buildingName", e.target.value)}
                          className="mtr-fab-align-edit-input"
                        />
                      ) : (
                        row.buildingName || "-"
                      )}
                    </td>
                    <td>
                      {editingRowId === row.id ? (
                        <input
                          type="text"
                          value={editingData.drawingNo}
                          onChange={(e) => handleInputChange("drawingNo", e.target.value)}
                          className="mtr-fab-align-edit-input"
                        />
                      ) : (
                        row.drawingNo || "-"
                      )}
                    </td>
                    <td>
                      {editingRowId === row.id ? (
                        <input
                          type="text"
                          value={editingData.markNo}
                          onChange={(e) => handleInputChange("markNo", e.target.value)}
                          className="mtr-fab-align-edit-input"
                        />
                      ) : (
                        row.markNo || "-"
                      )}
                    </td>
                    <td>
                      {editingRowId === row.id ? (
                        <input
                          type="number"
                          value={editingData.markQty}
                          onChange={(e) => handleInputChange("markQty", e.target.value)}
                          className="mtr-fab-align-edit-input"
                        />
                      ) : (
                        row.markQty || 0
                      )}
                    </td>
                    <td>
                      {editingRowId === row.id ? (
                        <input
                          type="number"
                          step="0.01"
                          value={editingData.eachMarkLength}
                          onChange={(e) => handleInputChange("eachMarkLength", e.target.value)}
                          className="mtr-fab-align-edit-input"
                        />
                      ) : (
                        row.eachMarkLength || 0
                      )}
                    </td>
                    <td>
                      {editingRowId === row.id ? (
                        <input
                          type="number"
                          step="0.01"
                          value={editingData.totalMarkLength}
                          readOnly
                          className="mtr-fab-align-edit-input"
                          style={{ backgroundColor: "#f8f9fa" }}
                        />
                      ) : (
                        row.totalMarkLength || 0
                      )}
                    </td>
                    <td>{row.raNo || "-"}</td>
                    <td>
                      {editingRowId === row.id ? (
                        <input
                          type="text"
                          value={editingData.itemNo}
                          onChange={(e) => handleInputChange("itemNo", e.target.value)}
                          className="mtr-fab-align-edit-input"
                        />
                      ) : (
                        row.itemNo || "-"
                      )}
                    </td>
                    <td>
                      {editingRowId === row.id ? (
                        <input
                          type="text"
                          value={editingData.section}
                          onChange={(e) => handleInputChange("section", e.target.value)}
                          className="mtr-fab-align-edit-input"
                        />
                      ) : (
                        row.section || "-"
                      )}
                    </td>
                    <td>
                      {editingRowId === row.id ? (
                        <input
                          type="number"
                          step="0.01"
                          value={editingData.lengthMm}
                          onChange={(e) => handleInputChange("lengthMm", e.target.value)}
                          className="mtr-fab-align-edit-input"
                        />
                      ) : (
                        row.lengthMm || 0
                      )}
                    </td>
                    <td>
                      {editingRowId === row.id ? (
                        <input
                          type="number"
                          value={editingData.itemQty}
                          onChange={(e) => handleInputChange("itemQty", e.target.value)}
                          className="mtr-fab-align-edit-input"
                        />
                      ) : (
                        row.itemQty || 0
                      )}
                    </td>
                    <td>
                      {editingRowId === row.id ? (
                        <input
                          type="number"
                          step="0.01"
                          value={editingData.totalLength}
                          readOnly
                          className="mtr-fab-align-edit-input"
                          style={{ backgroundColor: "#f8f9fa" }}
                        />
                      ) : (
                        row.totalLength || 0
                      )}
                    </td>
                    <td>
                      {editingRowId === row.id ? (
                        <input
                          type="text"
                          value={editingData.remarks}
                          onChange={(e) => handleInputChange("remarks", e.target.value)}
                          className="mtr-fab-align-edit-input"
                        />
                      ) : (
                        row.remarks || "-"
                      )}
                    </td>
                    <td>
                      <div className="mtr-fab-align-actions-container">
                        {editingRowId === row.id ? (
                          <>
                            <button
                              className="mtr-fab-align-action-button mtr-fab-align-save-button"
                              onClick={handleSaveEdit}
                              disabled={loading}
                            >
                              <FiSave size={14} />
                            </button>
                            <button
                              className="mtr-fab-align-action-button mtr-fab-align-cancel-button"
                              onClick={handleCancelEdit}
                              disabled={loading}
                            >
                              <FiX size={14} />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              className="mtr-fab-align-action-button mtr-fab-align-edit-button"
                              onClick={() => handleEditClick(row)}
                              disabled={loading}
                            >
                              <FiEdit size={14} />
                            </button>
                            <button
                              className="mtr-fab-align-action-button mtr-fab-align-delete-button"
                              onClick={() => handleDeleteClick(row.id)}
                              disabled={loading}
                            >
                              <FiTrash2 size={14} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr className="mtr-fab-align-empty-row">
                  <td colSpan="14">
                    <div className="mtr-fab-align-empty-state">
                      <div className="mtr-fab-align-empty-text">
                        {loading ? "Loading..." : "No meter fabrication alignment entries found"}
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Results Summary */}
      <div className="mtr-fab-align-results-summary">
        <div className="mtr-fab-align-total-weight">
          <strong>Total Entries: {searchResults.length}</strong>
        </div>
        <div className="mtr-fab-align-total-weight">
          <strong>
            Total Length: {calculateTotalLength()} {selectedFilters?.uom || "MTR"}
          </strong>
        </div>
      </div>

      {/* Finish All Confirmation Popup */}
      {showFinishAllPopup && (
        <div className="mtr-fab-align-popup-overlay">
          <div className="mtr-fab-align-popup-container">
            <div className="mtr-fab-align-popup-header">
              <h3>Finish All Entries</h3>
              <button className="mtr-fab-align-popup-close" onClick={() => setShowFinishAllPopup(false)}>
                <FiX />
              </button>
            </div>
            <div className="mtr-fab-align-popup-content">
              <p>Are you sure you want to finish all {searchResults.length} entries?</p>
              <p>This will allow you to assign an RA NO to all entries.</p>
            </div>
            <div className="mtr-fab-align-popup-actions">
              <button
                className="mtr-fab-align-popup-button mtr-fab-align-cancel-button"
                onClick={() => setShowFinishAllPopup(false)}
              >
                Cancel
              </button>
              <button
                className="mtr-fab-align-popup-button mtr-fab-align-confirm-button"
                onClick={handleFinishAllConfirm}
              >
                <FiCheck />
                Yes, Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Assign RA NO Popup */}
      {showAssignRAPopup && (
        <div className="mtr-fab-align-popup-overlay">
          <div className="mtr-fab-align-popup-container">
            <div className="mtr-fab-align-popup-header">
              <h3>Assign RA NO</h3>
              <button className="mtr-fab-align-popup-close" onClick={() => setShowAssignRAPopup(false)}>
                <FiX />
              </button>
            </div>
            <div className="mtr-fab-align-popup-content">
              <div className="mtr-fab-align-form-group">
                <label htmlFor="raNo" className="mtr-fab-align-form-label">
                  ASSIGN RA NO:
                </label>
                <input
                  type="text"
                  id="raNo"
                  value={tempRANo}
                  onChange={(e) => setTempRANo(e.target.value)}
                  className="mtr-fab-align-form-input"
                  placeholder="Enter RA NO"
                  autoFocus
                />
              </div>
            </div>
            <div className="mtr-fab-align-popup-actions">
              <button
                className="mtr-fab-align-popup-button mtr-fab-align-cancel-button"
                onClick={() => setShowAssignRAPopup(false)}
              >
                Cancel
              </button>
              <button
                className="mtr-fab-align-popup-button mtr-fab-align-save-button"
                onClick={handleAssignRANo}
                disabled={!tempRANo.trim()}
              >
                <FiSave />
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Popup */}
      {showDeleteConfirm && (
        <div className="mtr-fab-align-popup-overlay">
          <div className="mtr-fab-align-popup-container">
            <div className="mtr-fab-align-popup-header">
              <h3>Confirm Delete</h3>
              <button className="mtr-fab-align-popup-close" onClick={handleCancelDelete}>
                <FiX />
              </button>
            </div>
            <div className="mtr-fab-align-popup-content">
              <p>Are you sure you want to delete this meter fabrication alignment entry?</p>
              <p>This action cannot be undone.</p>
            </div>
            <div className="mtr-fab-align-popup-actions">
              <button
                className="mtr-fab-align-popup-button mtr-fab-align-cancel-button"
                onClick={handleCancelDelete}
                disabled={loading}
              >
                Cancel
              </button>
              <button
                className="mtr-fab-align-popup-button mtr-fab-align-delete-button"
                onClick={handleConfirmDelete}
                disabled={loading}
              >
                {loading ? <FiRefreshCw className="mtr-fab-align-spin-icon" /> : <FiTrash2 />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MeterFabricationAlignmentProduction;