 

import { useState, useEffect } from "react"
import { IoMdOpen } from "react-icons/io"
import { AiOutlineLoading3Quarters } from "react-icons/ai"
import { MdSave, MdEdit, MdDelete, MdCheck, MdClose } from "react-icons/md"
import { toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import "../Fabrication Design/cubicmeterfabrication.css"
import API_NATURAL from "../config/api"

const SquareMeterErection = ({ onClear, selectedFilters = {} }) => {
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

  const [editingRow, setEditingRow] = useState(null)
  const [editFormData, setEditFormData] = useState({})

  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [itemToDelete, setItemToDelete] = useState(null)

  const [savingToAlignment, setSavingToAlignment] = useState(false)
  const [showSuccessToast, setShowSuccessToast] = useState(false)

  const getHeading = () => {
    return "Square Meter Erection"
  }

  useEffect(() => {
    fetchWorkOrders()
  }, [])

  const fetchWorkOrders = async () => {
    try {
      setLoading(true)
      const response = await fetch(
        `${API_NATURAL.API_SQUARE_METER_FABRIACTION_DATABASESEARCH}/getDistinctWorkOrdersFromSquareMeterErectionModule/details`,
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
          `${API_NATURAL.API_SQUARE_METER_FABRIACTION_DATABASESEARCH}/getDistinctBuildingNamesByWorkOrderFromSquareMeterErectionModule/details?workOrder=${encodeURIComponent(workOrder)}`,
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

  const handleFinishAllChange = async (checked) => {
    if (checked && filteredData.length > 0 && raNoAssigned) {
      setSavingFinishAll(true)

      try {
        setFinishAllChecked(true)

        // Transform data for alignment module (same structure, no fabrication stages)
        const alignmentEntries = filteredData.map((item) => ({
          orderId: item.orderId,
          clientName: item.clientName,
          workOrder: item.workOrder,
          buildingName: item.buildingName,
          drawingNo: item.drawingNo,
          markNo: item.markNo,
          markQty: item.markQty,
          eachMarkLength: item.eachMarkLength,
          totalMarkLength: item.totalMarkLength,
          raNo: selectedFiltersDisplay.raNo,
          itemNo: item.itemNo,
          section: item.section,
          lengthMm: item.lengthMm,
          widthMm: item.widthMm,
          heightMm: item.heightMm,
          itemQty: item.itemQty,
          totalVolume: item.totalVolume,
          remarks: item.remarks,
          serviceDescription: item.serviceDescription,
          uom: item.uom,
          dataModule: item.dataModule,
          createdBy: "system",
          lastUpdatedBy: "system",
          status: "ACTIVE",
        }))

        // Save to square_meter_alignment_module
        const alignmentResponse = await fetch(
          `${API_NATURAL.API_SQUARE_METER_FABRIACTION_DATABASESEARCH}/createSquareMeterAlignmentModuleEntries/square/details`,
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
          if (result.success) {
            const finishAllKey = `erection_finishAll_${selectedWorkOrder}_${selectedBuildingName}`
            localStorage.setItem(finishAllKey, "true")
            setFinishAllCompleted(true)

            // Show success popup
            const successPopup = document.createElement("div")
            successPopup.style.cssText = `
              position: fixed;
              top: 50%;
              left: 50%;
              transform: translate(-50%, -50%);
              background: #48bb78;
              color: white;
              padding: 20px 30px;
              border-radius: 8px;
              font-size: 16px;
              font-weight: 500;
              box-shadow: 0 4px 12px rgba(0,0,0,0.15);
              z-index: 10000;
              animation: fadeInOut 3s ease-in-out forwards;
            `
            successPopup.innerHTML = `✓ Saved to Alignment Successfully!`

            // Add animation keyframes
            const style = document.createElement("style")
            style.textContent = `
              @keyframes fadeInOut {
                0% { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
                20% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
                80% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
                100% { opacity: 0; transform: translate(-50%, -50%) scale(0.8); }
              }
            `
            document.head.appendChild(style)
            document.body.appendChild(successPopup)

            // Remove popup after animation
            setTimeout(() => {
              if (successPopup.parentNode) {
                successPopup.parentNode.removeChild(successPopup)
              }
              if (style.parentNode) {
                style.parentNode.removeChild(style)
              }
            }, 3000)

            toast.success("Erection completed and moved to alignment successfully!")
            setShowSuccessToast(true)
            setTimeout(() => {
              setShowSuccessToast(false)
            }, 3000)
          } else {
            toast.error(result.message || "Failed to move data to alignment module")
            setFinishAllChecked(false)
          }
        } else {
          const errorText = await alignmentResponse.text()
          toast.error(`Failed to move to alignment: ${alignmentResponse.status} - ${errorText}`)
          setFinishAllChecked(false)
        }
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
        `${API_NATURAL.API_SQUARE_METER_FABRIACTION_DATABASESEARCH}/getSquareMeterErectionModulesByWorkOrderAndBuildingName/details?workOrder=${encodeURIComponent(selectedWorkOrder)}&buildingName=${encodeURIComponent(selectedBuildingName)}`,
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
    <div className="cubic-container-orangeelephantmetruation">
      <div className="cubic-header-appletigermetruation">
        <div className="cubic-title-bananalionmetruation">
          <h3>{getHeading()}</h3>
        </div>
        <div className="cubic-header-buttons">
          {onClear && (
            <button
              className="cubic-button-cherrybearmetruation cubic-clear-btn"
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
              ✓ Moved to Alignment successfully
            </div>
          )}

          <div className="cubic-finish-all-container">
            <label className="cubic-finish-all-label">
              <input
                type="checkbox"
                checked={finishAllChecked}
                onChange={(e) => handleFinishAllChange(e.target.checked)}
                disabled={savingFinishAll || loading || filteredData.length === 0 || !raNoAssigned}
                className="cubic-finish-all-checkbox"
              />
              <span className="cubic-finish-all-text">
                {savingFinishAll ? (
                  <>
                    <AiOutlineLoading3Quarters className="cubic-spin-icon-grapewolfmetruation" />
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
                className="cubic-dropdown-mangodogmetruation"
                style={{ width: "150px" }}
                disabled={savingAssignRaNo}
                autoFocus
              />
              <button
                onClick={handleAssignRaNoSave}
                disabled={savingAssignRaNo || !assignRaNoValue.trim()}
                className="cubic-edit-save-button"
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
                  <AiOutlineLoading3Quarters className="cubic-spin-icon-grapewolfmetruation" size={16} />
                ) : (
                  <MdCheck size={16} />
                )}
              </button>
              <button
                onClick={handleAssignRaNoCancel}
                disabled={savingAssignRaNo}
                className="cubic-edit-cancel-button"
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
              className="cubic-button-cherrybearmetruation cubic-assign-ra-btn"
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

      <div className="cubic-filter-section-kiwifoxmetruation">
        <div className="cubic-filter-container-lemonrabbitmetruation">
          <div className="cubic-filter-row-limecatmetruation">
            <select
              className="cubic-dropdown-mangodogmetruation"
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
              className="cubic-dropdown-mangodogmetruation"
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
              className="cubic-search-button-peachsharkmetruation"
              onClick={handleSearch}
              disabled={loading || !selectedBuildingName}
            >
              <span>Search</span>
            </button>
          </div>
        </div>
      </div>

      {searchPerformed && (
        <div className="cubic-selected-filters-section">
          <div className="cubic-selected-filters-container">
            <h4>Selected Filters:</h4>
            <div className="cubic-selected-filters-grid">
              <div className="cubic-filter-item">
                <span className="cubic-filter-label">Work Order:</span>
                <span className="cubic-filter-value">{selectedFiltersDisplay.workOrder}</span>
              </div>
              <div className="cubic-filter-item">
                <span className="cubic-filter-label">Building Name:</span>
                <span className="cubic-filter-value">{selectedFiltersDisplay.buildingName}</span>
              </div>
              <div className="cubic-filter-item">
                <span className="cubic-filter-label">RA NO:</span>
                <span
                  className={`cubic-filter-value ${
                    selectedFiltersDisplay.raNo === "Not assigned yet"
                      ? "cubic-filter-value-unassigned"
                      : "cubic-filter-value-assigned"
                  }`}
                >
                  {selectedFiltersDisplay.raNo}
                  {selectedFiltersDisplay.raNo !== "Not assigned yet" && (
                    <span className="cubic-ra-assigned-tag">{finishAllCompleted ? "Completed" : "RA NO Assigned"}</span>
                  )}
                </span>
              </div>
              <div className="cubic-filter-item">
                <span className="cubic-filter-label">Service Description:</span>
                <span className="cubic-filter-value">{selectedFiltersDisplay.serviceDescription || "-"}</span>
              </div>
              <div className="cubic-filter-item">
                <span className="cubic-filter-label">UOM:</span>
                <span className="cubic-filter-value">{selectedFiltersDisplay.uom || "-"}</span>
              </div>
              <div className="cubic-filter-item">
                <span className="cubic-filter-label">Data Module:</span>
                <span className="cubic-filter-value">{selectedFiltersDisplay.dataModule || "-"}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="cubic-table-container-plumhorsemetruation">
        {loading && (
          <div className="cubic-loading-overlay-strawberryzebrametruation">
            <div className="cubic-loading-spinner-watermelongiraffeemetruation">
              <AiOutlineLoading3Quarters />
            </div>
            <div className="cubic-loading-text-pineapplemonkeymetruation">Loading...</div>
          </div>
        )}
        <div className="cubic-table-wrapper-coconutpenguinmetruation">
          <table className="cubic-table-avocadokangaroometruation">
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
                <tr key={`row_${row.id}`} className="cubic-table-row-papayaowlmetruation">
                  <td>
                    <div className="cubic-order-icon-dragonfruitpandametruation">
                      <IoMdOpen />
                    </div>
                  </td>
                  <td>{row.drawingNo || "-"}</td>
                  <td>{row.markNo || "-"}</td>
                  <td>{formatNumber(row.eachMarkLength)}</td>
                  <td>{formatNumber(row.markQty)}</td>
                  <td>{formatNumber(row.totalMarkLength)}</td>
                  <td>
                    <div className="cubic-actions-container-figdolphinmetruation">
                      <button
                        onClick={() => handleEdit(row)}
                        className="cubic-action-button-passionkoalametruation cubic-edit-button-lycheeoctopusmetruation"
                        title="Edit Erection data"
                      >
                        <MdEdit />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(row.id)}
                        className="cubic-action-button-passionkoalametruation cubic-delete-button-rambutanflamingometruation"
                        title="Delete Erection data"
                      >
                        <MdDelete />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredData.length === 0 && !loading && (
                <tr className="cubic-empty-row-duriansquirrelmetruation">
                  <td colSpan="7">
                    <div className="cubic-empty-state-jackfruitbutterflymetruation">
                      <div className="cubic-empty-text-starfruitbadgermetruation">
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

      <style jsx>{`
        @keyframes fadeInOut {
          0% { opacity: 0; transform: translateY(-10px); }
          20% { opacity: 1; transform: translateY(0); }
          80% { opacity: 1; transform: translateY(0); }
          100% { opacity: 0; transform: translateY(-10px); }
        }
      `}</style>
    </div>
  )
}

export default SquareMeterErection;
