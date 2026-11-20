import { toast } from "react-toastify"
import API_NATURAL from "../config/api"
import axios from "axios"

// Constants
export const FABRICATION_STAGES = ["cutting", "fitUp", "welding", "finishing"]
export const STAGE_LABELS = { cutting: "Cutting", fitUp: "Fit Up", welding: "Welding", finishing: "Finishing" }
export const EDITABLE_COLUMNS = [
  "itemNo",
  "sectionCode",
  "sectionName",
  "sectionWeight",
  "width",
  "length",
  "itemQty",
  "itemWeight",
  "totalItemWeight",
]

export const STORAGE_KEYS = {
  RA_NO: "fabrication_assigned_ra_no",
  EDITED_ROWS: "fabrication_edited_rows",
  FABRICATION_STAGES: "fabrication_stages",
  REMARKS: "fabrication_remarks",
  ORIGINAL_VALUES: "fabrication_original_values",
  SUB_AGENCY_DATA: "fabrication_sub_agency_data",
  SUBMITTED_FLAG: "fabrication_has_submitted",
}

// Utility functions
export const keyFor = (drawingNo, markNo) => `${drawingNo}|${markNo}`

export const formatNumber = (v) => {
  if (v === null || v === undefined || v === "") return "-"
  const n = Number.parseFloat(v)
  if (Number.isNaN(n)) return "-"
  return n.toFixed(3)
}

export const calculateItemWeight = (width, length, sectionWeight, itemQty) => {
  const w = Number.parseFloat(width) || 1000
  const l = Number.parseFloat(length) || 0
  const sw = Number.parseFloat(sectionWeight) || 0
  const iq = Number.parseFloat(itemQty) || 0
  const itemWeight = (w / 1000) * (l / 1000) * sw
  const totalItemWeight = itemWeight * iq
  return { itemWeight: itemWeight.toFixed(3), totalItemWeight: totalItemWeight.toFixed(3) }
}

export const getStorageKey = (baseKey, selectedWorkOrder, selectedPlantLocation, selectedDrawingNo, selectedMarkNo) => {
  const criteria = `${selectedWorkOrder.join(",")}_${selectedPlantLocation.join(",")}_${selectedDrawingNo.join(",")}_${selectedMarkNo.join(",")}`
  return `${baseKey}_${criteria}`
}

export const savePersistedData = (
  key,
  data,
  selectedWorkOrder,
  selectedPlantLocation,
  selectedDrawingNo,
  selectedMarkNo,
) => {
  try {
    const storageKey = getStorageKey(key, selectedWorkOrder, selectedPlantLocation, selectedDrawingNo, selectedMarkNo)
    localStorage.setItem(storageKey, JSON.stringify(data))
  } catch {}
}

// API Functions
export const fetchDropdownData = async (setLoading, setWorkOrders) => {
  try {
    setLoading(true)
    const res = await fetch(
      `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/getDistinctWorkOrdersFromDrawingEntry/details`,
    )
    if (res.ok) {
      const data = await res.json()
      setWorkOrders(data || [])
    } else {
      toast.error(`Error fetching work orders: ${res.statusText}`)
    }
  } catch (e) {
    toast.error(`Error fetching dropdown data: ${e.message}`)
  } finally {
    setLoading(false)
  }
}

export const fetchSubAgencyData = async (
  selectedWorkOrder,
  setLoadingSubAgency,
  setSubAgencyNames,
  setSubAgencyWorkOrders,
  setSelectedSubAgencyName,
  setSelectedSubAgencyWorkOrder,
) => {
  if (selectedWorkOrder.length === 0) {
    setSubAgencyNames([])
    setSubAgencyWorkOrders([])
    setSelectedSubAgencyName([])
    setSelectedSubAgencyWorkOrder([])
    return
  }
  try {
    setLoadingSubAgency(true)
    const allSubAgencyNames = new Set()
    const allSubAgencyWorkOrders = new Set()
    for (const workOrder of selectedWorkOrder) {
      try {
        const encodedWorkOrder = encodeURIComponent(workOrder)
        const apiUrl = `${API_NATURAL.API_FABRICATION_DATABASESEARCH.replace("/fabricationDatabasesearch", "")}/workOrderOut/getSubAgencyDetails?referenceWorkOrder=${encodedWorkOrder}`
        const response = await fetch(apiUrl)
        if (response.ok) {
          const data = await response.json()
          if (data.subAgencyName && data.subAgencyName.trim() !== "") allSubAgencyNames.add(data.subAgencyName.trim())
          if (data.subAgencyWorkOrderName && data.subAgencyWorkOrderName.trim() !== "")
            allSubAgencyWorkOrders.add(data.subAgencyWorkOrderName.trim())
        }
      } catch {}
    }
    const subAgencyNamesList = Array.from(allSubAgencyNames)
    const subAgencyWorkOrdersList = Array.from(allSubAgencyWorkOrders)
    setSubAgencyNames(subAgencyNamesList)
    setSubAgencyWorkOrders(subAgencyWorkOrdersList)
    if (subAgencyNamesList.length > 0 || subAgencyWorkOrdersList.length > 0) {
      toast.success(`Found ${subAgencyNamesList.length} sub agencies and ${subAgencyWorkOrdersList.length} work orders`)
    }
  } catch (e) {
    toast.error("Error fetching sub agency data: " + e.message)
    setSubAgencyNames([])
    setSubAgencyWorkOrders([])
  } finally {
    setLoadingSubAgency(false)
  }
}

export const fetchServiceCodes = async (setServiceCodes, setFilteredServiceCodes) => {
  try {
    const res = await fetch(`${API_NATURAL.API_FABRICATION_DATABASESEARCH}/service_code_entry/all`)
    if (res.ok) {
      const data = await res.json()
      setServiceCodes(data || [])
      setFilteredServiceCodes(data || [])
    } else {
      toast.error("Failed to fetch service codes")
    }
  } catch (e) {
    toast.error("Error fetching service codes: " + e.message)
  }
}

export const handleWorkOrderChangeApi = async (workOrdersNext, setPlantLocations, isAutoSelected = false) => {
  if (workOrdersNext.length === 0) return
  try {
    const buildingPromises = workOrdersNext.map((workOrder) =>
      fetch(
        `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/getDistinctBuildingNamesByWorkOrder/details?workOrder=${encodeURIComponent(workOrder)}`,
      ),
    )
    const buildingResponses = await Promise.all(buildingPromises)
    const buildingData = await Promise.all(buildingResponses.map((r) => (r.ok ? r.json() : [])))
    const uniqueBuildingNames = [...new Set(buildingData.flat())]
    setPlantLocations(uniqueBuildingNames || [])
    if (isAutoSelected && uniqueBuildingNames.length > 0) {
      toast.success(
        `Auto-selected work order: ${workOrdersNext[0]} with ${uniqueBuildingNames.length} building locations`,
      )
    }
  } catch (e) {
    setPlantLocations([])
    if (isAutoSelected) {
      toast.error("Auto-selected work order but failed to load building names. Please reselect manually.")
    }
  }
}

export const handleBuildingNameChangeApi = async (
  selectedWorkOrder,
  buildingsNext,
  setDrawingNumbers,
  setMarkNumbers,
  setAvailableMarkNosForErection,
) => {
  if (selectedWorkOrder.length === 0 || buildingsNext.length === 0) return
  try {
    const drawingPromises = []
    const markPromises = []
    selectedWorkOrder.forEach((workOrder) => {
      buildingsNext.forEach((buildingName) => {
        drawingPromises.push(
          fetch(
            `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/getDistinctDrawingNumbersByAttributes/details?workOrder=${encodeURIComponent(workOrder)}&buildingName=${encodeURIComponent(buildingName)}`,
          ),
        )
        markPromises.push(
          fetch(
            `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/getDistinctMarkNumbersByAttributes/details?workOrder=${encodeURIComponent(workOrder)}&buildingName=${encodeURIComponent(buildingName)}`,
          ),
        )
      })
    })
    const [drawingResponses, markResponses] = await Promise.all([
      Promise.all(drawingPromises),
      Promise.all(markPromises),
    ])
    const drawingData = await Promise.all(drawingResponses.map((r) => (r.ok ? r.json() : [])))
    const markData = await Promise.all(markResponses.map((r) => (r.ok ? r.json() : [])))
    const uniqueDrawingNumbers = [...new Set(drawingData.flat())]
    const uniqueMarkNumbers = [...new Set(markData.flat())]
    setDrawingNumbers(uniqueDrawingNumbers || [])
    setMarkNumbers(uniqueMarkNumbers || [])
    setAvailableMarkNosForErection(uniqueMarkNumbers || [])
  } catch {
    setDrawingNumbers([])
    setMarkNumbers([])
    setAvailableMarkNosForErection([])
  }
}

export const getBitsQtyMapFor = async (drawingNos, marks, selectedWorkOrder, selectedPlantLocation) => {
  const bitsQtyMap = {}
  try {
    const reqs = (drawingNos && drawingNos.length > 0 ? drawingNos : [null]).map((d) => {
      const params = new URLSearchParams()
      if (d) params.append("drawingNo", d)
      params.append("page", "0")
      params.append("size", "1000")
      params.append("sortBy", "creationDate")
      params.append("sortDir", "asc")
      return fetch(
        `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/searchBitsDrawingEntries/details?${params.toString()}`,
      ).then((r) => (r.ok ? r.json() : { content: [] }))
    })
    const results = await Promise.all(reqs)
    const rows = results.flatMap((r) => r.content || r || [])
    rows.forEach((item) => {
      if (
        (selectedWorkOrder.length === 0 || selectedWorkOrder.includes(item.attribute1V)) &&
        (selectedPlantLocation.length === 0 || selectedPlantLocation.includes(item.attribute2V))
      ) {
        if (!marks || marks.length === 0 || marks.includes(item.markNo)) {
          const k = keyFor(item.drawingNo, item.markNo)
          const qty = Number.parseFloat(item.markedQty || 0) || 0
          bitsQtyMap[k] = Math.max(bitsQtyMap[k] ?? 0, qty)
        }
      }
    })
  } catch {}
  return bitsQtyMap
}

export const getRaQtyMapsFor = async (drawingNos, marks, selectedWorkOrder) => {
  const updatedMap = {}
  const diffMap = {}
  if (!marks || marks.length === 0) return { updatedMap, diffMap }
  try {
    const workOrderParam = selectedWorkOrder.join(",")
    const requests = []
    const dn = drawingNos && drawingNos.length > 0 ? drawingNos : [null]
    dn.forEach((d) => {
      marks.forEach((m) => {
        const params = new URLSearchParams()
        if (workOrderParam) params.append("workOrder", workOrderParam)
        if (d) params.append("drawingNo", d)
        params.append("markNo", m)
        requests.push(
          fetch(
            `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/getRaNoAssignedDetailsByFilters/details?${params.toString()}`,
          )
            .then((r) => (r.ok ? r.json() : null))
            .then((json) => ({ drawingNo: d, markNo: m, json })),
        )
      })
    })
    const results = await Promise.allSettled(requests)
    results.forEach((res) => {
      if (res.status !== "fulfilled") return
      const { drawingNo, markNo, json } = res.value
      if (!json || !json.success || !Array.isArray(json.data) || json.data.length === 0) return
      const latest = json.data[0]

      const k = keyFor(drawingNo || latest.drawingNo, markNo || latest.markNo)

      const updated =
        latest.updatedMarkedQty != null
          ? Number(latest.updatedMarkedQty)
          : latest.updated_marked_qty != null
            ? Number(latest.updated_marked_qty)
            : latest.originalMarkedQty != null && latest.differenceQty != null
              ? Number(latest.originalMarkedQty) - Number(latest.differenceQty)
              : latest.markedQty != null
                ? Number(latest.markedQty)
                : 0
      updatedMap[k] = updated >= 0 ? updated : 0

      const diff =
        latest.diffDrawingMarkedQty != null
          ? Number(latest.diffDrawingMarkedQty)
          : latest.diff_drawing_marked_qty != null
            ? Number(latest.diff_drawing_marked_qty)
            : null
      if (diff != null && !Number.isNaN(diff)) {
        diffMap[k] = Math.max(diff, 0)
      }
    })
  } catch {}
  return { updatedMap, diffMap }
}

export const computeRemainingMap = (bitsMap, maps) => {
  const { updatedMap, diffMap } = maps
  const remaining = {}
  const allKeys = new Set([...Object.keys(bitsMap || {}), ...Object.keys(updatedMap || {}), ...Object.keys(diffMap)])
  allKeys.forEach((k) => {
    if (diffMap && diffMap[k] != null) {
      remaining[k] = Math.max(Number(diffMap[k]) || 0, 0)
    } else {
      const bits = Number(bitsMap?.[k] ?? 0)
      const upd = Number(updatedMap?.[k] ?? 0)
      const rem = Math.max(bits - upd, 0)
      remaining[k] = rem
    }
  })
  return remaining
}

export const updateFabricationDrawingEntries = async (
  filteredData,
  selectedWorkOrder,
  selectedPlantLocation,
  selectedFiltersDisplay,
  fabricationStages,
  remarksValues,
  fabricationEntryIds,
  selectedSubAgencyName,
  selectedSubAgencyWorkOrder,
  calculateLiveMarkWgt,
  setFabricationEntryIds,
) => {
  try {
    const markQtyHeader = Number(selectedFiltersDisplay.markQty || 0)
    const markWgtSum = calculateLiveMarkWgt()
    const totalMarkedWgtHeader = markWgtSum * markQtyHeader
    const rowCount = filteredData.length
    const distributedTotalMarkedWgt = rowCount > 0 ? totalMarkedWgtHeader / rowCount : 0

    const fabricationEntries = filteredData.map((row) => ({
      id: fabricationEntryIds[row.lineId] || null,
      workOrder: Array.isArray(selectedWorkOrder) ? selectedWorkOrder.join(",") : selectedWorkOrder,
      buildingName: Array.isArray(selectedPlantLocation) ? selectedPlantLocation.join(",") : selectedPlantLocation,
      drawingNo: row.drawingNo,
      markNo: row.markNo,
      raNo: selectedFiltersDisplay.raNo || row.raNo || "Not assigned",
      orderId: row.orderId,
      lineId: row.lineId,
      drawingEntryId: row.lineId,
      sessionCode: row.sessionCode,
      sessionName: row.sessionName,
      markedQty: markQtyHeader,
      totalMarkedWgt: distributedTotalMarkedWgt.toFixed(3),
      sessionWeight: row.sessionWeight,
      width: row.width,
      length: row.length,
      itemQty: row.itemQty,
      itemWeight: row.itemWeight,
      totalItemWeight: row.totalItemWeight,
      itemNo: row.attribute1N || row.itemNo || null,
      cuttingStage: fabricationStages[row.lineId]?.cutting ? "Y" : "N",
      fitUpStage: fabricationStages[row.lineId]?.fitUp ? "Y" : "N",
      weldingStage: fabricationStages[row.lineId]?.welding ? "Y" : "N",
      finishingStage: fabricationStages[row.lineId]?.finishing ? "Y" : "N",
      remarks: remarksValues[row.lineId] || "",
      subAgencyName: selectedSubAgencyName.length > 0 ? selectedSubAgencyName.join(", ") : "Not assigned",
      subAgencyWorkOrderNumber:
        selectedSubAgencyWorkOrder.length > 0 ? selectedSubAgencyWorkOrder.join(", ") : "Not assigned",
      createdBy: "system",
      lastUpdatedBy: "system",
    }))
    const res = await fetch(`${API_NATURAL.API_FABRICATION_DATABASESEARCH}/createFabricationDrawingEntries/details`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fabricationEntries),
    })
    if (!res.ok) {
      const err = await res.text()
      throw new Error(`HTTP ${res.status}: ${err}`)
    }
    const result = await res.json()
    if (result.data && Array.isArray(result.data)) {
      const updatedIds = {}
      result.data.forEach((entry) => {
        if (entry.lineId && entry.id) updatedIds[entry.lineId] = entry.id
      })
      setFabricationEntryIds((prev) => ({ ...prev, ...updatedIds }))
    }
    toast.success("Fabrication entries saved or updated successfully!")
    return result
  } catch (e) {
    console.error("Error storing/updating fabrication drawing entries:", e)
    throw e
  }
}

export const saveRaNoAssignedDetailsAll = async (
  filteredData,
  selectedWorkOrder,
  selectedPlantLocation,
  selectedFiltersDisplay,
  baselineMarkQty,
) => {
  try {
    const originalQty = baselineMarkQty != null ? Number(baselineMarkQty) : Number(selectedFiltersDisplay.markQty || 0)
    const updatedQty = Number(selectedFiltersDisplay.markQty || 0)
    const differenceQty = Math.max(originalQty - updatedQty, 0)

    const payload = filteredData.map((row) => ({
      workOrder: Array.isArray(selectedWorkOrder) ? selectedWorkOrder.join(",") : selectedWorkOrder,
      buildingName: Array.isArray(selectedPlantLocation) ? selectedPlantLocation.join(",") : selectedPlantLocation,
      orderId: row.orderId || null,
      drawingNo: row.drawingNo || "",
      markNo: row.markNo || "",
      raNo: selectedFiltersDisplay.raNo || row.raNo || null,
      lineId: row.lineId,
      drawingEntryId: row.lineId,
      originalMarkedQty: originalQty,
      updatedMarkedQty: updatedQty,
      differenceQty: differenceQty,
      diffDrawingMarkedQty: differenceQty,
      createdBy: "system",
      lastUpdatedBy: "system",
    }))

    const res = await fetch(`${API_NATURAL.API_FABRICATION_DATABASESEARCH}/saveRaNoAssignedDetailsAll/details`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
    if (!res.ok) {
      const txt = await res.text()
      throw new Error(txt || "Failed to save RA NO assignment details")
    }
    return res.json()
  } catch (e) {
    console.warn("Warning: ra_no_assigned_detais_all persistence failed:", e)
  }
}

export const fetchUserRole = async (setUserRole, setCanSubmitFabrication, setRoleLoaded) => {
  try {
    const token = localStorage.getItem("authToken") || localStorage.getItem("token")
    if (!token) {
      setRoleLoaded(true)
      return
    }
    let parsedToken = token
    if (token.startsWith('"')) parsedToken = JSON.parse(token)

    const res = await axios.get(`${API_NATURAL.API_URL}/user/role`, {
      headers: { Authorization: `Bearer ${parsedToken}` },
    })

    const role = res.data.role?.toLowerCase()
    setUserRole(role || "")
    const allowed = [].includes(role)
    setCanSubmitFabrication(allowed)
  } catch (err) {
    console.error("Role fetch error:", err)
    setUserRole("read-only")
    setCanSubmitFabrication(false)
  } finally {
    setRoleLoaded(true)
  }
}

export const handleDeleteConfirmApi = async (
  itemToDelete,
  setLoading,
  setShowDeleteModal,
  handleSearch,
  setItemToDelete,
) => {
  if (!itemToDelete) return
  try {
    setLoading(true)
    setShowDeleteModal(false)
    document.body.classList.remove("modal-open")
    const response = await fetch(
      `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/deleteBitsDrawingEntry/details?lineId=${itemToDelete}`,
      { method: "DELETE" },
    )
    if (response.ok) {
      toast.success("Record deleted successfully!")
      handleSearch()
    } else {
      toast.error("Failed to delete record")
    }
  } catch {
    toast.error("Error deleting record")
  } finally {
    setLoading(false)
    setItemToDelete(null)
  }
}
