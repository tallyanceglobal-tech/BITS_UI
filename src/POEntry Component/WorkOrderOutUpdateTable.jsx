import { useState, useEffect } from "react"
import { AiOutlineLoading3Quarters } from "react-icons/ai"
import { MdDelete, MdSave, MdAdd } from "react-icons/md"
import { FaArrowLeft, FaLock, FaUnlock } from "react-icons/fa"
import { ToastContainer, toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import "../POEntry Component/designworkorderoutupdate.css"
import API_NATURAL from "../config/api"
import RestrictedRoles from "../restrictedrolescomponent/restrictedrolescode"
import api from "../config/apiinstance"

const WorkOrderOutUpdateTable = ({ referenceWorkOrder, onBackToSelection }) => {
  // Edit mode state
  const [isEditMode, setIsEditMode] = useState(false)

  // State for form data
  const [formData, setFormData] = useState({
    clientName: "",
    referenceWorkOrder: "",
    workLocation: "",
    subAgencyName: "",
    subAgencyNumber: "",
    subAgencyWorkOrderName: "",
    workOrderDate: "",
    completionDate: "",
    materialType: "",
    scrapAllowanceVisiblePercent: "",
    scrapAllowanceInvisiblePercent: "",
    ldApplicable: false,
    gstSelection: "",
    rcmApplicable: false,
  })

  // Service rows state
  const [serviceRows, setServiceRows] = useState([])
  const [loading, setLoading] = useState(false)
  const [serviceLoading, setServiceLoading] = useState(false)

  // Sub Agency Management State
  const [subAgencies, setSubAgencies] = useState([])
  const [subAgencyLoading, setSubAgencyLoading] = useState(false)

  // GST Options
  const gstOptions = [
     
    "IGST 0%",
    "IGST 5%",
    "IGST 12%",
    "IGST 18%",
    "IGST 28%",
    "CGST 0% & SGST 0%",
    "CGST 2.5% & SGST 2.5%",
    "CGST 6% & SGST 6%",
    "CGST 9% & SGST 9%",
    "CGST 14% & SGST 14%",
  ]

  // GST Calculation State
  const [gstCalculation, setGstCalculation] = useState({
    subtotal: 0,
    cgstRate: 0,
    sgstRate: 0,
    igstRate: 0,
    cgstAmount: 0,
    sgstAmount: 0,
    igstAmount: 0,
    totalAmount: 0,
  })
  const [showGstGrid, setShowGstGrid] = useState(false)

  useEffect(() => {
    if (referenceWorkOrder) {
      fetchWorkOrderOutData()
      fetchSubAgencies()
    }
  }, [referenceWorkOrder])

  const fetchSubAgencies = async () => {
    setSubAgencyLoading(true)
    try {
      const response = await api.get(`${API_NATURAL.API_BASE_LEDGER_WORK_ORDER_out_UPDATE}/ledgers/getCreditors/details`, {
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      })
      setSubAgencies(response.data)
    } catch (error) {
      console.error("Error fetching creditors:", error)
      // Fallback to filtering from all customers
      try {
        const fallbackResponse = await api.get(`${API_NATURAL.API_BASE_LEDGER_WORK_ORDER_out_UPDATE}/V2.0/getAllCustomers/details`, {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
        })
        const creditors = fallbackResponse.data.filter((ledger) => ledger.debtorCreditor === "Creditor")
        setSubAgencies(creditors)
      } catch (fallbackError) {
        console.error("Error with fallback creditors fetch:", fallbackError)
        toast.error("Failed to fetch sub agencies.")
      }
    } finally {
      setSubAgencyLoading(false)
    }
  }

  const fetchWorkOrderOutData = async () => {
    setLoading(true)
    setServiceLoading(true)
    try {
      console.log("Fetching work order out data for reference:", referenceWorkOrder)

      // Use the new API to get work order details with service lines
      const response = await api.get(
        `${API_NATURAL.API_WORK_ORDER_out_UPDATE}/workOrderOut/getWorkOrderDetails?referenceWorkOrder=${encodeURIComponent(referenceWorkOrder)}`,
        {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
        },
      )

      console.log("Work order out data response:", response.data)

      if (response.data && response.data.workOrderDetails && response.data.serviceLines) {
        const workOrderDetails = response.data.workOrderDetails
        const serviceLines = response.data.serviceLines

        console.log("Work order details:", workOrderDetails)
        console.log("Service lines:", serviceLines)

        // Set form data from work order details
        setFormData({
          clientName: workOrderDetails.clientName || "",
          referenceWorkOrder: workOrderDetails.referenceWorkOrder || "",
          workLocation: workOrderDetails.workLocation || "",
          subAgencyName: workOrderDetails.subAgencyName || "",
          subAgencyNumber: workOrderDetails.subAgencyNumber || "",
          subAgencyWorkOrderName: workOrderDetails.subAgencyWorkOrderName || "",
          workOrderDate: workOrderDetails.workOrderDate || "",
          completionDate: workOrderDetails.completionDate || "",
          materialType: workOrderDetails.materialType || "",
          scrapAllowanceVisiblePercent: workOrderDetails.scrapAllowanceVisiblePercent || "",
          scrapAllowanceInvisiblePercent: workOrderDetails.scrapAllowanceInvisiblePercent || "",
          ldApplicable: workOrderDetails.ldApplicable || false,
          gstSelection: workOrderDetails.gstSelection || "",
          rcmApplicable: workOrderDetails.rcmApplicable || false,
        })

        // Set service rows from service lines - this is the key fix
        if (serviceLines && serviceLines.length > 0) {
          const services = serviceLines.map((item, index) => ({
            id: item.id || Date.now() + Math.random(),
            serNo: item.serNo || (index + 1).toString(),
            serviceCode: item.serviceCode || "",
            serviceDesc: item.serviceDesc || "",
            qty: item.qty || "",
            uom: item.uom || "",
            rate: item.unitPrice || item.rate || "",
            amount: item.totalPrice || item.amount || "",
          }))

          console.log("Processed service rows:", services)
          setServiceRows(services)

          // Set GST calculation if available
          if (workOrderDetails.gstSelection && services.length > 0) {
            const subtotal = services.reduce((sum, row) => sum + (Number.parseFloat(row.amount) || 0), 0)
            calculateGST(workOrderDetails.gstSelection, subtotal)
          }
        } else {
          console.log("No service lines found, creating empty row")
          setServiceRows([
            {
              id: Date.now(),
              serNo: "1",
              serviceCode: "",
              serviceDesc: "",
              qty: "",
              uom: "",
              rate: "",
              amount: "",
            },
          ])
        }

        
      } else {
        console.log("No data found in response")
        toast.error("No data found for this reference work order")
        // Initialize with empty service row if no data found
        setServiceRows([
          {
            id: Date.now(),
            serNo: "1",
            serviceCode: "",
            serviceDesc: "",
            qty: "",
            uom: "",
            rate: "",
            amount: "",
          },
        ])
      }
    } catch (error) {
      console.error("Error fetching work order out data:", error)
      toast.error("Failed to fetch work order out data")
      // Initialize with empty service row on error
      setServiceRows([
        {
          id: Date.now(),
          serNo: "1",
          serviceCode: "",
          serviceDesc: "",
          qty: "",
          uom: "",
          rate: "",
          amount: "",
        },
      ])
    } finally {
      setLoading(false)
      setServiceLoading(false)
    }
  }

  const handleEditToggle = () => {
    setIsEditMode(!isEditMode)
    if (!isEditMode) {
      toast.info("Edit mode enabled. You can now modify the data.")
    } else {
      toast.info("Edit mode disabled. Data is now read-only.")
    }
  }

  const handleFormInputChange = (e) => {
    if (!isEditMode) return

    const { name, value, type, checked } = e.target
    setFormData((prev) => {
      const updatedData = { ...prev, [name]: type === "checkbox" ? checked : value }
      if (name === "rcmApplicable" && checked) {
        updatedData.gstSelection = ""
        setShowGstGrid(false)
      }
      if (name === "gstSelection") {
        calculateGST(value, serviceTotal)
      }
      return updatedData
    })
  }

  const handleServiceInputChange = (rowId, e) => {
    if (!isEditMode) return

    const { name, value } = e.target
    setServiceRows((prev) =>
      prev.map((row) => {
        if (row.id === rowId) {
          const updatedRow = { ...row, [name]: value }
          if (name === "qty" || name === "rate") {
            const qty = Number.parseFloat(name === "qty" ? value : updatedRow.qty) || 0
            const rate = Number.parseFloat(name === "rate" ? value : updatedRow.rate) || 0
            updatedRow.amount = (qty * rate).toFixed(2)
          }
          return updatedRow
        }
        return row
      }),
    )
  }

  const handleAddServiceRow = () => {
    if (!isEditMode) {
      toast.warning("Please enable edit mode to add service rows")
      return
    }

    const newRow = {
      id: Date.now() + Math.random(),
      serNo: (serviceRows.length + 1).toString(),
      serviceCode: "",
      serviceDesc: "",
      qty: "",
      uom: "",
      rate: "",
      amount: "",
    }
    setServiceRows((prev) => [...prev, newRow])
  }

  const handleDeleteServiceRow = (rowId) => {
    if (!isEditMode) {
      toast.warning("Please enable edit mode to delete service rows")
      return
    }

    if (serviceRows.length > 1) {
      setServiceRows((prev) => prev.filter((row) => row.id !== rowId))
      toast.success("Service row deleted")
    } else {
      toast.warning("Cannot delete the last service row")
    }
  }

  const handleSubAgencySelect = (e) => {
    if (!isEditMode) return

    const selectedAgencyName = e.target.value
    setFormData((prev) => ({ ...prev, subAgencyName: selectedAgencyName }))

    // Find the selected agency to get its number/id
    const selectedAgency = subAgencies.find((agency) => agency.ledgerName === selectedAgencyName)
    if (selectedAgency) {
      setFormData((prev) => ({
        ...prev,
        subAgencyNumber: selectedAgency.id || selectedAgency.ledgerCode || "",
      }))
    }
  }

  const handleSave = async () => {
    if (!isEditMode) {
      toast.warning("Please enable edit mode to save changes")
      return
    }

    try {
      setLoading(true)
      setServiceLoading(true)

      const workOrderOutData = {
        clientName: formData.clientName,
        referenceWorkOrder: formData.referenceWorkOrder,
        workLocation: formData.workLocation,
        subAgencyName: formData.subAgencyName,
        subAgencyNumber: formData.subAgencyNumber,
        subAgencyWorkOrderName: formData.subAgencyWorkOrderName,
        workOrderDate: formData.workOrderDate,
        completionDate: formData.completionDate,
        materialType: formData.materialType,
        scrapAllowanceVisiblePercent: formData.scrapAllowanceVisiblePercent,
        scrapAllowanceInvisiblePercent: formData.scrapAllowanceInvisiblePercent,
        ldApplicable: formData.ldApplicable,
        gstSelection: formData.gstSelection,
        rcmApplicable: formData.rcmApplicable,
        subtotal: gstCalculation.subtotal,
        cgstRate: gstCalculation.cgstRate,
        sgstRate: gstCalculation.sgstRate,
        igstRate: gstCalculation.igstRate,
        cgstAmount: gstCalculation.cgstAmount,
        sgstAmount: gstCalculation.sgstAmount,
        igstAmount: gstCalculation.igstAmount,
        totalAmount: gstCalculation.totalAmount,
        serviceOrders: serviceRows.map((row) => ({
          serNo: row.serNo,
          serviceCode: row.serviceCode,
          serviceDesc: row.serviceDesc,
          qty: row.qty,
          uom: row.uom,
          rate: row.rate,
          amount: row.amount,
        })),
      }

      console.log("Saving work order out data:", workOrderOutData)

      const response = await api.put(
        `${API_NATURAL.API_WORK_ORDER_out_UPDATE}/workOrderOut/updateByReferenceWorkOrder?referenceWorkOrder=${encodeURIComponent(referenceWorkOrder)}`,
        workOrderOutData,
        {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
        },
      )

      toast.success("Work Order Out data updated successfully!")
      setIsEditMode(false) // Disable edit mode after successful save
    } catch (error) {
      console.error("Error updating data:", error)
      toast.error("Failed to update data")
    } finally {
      setLoading(false)
      setServiceLoading(false)
    }
  }

  const serviceTotal = serviceRows.reduce((sum, row) => {
    const amount = Number.parseFloat(row.amount) || 0
    return sum + amount
  }, 0)

  const calculateGST = (gstSelection, subtotal) => {
    if (!gstSelection || !subtotal) {
      setShowGstGrid(false)
      return
    }

    let cgstRate = 0,
      sgstRate = 0,
      igstRate = 0

    if (gstSelection.includes("CGST") && gstSelection.includes("SGST")) {
      const match = gstSelection.match(/(\d+(?:\.\d+)?)/g)
      if (match && match.length >= 2) {
        cgstRate = Number.parseFloat(match[0])
        sgstRate = Number.parseFloat(match[1])
      }
    } else if (gstSelection.includes("IGST")) {
      const match = gstSelection.match(/(\d+(?:\.\d+)?)/g)
      if (match) {
        igstRate = Number.parseFloat(match[0])
      }
    } else {
      const match = gstSelection.match(/(\d+(?:\.\d+)?)/g)
      if (match) {
        const rate = Number.parseFloat(match[0])
        cgstRate = rate / 2
        sgstRate = rate / 2
      }
    }

    const cgstAmount = (subtotal * cgstRate) / 100
    const sgstAmount = (subtotal * sgstRate) / 100
    const igstAmount = (subtotal * igstRate) / 100
    const totalAmount = subtotal + cgstAmount + sgstAmount + igstAmount

    setGstCalculation({
      subtotal,
      cgstRate,
      sgstRate,
      igstRate,
      cgstAmount,
      sgstAmount,
      igstAmount,
      totalAmount,
    })
    setShowGstGrid(true)
  }

  useEffect(() => {
    const total = serviceRows.reduce((sum, row) => {
      const amount = Number.parseFloat(row.amount) || 0
      return sum + amount
    }, 0)

    if (formData.gstSelection) {
      calculateGST(formData.gstSelection, total)
    }
  }, [serviceRows, formData.gstSelection])

  return (
    <div className="workOrderOutUpdateMainContainer">
      {/* Header with Back, Edit and Save Buttons */}
      <div className="workOrderOutUpdateHeaderSection">
        <div className="workOrderOutUpdateTitleSection">
          <button className="workOrderOutUpdateBackButton" onClick={onBackToSelection}>
            <FaArrowLeft className="workOrderOutUpdateBackIcon" />
            <span>Back to Table</span>
          </button>
          <h3>Work Order Out Details - {referenceWorkOrder}</h3>
        </div>
        <div className="workOrderOutUpdateButtonGroup">
        <RestrictedRoles>
          <button className={`workOrderOutUpdateEditButton ${isEditMode ? "active" : ""}`} onClick={handleEditToggle}>
            {isEditMode ? (
              <>
                <FaUnlock className="workOrderOutUpdateButtonIcon" />
                <span>Edit Mode ON</span>
              </>
            ) : (
              <>
                <FaLock className="workOrderOutUpdateButtonIcon" />
                <span>Enable Edit</span>
              </>
            )}
          </button>
          </RestrictedRoles>
          <button
            className="workOrderOutUpdateSaveButton"
            onClick={handleSave}
            disabled={loading || serviceLoading || !isEditMode}
          >
            {loading || serviceLoading ? (
              <>
                <AiOutlineLoading3Quarters className="workOrderOutUpdateSpinIcon" />
                <span>Updating...</span>
              </>
            ) : (
              <>
                <MdSave className="workOrderOutUpdateButtonIcon" />
                <span>Save Changes</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Edit Mode Indicator */}
      {isEditMode && (
        <div className="workOrderOutUpdateEditModeIndicator">
          <FaUnlock />
          <span>Edit Mode is ON - You can now modify the data</span>
        </div>
      )}

      {/* Work Order Out Form Section */}
      <div className="workOrderOutUpdateFormSection">
        <div className="workOrderOutUpdateFormHeader">
          <h4>Work Order Out Details</h4>
        </div>

        <div className="workOrderOutUpdateFormGrid">
          <div className="workOrderOutUpdateFormRow">
            <div className="workOrderOutUpdateFormField">
              <label className="workOrderOutUpdateFormLabel">Client Name</label>
              <input
                type="text"
                name="clientName"
                value={formData.clientName}
                onChange={handleFormInputChange}
                className={`workOrderOutUpdateFormInput ${!isEditMode ? "workOrderOutUpdateReadOnlyInput" : ""}`}
                placeholder="Client Name"
                readOnly={!isEditMode}
              />
            </div>

            <div className="workOrderOutUpdateFormField">
              <label className="workOrderOutUpdateFormLabel">Reference Work Order</label>
              <input
                type="text"
                name="referenceWorkOrder"
                value={formData.referenceWorkOrder}
                className="workOrderOutUpdateFormInput workOrderOutUpdateReadOnlyInput"
                placeholder="Reference Work Order"
                readOnly
              />
            </div>
          </div>

          <div className="workOrderOutUpdateFormRow">
            <div className="workOrderOutUpdateFormField">
              <label className="workOrderOutUpdateFormLabel">Work Location</label>
              <input
                type="text"
                name="workLocation"
                value={formData.workLocation}
                onChange={handleFormInputChange}
                className={`workOrderOutUpdateFormInput ${!isEditMode ? "workOrderOutUpdateReadOnlyInput" : ""}`}
                placeholder="Work Location"
                readOnly={!isEditMode}
              />
            </div>

            <div className="workOrderOutUpdateFormField">
              <label className="workOrderOutUpdateFormLabel">Sub Agency Name</label>
              <select
                value={formData.subAgencyName}
                onChange={handleSubAgencySelect}
                className={`workOrderOutUpdateFormInput ${!isEditMode ? "workOrderOutUpdateReadOnlyInput" : ""}`}
                disabled={subAgencyLoading || !isEditMode}
              >
                <option value="">{subAgencyLoading ? "Loading creditors..." : "Select Sub Agency"}</option>
                {subAgencies.map((agency) => (
                  <option key={agency.id} value={agency.ledgerName}>
                    {agency.ledgerName} {agency.contactPersonName ? `(${agency.contactPersonName})` : ""}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="workOrderOutUpdateFormRow">
            {/* <div className="workOrderOutUpdateFormField">
              <label className="workOrderOutUpdateFormLabel">Sub Agency Number</label>
              <input
                type="text"
                name="subAgencyNumber"
                value={formData.subAgencyNumber}
                onChange={handleFormInputChange}
                className={`workOrderOutUpdateFormInput ${!isEditMode ? "workOrderOutUpdateReadOnlyInput" : ""}`}
                placeholder="Sub Agency Number"
                readOnly={!isEditMode}
              />
            </div> */}

            <div className="workOrderOutUpdateFormField">
              <label className="workOrderOutUpdateFormLabel">Sub Agency Work Order Number</label>
              <input
                type="text"
                name="subAgencyWorkOrderName"
                value={formData.subAgencyWorkOrderName}
                onChange={handleFormInputChange}
                className={`workOrderOutUpdateFormInput ${!isEditMode ? "workOrderOutUpdateReadOnlyInput" : ""}`}
                placeholder="Sub Agency Work Order Name"
                readOnly={!isEditMode}
              />
            </div>
          </div>

          <div className="workOrderOutUpdateFormRow">
            <div className="workOrderOutUpdateFormField">
              <label className="workOrderOutUpdateFormLabel">Work Order Date</label>
              <input
                type="date"
                name="workOrderDate"
                value={formData.workOrderDate}
                onChange={handleFormInputChange}
                className={`workOrderOutUpdateFormInput ${!isEditMode ? "workOrderOutUpdateReadOnlyInput" : ""}`}
                readOnly={!isEditMode}
              />
            </div>

            <div className="workOrderOutUpdateFormField">
              <label className="workOrderOutUpdateFormLabel">Completion Date</label>
              <input
                type="date"
                name="completionDate"
                value={formData.completionDate}
                onChange={handleFormInputChange}
                className={`workOrderOutUpdateFormInput ${!isEditMode ? "workOrderOutUpdateReadOnlyInput" : ""}`}
                readOnly={!isEditMode}
              />
            </div>
          </div>

          <div className="workOrderOutUpdateFormRow">
            <div className="workOrderOutUpdateFormField">
              <label className="workOrderOutUpdateFormLabel">Material Type</label>
              <select
                name="materialType"
                value={formData.materialType}
                onChange={handleFormInputChange}
                className={`workOrderOutUpdateFormInput ${!isEditMode ? "workOrderOutUpdateReadOnlyInput" : ""}`}
                disabled={!isEditMode}
              >
                <option value="">Select Material Type</option>
                <option value="with_material">With Material</option>
                <option value="without_material">Without Material</option>
              </select>
            </div>

            <div className="workOrderOutUpdateFormField">
              <label className="workOrderOutUpdateFormLabel">LD Applicable</label>
              <div className="workOrderOutUpdateCheckboxContainer">
                <input
                  type="checkbox"
                  name="ldApplicable"
                  checked={formData.ldApplicable}
                  onChange={handleFormInputChange}
                  className="workOrderOutUpdateFormCheckbox"
                  disabled={!isEditMode}
                />
                <span className="workOrderOutUpdateCheckboxLabel">Yes</span>
              </div>
            </div>
          </div>

          <div className="workOrderOutUpdateFormRow">
            <div className="workOrderOutUpdateFormField">
              <label className="workOrderOutUpdateFormLabel">Scrap Allowance Visible %</label>
              <input
                type="text"
                name="scrapAllowanceVisiblePercent"
                value={formData.scrapAllowanceVisiblePercent}
                onChange={handleFormInputChange}
                className={`workOrderOutUpdateFormInput ${!isEditMode ? "workOrderOutUpdateReadOnlyInput" : ""}`}
                placeholder="Scrap Allowance Visible %"
                readOnly={!isEditMode}
              />
            </div>

            <div className="workOrderOutUpdateFormField">
              <label className="workOrderOutUpdateFormLabel">Scrap Allowance Invisible %</label>
              <input
                type="text"
                name="scrapAllowanceInvisiblePercent"
                value={formData.scrapAllowanceInvisiblePercent}
                onChange={handleFormInputChange}
                className={`workOrderOutUpdateFormInput ${!isEditMode ? "workOrderOutUpdateReadOnlyInput" : ""}`}
                placeholder="Scrap Allowance Invisible %"
                readOnly={!isEditMode}
              />
            </div>
          </div>

          <div className="workOrderOutUpdateFormRow">
            <div className="workOrderOutUpdateFormField">
              <label className="workOrderOutUpdateFormLabel">GST</label>
              <select
                name="gstSelection"
                value={formData.gstSelection}
                onChange={handleFormInputChange}
                className={`workOrderOutUpdateFormInput ${!isEditMode ? "workOrderOutUpdateReadOnlyInput" : ""}`}
                disabled={formData.rcmApplicable || !isEditMode}
              >
                <option value="">Select GST</option>
                {gstOptions.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="workOrderOutUpdateFormField">
              <label className="workOrderOutUpdateFormLabel">RCM Applicable</label>
              <div className="workOrderOutUpdateCheckboxContainer">
                <input
                  type="checkbox"
                  name="rcmApplicable"
                  checked={formData.rcmApplicable}
                  onChange={handleFormInputChange}
                  className="workOrderOutUpdateFormCheckbox"
                  disabled={!isEditMode}
                />
                <span className="workOrderOutUpdateCheckboxLabel">Yes</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Service Details Table */}
      <div className="workOrderOutUpdateServiceSection">
        <div className="workOrderOutUpdateServiceHeader">
          <div className="workOrderOutUpdateServiceTitle">
            <h4>Service Orders ({serviceRows.length} items)</h4>
          </div>
          <button className="workOrderOutUpdateAddButton" onClick={handleAddServiceRow} disabled={!isEditMode}>
            <MdAdd className="workOrderOutUpdateAddIcon" />
            <span>Add Service</span>
          </button>
        </div>
      </div>

      <div className="workOrderOutUpdateTableContainer">
        {serviceLoading && (
          <div className="workOrderOutUpdateLoadingOverlay">
            <div className="workOrderOutUpdateLoadingIcon">
              <AiOutlineLoading3Quarters />
            </div>
            <div className="workOrderOutUpdateLoadingText">Loading service data...</div>
          </div>
        )}
        <table className="workOrderOutUpdateTable">
          <thead>
            <tr>
              <th>Service #</th>
              <th>Serial No</th>
              <th>Service Code</th>
              <th>Service Description</th>
              <th>QTY</th>
              <th>UOM</th>
              <th>Unit Price</th>
              <th>Total Price</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {serviceRows.map((row, index) => (
              <tr key={row.id} className="workOrderOutUpdateTableRow">
                <td>
                  <div className="workOrderOutUpdateServiceNumber">
                    <span>{index + 1}</span>
                  </div>
                </td>
                <td>
                  <input
                    type="text"
                    name="serNo"
                    value={row.serNo}
                    onChange={(e) => handleServiceInputChange(row.id, e)}
                    className={`workOrderOutUpdateTableInput ${!isEditMode ? "workOrderOutUpdateReadOnlyInput" : ""}`}
                    placeholder="Serial No"
                    readOnly={!isEditMode}
                  />
                </td>
                <td>
                  <input
                    type="text"
                    name="serviceCode"
                    value={row.serviceCode}
                    onChange={(e) => handleServiceInputChange(row.id, e)}
                    className={`workOrderOutUpdateTableInput ${!isEditMode ? "workOrderOutUpdateReadOnlyInput" : ""}`}
                    placeholder="Service Code"
                    readOnly={!isEditMode}
                  />
                </td>
                <td>
                  <input
                    type="text"
                    name="serviceDesc"
                    value={row.serviceDesc}
                    onChange={(e) => handleServiceInputChange(row.id, e)}
                    className={`workOrderOutUpdateTableInput ${!isEditMode ? "workOrderOutUpdateReadOnlyInput" : ""}`}
                    placeholder="Service Description"
                    readOnly={!isEditMode}
                  />
                </td>
                <td>
                  <input
                    type="number"
                    name="qty"
                    value={row.qty}
                    onChange={(e) => handleServiceInputChange(row.id, e)}
                    className={`workOrderOutUpdateTableInput ${!isEditMode ? "workOrderOutUpdateReadOnlyInput" : ""}`}
                    placeholder="QTY"
                    min="0"
                    step="0.01"
                    readOnly={!isEditMode}
                  />
                </td>
                <td>
                  <select
                    name="uom"
                    value={row.uom}
                    onChange={(e) => handleServiceInputChange(row.id, e)}
                    className={`workOrderOutUpdateTableInput ${!isEditMode ? "workOrderOutUpdateReadOnlyInput" : ""}`}
                    disabled={!isEditMode}
                  >
                    <option value="">SELECT UOM</option>
                    <option value="MT">MT (METRIC TONS)</option>
                    <option value="KG">KG (KILOGRAM)</option>
                    <option value="MTR">MTR (METER)</option>
                    <option value="RM">RM (RUNNING METER)</option>
                    <option value="INM">INM (INCH METER)</option>
                    <option value="SQM">SQM (SQUARE METER)</option>
                    <option value="CUM">CUM (CUBIC METER)</option>
                    <option value="NOS">NOS (NUMBERS)</option>
                    <option value="EA">EA (EACH)</option>
                    <option value="DAY">DAY (DAYS)</option>
                    <option value="MNT">MNT (MONTHS)</option>
                  </select>
                </td>
                <td>
                  <input
                    type="number"
                    step="0.01"
                    name="rate"
                    value={row.rate}
                    onChange={(e) => handleServiceInputChange(row.id, e)}
                    className={`workOrderOutUpdateTableInput ${!isEditMode ? "workOrderOutUpdateReadOnlyInput" : ""}`}
                    placeholder="Unit Price"
                    min="0"
                    readOnly={!isEditMode}
                  />
                </td>
                <td>
                  <input
                    type="number"
                    step="0.01"
                    name="amount"
                    value={row.amount}
                    className="workOrderOutUpdateTableInput workOrderOutUpdateReadOnlyInput"
                    placeholder="Total Price"
                    readOnly
                  />
                </td>
                <td>
                  <div className="workOrderOutUpdateActionButtons">
                    <button
                      className="workOrderOutUpdateActionButton workOrderOutUpdateDeleteButton"
                      onClick={() => handleDeleteServiceRow(row.id)}
                      title="Delete Service"
                      disabled={serviceLoading || serviceRows.length === 1 || !isEditMode}
                    >
                      <MdDelete />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            <tr className="workOrderOutUpdateSubtotalRow">
              <td colSpan="7" className="workOrderOutUpdateSubtotalLabel">
                <strong>Subtotal:</strong>
              </td>
              <td className="workOrderOutUpdateSubtotalValue">
                <strong>₹{serviceTotal.toFixed(2)}</strong>
              </td>
              <td></td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* GST Calculation Grid */}
      {showGstGrid && (
        <div className="workOrderOutUpdateGstSection">
          <div className="workOrderOutUpdateGstHeader">
            <h4>GST Calculation</h4>
          </div>
          <div className="workOrderOutUpdateGstGrid">
            <table className="workOrderOutUpdateGstTable">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Rate (%)</th>
                  <th>Amount (₹)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <strong>Subtotal</strong>
                  </td>
                  <td>-</td>
                  <td>
                    <strong>₹{gstCalculation.subtotal.toFixed(2)}</strong>
                  </td>
                </tr>
                {gstCalculation.cgstRate > 0 && (
                  <tr>
                    <td>CGST</td>
                    <td>{gstCalculation.cgstRate}%</td>
                    <td>₹{gstCalculation.cgstAmount.toFixed(2)}</td>
                  </tr>
                )}
                {gstCalculation.sgstRate > 0 && (
                  <tr>
                    <td>SGST</td>
                    <td>{gstCalculation.sgstRate}%</td>
                    <td>₹{gstCalculation.sgstAmount.toFixed(2)}</td>
                  </tr>
                )}
                {gstCalculation.igstRate > 0 && (
                  <tr>
                    <td>IGST</td>
                    <td>{gstCalculation.igstRate}%</td>
                    <td>₹{gstCalculation.igstAmount.toFixed(2)}</td>
                  </tr>
                )}
                <tr className="workOrderOutUpdateGstTotalRow">
                  <td>
                    <strong>Total Amount</strong>
                  </td>
                  <td>-</td>
                  <td>
                    <strong>₹{gstCalculation.totalAmount.toFixed(2)}</strong>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {(loading || serviceLoading) && (
        <div className="workOrderOutUpdateFullLoadingOverlay">
          <div className="workOrderOutUpdateLoadingModal">
            <AiOutlineLoading3Quarters className="workOrderOutUpdateLoadingSpinner" />
            <div className="workOrderOutUpdateLoadingTitle">
              {loading && serviceLoading
                ? "Loading work order out data..."
                : loading
                  ? "Updating work order out..."
                  : "Loading service data..."}
            </div>
            <div className="workOrderOutUpdateLoadingSubtitle">Please wait while we process your request...</div>
          </div>
        </div>
      )}

      <ToastContainer />
    </div>
  )
}

export default WorkOrderOutUpdateTable;
