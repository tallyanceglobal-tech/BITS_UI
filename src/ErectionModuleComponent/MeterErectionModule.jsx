import { useState, useEffect } from "react"
import { IoMdOpen } from "react-icons/io"
import { AiOutlineLoading3Quarters } from "react-icons/ai"
import { MdSave, MdEdit, MdDelete, MdCheck, MdClose } from "react-icons/md"
import { toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import "../Fabrication Design/mtrfabricationdatabasesearch.css"
import API_NATURAL from "../config/api"

const MeterErection = ({ onClear, selectedFilters = {} }) => {
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [tableData, setTableData] = useState([])
  const [filteredData, setFilteredData] = useState([])

  const [workOrders, setWorkOrders] = useState([])
  const [buildingNames, setBuildingNames] = useState([])

  const [selectedWorkOrder, setSelectedWorkOrder] = useState("")
  const [selectedBuildingName, setSelectedBuildingName] = useState("")

  const [selectedFiltersDisplay, setSelectedFiltersDisplay] = useState({
    workOrder: "",
    buildingName: "",
    raNo: "Not assigned yet",
    serviceDescription: "",
    uom: "",
    dataModule: "",
    clientName: "",
    orderId: null,
  })

  const [searchPerformed, setSearchPerformed] = useState(false)
  const [finishAllChecked, setFinishAllChecked] = useState(false)
  const [savingFinishAll, setSavingFinishAll] = useState(false)

  const [showAssignRaNoInput, setShowAssignRaNoInput] = useState(false)
  const [assignRaNoValue, setAssignRaNoValue] = useState("")
  const [savingAssignRaNo, setSavingAssignRaNo] = useState(false)
  const [raNoAssigned, setRaNoAssigned] = useState(false)
  const [finishAllCompleted, setFinishAllCompleted] = useState(false)

  // NEW: Mark selection popup states for alignment
  const [showMarkSelectionPopup, setShowMarkSelectionPopup] = useState(false)
  const [availableMarkNos, setAvailableMarkNos] = useState([])
  const [selectedMarkNosForAlignment, setSelectedMarkNosForAlignment] = useState([])
  const [savingToAlignment, setSavingToAlignment] = useState(false)

  const [editingRow, setEditingRow] = useState(null)
  const [editFormData, setEditFormData] = useState({})

  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [itemToDelete, setItemToDelete] = useState(null)

  const [savingToReports, setSavingToReports] = useState(false)
  const [showSuccessToast, setShowSuccessToast] = useState(false)

  const getHeading = () => {
    if (selectedFilters.uom === "MTR") {
      return "Meter Erection"
    } else if (selectedFilters.uom === "RM") {
      return "Running Meter Erection"
    }
    return "Meter Erection"
  }

  useEffect(() => {
    fetchWorkOrders()
  }, [])

  const fetchWorkOrders = async () => {
    try {
      setLoading(true)
      const response = await fetch(
        `${API_NATURAL.API_METER_FABRICATION_MODULE__URL}/getDistinctErectionWorkOrdersmodule/details`,
      )
      if (response.ok) {
        const data = await response.json()
        setWorkOrders(data || [])
      } else {
        console.error("Error fetching erection work orders:", response.status)
        toast.error("Error fetching work orders")
      }
    } catch (error) {
      console.error("Error fetching erection work orders:", error)
      toast.error("Error fetching work orders: " + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleWorkOrderChange = async (workOrder) => {
    setSelectedWorkOrder(workOrder)
    setSelectedBuildingName("")
    setBuildingNames([])
    setTableData([])
    setFilteredData([])
    setSearchPerformed(false)
    setRaNoAssigned(false)
    setFinishAllChecked(false)
    setFinishAllCompleted(false)
    setShowSuccessToast(false)

    if (workOrder) {
      try {
        setLoading(true)
        const buildingResponse = await fetch(
          `${API_NATURAL.API_METER_FABRICATION_MODULE__URL}/getDistinctErectionBuildingNames/details?workOrder=${encodeURIComponent(workOrder)}`,
        )
        if (buildingResponse.ok) {
          const data = await buildingResponse.json()
          setBuildingNames(data || [])
        } else {
          console.error("Error fetching erection building names:", buildingResponse.status)
          setBuildingNames([])
        }

        setSelectedFiltersDisplay((prev) => ({
          ...prev,
          workOrder,
          buildingName: "",
          raNo: "Not assigned yet",
        }))
      } catch (error) {
        console.error("Error fetching erection building names:", error)
        toast.error("Error fetching building names: " + error.message)
        setBuildingNames([])
      } finally {
        setLoading(false)
      }
    }
  }

  const handleBuildingNameChange = async (buildingName) => {
    setSelectedBuildingName(buildingName)
    setTableData([])
    setFilteredData([])
    setSearchPerformed(false)
    setRaNoAssigned(false)
    setFinishAllChecked(false)
    setFinishAllCompleted(false)
    setShowSuccessToast(false)

    setSelectedFiltersDisplay((prev) => ({
      ...prev,
      buildingName,
      raNo: "Not assigned yet",
    }))
  }

  const handleAssignRaNoClick = () => {
    setShowAssignRaNoInput(true)
    setAssignRaNoValue(selectedFiltersDisplay.raNo !== "Not assigned yet" ? selectedFiltersDisplay.raNo : "")
  }

  const handleAssignRaNoSave = async () => {
    if (!assignRaNoValue || assignRaNoValue.trim() === "") {
      toast.warning("Please enter RA NO value")
      return
    }

    setSavingAssignRaNo(true)

    try {
      const raNoKey = `erection_raNo_${selectedWorkOrder}_${selectedBuildingName}`
      localStorage.setItem(raNoKey, assignRaNoValue.trim())

      setSelectedFiltersDisplay((prev) => ({
        ...prev,
        raNo: assignRaNoValue.trim(),
      }))

      setRaNoAssigned(true)
      setShowAssignRaNoInput(false)
      setAssignRaNoValue("")

      toast.success(`RA NO assigned successfully: ${assignRaNoValue.trim()}`)
    } catch (error) {
      console.error("Error assigning RA NO:", error)
      toast.error("Error assigning RA NO: " + error.message)
    } finally {
      setSavingAssignRaNo(false)
    }
  }

  const handleAssignRaNoCancel = () => {
    setShowAssignRaNoInput(false)
    setAssignRaNoValue("")
  }

  // NEW: Fetch available mark numbers from mtr_erection_module
  const fetchAvailableMarkNos = async () => {
    try {
      const response = await fetch(
        `${API_NATURAL.API_METER_FABRICATION_MODULE__URL}/getDistinctErectionMarkNosByWorkOrder/meter/details?workOrder=${encodeURIComponent(selectedWorkOrder)}`,
      )
      if (response.ok) {
        const data = await response.json()
        setAvailableMarkNos(data || [])
      } else {
        console.error("Error fetching available erection mark numbers:", response.status)
        setAvailableMarkNos([])
      }
    } catch (error) {
      console.error("Error fetching available erection mark numbers:", error)
      setAvailableMarkNos([])
    }
  }

  // NEW: Handle mark number selection for alignment
  const handleMarkNoSelectionForAlignment = (markNo) => {
    setSelectedMarkNosForAlignment((prev) => {
      if (prev.includes(markNo)) {
        return prev.filter((m) => m !== markNo)
      } else {
        return [...prev, markNo]
      }
    })
  }

  // NEW: Handle save to alignment
  const handleSaveToAlignment = async () => {
    if (selectedMarkNosForAlignment.length === 0) {
      toast.warning("Please select at least one Mark No.")
      return
    }
    

    try {
      setSavingToAlignment(true)

      // Fetch data from mtr_erection_module for selected mark numbers
      const response = await fetch(
        `${API_NATURAL.API_METER_FABRICATION_MODULE__URL}/searchErectionByWorkOrderAndMarkNos/meter/details?workOrder=${encodeURIComponent(selectedWorkOrder)}&markNos=${selectedMarkNosForAlignment.join(",")}`,
      )

      if (response.ok) {
        const erectionData = await response.json()

        // Transform data for alignment module
        const alignmentEntries = erectionData.map((item) => ({
          orderId: item.orderId,
          clientName: item.clientName,
          workOrder: item.workOrder,
          buildingName: item.buildingName,
          drawingNo: item.drawingNo,
          markNo: item.markNo,
          markQty: item.markQty,
          eachMarkLength: item.eachMarkLength,
          totalMarkLength: item.totalMarkLength,
          raNo: item.raNo,
          itemNo: item.itemNo,
          section: item.section,
          lengthMm: item.lengthMm,
          itemQty: item.itemQty,
          totalLength: item.totalLength,
          remarks: item.remarks,
          serviceDescription: item.serviceDescription,
          uom: item.uom,
          dataModule: item.dataModule,
          createdBy: "system",
          lastUpdatedBy: "system",
          status: "ACTIVE",
        }))

        console.log("Moving to alignment:", alignmentEntries.length, "entries")

        // Call the alignment API
        const alignmentResponse = await fetch(
          `${API_NATURAL.API_METER_FABRICATION_MODULE__URL}/createMtrAlignmentModuleEntries/details`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(alignmentEntries),
          },
        )

        if (alignmentResponse.ok) {
          const result = await alignmentResponse.json()
          toast.success(`${result.count || alignmentEntries.length} entries moved to Alignment successfully!`)
          setShowMarkSelectionPopup(false)
          setSelectedMarkNosForAlignment([])
        } else {
          const errorText = await alignmentResponse.text()
          console.error("Move to alignment failed:", errorText)
          toast.error(`Failed to move to alignment: ${errorText}`)
        }
      } else {
        const errorText = await response.text()
        console.error("Failed to fetch erection data:", errorText)
        toast.error(`Failed to fetch erection data: ${errorText}`)
      }
    } catch (error) {
      console.error("Error moving to alignment:", error)
      toast.error("Error moving to Alignment: " + error.message)
    } finally {
      setSavingToAlignment(false)
    }
  }

  const handleFinishAllChange = async (checked) => {
    if (checked && filteredData.length > 0 && raNoAssigned) {
      setSavingFinishAll(true)

      try {
        setFinishAllChecked(true)

        const finishAllKey = `erection_finishAll_${selectedWorkOrder}_${selectedBuildingName}`
        localStorage.setItem(finishAllKey, "true")
        setFinishAllCompleted(true)

        // NEW: Show mark selection popup after 1 second
        setTimeout(() => {
          fetchAvailableMarkNos()
          setShowMarkSelectionPopup(true)
        }, 1000)

        toast.success("Erection completed! Select marks to move to alignment.")
        setShowSuccessToast(true)
        setTimeout(() => {
          setShowSuccessToast(false)
        }, 3000)
      } catch (error) {
        console.error("Error finishing all:", error)
        toast.error("Error finishing all: " + error.message)
        setFinishAllChecked(false)
      } finally {
        setSavingFinishAll(false)
      }
    } else if (checked && finishAllCompleted) {
      // Allow reassigning RA NO even after completion
      setShowAssignRaNoInput(true)
      setAssignRaNoValue(selectedFiltersDisplay.raNo !== "Not assigned yet" ? selectedFiltersDisplay.raNo : "")
      setFinishAllChecked(false)
    } else if (!raNoAssigned) {
      toast.warning("Please assign RA NO first before finishing all")
      setFinishAllChecked(false)
    } else {
      setFinishAllChecked(false)
    }
  }

  const handleSearch = async () => {
    if (!selectedWorkOrder || !selectedBuildingName) {
      toast.warning("Please select Work Order and Building Name to search")
      return
    }

    try {
      setLoading(true)
      const response = await fetch(
        `${API_NATURAL.API_METER_FABRICATION_MODULE__URL}/getMtrErectionModulesByWorkOrderAndBuilding/details?workOrder=${encodeURIComponent(selectedWorkOrder)}&buildingName=${encodeURIComponent(selectedBuildingName)}`,
      )

      if (response.ok) {
        const data = await response.json()
        setTableData(data)
        setFilteredData(data)

        if (data.length > 0) {
          const firstRecord = data[0]
          const storedRaNo = localStorage.getItem(`erection_raNo_${selectedWorkOrder}_${selectedBuildingName}`)
          const finishAllStatus = localStorage.getItem(
            `erection_finishAll_${selectedWorkOrder}_${selectedBuildingName}`,
          )
          const raNoValue = storedRaNo || "Not assigned yet"
          const isAssigned = storedRaNo !== null
          const isFinishAllCompleted = finishAllStatus === "true"

          setSelectedFiltersDisplay({
            workOrder: selectedWorkOrder,
            buildingName: selectedBuildingName,
            raNo: raNoValue,
            serviceDescription: firstRecord.serviceDescription || "",
            uom: firstRecord.uom || "",
            dataModule: firstRecord.dataModule || "",
            clientName: firstRecord.clientName || "",
            orderId: firstRecord.orderId || null,
          })

          setRaNoAssigned(isAssigned)
          setFinishAllCompleted(isFinishAllCompleted)
          setFinishAllChecked(isFinishAllCompleted)
        } else {
          setSelectedFiltersDisplay((prev) => ({
            ...prev,
            raNo: "Not assigned yet",
          }))
          setRaNoAssigned(false)
          setFinishAllCompleted(false)
          setFinishAllChecked(false)
        }

        setSearchPerformed(true)
        toast.success(`Found ${data.length} records`)
      } else {
        toast.error("Error searching data")
        setTableData([])
        setFilteredData([])
        setSearchPerformed(false)
        setRaNoAssigned(false)
        setFinishAllCompleted(false)
        setFinishAllChecked(false)
      }
    } catch (error) {
      console.error("Error searching data:", error)
      toast.error("Error searching data: " + error.message)
      setTableData([])
      setFilteredData([])
      setSearchPerformed(false)
      setRaNoAssigned(false)
      setFinishAllCompleted(false)
      setFinishAllChecked(false)
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (row) => {
    toast.info("Edit functionality available for Erection Module data.")
  }

  const handleDeleteClick = (id) => {
    toast.info("Delete functionality available for Erection Module data.")
  }

  const formatNumber = (value) => {
    if (value === null || value === undefined) return "-"
    return Number.parseFloat(value).toFixed(3)
  }

  return (
    <div className="meter-container-mammoth">
      <div className="meter-header-elephant">
        <div className="meter-title-tiger">
          <h3>{getHeading()}</h3>
        </div>
        <div className="meter-header-buttons">
          {onClear && (
            <button
              className="meter-button-giraffe meter-clear-btn"
              onClick={onClear}
              style={{
                background: "linear-gradient(135deg, #e53e3e 0%, #c53030 100%)",
                marginRight: "10px",
              }}
            >
              <span>Clear</span>
            </button>
          )}

          {showSuccessToast && (
            <div
              style={{
                position: "absolute",
                top: "10px",
                right: "120px",
                background: "#48bb78",
                color: "white",
                padding: "8px 12px",
                borderRadius: "6px",
                fontSize: "12px",
                fontWeight: "500",
                boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                zIndex: 1000,
                animation: "fadeInOut 3s ease-in-out",
              }}
            >
              ✓ Erection completed successfully
            </div>
          )}

          <div className="meter-finish-all-container">
            <label className="meter-finish-all-label">
              <input
                type="checkbox"
                checked={finishAllChecked}
                onChange={(e) => handleFinishAllChange(e.target.checked)}
                disabled={savingFinishAll || loading || filteredData.length === 0 || !raNoAssigned}
                className="meter-finish-all-checkbox"
              />
              <span className="meter-finish-all-text">
                {savingFinishAll ? (
                  <>
                    <AiOutlineLoading3Quarters className="meter-spin-icon-polar" />
                    <span>Finishing All...</span>
                  </>
                ) : (
                  "Finish All"
                )}
              </span>
            </label>
          </div>
          {showAssignRaNoInput ? (
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <input
                type="text"
                placeholder="Enter RA NO"
                value={assignRaNoValue}
                onChange={(e) => setAssignRaNoValue(e.target.value)}
                className="meter-dropdown-cheetah"
                style={{ width: "150px" }}
                disabled={savingAssignRaNo}
                autoFocus
              />
              <button
                onClick={handleAssignRaNoSave}
                disabled={savingAssignRaNo || !assignRaNoValue.trim()}
                className="meter-edit-save-button"
                title="Save RA NO"
                style={{
                  background: "#48bb78",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  padding: "6px 8px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  minWidth: "32px",
                  height: "32px",
                }}
              >
                {savingAssignRaNo ? (
                  <AiOutlineLoading3Quarters className="meter-spin-icon-polar" size={16} />
                ) : (
                  <MdCheck size={16} />
                )}
              </button>
              <button
                onClick={handleAssignRaNoCancel}
                disabled={savingAssignRaNo}
                className="meter-edit-cancel-button"
                title="Cancel"
                style={{
                  background: "#e53e3e",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  padding: "6px 8px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  minWidth: "32px",
                  height: "32px",
                }}
              >
                <MdClose size={16} />
              </button>
            </div>
          ) : (
            <button
              className="meter-button-giraffe meter-assign-rano-btn"
              onClick={handleAssignRaNoClick}
              disabled={loading || filteredData.length === 0}
              style={{
                background: raNoAssigned
                  ? finishAllCompleted
                    ? "linear-gradient(135deg, #38a169 0%, #2f855a 100%)"
                    : "linear-gradient(135deg, #4299e1 0%, #3182ce 100%)"
                  : "linear-gradient(135deg, #4299e1 0%, #3182ce 100%)",
              }}
            >
              <MdSave />
              <span>
                {finishAllCompleted
                  ? `Completed: ${selectedFiltersDisplay.raNo}`
                  : raNoAssigned
                    ? `RA NO: ${selectedFiltersDisplay.raNo}`
                    : "Assign RA NO"}
              </span>
            </button>
          )}
        </div>
      </div>

      <div className="meter-filter-section-zebra">
        <div className="meter-filter-container-hippo">
          <div className="meter-filter-row-rhino">
            <select
              className="meter-dropdown-cheetah"
              value={selectedWorkOrder}
              onChange={(e) => handleWorkOrderChange(e.target.value)}
              disabled={loading}
            >
              <option value="">Select Work Order</option>
              {workOrders.map((workOrder, index) => (
                <option key={index} value={workOrder}>
                  {workOrder}
                </option>
              ))}
            </select>
            <select
              className="meter-dropdown-cheetah"
              value={selectedBuildingName}
              onChange={(e) => handleBuildingNameChange(e.target.value)}
              disabled={!selectedWorkOrder || loading}
            >
              <option value="">Select Building Name</option>
              {buildingNames.map((buildingName, index) => (
                <option key={index} value={buildingName}>
                  {buildingName}
                </option>
              ))}
            </select>
            <button
              className="meter-search-button-leopard"
              onClick={handleSearch}
              disabled={loading || !selectedBuildingName}
            >
              <span>Search</span>
            </button>
          </div>
        </div>
      </div>

      {searchPerformed && (
        <div className="meter-selected-filters-section">
          <div className="meter-selected-filters-container">
            <h4>Selected Filters:</h4>
            <div className="meter-selected-filters-grid">
              <div className="meter-filter-item">
                <span className="meter-filter-label">Client Name:</span>
                <span className="meter-filter-value">{selectedFiltersDisplay.clientName || "-"}</span>
              </div>
              <div className="meter-filter-item">
                <span className="meter-filter-label">Work Order:</span>
                <span className="meter-filter-value">{selectedFiltersDisplay.workOrder}</span>
              </div>
              <div className="meter-filter-item">
                <span className="meter-filter-label">Building Name:</span>
                <span className="meter-filter-value">{selectedFiltersDisplay.buildingName}</span>
              </div>
              <div className="meter-filter-item">
                <span className="meter-filter-label">RA NO:</span>
                <span
                  className={`meter-filter-value ${
                    selectedFiltersDisplay.raNo === "Not assigned yet"
                      ? "meter-filter-value-unassigned"
                      : "meter-filter-value-assigned"
                  }`}
                >
                  {selectedFiltersDisplay.raNo}
                  {selectedFiltersDisplay.raNo !== "Not assigned yet" && (
                    <span className="meter-ra-assigned-tag">{finishAllCompleted ? "Completed" : "RA NO Assigned"}</span>
                  )}
                </span>
              </div>
              <div className="meter-filter-item">
                <span className="meter-filter-label">Service Description:</span>
                <span className="meter-filter-value">{selectedFiltersDisplay.serviceDescription || "-"}</span>
              </div>
              <div className="meter-filter-item">
                <span className="meter-filter-label">UOM:</span>
                <span className="meter-filter-value">{selectedFiltersDisplay.uom || "-"}</span>
              </div>
              <div className="meter-filter-item">
                <span className="meter-filter-label">Data Module:</span>
                <span className="meter-filter-value">{selectedFiltersDisplay.dataModule || "-"}</span>
              </div>
              <div className="meter-filter-item">
                <span className="meter-filter-label">Order ID:</span>
                <span className="meter-filter-value">{selectedFiltersDisplay.orderId || "-"}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="meter-table-container-lynx">
        {loading && (
          <div className="meter-loading-overlay-panther">
            <div className="meter-loading-spinner-jaguar">
              <AiOutlineLoading3Quarters />
            </div>
            <div className="meter-loading-text-cougar">Loading...</div>
          </div>
        )}
        <div className="meter-table-wrapper-bear">
          <table className="meter-table-wolf">
            <thead>
              <tr>
                <th>Items</th>
                <th>Drawing No</th>
                <th>Mark No</th>
                <th>Each Mark Length</th>
                <th>Mark Qty</th>
                <th>Total Mark Length</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((row) => (
                <tr key={`row_${row.id}`} className="meter-table-row-fox">
                  <td>
                    <div className="meter-order-icon-rabbit">
                      <IoMdOpen />
                    </div>
                  </td>
                  <td>{row.drawingNo || "-"}</td>
                  <td>{row.markNo || "-"}</td>
                  <td>{formatNumber(row.eachMarkLength)}</td>
                  <td>{formatNumber(row.markQty)}</td>
                  <td>{formatNumber(row.totalMarkLength)}</td>
                  <td>
                    <div className="meter-actions-container-yak">
                      <button
                        onClick={() => handleEdit(row)}
                        className="meter-action-button-elk meter-edit-button-impala"
                        title="Edit Erection data"
                      >
                        <MdEdit />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(row.id)}
                        className="meter-action-button-elk meter-delete-button-bison"
                        title="Delete Erection data"
                      >
                        <MdDelete />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredData.length === 0 && !loading && (
                <tr className="meter-empty-row-camel">
                  <td colSpan="7">
                    <div className="meter-empty-state-llama">
                      <div className="meter-empty-text-alpaca">
                        {searchPerformed
                          ? "No records found for the selected criteria."
                          : "Please select Work Order and Building Name and click Search to view records."}
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* NEW: Mark Selection Popup for Alignment */}
      {showMarkSelectionPopup && (
        <div className="meter-popup-overlay">
          <div className="meter-popup-container">
            <div className="meter-popup-header">
              <h3>Select Mark Numbers for Alignment</h3>
              <button
                className="meter-popup-close-btn"
                onClick={() => setShowMarkSelectionPopup(false)}
                disabled={savingToAlignment}
              >
                <MdClose />
              </button>
            </div>
            <div className="meter-popup-content">
              <p>Select one or more mark numbers to move to the Alignment module:</p>
              <div className="meter-mark-selection-grid">
                {availableMarkNos.map((markNo) => (
                  <label key={markNo} className="meter-mark-checkbox-label">
                    <input
                      type="checkbox"
                      checked={selectedMarkNosForAlignment.includes(markNo)}
                      onChange={() => handleMarkNoSelectionForAlignment(markNo)}
                      disabled={savingToAlignment}
                      className="meter-mark-checkbox"
                    />
                    <span className="meter-mark-text">{markNo}</span>
                  </label>
                ))}
              </div>
              {availableMarkNos.length === 0 && (
                <div className="meter-no-marks-message">No mark numbers available for alignment.</div>
              )}
            </div>
            <div className="meter-popup-footer">
              <button
                className="meter-popup-cancel-btn"
                onClick={() => setShowMarkSelectionPopup(false)}
                disabled={savingToAlignment}
              >
                Cancel
              </button>
              <button
                className="meter-popup-save-btn"
                onClick={handleSaveToAlignment}
                disabled={savingToAlignment || selectedMarkNosForAlignment.length === 0}
              >
                {savingToAlignment ? (
                  <>
                    <AiOutlineLoading3Quarters className="meter-spin-icon-polar" />
                    <span>Moving to Alignment...</span>
                  </>
                ) : (
                  `Move ${selectedMarkNosForAlignment.length} Mark(s) to Alignment`
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes fadeInOut {
          0% { opacity: 0; transform: translateY(-10px); }
          20% { opacity: 1; transform: translateY(0); }
          80% { opacity: 1; transform: translateY(0); }
          100% { opacity: 0; transform: translateY(-10px); }
        }

        .meter-popup-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }

        .meter-popup-container {
          background: white;
          border-radius: 8px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
          max-width: 600px;
          width: 90%;
          max-height: 80vh;
          overflow: hidden;
          display: flex;
          flex-direction: column;
        }

        .meter-popup-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px;
          border-bottom: 1px solid #e2e8f0;
          background: #f8fafc;
        }

        .meter-popup-header h3 {
          margin: 0;
          color: #2d3748;
          font-size: 18px;
          font-weight: 600;
        }

        .meter-popup-close-btn {
          background: none;
          border: none;
          cursor: pointer;
          padding: 4px;
          border-radius: 4px;
          color: #718096;
          transition: all 0.2s;
        }

        .meter-popup-close-btn:hover {
          background: #e2e8f0;
          color: #2d3748;
        }

        .meter-popup-content {
          padding: 20px;
          flex: 1;
          overflow-y: auto;
        }

        .meter-popup-content p {
          margin: 0 0 16px 0;
          color: #4a5568;
        }

        .meter-mark-selection-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
          gap: 12px;
          max-height: 300px;
          overflow-y: auto;
          padding: 8px;
          border: 1px solid #e2e8f0;
          border-radius: 6px;
          background: #f8fafc;
        }

        .meter-mark-checkbox-label {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 12px;
          border-radius: 4px;
          cursor: pointer;
          transition: all 0.2s;
          background: white;
          border: 1px solid #e2e8f0;
        }

        .meter-mark-checkbox-label:hover {
          background: #edf2f7;
          border-color: #cbd5e0;
        }

        .meter-mark-checkbox {
          margin: 0;
        }

        .meter-mark-text {
          font-weight: 500;
          color: #2d3748;
          font-size: 14px;
        }

        .meter-no-marks-message {
          text-align: center;
          color: #718096;
          font-style: italic;
          padding: 40px 20px;
        }

        .meter-popup-footer {
          display: flex;
          justify-content: flex-end;
          gap: 12px;
          padding: 20px;
          border-top: 1px solid #e2e8f0;
          background: #f8fafc;
        }

        .meter-popup-cancel-btn {
          padding: 8px 16px;
          border: 1px solid #e2e8f0;
          background: white;
          color: #4a5568;
          border-radius: 4px;
          cursor: pointer;
          font-weight: 500;
          transition: all 0.2s;
        }

        .meter-popup-cancel-btn:hover {
          background: #f7fafc;
          border-color: #cbd5e0;
        }

        .meter-popup-save-btn {
          padding: 8px 16px;
          border: none;
          background: linear-gradient(135deg, #4299e1 0%, #3182ce 100%);
          color: white;
          border-radius: 4px;
          cursor: pointer;
          font-weight: 500;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .meter-popup-save-btn:hover:not(:disabled) {
          background: linear-gradient(135deg, #3182ce 0%, #2c5aa0 100%);
        }

        .meter-popup-save-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  )
}

export default MeterErection;
