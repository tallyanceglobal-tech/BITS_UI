import { useState, useEffect, useRef } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { MdSave } from "react-icons/md";
import { FaArrowLeft, FaTrash } from "react-icons/fa";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../Drawingentrydesign/prefabricateddesign.css";
import API_NATURAL from "../config/api";

const MeterprefabricatedDrawingEntry = ({ initialData, filterData, onBackToSearch, onSaveSuccess, isEditMode }) => {
  const [drawingEntryData, setDrawingEntryData] = useState({
    id: "meter_prefabricated_drawing_entry_1",
    workOrder: "",
    orderId: null,
    clientName: "",
    serviceDescription: "",
    uom: "",
    department: "",
    workLocation: "",
    vehicleNumber: "",
    loadNumber: "",
    plotNumber: "",
  });
  const [bomEntryRows, setBomEntryRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const inputRefs = useRef({});
  const drawingInputRefs = useRef({});
  const fieldOrder = ["drawingNo", "markNo", "eachMarkLength", "markQty", "remarks"];
  const drawingFieldOrder = ["vehicleNumber", "loadNumber", "plotNumber"];

  useEffect(() => {
    if (initialData && initialData.length > 0) {
      const firstEntry = initialData[0];
      setDrawingEntryData({
        ...drawingEntryData,
        workOrder: firstEntry.workOrder || "",
        orderId: firstEntry.orderId || null,
        clientName: firstEntry.clientName || "",
        serviceDescription: firstEntry.serviceDescription || "",
        uom: firstEntry.uom || "",
        department: firstEntry.department || "",
        workLocation: firstEntry.workLocation || "",
        vehicleNumber: firstEntry.vehicleNumber || "",
        loadNumber: firstEntry.loadNumber || "",
        plotNumber: firstEntry.plotNumber || "",
      });

      const bomRows = initialData.map((entry) => ({
        id: entry.id,
        drawingNo: entry.drawingNo || "",
        markNo: entry.markNo || "",
        eachMarkLength: entry.eachMarkLength || "",
        markQty: entry.markQty || "",
        totalMarkLength: entry.totalMarkLength || "",
        remarks: entry.remarks || "",
      }));
      setBomEntryRows(bomRows);
    } else if (filterData) {
      setDrawingEntryData((prev) => ({
        ...prev,
        workOrder: filterData.workOrderNumber || "",
        orderId: filterData.orderId || null,
        clientName: filterData.clientName || "",
        serviceDescription: filterData.serviceDescription || "",
        uom: filterData.uom || "",
      }));
      setBomEntryRows([createNewBomRow()]);
    }
  }, [initialData, filterData]);

  useEffect(() => {
    if (!initialData) {
      setBomEntryRows([createNewBomRow()]);
    }
  }, []);

  useEffect(() => {
    if (drawingInputRefs.current["vehicleNumber"]) {
      drawingInputRefs.current["vehicleNumber"].focus();
      drawingInputRefs.current["vehicleNumber"].select();
    }
  }, []);

  const focusField = (rowId, fieldName) => {
    const fieldKey = `${rowId}_${fieldName}`;
    const inputElement = inputRefs.current[fieldKey];
    if (inputElement) {
      setTimeout(() => {
        inputElement.focus();
        inputElement.select();
      }, 10);
    }
  };

  const focusDrawingField = (fieldName) => {
    const inputElement = drawingInputRefs.current[fieldName];
    if (inputElement) {
      setTimeout(() => {
        inputElement.focus();
        inputElement.select();
      }, 10);
    }
  };

  const getNextField = (currentField) => {
    const currentIndex = fieldOrder.indexOf(currentField);
    return currentIndex < fieldOrder.length - 1 ? fieldOrder[currentIndex + 1] : null;
  };

  const getPreviousField = (currentField) => {
    const currentIndex = fieldOrder.indexOf(currentField);
    return currentIndex > 0 ? fieldOrder[currentIndex - 1] : null;
  };

  const getNextDrawingField = (currentField) => {
    const currentIndex = drawingFieldOrder.indexOf(currentField);
    return currentIndex < drawingFieldOrder.length - 1 ? drawingFieldOrder[currentIndex + 1] : null;
  };

  const getPreviousDrawingField = (currentField) => {
    const currentIndex = drawingFieldOrder.indexOf(currentField);
    return currentIndex > 0 ? drawingFieldOrder[currentIndex - 1] : null;
  };

  const findRowIndex = (rowId) => {
    return bomEntryRows.findIndex((row) => String(row.id) === String(rowId));
  };

  const addNewRowIfNeeded = () => {
    const lastRow = bomEntryRows[bomEntryRows.length - 1];
    if (!lastRow) return null;

    const isEmpty =
      !lastRow.drawingNo && !lastRow.markNo && !lastRow.eachMarkLength && !lastRow.markQty && !lastRow.remarks;
    if (!isEmpty) {
      const newRow = createNewBomRow();
      setBomEntryRows((prev) => [...prev, newRow]);
      return newRow.id;
    }
    return lastRow.id;
  };

  const handleKeyDown = (e, rowId, fieldName) => {
    const rowIndex = findRowIndex(rowId);
    switch (e.key) {
      case "Enter":
      case "Tab":
      case "ArrowRight":
        e.preventDefault();
        if (fieldName === "remarks") {
          const nextRowId = addNewRowIfNeeded();
          setTimeout(() => focusField(nextRowId, "drawingNo"), 5);
        } else {
          const nextField = getNextField(fieldName);
          if (nextField) {
            setTimeout(() => focusField(rowId, nextField), 5);
          } else {
            const nextRowId = addNewRowIfNeeded();
            setTimeout(() => focusField(nextRowId, "drawingNo"), 5);
          }
        }
        break;
      case "ArrowLeft":
        e.preventDefault();
        const leftField = getPreviousField(fieldName);
        if (leftField) {
          focusField(rowId, leftField);
        } else if (rowIndex > 0) {
          const prevRowId = bomEntryRows[rowIndex - 1].id;
          focusField(prevRowId, fieldOrder[fieldOrder.length - 1]);
        } else {
          focusDrawingField("plotNumber");
        }
        break;
      case "ArrowDown":
        e.preventDefault();
        if (rowIndex < bomEntryRows.length - 1) {
          const nextRowId = bomEntryRows[rowIndex + 1].id;
          focusField(nextRowId, fieldName);
        } else {
          const nextRowId = addNewRowIfNeeded();
          focusField(nextRowId, fieldName);
        }
        break;
      case "ArrowUp":
        e.preventDefault();
        if (rowIndex > 0) {
          const prevRowId = bomEntryRows[rowIndex - 1].id;
          focusField(prevRowId, fieldName);
        } else {
          focusDrawingField("plotNumber");
        }
        break;
      default:
        break;
    }
  };

  const handleDrawingKeyDown = (e, fieldName) => {
    switch (e.key) {
      case "Enter":
      case "Tab":
      case "ArrowRight":
        e.preventDefault();
        const nextField = getNextDrawingField(fieldName);
        if (nextField) {
          focusDrawingField(nextField);
        } else if (bomEntryRows.length > 0) {
          focusField(bomEntryRows[0].id, "drawingNo");
        }
        break;
      case "ArrowLeft":
        e.preventDefault();
        const prevField2 = getPreviousDrawingField(fieldName);
        if (prevField2) {
          focusDrawingField(prevField2);
        }
        break;
      case "ArrowDown":
        e.preventDefault();
        if (bomEntryRows.length > 0) {
          focusField(bomEntryRows[0].id, "drawingNo");
        }
        break;
      case "ArrowUp":
        e.preventDefault();
        const prevField = getPreviousDrawingField(fieldName);
        if (prevField) {
          focusDrawingField(prevField);
        }
        break;
      default:
        break;
    }
  };

  const generateUniqueId = () => {
    return `meter_prefabricated_row_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  };

  const createNewBomRow = () => {
    return {
      id: generateUniqueId(),
      drawingNo: "",
      markNo: "",
      eachMarkLength: "",
      markQty: "",
      totalMarkLength: "",
      remarks: "",
    };
  };

  const handleDrawingEntryInputChange = (e) => {
    const { name, value } = e.target;
    if (name === "vehicleNumber") {
      if (value && !/^[A-Z]{0,2}\s?\d{0,2}\s?[A-Z]{0,2}\s?\d{0,4}$/.test(value)) {
        toast.error("Vehicle Number must follow format: TS 31 KA 5252 (2 letters, space, 2 digits, space, 2 letters, space, 4 digits)");
        return;
      }
    } else if (name === "loadNumber" || name === "plotNumber") {
      if (value.length > 50) {
        toast.error(`${name} cannot exceed 50 characters`);
        return;
      }
    }
    setDrawingEntryData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleBomInputChange = (rowId, e) => {
    const { name, value } = e.target;
    if (name === "markNo" && value.length > 100) {
      toast.error("Mark No cannot exceed 100 characters");
      return;
    }
    if ((name === "drawingNo" || name === "remarks") && value.length > 100) {
      toast.error(`${name} cannot exceed 100 characters`);
      return;
    }
    if (name === "remarks" && value && !/^[a-zA-Z0-9\s\-\/]*$/.test(value)) {
      toast.error(`Remarks can only contain letters, numbers, spaces, hyphens, or slashes`);
      return;
    }
    if ((name === "eachMarkLength" || name === "markQty") && value && Number(value) < 0) {
      toast.error(`${name} cannot be negative`);
      return;
    }
    if (name === "markQty" && value && !/^[0-9]*$/.test(value)) {
      toast.error("Mark Qty must be a positive integer");
      return;
    }
    setBomEntryRows((prev) =>
      prev.map((row) => {
        if (String(row.id) === String(rowId)) {
          const updatedRow = { ...row, [name]: value };
          if (name === "eachMarkLength" || name === "markQty") {
            const eachMarkLength = Number.parseFloat(name === "eachMarkLength" ? value : updatedRow.eachMarkLength) || 0;
            const markQty = Number.parseFloat(name === "markQty" ? value : updatedRow.markQty) || 0;
            updatedRow.totalMarkLength = (eachMarkLength * markQty).toFixed(3);
          }
          return updatedRow;
        }
        return row;
      }),
    );
  };

  const handleRemoveBomRow = (rowId) => {
    if (bomEntryRows.length <= 1 && !isEditMode) {
      toast.warning("At least one entry is required for new entries");
      return;
    }
    setBomEntryRows((prev) => prev.filter((row) => String(row.id) !== String(rowId)));
    toast.success("Row removed successfully");
  };

  const handleAddNewBomRow = () => {
    const newRow = createNewBomRow();
    setBomEntryRows((prev) => [...prev, newRow]);
    toast.success("New row added");
  };

  const handleSaveAll = async () => {
    if (!drawingEntryData.vehicleNumber.trim()) {
      toast.error("Vehicle Number is required");
      return;
    }
    if (!/^[A-Z]{2}\s\d{2}\s[A-Z]{2}\s\d{4}$/.test(drawingEntryData.vehicleNumber)) {
      toast.error("Vehicle Number must follow format: TS 31 KA 5252");
      return;
    }
    if (!drawingEntryData.loadNumber.trim()) {
      toast.error("Load Number is required");
      return;
    }
    if (!drawingEntryData.plotNumber.trim()) {
      toast.error("Plot Number is required");
      return;
    }

    const validBomRows = bomEntryRows.filter(
      (row) => row.drawingNo.trim() || row.markNo.trim() || row.eachMarkLength || row.markQty,
    );

    if (validBomRows.length === 0) {
      toast.error("At least one entry with data is required");
      return;
    }

    setLoading(true);
    try {
      const requestData = {
        workOrder: drawingEntryData.workOrder,
        orderId: drawingEntryData.orderId,
        clientName: drawingEntryData.clientName,
        serviceDescription: drawingEntryData.serviceDescription,
        uom: drawingEntryData.uom,
        department: drawingEntryData.department || "",
        workLocation: drawingEntryData.workLocation || "",
        vehicleNumber: drawingEntryData.vehicleNumber,
        loadNumber: drawingEntryData.loadNumber,
        plotNumber: drawingEntryData.plotNumber,
        entries: validBomRows.map((row) => ({
          drawingNo: row.drawingNo || "",
          markNo: row.markNo || "",
          eachMarkLength: Number.parseFloat(row.eachMarkLength) || 0,
          markQty: Number.parseInt(row.markQty) || 0,
          totalMarkLength: Number.parseFloat(row.totalMarkLength) || 0,
          remarks: row.remarks || "",
        })),
      };

      const response = await fetch(`${API_NATURAL.API_METER_PRE_FABRIACTED_DRAWING_ENTRY}/saveMeterPreFabricatedEntries/details`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestData),
      });

      if (response.ok) {
        const savedData = await response.json();
        toast.success(
          isEditMode
            ? `Meter pre-fabricated entries updated successfully! Saved ${savedData.length} entries.`
            : `Meter pre-fabricated entries saved successfully! Saved ${savedData.length} entries.`,
        );
        if (onSaveSuccess) {
          onSaveSuccess();
        }
      } else {
        const errorText = await response.text();
        toast.error(`Failed to save meter pre-fabricated entries: ${response.status} - ${errorText}`);
      }
    } catch (error) {
      console.error("Error saving meter pre-fabricated entries:", error);
      toast.error(`Error saving meter pre-fabricated entries: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const getHeading = () => {
    if (filterData?.uom === "MTR") {
      return "Meter Pre-fabricated";
    } else if (filterData?.uom === "RM") {
      return "Running Meter Pre-fabricated";
    }
    return "Meter Pre-fabricated Entry";
  };

  return (
    <div className="preElephantcation">
      <div className="preLioncation">
        <div className="preTigercation">
          <h3>{isEditMode ? `Edit ${getHeading()}` : `${getHeading()}`}</h3>
        </div>
        <button className="preGiraffecation" onClick={onBackToSearch}>
          <FaArrowLeft />
          {isEditMode ? "Back to Search" : "Back to Wrapper"}
        </button>
      </div>

      <div className="preZebracation">
        <div className="preHippocation">
          <h3 style={{ margin: 0, fontSize: "16px", fontWeight: "600", color: "#2c3e50" }}>Work Order Information</h3>
          <div className="preRhinocation">
            <div className="preServiceSectioncation">
              <label style={{ fontSize: "13px", fontWeight: "500", color: "#4a5568" }}>Work Order:</label>
              <input
                type="text"
                value={drawingEntryData.workOrder || "N/A"}
                className="preServiceInputcation readonly"
                readOnly
              />
            </div>
            <div className="preServiceSectioncation">
              <label style={{ fontSize: "13px", fontWeight: "500", color: "#4a5568" }}>Client Name:</label>
              <input
                type="text"
                value={drawingEntryData.clientName || "N/A"}
                className="preServiceInputcation readonly"
                readOnly
              />
            </div>
            <div className="preServiceSectioncation">
              <label style={{ fontSize: "13px", fontWeight: "500", color: "#4a5568" }}>UOM:</label>
              <input
                type="text"
                value={drawingEntryData.uom || "N/A"}
                className="preServiceInputcation readonly"
                readOnly
              />
            </div>
            <div className="preServiceSectioncation">
              <label style={{ fontSize: "13px", fontWeight: "500", color: "#4a5568" }}>Service Description:</label>
              <input
                type="text"
                value={drawingEntryData.serviceDescription || "N/A"}
                className="preServiceInputcation readonly"
                readOnly
              />
            </div>
          </div>
        </div>
      </div>

      <div className="preLeopardcation">
        <div className="preLioncation">
          <div className="preTigercation">
            <h3>Drawing Entry</h3>
          </div>
        </div>
        <div className="preTableWrappercation">
          <table className="preLynxcation">
            <thead>
              <tr>
                <th>Vehicle No</th>
                <th>Load No</th>
                <th>Plot No</th>
              </tr>
            </thead>
            <tbody>
              <tr className="preBearchation">
                <td>
                  <input
                    ref={(el) => (drawingInputRefs.current["vehicleNumber"] = el)}
                    type="text"
                    name="vehicleNumber"
                    value={drawingEntryData.vehicleNumber}
                    onChange={handleDrawingEntryInputChange}
                    onKeyDown={(e) => handleDrawingKeyDown(e, "vehicleNumber")}
                    className="preFoxcation"
                    placeholder="Enter Vehicle No (e.g., TS 31 KA 5252)"
                    required
                  />
                </td>
                <td>
                  <input
                    ref={(el) => (drawingInputRefs.current["loadNumber"] = el)}
                    type="text"
                    name="loadNumber"
                    value={drawingEntryData.loadNumber}
                    onChange={handleDrawingEntryInputChange}
                    onKeyDown={(e) => handleDrawingKeyDown(e, "loadNumber")}
                    className="preFoxcation"
                    placeholder="Enter Load No"
                    required
                  />
                </td>
                <td>
                  <input
                    ref={(el) => (drawingInputRefs.current["plotNumber"] = el)}
                    type="text"
                    name="plotNumber"
                    value={drawingEntryData.plotNumber}
                    onChange={handleDrawingEntryInputChange}
                    onKeyDown={(e) => handleDrawingKeyDown(e, "plotNumber")}
                    className="preFoxcation"
                    placeholder="Enter Plot No"
                    required
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="preLeopardcation">
        <div className="preLioncation">
          <div className="preTigercation">
            <h3>{getHeading()}</h3>
          </div>
          <button className="preSaveBtncation" onClick={handleSaveAll} disabled={loading}>
            {loading ? (
              <>
                <AiOutlineLoading3Quarters className="preSpinIconcation" />
                <span>{isEditMode ? "Updating..." : "Saving..."}</span>
              </>
            ) : (
              <>
                <MdSave />
                <span>{isEditMode ? "Update" : "Save"}</span>
              </>
            )}
          </button>
        </div>
        <div className="preTableWrappercation">
          <table className="preLynxcation">
            <thead>
              <tr>
                <th>Drawing No</th>
                <th>Mark No</th>
                <th>Each Mark Length</th>
                <th>Mark Qty</th>
                <th>Total Mark Length</th>
                <th>Remarks</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bomEntryRows.map((formData) => (
                <tr key={formData.id} className="preBearchation">
                  <td>
                    <input
                      ref={(el) => (inputRefs.current[`${formData.id}_drawingNo`] = el)}
                      type="text"
                      name="drawingNo"
                      value={formData.drawingNo}
                      onChange={(e) => handleBomInputChange(formData.id, e)}
                      onKeyDown={(e) => handleKeyDown(e, formData.id, "drawingNo")}
                      className="preFoxcation"
                      placeholder="Drawing No"
                      pattern=".*"
                      title="Enter any text or symbols"
                      autoComplete="off"
                    />
                  </td>
                  <td>
                    <input
                      ref={(el) => (inputRefs.current[`${formData.id}_markNo`] = el)}
                      type="text"
                      name="markNo"
                      value={formData.markNo}
                      onChange={(e) => handleBomInputChange(formData.id, e)}
                      onKeyDown={(e) => handleKeyDown(e, formData.id, "markNo")}
                      className="preFoxcation"
                      placeholder="Mark No"
                    />
                  </td>
                  <td>
                    <input
                      ref={(el) => (inputRefs.current[`${formData.id}_eachMarkLength`] = el)}
                      type="number"
                      step="0.001"
                      name="eachMarkLength"
                      value={formData.eachMarkLength}
                      onChange={(e) => handleBomInputChange(formData.id, e)}
                      onKeyDown={(e) => {
                        if (["e", "E", "-", "+"].includes(e.key)) e.preventDefault();
                        handleKeyDown(e, formData.id, "eachMarkLength");
                      }}
                      className="preFoxcation"
                      placeholder="Each Mark Length"
                      min="0"
                    />
                  </td>
                  <td>
                    <input
                      ref={(el) => (inputRefs.current[`${formData.id}_markQty`] = el)}
                      type="number"
                      name="markQty"
                      value={formData.markQty}
                      onChange={(e) => handleBomInputChange(formData.id, e)}
                      onKeyDown={(e) => {
                        if (["e", "E", "-", "+"].includes(e.key)) e.preventDefault();
                        handleKeyDown(e, formData.id, "markQty");
                      }}
                      className="preFoxcation"
                      placeholder="Mark Qty"
                      min="1"
                      max="1000"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      step="0.001"
                      name="totalMarkLength"
                      value={formData.totalMarkLength}
                      className="preFoxcation readonly"
                      placeholder="Total Mark Length"
                      readOnly
                    />
                  </td>
                  <td>
                    <input
                      ref={(el) => (inputRefs.current[`${formData.id}_remarks`] = el)}
                      type="text"
                      name="remarks"
                      value={formData.remarks}
                      onChange={(e) => handleBomInputChange(formData.id, e)}
                      onKeyDown={(e) => handleKeyDown(e, formData.id, "remarks")}
                      className="preFoxcation"
                      placeholder="Remarks"
                    />
                  </td>
                  <td>
                    <div className="preActionscation">
                      <button
                        className="preActionButtoncation preDeleteButtoncation"
                        onClick={() => handleRemoveBomRow(formData.id)}
                        title="Delete Row"
                        disabled={bomEntryRows.length <= 1 && !isEditMode}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="preLioncation">
        <div></div>
      </div>
    </div>
  );
};

export default MeterprefabricatedDrawingEntry;