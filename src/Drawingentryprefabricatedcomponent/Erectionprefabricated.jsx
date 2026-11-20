import { useState, useEffect, useRef } from "react"
import { AiOutlineLoading3Quarters } from "react-icons/ai"
import { MdSave } from "react-icons/md"
import { FaArrowLeft, FaTrash } from "react-icons/fa"
import { toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import "../Drawingentrydesign/prefabricateddesign.css"
import api from "../config/apiinstance"
import API_NATURAL from "../config/api"

const API_BASE_URL = `${API_NATURAL.MAIN_API}/api/V2.0`;

const PreFabricatedDrawingEntry = ({
  initialData,
  filterData,
  onBackToSearch,
  onSaveSuccess,
  isEditMode,
  assignedModuleName = "Assigning Drawing Entry",
  dataSourceType = "pre_fabricated",
   passedUom = ""
}) => {
  const [drawingEntryData, setDrawingEntryData] = useState({
    workOrder: "",
    orderId: null,
    lineId: null,
    clientName: "",
    serviceDescription: "",
    uom: "",
    department: "",
    workLocation: "",
    vehicleNumber: "",
    loadNumber: "",
    plotNumber: "",
    buildingName: "",
    serviceDescContinued: "",
  })

  const [bomEntryRows, setBomEntryRows] = useState([])
  const [loading, setLoading] = useState(false)
  const inputRefs = useRef({})
  const drawingInputRefs = useRef({})
  const fieldOrder = ["drawingNo", "markNo", "markWeight", "markQty", "remarks"]
  const drawingFieldOrder = ["buildingName", "vehicleNumber", "loadNumber", "plotNumber"]

   
  useEffect(() => {
    const fetchHeader = async () => {
      if (!filterData?.workOrderNumber) return
      try {
        const res = await api.get(
          `${API_BASE_URL}/getHeadersByWorkOrder/details?workOrder=${encodeURIComponent(filterData.workOrderNumber)}`
        )
        const data = res.data
        if (Array.isArray(data) && data.length > 0) {
          const header = data[0]
          setDrawingEntryData((prev) => ({
            ...prev,
            department: header.department || "",
            workLocation: header.workLocation || "",
            orderId: header.orderId || prev.orderId,
          }))
        } else {
          toast.error("No header data found for this work order")
        }
      } catch (err) {
        console.error("Failed to load header", err)
        toast.error("Error loading header information")
      }
    }
    fetchHeader()
  }, [filterData?.workOrderNumber])

  useEffect(() => {
    if (isEditMode && initialData && initialData.length > 0) {
      const first = initialData[0]

      setDrawingEntryData({
        workOrder: first.workOrder || first.work_order || "",
        orderId: first.orderId || first.order_id || null,
        lineId: first.lineId || first.line_id || first.id || null,
        clientName: first.clientName || first.client_name || "",
        serviceDescription: first.serviceDescription || first.service_desc || first.serviceDesc || "",
        uom: first.uom || passedUom || "",
        department: first.department || first.projectName || first.project_name || "",
        workLocation: first.workLocation || first.work_location || "",
        vehicleNumber: first.vehicleNumber || first.vehicle_number || "",
        loadNumber: first.loadNumber || first.load_number || "",
        plotNumber: first.plotNumber || first.lotNumber || first.lot_number || first.plot_number || "",
        buildingName: first.buildingName || first.building_name || "",
        serviceDescContinued:
  // Edit mode priority
  first?.serviceDescContinued ||
  first?.dataModule ||
  first?.data_module ||
  // Prefer inferred when assigned is useless
  (filterData?.assignedModule === "Not Assigned" || !filterData?.assignedModule
    ? (filterData?.inferredDataModule?.charAt(0).toUpperCase() + filterData?.inferredDataModule?.slice(1) || "Pre-Fabricated")
    : (filterData?.assignedModule?.charAt(0).toUpperCase() + filterData?.assignedModule?.slice(1) || "Pre-Fabricated")
  ),
      })

      const rows = initialData.map((e) => ({
        id: e.id,
        drawingNo: e.drawingNo || e.drawing_no || "",
        markNo: e.markNo || e.mark_no || "",
        markWeight: e.markWeight || e.mark_weight || "",
        markQty: e.markQty || e.mark_qty || "",
        totalMarkWeight: e.totalMarkWeight || e.total_mark_weight || "",
        remarks: e.remarks || "",
        dataSource: e.dataSource || dataSourceType,
      }))
      setBomEntryRows(rows)
    } else if (!isEditMode && filterData) {
      setDrawingEntryData((prev) => ({
        workOrder: filterData.workOrderNumber || "",
        orderId: filterData.orderId || prev.orderId || null,
        lineId: filterData.lineId || null,
        clientName: filterData.clientName || "",
        serviceDescription: filterData.serviceDescription || "",
        uom: passedUom || filterData.uom || "",
        department: filterData.department || "",
        workLocation: filterData.workLocation || "",
        vehicleNumber: "",
        loadNumber: "",
        plotNumber: "",
        buildingName: "",
           serviceDescContinued:
        filterData?.assignedModuleName ||           // ← use the prop we passed
        filterData?.assignedModule ||
        filterData?.inferredDataModule ||
        filterData?.dataModule ||
        "Pre-Fabricated",
    }));
    setBomEntryRows([createNewBomRow()]);
    }
  }, [initialData, filterData, isEditMode, dataSourceType])

  useEffect(() => {
    if (drawingInputRefs.current["buildingName"]) {
      drawingInputRefs.current["buildingName"].focus()
      drawingInputRefs.current["buildingName"].select()
    }
  }, [])

  const focusField = (rowId, fieldName) => {
    const key = `${rowId}_${fieldName}`
    const el = inputRefs.current[key]
    if (el) {
      setTimeout(() => {
        el.focus()
        el.select()
      }, 10)
    }
  }

  const focusDrawingField = (fieldName) => {
    const el = drawingInputRefs.current[fieldName]
    if (el) {
      setTimeout(() => {
        el.focus()
        el.select()
      }, 10)
    }
  }

  const getNextField = (f) =>
    fieldOrder.indexOf(f) < fieldOrder.length - 1 ? fieldOrder[fieldOrder.indexOf(f) + 1] : null
  const getPreviousField = (f) => (fieldOrder.indexOf(f) > 0 ? fieldOrder[fieldOrder.indexOf(f) - 1] : null)
  const getNextDrawingField = (f) =>
    drawingFieldOrder.indexOf(f) < drawingFieldOrder.length - 1
      ? drawingFieldOrder[drawingFieldOrder.indexOf(f) + 1]
      : null
  const getPreviousDrawingField = (f) =>
    drawingFieldOrder.indexOf(f) > 0 ? drawingFieldOrder[drawingFieldOrder.indexOf(f) - 1] : null

  const findRowIndex = (rowId) => bomEntryRows.findIndex((r) => String(r.id) === String(rowId))

  const addNewRowIfNeeded = () => {
    if (isEditMode) return null
    const last = bomEntryRows[bomEntryRows.length - 1]
    if (!last) return null
    const empty = !last.drawingNo && !last.markNo && !last.markWeight && !last.markQty && !last.remarks
    if (!empty) {
      const newRow = createNewBomRow()
      setBomEntryRows((p) => [...p, newRow])
      return newRow.id
    }
    return last.id
  }

  const handleKeyDown = (e, rowId, fieldName) => {
    const rowIdx = findRowIndex(rowId)
    switch (e.key) {
      case "Enter":
      case "Tab":
      case "ArrowRight":
        e.preventDefault()
        if (fieldName === "remarks") {
          const nxt = addNewRowIfNeeded()
          if (nxt) setTimeout(() => focusField(nxt, "drawingNo"), 5)
        } else {
          const nxt = getNextField(fieldName)
          if (nxt) setTimeout(() => focusField(rowId, nxt), 5)
          else {
            const nxt = addNewRowIfNeeded()
            if (nxt) setTimeout(() => focusField(nxt, "drawingNo"), 5)
          }
        }
        break
      case "ArrowLeft":
        e.preventDefault()
        const left = getPreviousField(fieldName)
        if (left) focusField(rowId, left)
        else if (rowIdx > 0) focusField(bomEntryRows[rowIdx - 1].id, fieldOrder[fieldOrder.length - 1])
        else focusDrawingField("plotNumber")
        break
      case "ArrowDown":
        e.preventDefault()
        if (rowIdx < bomEntryRows.length - 1) focusField(bomEntryRows[rowIdx + 1].id, fieldName)
        else {
          const nxt = addNewRowIfNeeded()
          if (nxt) focusField(nxt, fieldName)
        }
        break
      case "ArrowUp":
        e.preventDefault()
        if (rowIdx > 0) focusField(bomEntryRows[rowIdx - 1].id, fieldName)
        else focusDrawingField("plotNumber")
        break
      default:
        break
    }
  }

  const handleDrawingKeyDown = (e, fieldName) => {
    switch (e.key) {
      case "Enter":
      case "Tab":
      case "ArrowRight":
        e.preventDefault()
        const nxt = getNextDrawingField(fieldName)
        if (nxt) focusDrawingField(nxt)
        else if (bomEntryRows.length) focusField(bomEntryRows[0].id, "drawingNo")
        break
      case "ArrowLeft":
        e.preventDefault()
        const prev = getPreviousDrawingField(fieldName)
        if (prev) focusDrawingField(prev)
        break
      case "ArrowDown":
        e.preventDefault()
        if (bomEntryRows.length) focusField(bomEntryRows[0].id, "drawingNo")
        break
      case "ArrowUp":
        e.preventDefault()
        const prev2 = getPreviousDrawingField(fieldName)
        if (prev2) focusDrawingField(prev2)
        break
      default:
        break
    }
  }

  const generateUniqueId = () => `pre_fabricated_row_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

  const createNewBomRow = () => ({
    id: generateUniqueId(),
    drawingNo: "",
    markNo: "",
    markWeight: "",
    markQty: "",
    totalMarkWeight: "",
    remarks: "",
    dataSource: dataSourceType,
  })

  const handleDrawingEntryInputChange = (e) => {
    const { name, value } = e.target
    if (name === "buildingName" && value.length > 100) {
      toast.error("Building Name cannot exceed 100 characters")
      return
    }
    setDrawingEntryData((p) => ({ ...p, [name]: value }))
  }

  const handleBomInputChange = (rowId, e) => {
    const { name, value } = e.target
    if (name === "markNo" && value.length > 100) {
      toast.error("Mark No cannot exceed 100 characters")
      return
    }
    if ((name === "drawingNo" || name === "remarks") && value.length > 100) {
      toast.error(`${name} cannot exceed 100 characters`)
      return
    }
    if ((name === "markWeight" || name === "markQty") && value && Number(value) < 0) {
      toast.error(`${name} cannot be negative`)
      return
    }
    if (name === "markQty" && value && !/^[0-9]*$/.test(value)) {
      toast.error("Mark Qty must be a positive integer")
      return
    }

    setBomEntryRows((prev) =>
      prev.map((row) => {
        if (String(row.id) === String(rowId)) {
          const upd = { ...row, [name]: value }
          if (name === "markWeight" || name === "markQty") {
            const w = Number.parseFloat(name === "markWeight" ? value : upd.markWeight) || 0
            const q = Number.parseFloat(name === "markQty" ? value : upd.markQty) || 0
            upd.totalMarkWeight = (w * q).toFixed(3)
          }
          return upd
        }
        return row
      }),
    )
  }

  const handleRemoveBomRow = (rowId) => {
    if (bomEntryRows.length <= 1 && !isEditMode) {
      toast.warning("At least one entry is required for new entries")
      return
    }
    setBomEntryRows((p) => p.filter((r) => String(r.id) !== String(rowId)))
    toast.success("Row removed successfully")
  }

  const handleSaveAll = async () => {
    if (!drawingEntryData.buildingName.trim()) {
      toast.error("Building Name is required")
      return
    }
    if (!drawingEntryData.vehicleNumber.trim()) {
      toast.error("Vehicle Number is required")
      return
    }
    if (!drawingEntryData.loadNumber.trim()) {
      toast.error("Load Number is required")
      return
    }
    if (!drawingEntryData.plotNumber.trim()) {
      toast.error("LOT Number is required")
      return
    }
    if (!drawingEntryData.orderId) {
      toast.error("Order ID is missing for this work order")
      return
    }

    const validRows = bomEntryRows.filter(
      (r) => r.drawingNo.trim() || r.markNo.trim() || r.markWeight || r.markQty || r.remarks.trim()
    )
    if (validRows.length === 0) {
      toast.error("At least one entry with data is required")
      return
    }

    const dataModule = (drawingEntryData.serviceDescContinued || "").trim().toLowerCase()
    const isErection = dataModule === "erection"
    const isAlignment = dataModule === "alignment"
    const isPainting = dataModule === "painting"

    const actualDataSource = bomEntryRows[0]?.dataSource || dataSourceType

    const isErectionAssignedEdit = actualDataSource === "erection_assigned_ra_no" && isEditMode
    const isAlignmentAssignedEdit = actualDataSource === "alignment_assigned_ra_no" && isEditMode
    const isPaintingAssignedEdit = actualDataSource === "painting_assigned_ra_no" && isEditMode
    const isPreFabEdit = actualDataSource === "pre_fabricated_module" && isEditMode

    setLoading(true)

    try {
      if (isErectionAssignedEdit) {
        const promises = validRows
          .filter((r) => r.id && typeof r.id === "number")
          .map(async (row) => {
            const payload = {
              drawingNo: row.drawingNo || "",
              markNo: row.markNo || "",
              raNo: "RA.NO",
              markWeight: Number.parseFloat(row.markWeight) || 0,
              markQty: Number.parseInt(row.markQty) || 0,
              totalMarkWeight: Number.parseFloat(row.totalMarkWeight) || 0,
              lineId: drawingEntryData.lineId || null,
              orderId: drawingEntryData.orderId,
              workOrder: drawingEntryData.workOrder,
              buildingName: drawingEntryData.buildingName,
              projectName: drawingEntryData.department || "",
              serviceDesc: drawingEntryData.serviceDescription || "",
              dataModule: drawingEntryData.serviceDescContinued || "Erection",
              vehicleNumber: drawingEntryData.vehicleNumber,
              loadNumber: drawingEntryData.loadNumber,
              lotNumber: drawingEntryData.plotNumber,
            }

            await api.put(
              `${API_BASE_URL}/erection-assigned-ra-no/updateErectionAssignedRa/details?id=${row.id}`,
              payload
            )
          })

        await Promise.all(promises)
        toast.success(`Updated ${promises.length} Erection Assigned entries`)
        if (onSaveSuccess) onSaveSuccess()
      } else if (isAlignmentAssignedEdit) {
        const promises = validRows
          .filter((r) => r.id && typeof r.id === "number")
          .map(async (row) => {
            const payload = {
              drawingNo: row.drawingNo || "",
              markNo: row.markNo || "",
              raNo: "RA.NO",
              markWeight: Number.parseFloat(row.markWeight) || 0,
              markQty: Number.parseInt(row.markQty) || 0,
              totalMarkWeight: Number.parseFloat(row.totalMarkWeight) || 0,
              lineId: drawingEntryData.lineId || null,
              orderId: drawingEntryData.orderId,
              workOrder: drawingEntryData.workOrder,
              buildingName: drawingEntryData.buildingName,
              projectName: drawingEntryData.department || "",
              serviceDesc: drawingEntryData.serviceDescription || "",
              dataModule: drawingEntryData.serviceDescContinued || "Alignment",
              vehicleNumber: drawingEntryData.vehicleNumber,
              loadNumber: drawingEntryData.loadNumber,
              lotNumber: drawingEntryData.plotNumber,
            }

            await api.put(
              `${API_BASE_URL}/alignment-assigned-ra-no/updateErectionAssignedRa/details?id=${row.id}`,
              payload
            )
          })

        await Promise.all(promises)
        toast.success(`Updated ${promises.length} Alignment Assigned entries`)
        if (onSaveSuccess) onSaveSuccess()
      } else if (isPaintingAssignedEdit) {
        const promises = validRows
          .filter((r) => r.id && typeof r.id === "number")
          .map(async (row) => {
            const payload = {
              drawingNo: row.drawingNo || "",
              markNo: row.markNo || "",
              raNo: "RA.NO",
              markWeight: Number.parseFloat(row.markWeight) || 0,
              markQty: Number.parseInt(row.markQty) || 0,
              totalMarkWeight: Number.parseFloat(row.totalMarkWeight) || 0,
              lineId: drawingEntryData.lineId || null,
              orderId: drawingEntryData.orderId,
              workOrder: drawingEntryData.workOrder,
              buildingName: drawingEntryData.buildingName,
              projectName: drawingEntryData.department || "",
              serviceDesc: drawingEntryData.serviceDescription || "",
              dataModule: drawingEntryData.serviceDescContinued || "Painting",
              vehicleNumber: drawingEntryData.vehicleNumber,
              loadNumber: drawingEntryData.loadNumber,
              lotNumber: drawingEntryData.plotNumber,
            }

            await api.put(
              `${API_BASE_URL}/painting-assigned/updateErectionAssignedRa/details?id=${row.id}`,
              payload
            )
          })

        await Promise.all(promises)
        toast.success(`Updated ${promises.length} Painting Assigned entries`)
        if (onSaveSuccess) onSaveSuccess()
      } else if (isPreFabEdit) {
        const promises = validRows
          .filter((r) => r.id && typeof r.id === "number")
          .map(async (row) => {
            const payload = {
              workOrder: drawingEntryData.workOrder,
              orderId: drawingEntryData.orderId,
              clientName: drawingEntryData.clientName,
              serviceDescription: drawingEntryData.serviceDescription,
              uom: drawingEntryData.uom,
              department: drawingEntryData.department || "",
              workLocation: drawingEntryData.workLocation || "",
              buildingName: drawingEntryData.buildingName,
              vehicleNumber: drawingEntryData.vehicleNumber,
              loadNumber: drawingEntryData.loadNumber,
              plotNumber: drawingEntryData.plotNumber,
              drawingNo: row.drawingNo || "",
              markNo: row.markNo || "",
              markWeight: Number.parseFloat(row.markWeight) || 0,
              markQty: Number.parseInt(row.markQty) || 0,
              totalMarkWeight: Number.parseFloat(row.totalMarkWeight) || 0,
              remarks: row.remarks || "",
              serviceDescContinued: drawingEntryData.serviceDescContinued,
            }

            await api.put(`${API_BASE_URL}/updatePreFabricatedEntry/details?id=${row.id}`, payload)
          })

        await Promise.all(promises)
        toast.success(`Updated ${promises.length} entries`)
        if (onSaveSuccess) onSaveSuccess()
      } else {
        if (isPainting) {
          const paintingPayloads = validRows.map((row) => ({
            drawingNo: row.drawingNo?.trim() || "",
            markNo: row.markNo?.trim() || "",
            sourceRaNo: "RA.NO",
            targetRaNo: "RA.NO",
            qty: Number.parseInt(row.markQty) || 1,
            markWeight: Number.parseFloat(row.markWeight) || 0,
            lineId: drawingEntryData.lineId || null,
            orderId: drawingEntryData.orderId,
            workOrder: drawingEntryData.workOrder,
            buildingName: drawingEntryData.buildingName?.trim() || "",
            projectName: drawingEntryData.department?.trim() || "",
            subAgencyName: null,
            subAgencyWorkOrder: null,
            paintingContinued: "painting",
            serviceDesc: drawingEntryData.serviceDescription || "",
            dataModule: "Painting",
            vehicleNumber: drawingEntryData.vehicleNumber?.trim() || "",
            loadNumber: drawingEntryData.loadNumber?.trim() || "",
            lotNumber: drawingEntryData.plotNumber?.trim() || "",
          }))

          await api.post(`${API_BASE_URL}/painting-assigned/submit`, paintingPayloads)

          toast.success(`Saved ${paintingPayloads.length} Painting entries successfully`)
          if (onSaveSuccess) onSaveSuccess()
        } else if (isErection) {
          const erectionPromises = validRows.map(async (row) => {
            const payload = {
              drawingNo: row.drawingNo?.trim() || "",
              markNo: row.markNo?.trim() || "",
              raNo: "RA.NO",
              markWeight: Number.parseFloat(row.markWeight) || 0,
              markQty: Number.parseInt(row.markQty) || 0,
              totalMarkWeight: Number.parseFloat(row.totalMarkWeight) || 0,
              lineId: drawingEntryData.lineId || null,
              orderId: drawingEntryData.orderId,
              workOrder: drawingEntryData.workOrder,
              buildingName: drawingEntryData.buildingName,
              projectName: drawingEntryData.department || "",
              serviceDesc: drawingEntryData.serviceDescription || "",
              dataModule: "Erection",
              vehicleNumber: drawingEntryData.vehicleNumber,
              loadNumber: drawingEntryData.loadNumber,
              lotNumber: drawingEntryData.plotNumber,
            }

            return api.post(`${API_BASE_URL}/erection-assigned-ra-no/createerectionassigned`, payload)
          })

          await Promise.all(erectionPromises)
          toast.success(`Saved ${erectionPromises.length} Erection entries successfully`)
          if (onSaveSuccess) onSaveSuccess()
        } else if (isAlignment) {
          const alignmentPromises = validRows.map(async (row) => {
            const payload = {
              drawingNo: row.drawingNo?.trim() || "",
              markNo: row.markNo?.trim() || "",
              raNo: "RA.NO",
              markWeight: Number.parseFloat(row.markWeight) || 0,
              markQty: Number.parseInt(row.markQty) || 0,
              totalMarkWeight: Number.parseFloat(row.totalMarkWeight) || 0,
              lineId: drawingEntryData.lineId || null,
              orderId: drawingEntryData.orderId,
              workOrder: drawingEntryData.workOrder,
              buildingName: drawingEntryData.buildingName,
              projectName: drawingEntryData.department || "",
              serviceDesc: drawingEntryData.serviceDescription || "",
              dataModule: "Alignment",
              vehicleNumber: drawingEntryData.vehicleNumber,
              loadNumber: drawingEntryData.loadNumber,
              lotNumber: drawingEntryData.plotNumber,
            }

            return api.post(`${API_BASE_URL}/alignment-assigned-ra-no/createalignmentassigneddata`, payload)
          })

          await Promise.all(alignmentPromises)
          toast.success(`Saved ${alignmentPromises.length} Alignment entries successfully`)
          if (onSaveSuccess) onSaveSuccess()
        } else {
          const request = {
            workOrder: drawingEntryData.workOrder,
            clientName: drawingEntryData.clientName,
            serviceDescription: drawingEntryData.serviceDescription,
            uom: drawingEntryData.uom,
            department: drawingEntryData.department || "",
            workLocation: drawingEntryData.workLocation || "",
            buildingName: drawingEntryData.buildingName,
            vehicleNumber: drawingEntryData.vehicleNumber,
            loadNumber: drawingEntryData.loadNumber,
            plotNumber: drawingEntryData.plotNumber,
            serviceDescContinued: drawingEntryData.serviceDescContinued,
            entries: validRows.map((r) => ({
              drawingNo: r.drawingNo || "",
              markNo: r.markNo || "",
              markWeight: Number.parseFloat(r.markWeight) || 0,
              markQty: Number.parseInt(r.markQty) || 0,
              totalMarkWeight: Number.parseFloat(r.totalMarkWeight) || 0,
              remarks: r.remarks || "",
            })),
          }

          await api.post(`${API_BASE_URL}/savePreFabricatedEntries/details`, request)

          toast.success(`Saved ${validRows.length} entries`)
          if (onSaveSuccess) onSaveSuccess()
        }
      }
    } catch (err) {
      toast.error("Error: " + err.message)
    } finally {
      setLoading(false)
    }
  }


  const getMarkColumnLabel = () => {
  const u = (drawingEntryData.uom || "").toUpperCase().trim();
  if (["MT", "MTR", "RM"].includes(u)) return "Mark Length";
  if (u === "INM" || u.includes("INCH")) return "Mark Inches";
  if (u === "SQM" || u.includes("SQ.M")) return "Mark Area";
  if (u === "CUM" || u.includes("CU.M")) return "Mark Volume";
  if (["NOS", "NO", "EA", "EACH"].includes(u)) return "Mark Numbers";
  return "Mark Weight";  
};

const getTotalMarkColumnLabel = () => {
  const u = (drawingEntryData.uom || "").toUpperCase().trim();
  if (["MT", "MTR", "RM"].includes(u)) return "Total Mark Length";
  if (u === "INM" || u.includes("INCH")) return "Total Mark Inches";
  if (u === "SQM" || u.includes("SQ.M")) return "Total Mark Area";
  if (u === "CUM" || u.includes("CU.M")) return "Total Mark Volume";
  if (["NOS", "NO", "EA", "EACH"].includes(u)) return "Total Mark Numbers";
  return "Total Mark Weight";  
};


  return (
    <div className="preElephantcation">
      <div className="preLioncation">
        <div className="preTigercation">
          <h3>{assignedModuleName}</h3>
        </div>
        <button className="preGiraffecation" onClick={onBackToSearch}>
          <FaArrowLeft />
          {isEditMode ? "Back to Search" : "Back to Filters"}
        </button>
      </div>

      <div className="preZebracation">
        <div className="preHippocation">
          <h3 style={{ margin: 0, fontSize: "16px", fontWeight: "600", color: "#2c3e50" }}>Work Order Information</h3>
          <div className="preRhinocation">
            <div className="preServiceSectioncation">
              <label>Work Order:</label>
              <input
                type="text"
                value={drawingEntryData.workOrder || "N/A"}
                className="preServiceInputcation readonly"
                readOnly
              />
            </div>
            <div className="preServiceSectioncation">
              <label>Client Name:</label>
              <input
                type="text"
                value={drawingEntryData.clientName || "N/A"}
                className="preServiceInputcation readonly"
                readOnly
              />
            </div>
            <div className="preServiceSectioncation">
              <label>UOM:</label>
              <input
                type="text"
                value={drawingEntryData.uom || ""}
                className="preServiceInputcation readonly"
                readOnly
              />
            </div>
            <div className="preServiceSectioncation">
              <label>Service Description:</label>
              <input
                type="text"
                value={drawingEntryData.serviceDescription || "N/A"}
                className="preServiceInputcation readonly"
                readOnly
              />
            </div>
            <div className="preServiceSectioncation">
              <label>Line ID:</label>
              <input
                type="text"
                value={drawingEntryData.lineId || "N/A"}
                className="preServiceInputcation readonly"
                readOnly
              />
            </div>
            <div className="preServiceSectioncation">
              <label>Department:</label>
              <input
                type="text"
                value={drawingEntryData.department || "N/A"}
                className="preServiceInputcation readonly"
                readOnly
              />
            </div>
            <div className="preServiceSectioncation">
              <label>Work Location:</label>
              <input
                type="text"
                value={drawingEntryData.workLocation || "N/A"}
                className="preServiceInputcation readonly"
                readOnly
              />
            </div>
           <div className="preServiceSectioncation">
  <label>Module:</label>
  <input
    type="text"
    value={
      drawingEntryData.serviceDescContinued ||
      assignedModuleName ||
      filterData?.inferredDataModule ||
      "N/A"
    }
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
            <h3>Drawing Details</h3>
          </div>
        </div>
        <div className="preTableWrappercation">
          <table className="preLynxcation">
            <thead>
              <tr>
                <th>Building Name</th>
                <th>Vehicle Number</th>
                <th>Load Number</th>
                <th>LOT Number</th>
              </tr>
            </thead>
            <tbody>
              <tr className="preBearchation">
                <td>
                  <input
                    ref={(el) => (drawingInputRefs.current["buildingName"] = el)}
                    type="text"
                    name="buildingName"
                    value={drawingEntryData.buildingName}
                    onChange={handleDrawingEntryInputChange}
                    onKeyDown={(e) => handleDrawingKeyDown(e, "buildingName")}
                    className="preFoxcation"
                    placeholder="Enter Building Name"
                    required
                  />
                </td>
                <td>
                  <input
                    ref={(el) => (drawingInputRefs.current["vehicleNumber"] = el)}
                    type="text"
                    name="vehicleNumber"
                    value={drawingEntryData.vehicleNumber}
                    onChange={handleDrawingEntryInputChange}
                    onKeyDown={(e) => handleDrawingKeyDown(e, "vehicleNumber")}
                    className="preFoxcation"
                    placeholder="Enter Vehicle Number"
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
                    placeholder="Enter Load Number"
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
                    placeholder="Enter LOT Number"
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
            <h3>Entry Table</h3>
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
    <th>{getMarkColumnLabel()}</th>
    <th>Mark Qty</th>
    <th>{getTotalMarkColumnLabel()}</th>
    <th>Remarks</th>
    <th>Actions</th>
  </tr>
</thead>
            <tbody>
              {bomEntryRows.map((row) => (
                <tr key={row.id} className="preBearchation">
                  <td>
                    <input
                      ref={(el) => (inputRefs.current[`${row.id}_drawingNo`] = el)}
                      type="text"
                      name="drawingNo"
                      value={row.drawingNo}
                      onChange={(e) => handleBomInputChange(row.id, e)}
                      onKeyDown={(e) => handleKeyDown(e, row.id, "drawingNo")}
                      className="preFoxcation"
                      placeholder="Drawing No"
                    />
                  </td>
                  <td>
                    <input
                      ref={(el) => (inputRefs.current[`${row.id}_markNo`] = el)}
                      type="text"
                      name="markNo"
                      value={row.markNo}
                      onChange={(e) => handleBomInputChange(row.id, e)}
                      onKeyDown={(e) => handleKeyDown(e, row.id, "markNo")}
                      className="preFoxcation"
                      placeholder="Mark No"
                    />
                  </td>
                  <td>
                    <input
                      ref={(el) => (inputRefs.current[`${row.id}_markWeight`] = el)}
                      type="number"
                      step="0.001"
                      name="markWeight"
                      value={row.markWeight}
                      onChange={(e) => handleBomInputChange(row.id, e)}
                      onKeyDown={(e) => {
                        if (["e", "E", "-"].includes(e.key)) e.preventDefault()
                        handleKeyDown(e, row.id, "markWeight")
                      }}
                      className="preFoxcation"
                      placeholder="Mark Weight"
                      min="0"
                    />
                  </td>
                  <td>
                    <input
                      ref={(el) => (inputRefs.current[`${row.id}_markQty`] = el)}
                      type="number"
                      name="markQty"
                      value={row.markQty}
                      onChange={(e) => handleBomInputChange(row.id, e)}
                      onKeyDown={(e) => {
                        if (["e", "E", "-"].includes(e.key)) e.preventDefault()
                        handleKeyDown(e, row.id, "markQty")
                      }}
                      className="preFoxcation"
                      placeholder="Mark Qty"
                      min="1"
                    />
                  </td>
                  <td>
  <input
    type="number"
    step="0.001"
    name="totalMarkWeight"
    value={row.totalMarkWeight}
    className="preFoxcation readonly"
    readOnly
    placeholder={getTotalMarkColumnLabel()}
  />
</td>
                  <td>
                    <input
                      ref={(el) => (inputRefs.current[`${row.id}_remarks`] = el)}
                      type="text"
                      name="remarks"
                      value={row.remarks}
                      onChange={(e) => handleBomInputChange(row.id, e)}
                      onKeyDown={(e) => handleKeyDown(e, row.id, "remarks")}
                      className="preFoxcation"
                      placeholder="Remarks"
                    />
                  </td>
                  <td>
                    <div className="preActionscation">
                      <button
                        className="preActionButtoncation preDeleteButtoncation"
                        onClick={() => handleRemoveBomRow(row.id)}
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
    </div>
  )
}

export default PreFabricatedDrawingEntry;