import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { FiEdit, FiTrash2, FiSave, FiX, FiRefreshCw, FiDownload, FiCheck, FiSearch } from "react-icons/fi";
import "../Fabrication Design/PreFabricatedErection.css";
import API_NATURAL from "../config/api";

const MeterAlignmentProduction = ({ onClear, selectedFilters }) => {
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
  const [vehicleNumbers, setVehicleNumbers] = useState([]);
  const [loadNumbers, setLoadNumbers] = useState([]);
  const [plotNumbers, setPlotNumbers] = useState([]);
  const [isValidWorkOrder, setIsValidWorkOrder] = useState(true);
  const [raNoSearch, setRaNoSearch] = useState("");
  const [raNoSearchResults, setRaNoSearchResults] = useState([]);
  const [showRaNoSearchResults, setShowRaNoSearchResults] = useState(false);

  // Validate work order and fetch RA NO on mount
  useEffect(() => {
    if (selectedFilters?.workOrder) {
      validateWorkOrder();
      fetchAssignedRANo();
    }
  }, [selectedFilters]);

  // Fetch data when work order and service description change
  useEffect(() => {
    if (selectedFilters?.workOrder && selectedFilters?.serviceDescription && isValidWorkOrder) {
      fetchMeterAlignmentData();
      fetchDistinctValues();
    }
  }, [selectedFilters, isValidWorkOrder]);

  // Validate work order
  const validateWorkOrder = async () => {
    try {
      setLoading(true);
      console.log("🔍 Validating work order:", selectedFilters.workOrder);
      const response = await fetch(
        `${API_NATURAL.API_METER_ALIGNMENT}/getDistinctPostMeterPreFabricatedWorkOrders/details`
      );
      if (response.ok) {
        const workOrders = await response.json();
        console.log("✅ Available work orders:", workOrders);
        const isValid = workOrders.includes(selectedFilters.workOrder);
        setIsValidWorkOrder(isValid);
        if (!isValid) {
          console.warn("⚠️ Invalid work order:", selectedFilters.workOrder);
          toast.error(`Work order ${selectedFilters.workOrder} not found in database`);
          setSearchResults([]);
          setVehicleNumbers([]);
          setLoadNumbers([]);
          setPlotNumbers([]);
          setAssignedRANo("");
        }
      } else {
        console.error("❌ Failed to fetch work orders, status:", response.status);
        toast.error("Failed to validate work order");
        setIsValidWorkOrder(false);
      }
    } catch (error) {
      console.error("❌ Error validating work order:", error);
      toast.error(`Error validating work order: ${error.message}`);
      setIsValidWorkOrder(false);
    } finally {
      setLoading(false);
    }
  };

  // Fetch assigned RA number from alignment_pre_fabricated_production
  const fetchAssignedRANo = async () => {
    try {
      console.log(
        "🔄 Fetching RA number for work order:",
        selectedFilters.workOrder,
        "service description:",
        selectedFilters.serviceDescription
      );
      const response = await fetch(
        `${API_NATURAL.API_METER_ALIGNMENT}/getRaNoByWorkOrderAndServiceDescriptionAlignment/details?workOrder=${encodeURIComponent(
          selectedFilters.workOrder
        )}&serviceDescription=${encodeURIComponent(selectedFilters.serviceDescription)}`
      );
      if (response.ok) {
        const raNo = await response.text();
        console.log("✅ RA number response (alignment):", raNo);
        if (raNo && raNo.trim() !== "") {
          setAssignedRANo(raNo);
          // Update searchResults with the latest RA NO
          setSearchResults((prev) =>
            prev.map((row) => ({ ...row, raNo }))
          );
          toast.info(`RA NO ${raNo} loaded from alignment production`);
        } else {
          // Fallback to post_meter_pre_fabricated_module
          const fallbackResponse = await fetch(
            `${API_NATURAL.API_METER_ALIGNMENT}/getRaNoByWorkOrderAndServiceDescription/details?workOrder=${encodeURIComponent(
              selectedFilters.workOrder
            )}&serviceDescription=${encodeURIComponent(selectedFilters.serviceDescription)}`
          );
          if (fallbackResponse.ok) {
            const fallbackRaNo = await fallbackResponse.text();
            console.log("✅ RA number response (post meter):", fallbackRaNo);
            if (fallbackRaNo && fallbackRaNo.trim() !== "") {
              setAssignedRANo(fallbackRaNo);
              setSearchResults((prev) =>
                prev.map((row) => ({ ...row, raNo: fallbackRaNo }))
              );
              toast.info(`RA NO ${fallbackRaNo} loaded from post meter production`);
            } else {
              setAssignedRANo("");
              setSearchResults((prev) =>
                prev.map((row) => ({ ...row, raNo: "" }))
              );
              console.log("ℹ️ No RA number found in either table");
            }
          } else {
            console.error("❌ Failed to fetch fallback RA number, status:", fallbackResponse.status);
            setAssignedRANo("");
            setSearchResults((prev) =>
              prev.map((row) => ({ ...row, raNo: "" }))
            );
          }
        }
      } else {
        console.error("❌ Failed to fetch RA number (alignment), status:", response.status);
        setAssignedRANo("");
        setSearchResults((prev) =>
          prev.map((row) => ({ ...row, raNo: "" }))
        );
        toast.error("Failed to fetch RA number");
      }
    } catch (error) {
      console.error("❌ Error fetching RA number:", error);
      setAssignedRANo("");
      setSearchResults((prev) =>
        prev.map((row) => ({ ...row, raNo: "" }))
      );
      toast.error(`Error fetching RA number: ${error.message}`);
    }
  };

  // Fetch distinct vehicle, load, and plot numbers
  const fetchDistinctValues = async () => {
    try {
      setLoading(true);
      const workOrder = encodeURIComponent(selectedFilters.workOrder);
      console.log("🔄 Fetching distinct values for work order:", selectedFilters.workOrder);

      const vehicleResponse = await fetch(
        `${API_NATURAL.API_METER_ALIGNMENT}/getDistinctVehicleNumbersByWorkOrder/details?workOrder=${workOrder}`
      );
      if (vehicleResponse.ok) {
        const vehicles = await vehicleResponse.json();
        console.log("✅ Vehicle numbers:", vehicles);
        setVehicleNumbers(vehicles || []);
      } else {
        console.error("❌ Failed to fetch vehicle numbers, status:", vehicleResponse.status);
        setVehicleNumbers([]);
        toast.error("Failed to fetch vehicle numbers");
      }

      const loadResponse = await fetch(
        `${API_NATURAL.API_METER_ALIGNMENT}/getDistinctLoadNumbersByWorkOrder/details?workOrder=${workOrder}`
      );
      if (loadResponse.ok) {
        const loads = await loadResponse.json();
        console.log("✅ Load numbers:", loads);
        setLoadNumbers(loads || []);
      } else {
        console.error("❌ Failed to fetch load numbers, status:", loadResponse.status);
        setLoadNumbers([]);
        toast.error("Failed to fetch load numbers");
      }

      const plotResponse = await fetch(
        `${API_NATURAL.API_METER_ALIGNMENT}/getDistinctPlotNumbersByWorkOrder/details?workOrder=${workOrder}`
      );
      if (plotResponse.ok) {
        const plots = await plotResponse.json();
        console.log("✅ Plot numbers:", plots);
        setPlotNumbers(plots || []);
      } else {
        console.error("❌ Failed to fetch plot numbers, status:", plotResponse.status);
        setPlotNumbers([]);
        toast.error("Failed to fetch plot numbers");
      }
    } catch (error) {
      console.error("❌ Error fetching distinct values:", error);
      setVehicleNumbers([]);
      setLoadNumbers([]);
      setPlotNumbers([]);
      toast.error(`Error fetching filter data: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Fetch meter alignment data from post_meter_pre_fabricated_module
  const fetchMeterAlignmentData = async () => {
    try {
      setLoading(true);
      console.log("🔄 Fetching meter alignment data for work order:", selectedFilters.workOrder);

      const response = await fetch(
        `${API_NATURAL.API_METER_ALIGNMENT}/getPostMeterPreFabricatedModulesByWorkOrder/details?workOrder=${encodeURIComponent(
          selectedFilters.workOrder
        )}`
      );

      if (response.ok) {
        const data = await response.json();
        console.log("✅ Raw meter alignment data:", data);

        const filteredData = data.filter((item) =>
          item.serviceDescription === selectedFilters.serviceDescription
        );

        if (filteredData.length === 0) {
          console.warn("⚠️ No entries found for work order:", selectedFilters.workOrder, "and service description:", selectedFilters.serviceDescription);
          toast.warning(`No meter alignment entries found for work order: ${selectedFilters.workOrder} and service description: ${selectedFilters.serviceDescription}`);
          if (data.length > 0) {
            console.log("ℹ️ Falling back to all entries for debugging:", data);
            setSearchResults(data);
            toast.info("Showing all entries as no matching entries were found");
          } else {
            setSearchResults([]);
          }
        } else {
          console.log("✅ Filtered entries:", filteredData);
          setSearchResults(filteredData.map((row) => ({ ...row, raNo: assignedRANo || row.raNo || "" })));
          toast.success(`Found ${filteredData.length} meter alignment entries`);
        }
      } else {
        console.error("❌ Failed to fetch meter alignment data, status:", response.status);
        setSearchResults([]);
        toast.error("Failed to fetch meter alignment data");
      }
    } catch (error) {
      console.error("❌ Error fetching meter alignment data:", error);
      setSearchResults([]);
      toast.error(`Error fetching data: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Fetch data by RA NO from alignment_pre_fabricated_production
  const handleRaNoSearch = async () => {
    if (!raNoSearch.trim()) {
      toast.error("Please enter an RA NO to search");
      return;
    }

    try {
      setLoading(true);
      console.log("🔄 Fetching data for RA NO:", raNoSearch);
      const response = await fetch(
        `${API_NATURAL.API_METER_ALIGNMENT}/getAlignmentPreFabricatedProductionsByRaNo/details?raNo=${encodeURIComponent(
          raNoSearch
        )}`
      );

      if (response.ok) {
        const data = await response.json();
        console.log("✅ RA NO search results:", data);
        if (data.length > 0) {
          setRaNoSearchResults(data);
          setShowRaNoSearchResults(true);
          toast.success(`Found ${data.length} entries for RA NO: ${raNoSearch}`);
        } else {
          setRaNoSearchResults([]);
          setShowRaNoSearchResults(true);
          toast.warning(`No entries found for RA NO: ${raNoSearch}`);
        }
      } else {
        console.error("❌ Failed to fetch RA NO data, status:", response.status);
        toast.error("Failed to fetch data for RA NO");
      }
    } catch (error) {
      console.error("❌ Error fetching RA NO data:", error);
      toast.error(`Error fetching RA NO data: ${error.message}`);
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
  const handleAssignRANo = () => {
    if (!tempRANo.trim()) {
      toast.error("Please enter RA NO");
      return;
    }
    const newRaNo = tempRANo.trim();
    setAssignedRANo(newRaNo);
    setSearchResults((prev) =>
      prev.map((row) => ({ ...row, raNo: newRaNo }))
    );
    setShowAssignRAPopup(false);
    setTempRANo("");
    toast.success(`RA NO ${newRaNo} assigned successfully`);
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
      console.log("💾 Saving to alignment_pre_fabricated_production:", searchResults);

      const saveData = {
        workOrder: selectedFilters.workOrder || "",
        clientName: selectedFilters.clientName || searchResults[0]?.clientName || "",
        serviceDescription: selectedFilters.serviceDescription || "",
        uom: selectedFilters.uom || "",
        dataModule: selectedFilters.dataModule || "",
        raNo: assignedRANo,
        entries: searchResults.map((entry) => ({
          drawingNo: entry.drawingNo || "",
          markNo: entry.markNo || "",
          eachMarkLength: Number(entry.eachMarkLength) || 0,
          markQty: Number(entry.markQty) || 0,
          totalMarkLength: Number(entry.totalMarkLength) || 0,
          remarks: entry.remarks || "",
          vehicleNumber: entry.vehicleNumber || "",
          loadNumber: entry.loadNumber || "",
          plotNumber: entry.plotNumber || "",
          raNo: entry.raNo || assignedRANo,
        })),
      };

      console.log("📤 Sending save data:", saveData);

      const response = await fetch(
        `${API_NATURAL.API_METER_ALIGNMENT}/saveAlignmentPreFabricatedProduction/details`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(saveData),
        }
      );

      if (response.ok) {
        const result = await response.json();
        console.log("✅ Data saved to alignment_pre_fabricated_production:", result);
        toast.success("Data saved to alignment production successfully");
        await fetchMeterAlignmentData();
        await fetchDistinctValues();
        await fetchAssignedRANo();
      } else {
        console.error("❌ Failed to save, status:", response.status);
        toast.error("Failed to save to alignment production");
      }
    } catch (error) {
      console.error("❌ Error saving to alignment production:", error);
      toast.error(`Error saving to alignment production: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Handle edit button click
  const handleEditClick = (row) => {
    setEditingRowId(row.id);
    setEditingData({
      drawingNo: row.drawingNo || "",
      markNo: row.markNo || "",
      eachMarkLength: row.eachMarkLength || 0,
      markQty: row.markQty || 0,
      totalMarkLength: row.totalMarkLength || 0,
      remarks: row.remarks || "",
      vehicleNumber: row.vehicleNumber || "",
      plotNumber: row.plotNumber || "",
      loadNumber: row.loadNumber || "",
    });
  };

  // Handle save edit
  const handleSaveEdit = async () => {
    try {
      setLoading(true);
      console.log("💾 Saving edited entry:", editingRowId, editingData);

      const calculatedTotal = (Number(editingData.eachMarkLength) || 0) * (Number(editingData.markQty) || 0);
      const updatedData = {
        ...editingData,
        totalMarkLength: calculatedTotal,
      };

      const response = await fetch(
        `${API_NATURAL.API_METER_ALIGNMENT}/updatePostMeterPreFabricatedModule/details?id=${editingRowId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...searchResults.find((row) => row.id === editingRowId),
            ...updatedData,
            serviceDescription: selectedFilters.serviceDescription || "",
            raNo: assignedRANo || "",
          }),
        }
      );

      if (response.ok) {
        const updatedEntry = await response.json();
        console.log("✅ Entry updated:", updatedEntry);
        setSearchResults((prev) =>
          prev.map((row) => (row.id === editingRowId ? { ...row, ...updatedData, raNo: assignedRANo || "" } : row))
        );
        setEditingRowId(null);
        setEditingData({});
        toast.success("Entry updated successfully");
        await fetchDistinctValues();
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
      console.log("🗑️ Deleting entry:", deleteRowId);

      const response = await fetch(
        `${API_NATURAL.API_METER_ALIGNMENT}/deletePostMeterPreFabricatedModule/details?id=${deleteRowId}`,
        {
          method: "DELETE",
        }
      );

      if (response.ok) {
        console.log("✅ Entry deleted");
        setSearchResults((prev) => prev.filter((row) => row.id !== deleteRowId));
        setShowDeleteConfirm(false);
        setDeleteRowId(null);
        toast.success("Entry deleted successfully");
        await fetchDistinctValues();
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
        const eachLength = Number(updated.eachMarkLength) || 0;
        const qty = Number(updated.markQty) || 0;
        updated.totalMarkLength = eachLength * qty;
      }
      return updated;
    });
  };

  // Calculate total length
  const calculateTotalLength = (results) => {
    return results.reduce((total, row) => total + (Number(row.totalMarkLength) || 0), 0).toFixed(2);
  };

  // Clear RA NO search results
  const clearRaNoSearch = () => {
    setRaNoSearch("");
    setRaNoSearchResults([]);
    setShowRaNoSearchResults(false);
  };

  return (
    <div className="prefab-container-orangesquareation">
      {/* Header */}
      <div className="prefab-header-applesquareation">
        <div className="prefab-title-bananasquareation">
          <h3>Meter Alignment Search</h3>
        </div>
        <div className="prefab-header-buttons">
          <button className="prefab-button-cherrysquareation prefab-clear-btn" onClick={onClear}>
            <FiX size={16} />
            Clear Search
          </button>
          <button
            className="prefab-button-cherrysquareation prefab-finish-all-btn"
            onClick={handleFinishAllClick}
            disabled={loading || searchResults.length === 0}
          >
            <FiCheck size={16} />
            Finish All
          </button>
          <button
            className="prefab-button-cherrysquareation prefab-save-reports-btn"
            onClick={handleSaveToReports}
            disabled={loading || !assignedRANo}
          >
            <FiDownload size={16} />
            Save to Reports
          </button>
        </div>
      </div>

      

      {/* Selected Filters Section */}
      <div className="prefab-selected-filters-section">
        <div className="prefab-selected-filters-container">
          <h4>Selected Filters</h4>
          <div className="prefab-selected-filters-grid">
            <div className="prefab-filter-item">
              <span className="prefab-filter-label">Work Order</span>
              <span className="prefab-filter-value">{selectedFilters?.workOrder || "Not Selected"}</span>
            </div>
            <div className="prefab-filter-item">
              <span className="prefab-filter-label">Service Description</span>
              <span className="prefab-filter-value">{selectedFilters?.serviceDescription || "Not Selected"}</span>
            </div>
            <div className="prefab-filter-item">
              <span className="prefab-filter-label">UOM</span>
              <span className="prefab-filter-value">{selectedFilters?.uom || "Not Selected"}</span>
            </div>
            <div className="prefab-filter-item">
              <span className="prefab-filter-label">Data Module</span>
              <span className="prefab-filter-value">{selectedFilters?.dataModule || "Not Selected"}</span>
            </div>
            <div className="prefab-filter-item">
              <span className="prefab-filter-label">Client Name</span>
              <span className="prefab-filter-value">{selectedFilters?.clientName || "Not Selected"}</span>
            </div>
            <div className="prefab-filter-item">
              <span className="prefab-filter-label">Vehicle No</span>
              <span className="prefab-filter-value">
                {vehicleNumbers.length > 0 ? vehicleNumbers.join(", ") : "Not Available"}
              </span>
            </div>
            <div className="prefab-filter-item">
              <span className="prefab-filter-label">Load No</span>
              <span className="prefab-filter-value">
                {loadNumbers.length > 0 ? loadNumbers.join(", ") : "Not Available"}
              </span>
            </div>
            <div className="prefab-filter-item">
              <span className="prefab-filter-label">Plot No</span>
              <span className="prefab-filter-value">
                {plotNumbers.length > 0 ? plotNumbers.join(", ") : "Not Available"}
              </span>
            </div>
            {assignedRANo && (
              <div className="prefab-filter-item">
                <span className="prefab-filter-label">RA NO</span>
                <span className="prefab-filter-value prefab-ra-no-highlight">{assignedRANo}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Table Container */}
      <div className="prefab-table-container-plumSquareation">
        {loading && (
          <div className="prefab-loading-overlay-strawberrysquareation">
            <div className="prefab-loading-spinner-watermelonsquareation">
              <FiRefreshCw className="prefab-spin-icon-grapesquareation" />
            </div>
            <div className="prefab-loading-text-pineapplesquareation">Loading data...</div>
          </div>
        )}

        <div className="prefab-table-wrapper-coconutsquareation">
          <table className="prefab-table-avocadosquareation">
            <thead>
              <tr>
                <th>Drawing No</th>
                <th>Mark No</th>
                <th>Each Mark Length</th>
                <th>Mark Qty</th>
                <th>Total Mark Length</th>
                <th>Remarks</th>
                <th>Vehicle No</th>
                <th>Plot No</th>
                <th>Load No</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {(showRaNoSearchResults ? raNoSearchResults : searchResults).length > 0 ? (
                (showRaNoSearchResults ? raNoSearchResults : searchResults).map((row, index) => (
                  <tr key={row.id || index} className="prefab-table-row-papayasquareation">
                    <td>
                      {editingRowId === row.id ? (
                        <input
                          type="text"
                          value={editingData.drawingNo}
                          onChange={(e) => handleInputChange("drawingNo", e.target.value)}
                          className="prefab-edit-input-breadfruitsquareation"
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
                          className="prefab-edit-input-breadfruitsquareation"
                        />
                      ) : (
                        row.markNo || "-"
                      )}
                    </td>
                    <td>
                      {editingRowId === row.id ? (
                        <input
                          type="number"
                          step="0.01"
                          value={editingData.eachMarkLength}
                          onChange={(e) => handleInputChange("eachMarkLength", e.target.value)}
                          className="prefab-edit-input-breadfruitsquareation"
                        />
                      ) : (
                        row.eachMarkLength || 0
                      )}
                    </td>
                    <td>
                      {editingRowId === row.id ? (
                        <input
                          type="number"
                          value={editingData.markQty}
                          onChange={(e) => handleInputChange("markQty", e.target.value)}
                          className="prefab-edit-input-breadfruitsquareation"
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
                          value={editingData.totalMarkLength}
                          readOnly
                          className="prefab-edit-input-breadfruitsquareation"
                          style={{ backgroundColor: "#f8f9fa" }}
                        />
                      ) : (
                        row.totalMarkLength || 0
                      )}
                    </td>
                    <td>
                      {editingRowId === row.id ? (
                        <input
                          type="text"
                          value={editingData.remarks}
                          onChange={(e) => handleInputChange("remarks", e.target.value)}
                          className="prefab-edit-input-breadfruitsquareation"
                        />
                      ) : (
                        row.remarks || "-"
                      )}
                    </td>
                    <td>
                      {editingRowId === row.id ? (
                        <input
                          type="text"
                          value={editingData.vehicleNumber}
                          onChange={(e) => handleInputChange("vehicleNumber", e.target.value)}
                          className="prefab-edit-input-breadfruitsquareation"
                        />
                      ) : (
                        row.vehicleNumber || "-"
                      )}
                    </td>
                    <td>
                      {editingRowId === row.id ? (
                        <input
                          type="text"
                          value={editingData.plotNumber}
                          onChange={(e) => handleInputChange("plotNumber", e.target.value)}
                          className="prefab-edit-input-breadfruitsquareation"
                        />
                      ) : (
                        row.plotNumber || "-"
                      )}
                    </td>
                    <td>
                      {editingRowId === row.id ? (
                        <input
                          type="text"
                          value={editingData.loadNumber}
                          onChange={(e) => handleInputChange("loadNumber", e.target.value)}
                          className="prefab-edit-input-breadfruitsquareation"
                        />
                      ) : (
                        row.loadNumber || "-"
                      )}
                    </td>
                    <td>
                      {!showRaNoSearchResults && (
                        <div className="prefab-actions-container-figsquareation">
                          {editingRowId === row.id ? (
                            <>
                              <button
                                className="prefab-action-button-passionsquareation prefab-save-button-lycheesquareation"
                                onClick={handleSaveEdit}
                                disabled={loading}
                              >
                                <FiSave size={14} />
                              </button>
                              <button
                                className="prefab-action-button-passionsquareation prefab-cancel-button-rambutansquareation"
                                onClick={handleCancelEdit}
                                disabled={loading}
                              >
                                <FiX size={14} />
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                className="prefab-action-button-passionsquareation prefab-edit-button-lycheesquareation"
                                onClick={() => handleEditClick(row)}
                                disabled={loading}
                              >
                                <FiEdit size={14} />
                              </button>
                              <button
                                className="prefab-action-button-passionsquareation prefab-delete-button-rambutansquareation"
                                onClick={() => handleDeleteClick(row.id)}
                                disabled={loading}
                              >
                                <FiTrash2 size={14} />
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr className="prefab-empty-row-duriansquareation">
                  <td colSpan="10">
                    <div className="prefab-empty-state-jackfruitsquareation">
                      <div className="prefab-empty-text-starfruitsquareation">
                        {loading
                          ? "Loading..."
                          : showRaNoSearchResults
                          ? `No entries found for RA NO: ${raNoSearch}`
                          : isValidWorkOrder
                          ? "No meter alignment entries found"
                          : "Invalid work order"}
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
      <div className="prefab-results-summary">
        <div className="prefab-total-weight">
          <strong>Total Entries: {(showRaNoSearchResults ? raNoSearchResults : searchResults).length}</strong>
        </div>
        <div className="prefab-total-weight">
          <strong>
            Total Length: {calculateTotalLength(showRaNoSearchResults ? raNoSearchResults : searchResults)}{" "}
            {selectedFilters?.uom || "Units"}
          </strong>
        </div>
      </div>

      {/* Finish All Confirmation Popup */}
      {showFinishAllPopup && (
        <div className="prefab-popup-overlay-guavasquareation">
          <div className="prefab-popup-container-longanSquareation">
            <div className="prefab-popup-header-lycheeSquareation">
              <h3>Finish All Entries</h3>
              <button
                className="prefab-popup-close-rambutanSquareation"
                onClick={() => setShowFinishAllPopup(false)}
              >
                <FiX />
              </button>
            </div>
            <div className="prefab-popup-content-durianSquareation">
              <p>Are you sure you want to finish all {searchResults.length} entries?</p>
              <p>This will allow you to assign an RA NO to all entries.</p>
            </div>
            <div className="prefab-popup-actions-mangosteenSquareation">
              <button
                className="prefab-popup-button-tamarindSquareation prefab-cancel-button-passionfruitSquareation"
                onClick={() => setShowFinishAllPopup(false)}
              >
                Cancel
              </button>
              <button
                className="prefab-popup-button-tamarindSquareation prefab-confirm-button-custardappleSquareation"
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
        <div className="prefab-popup-overlay-guavasquareation">
          <div className="prefab-popup-container-longanSquareation">
            <div className="prefab-popup-header-lycheeSquareation">
              <h3>Assign RA NO</h3>
              <button
                className="prefab-popup-close-rambutanSquareation"
                onClick={() => setShowAssignRAPopup(false)}
              >
                <FiX />
              </button>
            </div>
            <div className="prefab-popup-content-durianSquareation">
              <div className="prefab-form-group">
                <label htmlFor="raNo" className="prefab-form-label">
                  ASSIGN RA NO:
                </label>
                <input
                  type="text"
                  id="raNo"
                  value={tempRANo}
                  onChange={(e) => setTempRANo(e.target.value)}
                  className="prefab-form-input"
                  placeholder="Enter RA NO"
                  autoFocus
                />
              </div>
            </div>
            <div className="prefab-popup-actions-mangosteenSquareation">
              <button
                className="prefab-popup-button-tamarindSquareation prefab-cancel-button-passionfruitSquareation"
                onClick={() => setShowAssignRAPopup(false)}
              >
                Cancel
              </button>
              <button
                className="prefab-popup-button-tamarindSquareation prefab-save-button-custardappleSquareation"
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
        <div className="prefab-popup-overlay-guavasquareation">
          <div className="prefab-popup-container-longanSquareation">
            <div className="prefab-popup-header-lycheeSquareation">
              <h3>Confirm Delete</h3>
              <button className="prefab-popup-close-rambutanSquareation" onClick={handleCancelDelete}>
                <FiX />
              </button>
            </div>
            <div className="prefab-popup-content-durianSquareation">
              <p>Are you sure you want to delete this meter alignment entry?</p>
              <p>This action cannot be undone.</p>
            </div>
            <div className="prefab-popup-actions-mangosteenSquareation">
              <button
                className="prefab-popup-button-tamarindSquareation prefab-cancel-button-passionfruitSquareation"
                onClick={handleCancelDelete}
                disabled={loading}
              >
                Cancel
              </button>
              <button
                className="prefab-popup-button-tamarindSquareation prefab-delete-button-custardappleSquareation"
                onClick={handleConfirmDelete}
                disabled={loading}
              >
                {loading ? <FiRefreshCw className="prefab-spin-icon-grapesquareation" /> : <FiTrash2 />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MeterAlignmentProduction;