import { useState, useEffect, useRef } from "react"
import { AiOutlineLoading3Quarters } from "react-icons/ai"
import { MdDelete, MdSave, MdEdit } from "react-icons/md"
import { FaCheck, FaArrowLeft } from "react-icons/fa"
import { ToastContainer, toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import "../POEntry Component/workorderoutentry.css"
import API_NATURAL from "../config/api"
import api from "../config/apiinstance"

const WorkOrderOutEntry = ({ onBackToSelection }) => {
  const [headerRows, setHeaderRows] = useState([])
  const [formRows, setFormRows] = useState([])
  const [loading, setLoading] = useState(false)

  const [serviceFormRows, setServiceFormRows] = useState([])
  const [serviceLoading, setServiceLoading] = useState(false)

  const [clients, setClients] = useState([])
  const [selectedClient, setSelectedClient] = useState("")
  const [selectedClientId, setSelectedClientId] = useState(null)
  const [clientSearch, setClientSearch] = useState("")
  const [showClientDropdown, setShowClientDropdown] = useState(false)
  const [filteredClients, setFilteredClients] = useState([])

  const [workOrders, setWorkOrders] = useState([])
  const [filteredWorkOrders, setFilteredWorkOrders] = useState([])
  const [selectedWorkOrder, setSelectedWorkOrder] = useState("")
  const [workLocation, setWorkLocation] = useState("")
  const [workOrderSearch, setWorkOrderSearch] = useState("")
  const [showWorkOrderDropdown, setShowWorkOrderDropdown] = useState(false)
  const [workOrderLoading, setWorkOrderLoading] = useState(false)

  const [subAgencies, setSubAgencies] = useState([])
  const [selectedSubAgency, setSelectedSubAgency] = useState("")
  const [selectedSubAgencyNumber, setSelectedSubAgencyNumber] = useState("")
  const [subAgencyLoading, setSubAgencyLoading] = useState(false)

  const [focusedFormField, setFocusedFormField] = useState({ rowIndex: 0, fieldName: null })
  const [focusedServiceCell, setFocusedServiceCell] = useState({ rowIndex: 0, colIndex: 0 })
  const formFieldsOrder = [
    "clientName",
    "workOrder",
    "workLocation",
    "subAgencyName",
    "subAgencyWorkOrderName",
    "workOrderDate",
    "completionDate",
    "materialType",
    "ldApplicable",
    "scrapAllowanceVisiblePercent",
    "scrapAllowanceInvisiblePercent",
    "gstSelection",
    "rcmApplicable",
  ]
  const serviceFieldsOrder = ["serNo", "serviceCode", "serviceDesc", "qty", "uom", "rate"]

  const formInputRefs = useRef({})
  const serviceInputRefs = useRef({})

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
    setFormRows([createNewFormRow()])
    setServiceFormRows([createNewServiceRow()])
    fetchClients()
    fetchSubAgencies()
  }, [])

  useEffect(() => {
    if (clientSearch) {
      const filtered = clients.filter(
        (client) =>
          client.ledgerName.toLowerCase().includes(clientSearch.toLowerCase()) ||
          (client.contactPersonName && client.contactPersonName.toLowerCase().includes(clientSearch.toLowerCase())),
      )
      setFilteredClients(filtered)
    } else {
      setFilteredClients(clients)
    }
  }, [clientSearch, clients])

  useEffect(() => {
    if (workOrderSearch && workOrderSearch.trim() !== "") {
      const filtered = workOrders.filter((wo) => wo && wo.toLowerCase().includes(workOrderSearch.toLowerCase()))
      const sortedFiltered = filtered.sort((a, b) => {
        const aIndex = a.toLowerCase().indexOf(workOrderSearch.toLowerCase())
        const bIndex = b.toLowerCase().indexOf(workOrderSearch.toLowerCase())
        return aIndex - bIndex
      })
      setFilteredWorkOrders(sortedFiltered)
    } else {
      setFilteredWorkOrders(workOrders)
    }
  }, [workOrderSearch, workOrders])

  useEffect(() => {
    const handleKeyDown = (e) => {
      const activeElement = document.activeElement
      const isFormInput = activeElement && activeElement.closest(".outBananaEntryFormGrid")
      const isServiceInput = activeElement && activeElement.closest(".outBananaEntryTable")

      if (isFormInput) {
        handleFormKeyboardNavigation(e)
      } else if (isServiceInput) {
        handleServiceKeyboardNavigation(e)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [formRows, serviceFormRows, focusedFormField, focusedServiceCell])

  const handleFormKeyboardNavigation = (e) => {
    const { rowIndex, fieldName } = focusedFormField
    if (!fieldName) return
    const currentFieldIndex = formFieldsOrder.indexOf(fieldName)

    switch (e.key) {
      case "ArrowRight":
        e.preventDefault()
        if (currentFieldIndex < formFieldsOrder.length - 1) {
          const nextField = formFieldsOrder[currentFieldIndex + 1]
          setFocusedFormField({ rowIndex, fieldName: nextField })
          focusFormInput(rowIndex, nextField)
        }
        break
      case "ArrowLeft":
        e.preventDefault()
        if (currentFieldIndex > 0) {
          const prevField = formFieldsOrder[currentFieldIndex - 1]
          setFocusedFormField({ rowIndex, fieldName: prevField })
          focusFormInput(rowIndex, prevField)
        }
        break
      case "ArrowDown":
        e.preventDefault()
        if (rowIndex < formRows.length - 1) {
          setFocusedFormField({ rowIndex: rowIndex + 1, fieldName })
          focusFormInput(rowIndex + 1, fieldName)
        }
        break
      case "ArrowUp":
        e.preventDefault()
        if (rowIndex > 0) {
          setFocusedFormField({ rowIndex: rowIndex - 1, fieldName })
          focusFormInput(rowIndex - 1, fieldName)
        }
        break
    }
  }

  const handleServiceKeyboardNavigation = (e) => {
    const { rowIndex, colIndex } = focusedServiceCell

    switch (e.key) {
      case "ArrowRight":
        e.preventDefault()
        if (colIndex < serviceFieldsOrder.length - 1) {
          const newColIndex = colIndex + 1
          setFocusedServiceCell({ rowIndex, colIndex: newColIndex })
          focusServiceInput(rowIndex, newColIndex)
        }
        break
      case "ArrowLeft":
        e.preventDefault()
        if (colIndex > 0) {
          const newColIndex = colIndex - 1
          setFocusedServiceCell({ rowIndex, colIndex: newColIndex })
          focusServiceInput(rowIndex, newColIndex)
        }
        break
      case "ArrowDown":
        e.preventDefault()
        if (e.shiftKey) {
          moveServiceRowDown(rowIndex)
        } else {
          if (rowIndex < serviceFormRows.length - 1) {
            setFocusedServiceCell({ rowIndex: rowIndex + 1, colIndex })
            focusServiceInput(rowIndex + 1, colIndex)
          }
        }
        break
      case "ArrowUp":
        e.preventDefault()
        if (e.shiftKey) {
          moveServiceRowUp(rowIndex)
        } else {
          if (rowIndex > 0) {
            setFocusedServiceCell({ rowIndex: rowIndex - 1, colIndex })
            focusServiceInput(rowIndex - 1, colIndex)
          }
        }
        break
    }
  }

  const focusFormInput = (rowIndex, fieldName) => {
    const key = `form-${rowIndex}-${fieldName}`
    if (formInputRefs.current[key]) {
      formInputRefs.current[key].focus()
    }
  }

  const focusServiceInput = (rowIndex, colIndex) => {
    const fieldName = serviceFieldsOrder[colIndex]
    const key = `service-${rowIndex}-${fieldName}`
    if (serviceInputRefs.current[key]) {
      serviceInputRefs.current[key].focus()
    }
  }

  const moveServiceRowUp = (rowIndex) => {
    if (rowIndex > 0) {
      setServiceFormRows((prev) => {
        const newRows = [...prev]
        const temp = newRows[rowIndex]
        newRows[rowIndex] = newRows[rowIndex - 1]
        newRows[rowIndex - 1] = temp
        return newRows
      })
      setFocusedServiceCell((prev) => ({ ...prev, rowIndex: rowIndex - 1 }))
      toast.success("Row moved up")
    }
  }

  const moveServiceRowDown = (rowIndex) => {
    if (rowIndex < serviceFormRows.length - 1) {
      setServiceFormRows((prev) => {
        const newRows = [...prev]
        const temp = newRows[rowIndex]
        newRows[rowIndex] = newRows[rowIndex + 1]
        newRows[rowIndex + 1] = temp
        return newRows
      })
      setFocusedServiceCell((prev) => ({ ...prev, rowIndex: rowIndex + 1 }))
      toast.success("Row moved down")
    }
  }

  const encodeWorkOrderToBase64 = (workOrder) => {
    try {
      if (!workOrder || workOrder === "undefined" || workOrder.trim() === "") return null
      return btoa(workOrder.trim())
    } catch (error) {
      return null
    }
  }

  const fetchClients = async () => {
    try {
      const response = await api.get(
        `${API_NATURAL.API_BASE_LEDGER_WORK_ORDER_OUT_MAIN}/V2.0/getAllCustomers/details`
      )
      setClients(response.data)
      setFilteredClients(response.data)
    } catch (error) {
      toast.error("Failed to fetch clients")
    }
  }

  const fetchSubAgencies = async () => {
    setSubAgencyLoading(true)
    try {
      const response = await api.get(
        `${API_NATURAL.API_BASE_LEDGER_WORK_ORDER_OUT_MAIN}/ledgers/getCreditors/details`
      )
      setSubAgencies(response.data)
    } catch (error) {
      try {
        const fallback = await api.get(
          `${API_NATURAL.API_BASE_LEDGER_WORK_ORDER_OUT_MAIN}/V2.0/getAllCustomers/details`
        )
        const creditors = fallback.data.filter((ledger) => ledger.debtorCreditor === "Creditor")
        setSubAgencies(creditors)
      } catch (fallbackError) {
        toast.error("Failed to fetch sub agencies")
      }
    } finally {
      setSubAgencyLoading(false)
    }
  }

  const fetchWorkOrdersByClient = async (clientName) => {
    if (!clientName) {
      setWorkOrders([])
      setFilteredWorkOrders([])
      return
    }

    setWorkOrderLoading(true)
    try {
      const response = await api.get(
        `${API_NATURAL.API_BASE_WORK_ORDER_OUT_MAIN}/getWorkOrdersByPlantLocation/details?plantLocation=${encodeURIComponent(clientName)}`
      )
      const workOrderNumbers = response.data
        .filter((wo) => wo && typeof wo === "string" && wo.trim() !== "")
        .map((wo) => wo.trim())
      setWorkOrders(workOrderNumbers)
      setFilteredWorkOrders(workOrderNumbers)
    } catch (error) {
      try {
        const fallback = await api.get(`${API_NATURAL.API_BASE_WORK_ORDER_OUT_MAIN}/getworkorder/number`)
        const valid = fallback.data
          .filter((wo) => wo && typeof wo === "string" && wo.trim() !== "")
          .map((wo) => wo.trim())
        setWorkOrders(valid)
        setFilteredWorkOrders(valid)
      } catch (fallbackError) {
        toast.error("Failed to fetch work orders")
      }
    } finally {
      setWorkOrderLoading(false)
    }
  }

  const handleWorkOrderSelect = async (workOrderNumber) => {
    if (!workOrderNumber || workOrderNumber.trim() === "") return

    setSelectedWorkOrder(workOrderNumber)
    setShowWorkOrderDropdown(false)
    setWorkOrderSearch("")

    try {
      const encoded = encodeWorkOrderToBase64(workOrderNumber)
      if (!encoded) return

      const response = await api.get(
        `${API_NATURAL.API_BASE_WORK_ORDER_OUT_MAIN}/getworkorder/base64/${encoded}`
      )

      const data = response.data
      setWorkLocation(data.workLocation || "")

      setFormRows((prev) =>
        prev.map((row) => ({
          ...row,
          workLocation: data.workLocation || "",
          scrapAllowanceVisiblePercent: data.scrapAllowanceVisiblePercent || "",
          scrapAllowanceInvisiblePercent: data.scrapAllowanceInvisiblePercent || "",
        }))
      )

      await loadServiceOrdersAutomatically(data.orderId)
    } catch (error) {
      toast.error("Failed to load work order details")
    }
  }

  const loadServiceOrdersAutomatically = async (orderId) => {
    if (!orderId) return

    setServiceLoading(true)
    try {
      const response = await api.get(
        `${API_NATURAL.API_BASE_WORK_ORDER_OUT_MAIN}/getBitsLinesByOrderId/details?orderId=${orderId}`
      )

      if (response.data && response.data.length > 0) {
        const serviceData = response.data.map((item, index) => ({
          id: Date.now() + Math.random(),
          serNo: item.serNo || (index + 1).toString(),
          serviceCode: item.serviceCode || "",
          serviceDesc: item.serviceDesc || "",
          qty: "",
          uom: item.uom || "",
          rate: "",
          amount: "",
        }))
        setServiceFormRows(serviceData)
      } else {
        setServiceFormRows([createNewServiceRow()])
      }
    } catch (error) {
      toast.error("Failed to load service orders")
    } finally {
      setServiceLoading(false)
    }
  }

  const createNewFormRow = () => ({
    id: Date.now() + Math.random(),
    clientName: selectedClient,
    workOrder: selectedWorkOrder,
    workLocation: workLocation,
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

  const createNewServiceRow = () => ({
    id: Date.now() + Math.random(),
    serNo: "",
    serviceCode: "",
    serviceDesc: "",
    qty: "",
    uom: "",
    rate: "",
    amount: "",
  })

  const handleFormInputChange = (rowId, e) => {
    const { name, value, type, checked } = e.target
    setFormRows((prev) =>
      prev.map((row) => {
        if (row.id === rowId) {
          const updated = { ...row, [name]: type === "checkbox" ? checked : value }
          if (name === "gstSelection" && value) updated.rcmApplicable = false
          if (name === "rcmApplicable" && checked) updated.gstSelection = ""
          return updated
        }
        return row
      })
    )
  }

  const handleServiceInputChange = (rowId, e) => {
    const { name, value } = e.target
    setServiceFormRows((prev) =>
      prev.map((row) => {
        if (row.id === rowId) {
          const updated = { ...row, [name]: value }
          if (name === "qty" || name === "rate") {
            const qty = Number.parseFloat(name === "qty" ? value : updated.qty) || 0
            const rate = Number.parseFloat(name === "rate" ? value : updated.rate) || 0
            updated.amount = (qty * rate).toFixed(2)
          }
          return updated
        }
        return row
      })
    )
  }

  const handleServiceEdit = (rowId) => {
    toast.info("Edit not implemented")
  }

  const handleServiceDelete = (rowId) => {
    if (serviceFormRows.length > 1) {
      setServiceFormRows((prev) => prev.filter((row) => row.id !== rowId))
      toast.success("Row deleted")
    } else {
      toast.warning("Cannot delete last row")
    }
  }

  const handleUnitPriceKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault()
      setServiceFormRows((prev) => [...prev, createNewServiceRow()])
    }
  }

  const handleClientSelect = (client) => {
    setSelectedClient(client.ledgerName)
    setSelectedClientId(client.id)
    setShowClientDropdown(false)
    setClientSearch("")

    setSelectedWorkOrder("")
    setWorkLocation("")
    setWorkOrders([])
    setFilteredWorkOrders([])

    setFormRows((prev) =>
      prev.map((row) => ({
        ...row,
        clientName: client.ledgerName,
        workOrder: "",
        workLocation: "",
        scrapAllowanceVisiblePercent: "",
        scrapAllowanceInvisiblePercent: "",
      }))
    )

    fetchWorkOrdersByClient(client.ledgerName)
  }

  const handleSubAgencySelect = (e) => {
    const value = e.target.value
    if (value) {
      setSelectedSubAgency("Creditor")
      const agency = subAgencies.find((a) => a.ledgerName === value)
      if (agency) {
        setFormRows((prev) =>
          prev.map((row) => ({
            ...row,
            subAgencyName: agency.ledgerName,
            subAgencyNumber: agency.id || agency.ledgerCode || "",
          }))
        )
        setSelectedSubAgencyNumber(agency.id || agency.ledgerCode || "")
      }
    } else {
      setSelectedSubAgency("")
      setSelectedSubAgencyNumber("")
      setFormRows((prev) =>
        prev.map((row) => ({
          ...row,
          subAgencyName: "",
          subAgencyNumber: "",
        }))
      )
    }
  }

  const showSuccessToast = (message) => {
    toast.success(
      <div className="outBananaEntrySuccessToast">
        <FaCheck className="outBananaEntryToastIcon" />
        <span className="outBananaEntryToastText">{message}</span>
      </div>,
      {
        position: "top-center",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        className: "outBananaEntryCustomToast",
      }
    )
  }

  const handleSave = async () => {
    setLoading(true)
    setServiceLoading(true)

    if (!selectedClient) {
      toast.error("Select client")
      setLoading(false)
      setServiceLoading(false)
      return
    }

    if (!selectedWorkOrder) {
      toast.error("Select work order")
      setLoading(false)
      setServiceLoading(false)
      return
    }

    const hasData = serviceFormRows.some((r) => r.serviceCode || r.serviceDesc || r.qty || r.rate)
    if (!hasData) {
      toast.warning("Add at least one service")
      setLoading(false)
      setServiceLoading(false)
      return
    }

    const payload = {
      clientName: selectedClient,
      referenceWorkOrder: selectedWorkOrder,
      workLocation: workLocation || "",
      subAgencyName: formRows[0]?.subAgencyName || "",
      subAgencyNumber: formRows[0]?.subAgencyNumber || "",
      subAgencyWorkOrderName: formRows[0]?.subAgencyWorkOrderName || "",
      workOrderDate: formRows[0]?.workOrderDate || "",
      completionDate: formRows[0]?.completionDate || "",
      materialType: formRows[0]?.materialType || "",
      scrapAllowanceVisiblePercent: formRows[0]?.scrapAllowanceVisiblePercent || "0",
      scrapAllowanceInvisiblePercent: formRows[0]?.scrapAllowanceInvisiblePercent || "0",
      ldApplicable: formRows[0]?.ldApplicable || false,
      gstSelection: formRows[0]?.gstSelection || "",
      rcmApplicable: formRows[0]?.rcmApplicable || false,
      subtotal: gstCalculation.subtotal || 0,
      cgstRate: gstCalculation.cgstRate || 0,
      sgstRate: gstCalculation.sgstRate || 0,
      igstRate: gstCalculation.igstRate || 0,
      cgstAmount: gstCalculation.cgstAmount || 0,
      sgstAmount: gstCalculation.sgstAmount || 0,
      igstAmount: gstCalculation.igstAmount || 0,
      totalAmount: gstCalculation.totalAmount || 0,
      serviceOrders: serviceFormRows
        .filter((r) => r.serviceCode || r.serviceDesc)
        .map((r) => ({
          serNo: r.serNo || "",
          serviceCode: r.serviceCode || "",
          serviceDesc: r.serviceDesc || "",
          qty: r.qty || "0",
          uom: r.uom || "",
          rate: r.rate || "0",
          amount: r.amount || "0",
        })),
    }

    try {
      const response = await api.post(
        `${API_NATURAL.API_BASE_WORK_ORDER_OUT_MAIN}/workOrderOut/save`,
        payload,
        {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            "Cache-Control": "no-cache",
            Pragma: "no-cache",
          },
          timeout: 30000,
        }
      )

      showSuccessToast("Saved successfully")

      setFormRows([createNewFormRow()])
      setServiceFormRows([createNewServiceRow()])
      setSelectedClient("")
      setSelectedClientId(null)
      setSelectedWorkOrder("")
      setWorkLocation("")
      setSelectedSubAgency("")
      setSelectedSubAgencyNumber("")
      setShowGstGrid(false)
      setGstCalculation({
        subtotal: 0,
        cgstRate: 0,
        sgstRate: 0,
        igstRate: 0,
        cgstAmount: 0,
        sgstAmount: 0,
        igstAmount: 0,
        totalAmount: 0,
      })
    } catch (error) {
      let msg = "Failed to save"
      if (error.response) {
        const { status } = error.response
        if (status === 400) msg = "Invalid data"
        else if (status === 401) msg = "Unauthorized"
        else if (status === 403) msg = "Forbidden"
        else if (status === 500) msg = "Server error"
      } else if (error.request) {
        msg = "No response from server"
      }
      toast.error(msg)
    } finally {
      setLoading(false)
      setServiceLoading(false)
    }
  }

  const isSaveDisabled = () => loading || serviceLoading || !selectedClient || !selectedWorkOrder

  const serviceTotal = serviceFormRows.reduce((sum, row) => sum + (Number.parseFloat(row.amount) || 0), 0)

  const calculateGST = (gstSelection, subtotal) => {
    if (!gstSelection || !subtotal) {
      setShowGstGrid(false)
      return
    }

    let cgstRate = 0, sgstRate = 0, igstRate = 0

    if (gstSelection.includes("CGST") && gstSelection.includes("SGST")) {
      const match = gstSelection.match(/(\d+(?:\.\d+)?)/g)
      if (match && match.length >= 2) {
        cgstRate = Number.parseFloat(match[0])
        sgstRate = Number.parseFloat(match[1])
      }
    } else if (gstSelection.includes("IGST")) {
      const match = gstSelection.match(/(\d+(?:\.\d+)?)/g)
      if (match) igstRate = Number.parseFloat(match[0])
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
    const total = serviceFormRows.reduce((sum, row) => sum + (Number.parseFloat(row.amount) || 0), 0)
    const currentGst = formRows[0]?.gstSelection
    if (currentGst) calculateGST(currentGst, total)
  }, [serviceFormRows, formRows])

  return (
    <div className="outBananaEntryMainContainer">
      <div className="outBananaEntryHeaderSection">
        <div className="outBananaEntryTitleSection">
          <button className="outBananaEntryBackButton" onClick={onBackToSelection}>
            <FaArrowLeft className="outBananaEntryBackIcon" />
            <span>Back</span>
          </button>
          <h3>Work Order Out Entry Form</h3>
        </div>
        <div className="outBananaEntryButtonGroup">
          <button className="outBananaEntrySaveButton" onClick={handleSave} disabled={isSaveDisabled()}>
            {loading || serviceLoading ? (
              <>
                <AiOutlineLoading3Quarters className="outBananaEntrySpinIcon" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <MdSave className="outBananaEntryButtonIcon" />
                <span>Save</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="outBananaEntryFormSection">
        <div className="outBananaEntryFormHeader">
          <h4>Work Order Out Entry</h4>
        </div>

        {formRows.map((formData, rowIndex) => (
          <div key={formData.id} className="outBananaEntryFormGrid">
            <div className="outBananaEntryFormRow">
              <div className="outBananaEntryFormField">
                <label className="outBananaEntryFormLabel">Client Name</label>
                <div className="outBananaEntryDropdownContainer">
                  <div
                    className="outBananaEntryDropdownHeader"
                    onClick={() => setShowClientDropdown(!showClientDropdown)}
                    ref={(el) => (formInputRefs.current[`form-${rowIndex}-clientName`] = el)}
                    tabIndex={0}
                    onFocus={() => setFocusedFormField({ rowIndex, fieldName: "clientName" })}
                  >
                    <span>{selectedClient || "Select Client Name"}</span>
                    <span className="outBananaEntryDropdownArrow">▼</span>
                  </div>
                  {showClientDropdown && (
                    <div className="outBananaEntryDropdownMenu">
                      <div className="outBananaEntryDropdownSearch">
                        <div className="outBananaEntrySearchContainer">
                          <div className="outBananaEntrySearchInputWrapper" style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                            <input
                              type="text"
                              placeholder="Search clients..."
                              value={clientSearch}
                              onChange={(e) => setClientSearch(e.target.value)}
                              className="outBananaEntrySearchInput"
                              autoFocus
                              style={{ padding: "8px", borderRadius: "6px", border: "1px solid #ccc", flex: 1 }}
                            />
                            <button
                              onClick={() => window.open("/client/management", "_blank")}
                              style={{ backgroundColor: "#007bff", color: "#fff", border: "none", borderRadius: "6px", padding: "6px 12px", fontSize: "13px", cursor: "pointer" }}
                            >
                              Add
                            </button>
                          </div>
                        </div>
                      </div>
                      <div className="outBananaEntryDropdownList">
                        {filteredClients.map((client) => (
                          <div
                            key={client.id}
                            onClick={() => handleClientSelect(client)}
                            className="outBananaEntryDropdownItem"
                          >
                            <div className="outBananaEntryClientName">{client.ledgerName}</div>
                            {client.contactPersonName && (
                              <div className="outBananaEntryClientContact">{client.contactPersonName}</div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="outBananaEntryFormField">
                <label className="outBananaEntryFormLabel">Work Order</label>
                <div className="outBananaEntryWorkOrderContainer">
                  <div className="outBananaEntryDropdownContainer">
                    <div
                      className="outBananaEntryDropdownHeader"
                      onClick={() => !workOrderLoading && setShowWorkOrderDropdown(!showWorkOrderDropdown)}
                      ref={(el) => (formInputRefs.current[`form-${rowIndex}-workOrder`] = el)}
                      tabIndex={0}
                      onFocus={() => setFocusedFormField({ rowIndex, fieldName: "workOrder" })}
                    >
                      <span>
                        {workOrderLoading ? "Loading..." : selectedWorkOrder || "Select Work Order"}
                      </span>
                      <span className="outBananaEntryDropdownArrow">▼</span>
                    </div>
                    {showWorkOrderDropdown && !workOrderLoading && (
                      <div className="outBananaEntryDropdownMenu">
                        <div className="outBananaEntryDropdownSearch">
                          <div className="outBananaEntrySearchContainer">
                            <input
                              type="text"
                              placeholder="Search work orders..."
                              value={workOrderSearch}
                              onChange={(e) => setWorkOrderSearch(e.target.value)}
                              className="outBananaEntrySearchInput"
                              autoFocus
                            />
                          </div>
                        </div>
                        <div className="outBananaEntryDropdownList">
                          {filteredWorkOrders.length > 0 ? (
                            filteredWorkOrders.map((wo, i) => (
                              <div
                                key={`${wo}-${i}`}
                                onClick={() => handleWorkOrderSelect(wo)}
                                className="outBananaEntryDropdownItem"
                              >
                                <div className="outBananaEntryWorkOrderName">{wo}</div>
                              </div>
                            ))
                          ) : (
                            <div className="outBananaEntryNoResults">
                              {workOrderSearch ? `No match for "${workOrderSearch}"` : "No work orders"}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="outBananaEntryFormRow">
              <div className="outBananaEntryFormField">
                <label className="outBananaEntryFormLabel">Work Location</label>
                <input
                  type="text"
                  value={workLocation}
                  className="outBananaEntryFormInput outBananaEntryReadOnlyInput"
                  readOnly
                  ref={(el) => (formInputRefs.current[`form-${rowIndex}-workLocation`] = el)}
                  tabIndex={0}
                  onFocus={() => setFocusedFormField({ rowIndex, fieldName: "workLocation" })}
                />
              </div>

              <div className="outBananaEntryFormField">
                <label className="outBananaEntryFormLabel">Sub Agency Name</label>
                <select
                  value={selectedSubAgency === "Creditor" ? "creditor-selected" : selectedSubAgency}
                  onChange={handleSubAgencySelect}
                  className="outBananaEntryFormInput"
                  disabled={subAgencyLoading}
                  ref={(el) => (formInputRefs.current[`form-${rowIndex}-subAgencyName`] = el)}
                  tabIndex={0}
                  onFocus={() => setFocusedFormField({ rowIndex, fieldName: "subAgencyName" })}
                >
                  <option value="">{subAgencyLoading ? "Loading..." : "Select Sub Agency"}</option>
                  {subAgencies.map((agency) => (
                    <option key={agency.id} value={agency.ledgerName}>
                      {agency.ledgerName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="outBananaEntryFormRow">
              <div className="outBananaEntryFormField">
                <label className="outBananaEntryFormLabel">Sub Agency WO Number</label>
                <input
                  type="text"
                  name="subAgencyWorkOrderName"
                  value={formData.subAgencyWorkOrderName}
                  onChange={(e) => handleFormInputChange(formData.id, e)}
                  className="outBananaEntryFormInput"
                  ref={(el) => (formInputRefs.current[`form-${rowIndex}-subAgencyWorkOrderName`] = el)}
                  tabIndex={0}
                  onFocus={() => setFocusedFormField({ rowIndex, fieldName: "subAgencyWorkOrderName" })}
                />
              </div>
            </div>

            <div className="outBananaEntryFormRow">
              <div className="outBananaEntryFormField">
                <label className="outBananaEntryFormLabel">Work Order Date</label>
                <input
                  type="date"
                  name="workOrderDate"
                  value={formData.workOrderDate}
                  onChange={(e) => handleFormInputChange(formData.id, e)}
                  className="outBananaEntryFormInput"
                  ref={(el) => (formInputRefs.current[`form-${rowIndex}-workOrderDate`] = el)}
                  tabIndex={0}
                  onFocus={() => setFocusedFormField({ rowIndex, fieldName: "workOrderDate" })}
                />
              </div>

              <div className="outBananaEntryFormField">
                <label className="outBananaEntryFormLabel">Completion Date</label>
                <input
                  type="date"
                  name="completionDate"
                  value={formData.completionDate}
                  onChange={(e) => handleFormInputChange(formData.id, e)}
                  className="outBananaEntryFormInput"
                  ref={(el) => (formInputRefs.current[`form-${rowIndex}-completionDate`] = el)}
                  tabIndex={0}
                  onFocus={() => setFocusedFormField({ rowIndex, fieldName: "completionDate" })}
                />
              </div>
            </div>

            <div className="outBananaEntryFormRow">
              <div className="outBananaEntryFormField">
                <label className="outBananaEntryFormLabel">Material Type</label>
                <select
                  name="materialType"
                  value={formData.materialType}
                  onChange={(e) => handleFormInputChange(formData.id, e)}
                  className="outBananaEntryFormInput"
                  ref={(el) => (formInputRefs.current[`form-${rowIndex}-materialType`] = el)}
                  tabIndex={0}
                  onFocus={() => setFocusedFormField({ rowIndex, fieldName: "materialType" })}
                >
                  <option value="">Select</option>
                  <option value="with_material">With Material</option>
                  <option value="without_material">Without Material</option>
                </select>
              </div>

              <div className="outBananaEntryFormField">
                <label className="outBananaEntryFormLabel">LD Applicable</label>
                <div className="outBananaEntryCheckboxContainer">
                  <input
                    type="checkbox"
                    name="ldApplicable"
                    checked={formData.ldApplicable}
                    onChange={(e) => handleFormInputChange(formData.id, e)}
                    className="outBananaEntryFormCheckbox"
                    ref={(el) => (formInputRefs.current[`form-${rowIndex}-ldApplicable`] = el)}
                    tabIndex={0}
                    onFocus={() => setFocusedFormField({ rowIndex, fieldName: "ldApplicable" })}
                  />
                  <span>Yes</span>
                </div>
              </div>
            </div>

            <div className="outBananaEntryFormRow">
              <div className="outBananaEntryFormField">
                <label className="outBananaEntryFormLabel">Scrap Visible %</label>
                <input
                  type="text"
                  name="scrapAllowanceVisiblePercent"
                  value={formData.scrapAllowanceVisiblePercent}
                  className="outBananaEntryFormInput outBananaEntryNotAllowedInput"
                  readOnly
                  ref={(el) => (formInputRefs.current[`form-${rowIndex}-scrapAllowanceVisiblePercent`] = el)}
                  tabIndex={0}
                  onFocus={() => setFocusedFormField({ rowIndex, fieldName: "scrapAllowanceVisiblePercent" })}
                />
              </div>

              <div className="outBananaEntryFormField">
                <label className="outBananaEntryFormLabel">Scrap Invisible %</label>
                <input
                  type="text"
                  name="scrapAllowanceInvisiblePercent"
                  value={formData.scrapAllowanceInvisiblePercent}
                  className="outBananaEntryFormInput outBananaEntryNotAllowedInput"
                  readOnly
                  ref={(el) => (formInputRefs.current[`form-${rowIndex}-scrapAllowanceInvisiblePercent`] = el)}
                  tabIndex={0}
                  onFocus={() => setFocusedFormField({ rowIndex, fieldName: "scrapAllowanceInvisiblePercent" })}
                />
              </div>
            </div>

            <div className="outBananaEntryFormRow">
              <div className="outBananaEntryFormField">
                <label className="outBananaEntryFormLabel">GST</label>
                <select
                  name="gstSelection"
                  value={formData.gstSelection}
                  onChange={(e) => handleFormInputChange(formData.id, e)}
                  className="outBananaEntryFormInput"
                  disabled={formData.rcmApplicable}
                  ref={(el) => (formInputRefs.current[`form-${rowIndex}-gstSelection`] = el)}
                  tabIndex={0}
                  onFocus={() => setFocusedFormField({ rowIndex, fieldName: "gstSelection" })}
                >
                  <option value="">Select GST</option>
                  {gstOptions.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>

              <div className="outBananaEntryFormField">
                <label className="outBananaEntryFormLabel">RCM Applicable</label>
                <div className="outBananaEntryCheckboxContainer">
                  <input
                    type="checkbox"
                    name="rcmApplicable"
                    checked={formData.rcmApplicable}
                    onChange={(e) => handleFormInputChange(formData.id, e)}
                    className="outBananaEntryFormCheckbox"
                    disabled={formData.gstSelection && formData.gstSelection !== ""}
                    ref={(el) => (formInputRefs.current[`form-${rowIndex}-rcmApplicable`] = el)}
                    tabIndex={0}
                    onFocus={() => setFocusedFormField({ rowIndex, fieldName: "rcmApplicable" })}
                  />
                  <span>Yes</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="outBananaEntryServiceSection">
        <h4>Service Orders ({serviceFormRows.length})</h4>
      </div>

      <div className="outBananaEntryTableContainer">
        {serviceLoading && <div>Loading services...</div>}
        <table className="outBananaEntryTable">
          <thead>
            <tr>
              <th>#</th>
              <th>Ser No</th>
              <th>Code</th>
              <th>Description</th>
              <th>Qty</th>
              <th>UOM</th>
              <th>Rate</th>
              <th>Amount</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {serviceFormRows.map((row, index) => (
              <tr key={row.id}>
                <td>{index + 1}</td>
                <td>
                  <input
                    type="text"
                    name="serNo"
                    value={row.serNo}
                    onChange={(e) => handleServiceInputChange(row.id, e)}
                    className="outBananaEntryTableInput"
                    ref={(el) => (serviceInputRefs.current[`service-${index}-serNo`] = el)}
                  />
                </td>
                <td>
                  <input
                    type="text"
                    name="serviceCode"
                    value={row.serviceCode}
                    onChange={(e) => handleServiceInputChange(row.id, e)}
                    className="outBananaEntryTableInput"
                    ref={(el) => (serviceInputRefs.current[`service-${index}-serviceCode`] = el)}
                  />
                </td>
                <td>
                  <input
                    type="text"
                    name="serviceDesc"
                    value={row.serviceDesc}
                    onChange={(e) => handleServiceInputChange(row.id, e)}
                    className="outBananaEntryTableInput"
                    ref={(el) => (serviceInputRefs.current[`service-${index}-serviceDesc`] = el)}
                  />
                </td>
                <td>
                  <input
                    type="number"
                    name="qty"
                    value={row.qty}
                    onChange={(e) => handleServiceInputChange(row.id, e)}
                    className="outBananaEntryTableInput"
                    min="0"
                    step="0.01"
                    ref={(el) => (serviceInputRefs.current[`service-${index}-qty`] = el)}
                  />
                </td>
                <td>
                  <select
                    name="uom"
                    value={row.uom}
                    onChange={(e) => handleServiceInputChange(row.id, e)}
                    className="outBananaEntryTableInput"
                    ref={(el) => (serviceInputRefs.current[`service-${index}-uom`] = el)}
                  >
                    <option value="">UOM</option>
                    <option value="MT">MT</option>
                    <option value="KG">KG</option>
                    <option value="MTR">MTR</option>
                    <option value="NOS">NOS</option>
                  </select>
                </td>
                <td>
                  <input
                    type="number"
                    name="rate"
                    value={row.rate}
                    onChange={(e) => handleServiceInputChange(row.id, e)}
                    onKeyDown={handleUnitPriceKeyDown}
                    className="outBananaEntryTableInput"
                    min="0"
                    step="0.01"
                    ref={(el) => (serviceInputRefs.current[`service-${index}-rate`] = el)}
                  />
                </td>
                <td>
                  <input
                    type="number"
                    name="amount"
                    value={row.amount}
                    className="outBananaEntryTableInput outBananaEntryReadOnlyInput"
                    readOnly
                  />
                </td>
                <td>
                  <button onClick={() => handleServiceEdit(row.id)}><MdEdit /></button>
                  <button onClick={() => handleServiceDelete(row.id)} disabled={serviceFormRows.length === 1}>
                    <MdDelete />
                  </button>
                </td>
              </tr>
            ))}
            <tr>
              <td colSpan="7"><strong>Subtotal</strong></td>
              <td><strong>₹{serviceTotal.toFixed(2)}</strong></td>
              <td></td>
            </tr>
          </tbody>
        </table>
      </div>

      {showGstGrid && (
        <div className="outBananaEntryGstSection">
          <h4>GST</h4>
          <table>
            <thead>
              <tr>
                <th>Description</th>
                <th>Rate</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Subtotal</td><td>-</td><td>₹{gstCalculation.subtotal.toFixed(2)}</td></tr>
              {gstCalculation.cgstRate > 0 && <tr><td>CGST</td><td>{gstCalculation.cgstRate}%</td><td>₹{gstCalculation.cgstAmount.toFixed(2)}</td></tr>}
              {gstCalculation.sgstRate > 0 && <tr><td>SGST</td><td>{gstCalculation.sgstRate}%</td><td>₹{gstCalculation.sgstAmount.toFixed(2)}</td></tr>}
              {gstCalculation.igstRate > 0 && <tr><td>IGST</td><td>{gstCalculation.igstRate}%</td><td>₹{gstCalculation.igstAmount.toFixed(2)}</td></tr>}
              <tr><td><strong>Total</strong></td><td>-</td><td><strong>₹{gstCalculation.totalAmount.toFixed(2)}</strong></td></tr>
            </tbody>
          </table>
        </div>
      )}

      <ToastContainer />
    </div>
  )
}

export default WorkOrderOutEntry;