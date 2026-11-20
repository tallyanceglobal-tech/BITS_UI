import { useState, useEffect, useRef, useMemo } from "react"
import { IoMdOpen } from "react-icons/io"
import { AiOutlineLoading3Quarters } from "react-icons/ai"
import { MdSave, MdEdit, MdDelete, MdCheck, MdClose } from "react-icons/md"
import { FaChevronDown, FaChevronUp, FaSearch } from "react-icons/fa"
import { toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import "../Fabrication Design/FabricationDatabasesearch.css"
import API_NATURAL from "../config/api"
import { FaFilePdf, FaDownload } from "react-icons/fa";
import AttachedFilesProduction from "../FabricationNewComponent/attachedfileproduction"
import api from "../config/apiinstance"

const FabricationDatabasesearch = ({ onClear, selectedFilters = {} }) => {
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [savingFinishAll, setSavingFinishAll] = useState(false)
  const [showMoveToast, setShowMoveToast] = useState(false)
  const [showSubmitToast, setShowSubmitToast] = useState(false)
  const [tableData, setTableData] = useState([])
  const [filteredData, setFilteredData] = useState([])
  const [workOrders, setWorkOrders] = useState([])
  const [plantLocations, setPlantLocations] = useState([])
  const [drawingNumbers, setDrawingNumbers] = useState([])
  const [markNumbers, setMarkNumbers] = useState([])
  const [selectedWorkOrder, setSelectedWorkOrder] = useState([])
  const [selectedPlantLocation, setSelectedPlantLocation] = useState([])
  const [selectedDrawingNo, setSelectedDrawingNo] = useState([])
  const [selectedMarkNo, setSelectedMarkNo] = useState([])
  const [selectedFiltersDisplay, setSelectedFiltersDisplay] = useState({
    workOrder: [],
    buildingName: [],
    drawingNo: [],
    markNo: [],
    totalMarkWeight: 0,
    markWgt: 0,
    markQty: 0,
    raNo: "Not assigned yet",
    subAgencyName: "",
    subAgencyWorkOrderName: "",
    remainingQty: 0,
  })
  const [editingMarkQty, setEditingMarkQty] = useState(false)
  const [editMarkQtyValue, setEditMarkQtyValue] = useState("")
  const [savingMarkQty, setSavingMarkQty] = useState(false)
  const [showAssignRaNoInput, setShowAssignRaNoInput] = useState(false)
  const [assignRaNoValue, setAssignRaNoValue] = useState("")
  const [savingAssignRaNo, setSavingAssignRaNo] = useState(false)
  const [raNoAssigned, setRaNoAssigned] = useState(false)
  const [fabricationStages, setFabricationStages] = useState({})
  const [remarksValues, setRemarksValues] = useState({})
  const [fabricationEntryIds, setFabricationEntryIds] = useState({})
  const [showMoveToErectionPopup, setShowMoveToErectionPopup] = useState(false)
  const [selectedMarkNosForErection, setSelectedMarkNosForErection] = useState([])
  const [availableMarkNosForErection, setAvailableMarkNosForErection] = useState([])
  const [serviceCodes, setServiceCodes] = useState([])
  const [filteredServiceCodes, setFilteredServiceCodes] = useState([])
  const [showSectionCodeDropdown, setShowSectionCodeDropdown] = useState(false)
  const [editingRow, setEditingRow] = useState(null)
  const [editFormData, setEditFormData] = useState({})
  const [sectionCodeSearch, setSectionCodeSearch] = useState("")
  const [subAgencyNames, setSubAgencyNames] = useState([])
  const [subAgencyWorkOrders, setSubAgencyWorkOrders] = useState([])
  const [selectedSubAgencyName, setSelectedSubAgencyName] = useState([])
  const [selectedSubAgencyWorkOrder, setSelectedSubAgencyWorkOrder] = useState([])
  const [loadingSubAgency, setLoadingSubAgency] = useState(false)
  const [subAgencyNameSearch, setSubAgencyNameSearch] = useState("")
  const [subAgencyWorkOrderSearch, setSubAgencyWorkOrderSearch] = useState("")
  const [searchPerformed, setSearchPerformed] = useState(false)
  const [hasPersistedData, setHasPersistedData] = useState(false)
  const [persistedRaNo, setPersistedRaNo] = useState("")
  const [autoSelectedWorkOrder, setAutoSelectedWorkOrder] = useState(false)
  const [originalValues, setOriginalValues] = useState({})
  const [userRole, setUserRole] = useState("");
  const [canSubmitFabrication, setCanSubmitFabrication] = useState(false);
  const [roleLoaded, setRoleLoaded] = useState(false);
  const [showAccessPopup, setShowAccessPopup] = useState(false);
  const [poLineMapping, setPoLineMapping] = useState({})
  const { poLineId = null, serviceDescription = "" } = selectedFilters; 
  const inputRefs = useRef({})
  const [currentFocusedCell, setCurrentFocusedCell] = useState({ row: -1, col: -1 })
  const [displayUom, setDisplayUom] = useState("Not available");
  const [displayDrawingEntryFlag, setDisplayDrawingEntryFlag] = useState("Not available");
  const EDITABLE_COLUMNS = [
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
  const FABRICATION_STAGES = ["cutting", "fitUp", "welding", "finishing"]
  const STAGE_LABELS = { cutting: "Cutting", fitUp: "Fit Up", welding: "Welding", finishing: "Finishing" }

  const STORAGE_KEYS = {
    RA_NO: "fabrication_assigned_ra_no",
    EDITED_ROWS: "fabrication_edited_rows",
    FABRICATION_STAGES: "fabrication_stages",
    REMARKS: "fabrication_remarks",
    ORIGINAL_VALUES: "fabrication_original_values",
    SUB_AGENCY_DATA: "fabrication_sub_agency_data",
    SUBMITTED_FLAG: "fabrication_has_submitted",
  }
  const [baselineMarkQty, setBaselineMarkQty] = useState(null)
  const [selectAllStages, setSelectAllStages] = useState({
    cutting: false,
    fitUp: false,
    welding: false,
    finishing: false,
  })
  const isQtyInvalid = useMemo(() => {
    if (!editingMarkQty) return false
    const cur = Number.parseFloat(editMarkQtyValue) || 0
    const base = baselineMarkQty != null ? Number.parseFloat(baselineMarkQty) : null
    if (isNaN(cur) || base == null) return false
    return cur > base
  }, [editingMarkQty, editMarkQtyValue, baselineMarkQty])
  const getStorageKey = (baseKey) => {
    const criteria = `${selectedWorkOrder.join(",")}_${selectedPlantLocation.join(",")}_${selectedDrawingNo.join(",")}_${selectedMarkNo.join(",")}`
    return `${baseKey}_${criteria}`
  }
  const keyFor = (drawingNo, markNo) => `${drawingNo}|${markNo}`
  useEffect(() => {
    fetchDropdownData()
    fetchServiceCodes()
    loadInitialPersistedData()
  }, [])

  useEffect(() => {
    if (selectedFilters.workOrder && !autoSelectedWorkOrder) {
      setAutoSelectedWorkOrder(true)
      fetchDropdownData().then(() => {
        handleWorkOrderChange([selectedFilters.workOrder], true)
      })
    }
  }, [selectedFilters.workOrder, autoSelectedWorkOrder])

  useEffect(() => {
    if (searchPerformed && selectedWorkOrder.length > 0) {
      loadPersistedData()
    }
  }, [searchPerformed, selectedWorkOrder, selectedPlantLocation, selectedDrawingNo, selectedMarkNo])

  useEffect(() => {
    if (selectedWorkOrder.length > 0) {
      fetchSubAgencyData()
    } else {
      setSubAgencyNames([])
      setSubAgencyWorkOrders([])
      setSelectedSubAgencyName([])
      setSelectedSubAgencyWorkOrder([])
    }
  }, [selectedWorkOrder])
  useEffect(() => {
    if (editingMarkQty && editMarkQtyValue) {
      const newMarkQty = Number.parseFloat(editMarkQtyValue) || 0
      const markWgt = calculateLiveMarkWgt()
      const newTotalMarkWeight = markWgt * newMarkQty
      setSelectedFiltersDisplay((prev) => ({ ...prev, markQty: newMarkQty, totalMarkWeight: newTotalMarkWeight }))
    }
  }, [editMarkQtyValue, filteredData, editFormData, editingMarkQty])

  useEffect(() => {
    if (searchPerformed && filteredData.length > 0) {
      updateLiveCalculations()
    }
  }, [filteredData, editFormData, searchPerformed])
  const loadInitialPersistedData = () => {
    try {
      const allKeys = Object.keys(localStorage)
      const fabricationKeys = allKeys.filter((key) => key.includes("fabrication_"))
      if (fabricationKeys.length > 0) {
        let latestRaNo = ""
        let latestEditedRows = {}
        fabricationKeys.forEach((key) => {
          if (key.includes("fabrication_assigned_ra_no")) {
            const ra = localStorage.getItem(key)
            if (ra && ra !== "Not assigned yet") {
              latestRaNo = ra
            }
          }
          if (key.includes("fabrication_edited_rows")) {
            const editedRows = localStorage.getItem(key)
            if (editedRows) {
              try {
                latestEditedRows = JSON.parse(editedRows)
              } catch {}
            }
          }
        })
        if (latestRaNo || Object.keys(latestEditedRows).length > 0) {
          setHasPersistedData(true)
          setPersistedRaNo(latestRaNo)
        }
      }
    } catch {}
  }
  const fetchSubAgencyData = async () => {
    try {
      setLoadingSubAgency(true)
      const allSubAgencyNames = new Set()
      const allSubAgencyWorkOrders = new Set()
      for (const workOrder of selectedWorkOrder) {
        try {
          const encodedWorkOrder = encodeURIComponent(workOrder)
          const apiUrl = `${API_NATURAL.API_FABRICATION_DATABASESEARCH.replace("/fabricationDatabasesearch", "")}/workOrderOut/getSubAgencyDetails?referenceWorkOrder=${encodedWorkOrder}`
          const response = await api.get(apiUrl)
          if (response) {
            const data = response.data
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
        toast.success(
          `Found ${subAgencyNamesList.length} sub agencies and ${subAgencyWorkOrdersList.length} work orders`,
        )
      }
    } catch (e) {
      toast.error("Error fetching sub agency data: " + e.message)
      setSubAgencyNames([])
      setSubAgencyWorkOrders([])
    } finally {
      setLoadingSubAgency(false)
    }
  }
  const fetchDropdownData = async () => {
    try {
      setLoading(true)
      const res = await api.get(
        `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/getDistinctWorkOrdersFromDrawingEntry/details`,
      )
      if (res) {
        const data = res.data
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

  const getWorkOrderFromRow = (row) => {
  if (row.work_order) return row.work_order.trim();
  if (row.workOrder) return row.workOrder.trim();
  if (row.attribute1V) return row.attribute1V.trim();
  if (selectedWorkOrder && selectedWorkOrder.length > 0) return selectedWorkOrder[0];
  return null;
};


 const fetchPoLineMappings = async (workOrders) => {
    if (!workOrders || workOrders.length === 0) return {}

    const mapping = {}

    try {
      const promises = workOrders.map(async (wo) => {
        try {
          const res = await api.get(
            `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/getPoLinesByWorkOrder/details?workOrder=${encodeURIComponent(wo)}`
          )
          if (res) {
            const data = res.data
            const poLines = data.data || []
            if (poLines.length > 0) {
              const first = poLines[0]
               mapping[wo] = {
    sourcemodule: first.serviceDesc || null,
    assignlevelmovetostage: first.assignlevelmovetostage || null,
    targetLineId: first.targetlineid || null,
    targetlinenumber: first.targetlinenumber || null,   // exact
    parentlineId: first.lineId || null,                 // parentLineId comes from lineId of the PO line
  }
            }
          }
        } catch (err) {
          console.warn(`Failed to search PO lines for WO: ${wo}`, err)
        }
      })

      await Promise.all(promises)
    } catch (e) {
      console.error("Error fetching PO line mappings", e)
    }

    return mapping
  }

  // Trigger PO line search whenever selectedWorkOrder changes
  useEffect(() => {
    if (selectedWorkOrder.length > 0) {
      fetchPoLineMappings(selectedWorkOrder).then((map) => {
        setPoLineMapping(map)
      })
    } else {
      setPoLineMapping({})
    }
  }, [selectedWorkOrder])



  const getPoMappingForRow = (workOrder) => {
  if (!workOrder) return {
    sourcemodule: null,
    assignlevelmovetostage: null,
    targetLineId: null,
    targetlinenumber: null,      // <-- exact name used in DTO
    parentlineId: null,          // <-- exact name used in DTO
  }

  const keys = Object.keys(poLineMapping)
  const key = keys.find(k => k === workOrder) || keys[0]
  const map = poLineMapping[key] || {}

  return {
    sourcemodule: map.sourcemodule || null,
    assignlevelmovetostage: map.assignlevelmovetostage || null,
    targetLineId: map.targetLineId || null,
    targetlinenumber: map.targetlinenumber || null,
    parentlineId: map.parentlineId || null,
  }
}


  const handleWorkOrderChange = async (workOrdersNext, isAutoSelected = false) => {
  setSelectedWorkOrder(workOrdersNext)
  setSelectedPlantLocation([])
  setSelectedDrawingNo([])
  setSelectedMarkNo([])
  setPlantLocations([])
  setDrawingNumbers([])
  setMarkNumbers([])
  if (selectedFilters.poLineId == null || workOrdersNext.length === 0) return
  try {
    
    const buildingPromises = []
    buildingPromises.push(
      api.get(
        `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/getDistinctBuildingNamesByParentLineId/details?parentLineId=${selectedFilters.poLineId}`,
      ),
    )
    const buildingResponses = await Promise.all(buildingPromises)
    const buildingData = await Promise.all(buildingResponses.map((r) => (r ? r.data : [])))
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
  const handleBuildingNameChange = async (buildingsNext) => {
  setSelectedPlantLocation(buildingsNext)
  setSelectedDrawingNo([])
  setSelectedMarkNo([])
  setDrawingNumbers([])
  setMarkNumbers([])
  if (selectedWorkOrder.length === 0 || buildingsNext.length === 0) return
  try {
    const drawingPromises = []
    const markPromises = []
    selectedWorkOrder.forEach((workOrder) => {
      buildingsNext.forEach((buildingName) => {
        drawingPromises.push(
          api.get(
            `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/getDistinctDrawingNumbersByAttributes/details?workOrder=${encodeURIComponent(workOrder)}&buildingName=${encodeURIComponent(buildingName)}`,
          ),
        )
        markPromises.push(
          api.get(
            `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/getDistinctMarkNumbersByAttributes/details?workOrder=${encodeURIComponent(workOrder)}&buildingName=${encodeURIComponent(buildingName)}`,
          ),
        )
      })
    })
    const [drawingResponses, markResponses] = await Promise.all([
      Promise.all(drawingPromises),
      Promise.all(markPromises),
    ])
    const drawingData = await Promise.all(drawingResponses.map((r) => (r ? r.data : [])))
    const markData = await Promise.all(markResponses.map((r) => (r ? r.data : [])))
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
  const getBitsQtyMapFor = async (drawingNos, marks) => {
    const bitsQtyMap = {}
    try {
      const reqs = (drawingNos && drawingNos.length > 0 ? drawingNos : [null]).map((d) => {
        const params = new URLSearchParams()
        if (d) params.append("drawingNo", d)
        params.append("page", "0")
        params.append("size", "1000")
        params.append("sortBy", "creationDate")
        params.append("sortDir", "asc")
        return api.get(
          `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/searchBitsDrawingEntries/details?${params.toString()}`,
        ).then((r) => (r ? r.data : { content: [] }))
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
  const getRaQtyMapsFor = async (drawingNos, marks) => {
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
            api.get(
              `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/getRaNoAssignedDetailsByFilters/details?${params.toString()}`,
            )
              .then((r) => (r ? r.data : null))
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
  const computeRemainingMap = (bitsMap, maps) => {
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
  const filterMarksWithZeroDifference = async (marks, drawingNos) => {
    if (!marks || marks.length === 0) return []
    try {
      const bitsMap = await getBitsQtyMapFor(drawingNos, marks)
      const maps = await getRaQtyMapsFor(drawingNos, marks)
      const remaining = computeRemainingMap(bitsMap, maps)
      return marks.filter((m) => {
        const keep = (drawingNos && drawingNos.length > 0 ? drawingNos : [null]).some((d) => {
          const k = keyFor(d, m)
          if (!(k in remaining)) {
            const bitsOnly = bitsMap[k]
            return (bitsOnly == null ? 0 : Number(bitsOnly)) > 0
          }
          return Number(remaining[k]) > 0
        })
        return keep
      })
    } catch {
      return marks
    }
  }

 const handleDrawingNoChange = async (drawingNos) => {
  setSelectedDrawingNo(drawingNos)
  setSelectedMarkNo([])
  if (selectedWorkOrder.length === 0 || selectedPlantLocation.length === 0 || drawingNos.length === 0) {
    setMarkNumbers([])
    return
  }
  try {
    const searchReqs = drawingNos.map((drawingNo) =>
      api.get(
        `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/searchBitsDrawingEntries/details?drawingNo=${encodeURIComponent(drawingNo)}&page=0&size=1000&sortBy=creationDate&sortDir=asc`,
      ),
    )
    const responses = await Promise.all(searchReqs)
    const results = await Promise.all(responses.map((r) => (r ? r.data : { content: [] })))
    const mergedMarks = results.flatMap((r) => r.content || r || []).map((item) => item.markNo).filter(Boolean)
    let uniqueMarkNumbers = [...new Set(mergedMarks)]
    uniqueMarkNumbers = await filterMarksWithZeroDifference(uniqueMarkNumbers, drawingNos)

    setMarkNumbers(uniqueMarkNumbers || [])
  } catch {
    setMarkNumbers([])
  }
}
  const calculateLiveMarkWgt = () => {
    let total = 0
    filteredData.forEach((row) => {
      if (editingRow === row.lineId && editFormData.totalItemWeight) {
        total += Number.parseFloat(editFormData.totalItemWeight) || 0
      } else {
        total += Number.parseFloat(row.totalItemWeight) || 0
      }
    })
    return total
  }

  const updateLiveCalculations = () => {
    const markWgt = calculateLiveMarkWgt()
    const markQty = selectedFiltersDisplay.markQty || 0
    setSelectedFiltersDisplay((prev) => ({ ...prev, markWgt, totalMarkWeight: markWgt * markQty }))
  }

  const calculateItemWeight = (width, length, sectionWeight, itemQty) => {
    const w = Number.parseFloat(width) || 1000
    const l = Number.parseFloat(length) || 0
    const sw = Number.parseFloat(sectionWeight) || 0
    const iq = Number.parseFloat(itemQty) || 0
    const itemWeight = (w / 1000) * (l / 1000) * sw
    const totalItemWeight = itemWeight * iq
    return { itemWeight: itemWeight.toFixed(3), totalItemWeight: totalItemWeight.toFixed(3) }
  }

  const formatNumber = (v) => {
    if (v === null || v === undefined || v === "") return "-"
    const n = Number.parseFloat(v)
    if (Number.isNaN(n)) return "-"
    return n.toFixed(3)
  }

  const savePersistedData = (key, data) => {
    try {
      const storageKey = getStorageKey(key)
      localStorage.setItem(storageKey, JSON.stringify(data))
    } catch {}
  }

  const loadPersistedData = () => {
    try {
      const raNoKey = getStorageKey(STORAGE_KEYS.RA_NO)
      const editedRowsKey = getStorageKey(STORAGE_KEYS.EDITED_ROWS)
      const stagesKey = getStorageKey(STORAGE_KEYS.FABRICATION_STAGES)
      // const remarksKey = getStorageKey(STORAGE_KEYS.REMARKS)
      const originalValuesKey = getStorageKey(STORAGE_KEYS.ORIGINAL_VALUES)
      const subAgencyKey = getStorageKey(STORAGE_KEYS.SUB_AGENCY_DATA)

      const savedRaNo = localStorage.getItem(raNoKey)
      if (savedRaNo && savedRaNo !== "Not assigned yet") {
        setSelectedFiltersDisplay((prev) => ({ ...prev, raNo: savedRaNo }))
        setRaNoAssigned(true)
      }

      const savedEditedRows = localStorage.getItem(editedRowsKey)
      if (savedEditedRows) {
        const editedRows = JSON.parse(savedEditedRows)
        applyEditedRowsToTableData(editedRows)
      }

      const savedStages = localStorage.getItem(stagesKey)
      if (savedStages) {
        setFabricationStages(JSON.parse(savedStages))
      }

      // const savedRemarks = localStorage.getItem(remarksKey)
      // if (savedRemarks) {
      //   setRemarksValues(JSON.parse(savedRemarks))
      // }

      const savedOriginalValues = localStorage.getItem(originalValuesKey)
      if (savedOriginalValues) {
        setOriginalValues(JSON.parse(savedOriginalValues))
      }

      const savedSubAgencyData = localStorage.getItem(subAgencyKey)
      if (savedSubAgencyData) {
        const subAgencyData = JSON.parse(savedSubAgencyData)
        if (subAgencyData.subAgencyName && subAgencyData.subAgencyName.length > 0) {
          setSelectedSubAgencyName(subAgencyData.subAgencyName)
        }
        if (subAgencyData.subAgencyWorkOrder && subAgencyData.subAgencyWorkOrder.length > 0) {
          setSelectedSubAgencyWorkOrder(subAgencyData.subAgencyWorkOrder)
        }
      }
    } catch {}
  }

  const applyEditedRowsToTableData = (editedRows) => {
    setTableData((prev) =>
      prev.map((row) => {
        const edited = editedRows[row.lineId]
        return edited ? { ...row, ...edited } : row
      }),
    )
    setFilteredData((prev) =>
      prev.map((row) => {
        const edited = editedRows[row.lineId]
        return edited ? { ...row, ...edited } : row
      }),
    )
  }

 const fetchServiceCodes = async () => {
  try {
    const res = await api.get(`${API_NATURAL.API_FABRICATION_DATABASESEARCH}/service_code_entry/all`)
    if (res) {
      const data = res.data
      setServiceCodes(data || [])
      setFilteredServiceCodes(data || [])
    } else {
      toast.error("Failed to fetch service codes")
    }
  } catch (e) {
    toast.error("Error fetching service codes: " + e.message)
  }
}

  const handleSectionCodeSearch = (searchTerm) => {
    setSectionCodeSearch(searchTerm)
    if (!searchTerm) setFilteredServiceCodes(serviceCodes)
    else {
      const filtered = serviceCodes.filter(
        (s) =>
          s.code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          s.name?.toLowerCase().includes(searchTerm.toLowerCase()),
      )
      setFilteredServiceCodes(filtered)
    }
  }

  const handleSectionCodeSelectForRow = (selectedService, lineId) => {
    const row = filteredData.find((r) => r.lineId === lineId)
    if (!row) return
    const previousSectionName = row.sessionName || ""
    const updated = {
      sessionCode: selectedService.code,
      sessionName: selectedService.name,
      sessionWeight: selectedService.wgt || 0,
    }
    const width = Number.parseFloat(row.width) || 1000
    const length = Number.parseFloat(row.length) || 0
    const sectionWeight = Number.parseFloat(selectedService.wgt) || 0
    const itemQty = Number.parseFloat(row.itemQty) || 0
    if (width > 0 && length > 0 && sectionWeight > 0) {
      const itemWeight = (width / 1000) * (length / 1000) * sectionWeight
      const totalItemWeight = itemWeight * itemQty
      updated.itemWeight = itemWeight.toFixed(3)
      updated.totalItemWeight = totalItemWeight.toFixed(3)
    }
    setTableData((prev) => prev.map((r) => (r.lineId === lineId ? { ...r, ...updated } : r)))
    setFilteredData((prev) => prev.map((r) => (r.lineId === lineId ? { ...r, ...updated } : r)))
    if (previousSectionName && previousSectionName !== selectedService.name) {
      const newRemarks = { ...remarksValues, [lineId]: previousSectionName }
      setRemarksValues(newRemarks)
      savePersistedData("fabrication_remarks", newRemarks)
    }
    setShowSectionCodeDropdown(false)
    setSectionCodeSearch("")
    setTimeout(updateLiveCalculations, 100)
  }

  const initializeFabricationStagesFromData = (lineId, row) => {
    const savedStages = localStorage.getItem(getStorageKey(STORAGE_KEYS.FABRICATION_STAGES))
    let persisted = {}
    if (savedStages) {
      try {
        persisted = JSON.parse(savedStages)
      } catch {}
    }
    if (persisted[lineId]) {
      setFabricationStages((prev) => ({ ...prev, [lineId]: persisted[lineId] }))
    } else {
      setFabricationStages((prev) => ({
        ...prev,
        [lineId]: {
          cutting: row.cuttingStage === "Y",
          fitUp: row.fitUpStage === "Y",
          welding: row.weldingStage === "Y",
          finishing: row.finishingStage === "Y",
        },
      }))
    }
  }
 const loadExistingFabricationDataForMarkOnly = async (dataRows) => {
  try {
    const lineIds = dataRows.map((r) => r.lineId);
    const promises = lineIds.map((lineId) =>
      api.get(`${API_NATURAL.API_FABRICATION_DATABASESEARCH}/getFabricationEntryByLineId/details?lineId=${lineId}`)
        .then((r) => r.data || null)
        .catch(() => null)
    );

    const results = await Promise.all(promises);

    const ids = {};
    const remarks = {};
    const markDataMap = {}; 
    let foundRaNo = "Not assigned yet";

    for (let i = 0; i < lineIds.length; i++) {
      const entry = results[i];
      if (entry) {
        ids[lineIds[i]] = entry.id;
        remarks[lineIds[i]] = entry.remarks || "";
        markDataMap[lineIds[i]] = {
          markedQty: entry.markedQty,
          markedWeight: entry.markedWeight,
          totalMarkedWeight: entry.totalMarkedWeight,
        };
        if (entry.raNo && entry.raNo.trim() !== "" && foundRaNo === "Not assigned yet") {
          foundRaNo = entry.raNo.trim();
        }
      }
    }

    setFabricationEntryIds(ids);

    // Rest of your original logic (unchanged)
    if (Object.keys(markDataMap).length > 0) {
      setTableData((prev) =>
        prev.map((row) => {
          const markData = markDataMap[row.lineId];
          if (markData) {
            return {
              ...row,
              markedQty: markData.markedQty,
              markedWeight: markData.markedWeight,
              totalMarkedWeight: markData.totalMarkedWeight,
            };
          }
          return row;
        })
      );
      setFilteredData((prev) =>
        prev.map((row) => {
          const markData = markDataMap[row.lineId];
          if (markData) {
            return {
              ...row,
              markedQty: markData.markedQty,
              markedWeight: markData.markedWeight,
              totalMarkedWeight: markData.totalMarkedWeight,
            };
          }
          return row;
        })
      );
    }

    const raKey = getStorageKey(STORAGE_KEYS.RA_NO);
    const persisted = localStorage.getItem(raKey);
    if (persisted && persisted !== "Not assigned yet") {
      setSelectedFiltersDisplay((prev) => ({ ...prev, raNo: persisted }));
      setRaNoAssigned(true);
    } else if (foundRaNo !== "Not assigned yet") {
      setSelectedFiltersDisplay((prev) => ({ ...prev, raNo: foundRaNo }));
      setRaNoAssigned(true);
      localStorage.setItem(raKey, foundRaNo);
    }

    await loadPersistedDataFromDatabaseMarkOnly();
  } catch (e) {
    console.error("Error loading fabrication data for mark values:", e);
  }
};

  const loadPersistedDataFromDatabaseMarkOnly = async () => {
    if (selectedWorkOrder.length === 0 || selectedDrawingNo.length === 0 || selectedMarkNo.length === 0) return
    try {
      const searchParams = new URLSearchParams()
      searchParams.append("workOrder", selectedWorkOrder.join(","))
      searchParams.append("drawingNo", selectedDrawingNo.join(","))
      searchParams.append("markNo", selectedMarkNo.join(","))
      const response = await api.get(
        `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/getFabricationEntriesByMultipleFilters/details?${searchParams.toString()}`,
      )
      if (response) {
        const result = response.data
        if (result?.success && Array.isArray(result.data) && result.data.length > 0) {
          const firstEntry = result.data[0]
          if (firstEntry.raNo && firstEntry.raNo !== "Not assigned yet") {
            setPersistedRaNo(firstEntry.raNo)
            setSelectedFiltersDisplay((prev) => ({ ...prev, raNo: firstEntry.raNo }))
            setRaNoAssigned(true)
            const raNoKey = getStorageKey(STORAGE_KEYS.RA_NO)
            localStorage.setItem(raNoKey, firstEntry.raNo)
          }

          const markDataMap = {}
          const stagesMap = {}
          const remarksMap = {}
          result.data.forEach((e) => {
            if (e.lineId) {
              markDataMap[e.lineId] = {
                markedQty: e.markedQty,
                markedWeight: e.markedWeight,
                totalMarkedWeight: e.totalMarkedWeight,
              }
              stagesMap[e.lineId] = {
                cuttingStage: e.cuttingStage,
                fitUpStage: e.fitUpStage,
                weldingStage: e.weldingStage,
                finishingStage: e.finishingStage,
              }
              remarksMap[e.lineId] = e.remarks || ""
            }
          })

          setTableData((prev) =>
            prev.map((row) => {
              const markData = markDataMap[row.lineId]
              if (markData) {
                return {
                  ...row,
                  markedQty: markData.markedQty,
                  markedWeight: markData.markedWeight,
                  totalMarkedWeight: markData.totalMarkedWeight,
                }
              }
              return row
            }),
          )
          // Also update filteredData to reflect these changes
          setFilteredData((prev) =>
            prev.map((row) => {
              const markData = markDataMap[row.lineId]
              if (markData) {
                return {
                  ...row,
                  markedQty: markData.markedQty,
                  markedWeight: markData.markedWeight,
                  totalMarkedWeight: markData.totalMarkedWeight,
                }
              }
              return row
            }),
          )
          setFabricationStages(stagesMap)
         
        }
      }
    } catch {}
  }
  const loadRaNoAssignedDeltas = async (rows) => {
    try {
      const marks = Array.from(new Set(rows.map((r) => r.markNo).filter(Boolean)))
      const drawings = Array.from(new Set(rows.map((r) => r.drawingNo).filter(Boolean)))

      const bitsMap = await getBitsQtyMapFor(drawings, marks)
      const maps = await getRaQtyMapsFor(drawings, marks)
      const remaining = computeRemainingMap(bitsMap, maps)
      const updatedRows = rows.map((r) => {
        const k = keyFor(r.drawingNo, r.markNo)
        const rem = remaining[k] != null ? Number(remaining[k]) : Number(r.markedQty || 0)
        return { ...r, markedQty: rem }
      })
      setTableData(updatedRows)
      setFilteredData(updatedRows)
      let newMarkQty = 0
      if (selectedDrawingNo.length === 1 && selectedMarkNo.length === 1) {
        const k = keyFor(selectedDrawingNo[0], selectedMarkNo[0])
        newMarkQty = Number(remaining[k] ?? 0)
      } else if (updatedRows.length > 0) {
        const k = keyFor(updatedRows[0].drawingNo, updatedRows[0].markNo)
        newMarkQty = Number(remaining[k] ?? updatedRows[0].markedQty ?? 0)
      }

      const markWgt = updatedRows.reduce((acc, row) => acc + Number.parseFloat(row.totalItemWeight || 0), 0)
      const totalMarkWeight = markWgt * newMarkQty
      setSelectedFiltersDisplay((prev) => ({
        ...prev,
        markQty: newMarkQty,
        markWgt,
        totalMarkWeight,
        remainingQty: newMarkQty,
      }))
      setBaselineMarkQty(newMarkQty)
    } catch {}
  }
const handleSearch = async () => {
  if (selectedDrawingNo.length === 0 && selectedMarkNo.length === 0) {
    toast.warning("Please select at least Drawing No or Mark No to search")
    return
  }
  try {
    setLoading(true)
    const searchReqs = []
    if (selectedDrawingNo.length > 0 && selectedMarkNo.length > 0) {
      selectedDrawingNo.forEach((d) => {
        selectedMarkNo.forEach((m) => {
          const params = new URLSearchParams()
          params.append("drawingNo", d)
          params.append("markNo", m)
          params.append("page", "0")
          params.append("size", "1000")
          params.append("sortBy", "attribute1N")
          params.append("sortDir", "asc")
          searchReqs.push(
            api.get(
              `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/searchBitsDrawingEntries/details?${params.toString()}`,
            ),
          )
        })
      })
    } else if (selectedDrawingNo.length > 0) {
      selectedDrawingNo.forEach((d) => {
        const params = new URLSearchParams()
        params.append("drawingNo", d)
        params.append("page", "0")
        params.append("size", "1000")
        params.append("sortBy", "attribute1N")
        params.append("sortDir", "asc")
        searchReqs.push(
          api.get(
            `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/searchBitsDrawingEntries/details?${params.toString()}`,
          ),
        )
      })
    } else if (selectedMarkNo.length > 0) {
      selectedMarkNo.forEach((m) => {
        const params = new URLSearchParams()
        params.append("markNo", m)
        params.append("page", "0")
        params.append("size", "1000")
        params.append("sortBy", "attribute1N")
        params.append("sortDir", "asc")
        searchReqs.push(
          api.get(
            `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/searchBitsDrawingEntries/details?${params.toString()}`,
          ),
        )
      })
    }
    const responses = await Promise.all(searchReqs)
    const results = await Promise.all(responses.map((r) => (r ? r.data : { content: [] })))
    const merged = results.flatMap((r) => r.content || r || [])
    const filteredMerged = merged.filter(item => 
      selectedWorkOrder.includes(item.attribute1V) &&
      selectedPlantLocation.includes(item.attribute2V)
    )
    const uniqueMap = new Map(filteredMerged.map(item => [item.lineId, item]));
    let unique = Array.from(uniqueMap.values());
    unique.sort((a, b) => Number(a.attribute1N || 0) - Number(b.attribute1N || 0))

    // Only keep the BitsDrawingEntry fields. Get edited data (mark qty, mark weight) from localStorage/persisted state
    setTableData(unique)
    setFilteredData(unique)  // ← This line was missing or not awaited properly — now guaranteed to update UI

    const originalValuesMap = {}
    unique.forEach((row) => {
      originalValuesMap[row.lineId] = {
        markedQty: row.markedQty,
        sessionName: row.sessionName,
        sessionCode: row.sessionCode,
        sessionWeight: row.sessionWeight,
        width: row.width,
        length: row.length,
        itemQty: row.itemQty,
        itemWeight: row.itemWeight,
        totalItemWeight: row.totalItemWeight,
      }
      initializeFabricationStagesFromData(row.lineId, row)
    })
    setOriginalValues(originalValuesMap)
    savePersistedData(STORAGE_KEYS.ORIGINAL_VALUES, originalValuesMap)
    const firstRowQty = Number.parseFloat(unique[0]?.markedQty || 0)
    const markWgt = unique.reduce((sum, row) => sum + Number.parseFloat(row.totalItemWeight || 0), 0)
    const totalMarkWeight = firstRowQty * markWgt
    const persistedRaNoKey = getStorageKey(STORAGE_KEYS.RA_NO)
    const persistedRa = localStorage.getItem(persistedRaNoKey)
    let ra = "Not assigned yet"
    if (persistedRa && persistedRa !== "Not assigned yet") ra = persistedRa
    else {
      for (const row of unique) {
        if (row.raNo && row.raNo.trim() !== "") {
          ra = row.raNo.trim()
          break
        }
      }
    }

    setSelectedFiltersDisplay((prev) => ({
      ...prev,
      workOrder: selectedWorkOrder,
      buildingName: selectedPlantLocation,
      drawingNo: selectedDrawingNo,
      markNo: selectedMarkNo,
      totalMarkWeight,
      markWgt,
      markQty: firstRowQty,
      remainingQty: firstRowQty,
      raNo: ra,
    }))

    if (unique.length > 0) {
      const firstRow = unique[0];
      setDisplayUom(firstRow.uom?.trim() || "Not available");
      setDisplayDrawingEntryFlag(firstRow.drawingentryFlag?.trim() || "Not available");
    } else {
      setDisplayUom("Not available");
      setDisplayDrawingEntryFlag("Not available");
    }

    setBaselineMarkQty(firstRowQty)

    await loadExistingFabricationDataForMarkOnly(unique)
    await loadRaNoAssignedDeltas(unique);

    setSearchPerformed(true)
    setRaNoAssigned(ra !== "Not assigned yet")

    toast.success(`Found ${unique.length} records. All rows are now editable.`)
    setRemarksValues({})
    localStorage.removeItem(getStorageKey(STORAGE_KEYS.REMARKS))
  } catch (e) {
    toast.error(`Error searching data: ${e.message}`)
    setTableData([])
    setFilteredData([])
    setSelectedFiltersDisplay({
      workOrder: [],
      buildingName: [],
      drawingNo: [],
      markNo: [],
      totalMarkWeight: 0,
      markWgt: 0,
      markQty: 0,
      remainingQty: 0,
      raNo: "Not assigned yet",
      subAgencyName: "",
      subAgencyWorkOrderName: "",
    })
  } finally {
    setLoading(false)
  }
}
  const handleInputChange = (lineId, field, value) => {
    setTableData((prev) => prev.map((row) => (row.lineId === lineId ? { ...row, [field]: value } : row)))
    setFilteredData((prev) => prev.map((row) => (row.lineId === lineId ? { ...row, [field]: value } : row)))
    if (["width", "length", "sessionWeight", "itemQty"].includes(field)) {
      const row = filteredData.find((r) => r.lineId === lineId)
      if (row) {
        const calculations = calculateItemWeight(
          field === "width" ? value : row.width,
          field === "length" ? value : row.length,
          field === "sessionWeight" ? value : row.sessionWeight,
          field === "itemQty" ? value : row.itemQty,
        )
        setTableData((prev) => prev.map((r) => (r.lineId === lineId ? { ...r, ...calculations } : r)))
        setFilteredData((prev) => prev.map((r) => (r.lineId === lineId ? { ...r, ...calculations } : r)))
      }
    }
    setTimeout(updateLiveCalculations, 100)
  }

  const handleEditMarkQty = () => {
    setEditingMarkQty(true)
    setEditMarkQtyValue(String(selectedFiltersDisplay.markQty || ""))
  }

  const handleSaveMarkQty = async () => {
    if (isQtyInvalid) return
    if (!editMarkQtyValue || editMarkQtyValue.trim() === "") {
      toast.warning("Please enter a valid Mark Qty value")
      return
    }
    const newMarkQty = Number.parseFloat(editMarkQtyValue)
    if (isNaN(newMarkQty) || newMarkQty <= 0) {
      toast.warning("Please enter a valid positive number for Mark Qty")
      return
    }
    try {
      setSavingMarkQty(true)
      const updatedMarkWgt = calculateLiveMarkWgt()
      const newTotalMarkWeight = updatedMarkWgt * newMarkQty
      setSelectedFiltersDisplay((prev) => ({
        ...prev,
        markQty: newMarkQty,
        markWgt: updatedMarkWgt,
        totalMarkWeight: newTotalMarkWeight,
        remainingQty: newMarkQty,
      }))
      setFilteredData((prev) =>
        prev.map((row) => ({ ...row, markedQty: newMarkQty, totalMarkedWgt: newTotalMarkWeight })),
      )
      setTableData((prev) => prev.map((row) => ({ ...row, markedQty: newMarkQty, totalMarkedWgt: newTotalMarkWeight })))
      setEditingMarkQty(false)
      setEditMarkQtyValue("")
       
    } catch (e) {
      toast.error("Error updating Mark Qty: " + e.message)
    } finally {
      setSavingMarkQty(false)
    }
  }

  const handleCancelEditMarkQty = () => {
    setEditingMarkQty(false)
    setEditMarkQtyValue("")
  }

  const handleStageChange = (lineId, stage, checked) => {
    setFabricationStages((prev) => {
      const current = prev[lineId] || { cutting: false, fitUp: false, welding: false, finishing: false }
      const idx = FABRICATION_STAGES.indexOf(stage)
      const next = { ...current }
      if (checked) {
        for (let i = 0; i <= idx; i++) next[FABRICATION_STAGES[i]] = true
      } else {
        for (let i = idx; i < FABRICATION_STAGES.length; i++) next[FABRICATION_STAGES[i]] = false
      }
      const updated = { ...prev, [lineId]: next }
      savePersistedData(STORAGE_KEYS.FABRICATION_STAGES, updated)
      return updated
    })
  }

  const handleHeaderStageChange = (stage, checked) => {
    const idx = FABRICATION_STAGES.indexOf(stage)
    const nextAll = { ...selectAllStages }
    nextAll[stage] = checked
    if (checked) for (let i = 0; i <= idx; i++) nextAll[FABRICATION_STAGES[i]] = true
    else for (let i = idx; i < FABRICATION_STAGES.length; i++) nextAll[FABRICATION_STAGES[i]] = false
    setSelectAllStages(nextAll)
    setFabricationStages((prev) => {
      const updated = { ...prev }
      filteredData.forEach((row) => {
        const current = updated[row.lineId] || { cutting: false, fitUp: false, welding: false, finishing: false }
        const rowNext = { ...current }
        if (checked) for (let i = 0; i <= idx; i++) rowNext[FABRICATION_STAGES[i]] = true
        else for (let i = idx; i < FABRICATION_STAGES.length; i++) rowNext[FABRICATION_STAGES[i]] = false
        updated[row.lineId] = rowNext
      })
      savePersistedData(STORAGE_KEYS.FABRICATION_STAGES, updated)
      return updated
    })
  }
  const updateRemarks = (lineId, remarks) => {
    const newRemarks = { ...remarksValues, [lineId]: remarks }
    setRemarksValues(newRemarks)
    savePersistedData(STORAGE_KEYS.REMARKS, newRemarks)
  }
  const handleSaveChanges = async () => {
    try {
      setSaving(true);

      await new Promise((resolve) => setTimeout(resolve, 200));

      const editedRows = {};
      filteredData.forEach((row) => {
        editedRows[row.lineId] = {
          sessionCode: row.sessionCode,
          sessionName: row.sessionName,
          sessionWeight: row.sessionWeight,
          width: row.width,
          length: row.length,
          itemQty: row.itemQty,
          itemWeight: row.itemWeight,
          totalItemWeight: row.totalItemWeight,
        };
      });

      savePersistedData(STORAGE_KEYS.EDITED_ROWS, editedRows);
      savePersistedData(STORAGE_KEYS.ORIGINAL_VALUES, originalValues);

       
    } catch (e) {
      toast.error("Error saving changes: " + e.message);
    } finally {
      setSaving(false);
    }
  };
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
      const trimmed = assignRaNoValue.trim()
      setTableData((prev) => prev.map((r) => ({ ...r, raNo: trimmed })))
      setFilteredData((prev) => prev.map((r) => ({ ...r, raNo: trimmed })))
      setSelectedFiltersDisplay((prev) => ({ ...prev, raNo: trimmed }))
      localStorage.setItem(getStorageKey(STORAGE_KEYS.RA_NO), trimmed)
      setRaNoAssigned(true)
      setShowAssignRaNoInput(false)
      setAssignRaNoValue("")
      toast.success(`RA NO assigned: ${trimmed}. Click 'Submit' to save to database.`)
    } catch (e) {
      toast.error("Error assigning RA NO: " + e.message)
    } finally {
      setSavingAssignRaNo(false)
    }
  }

  const handleAssignRaNoCancel = () => {
    setShowAssignRaNoInput(false)
    setAssignRaNoValue("")
  }


  const shouldMoveToErection = (level) => level === "Erection";
const shouldMoveToAlignment = (level) => level === "Alignment" || level === "Painting";

  const handleFinishAllClick = async () => {
     if (!confirm(`Submit ${filteredData.length} items with RA No: ${selectedFiltersDisplay.raNo}?`)) return;

     if (!roleLoaded) {
      toast.warning("Checking permissions...");
      return;
    }
    if (!canSubmitFabrication) {
      setShowAccessPopup(true);
      return;
    }

    if (isQtyInvalid) return
    if (filteredData.length === 0) {
      toast.warning("No data to process")
      return
    }
    if (!raNoAssigned) {
      toast.warning("Please assign RA NO first before finishing all")
      return
    }
    setSavingFinishAll(true)
    try {
    // 1. Always save to fabrication_drawing_entry
    await updateFabricationDrawingEntries();

    // 2. Always save RA assignment details
    await saveRaNoAssignedDetailsAll();

    // 3. Decide where to move based on assignlevelmovetostage (from first row – all rows have same WO)
    const firstRow = filteredData[0];
    const workOrder = getWorkOrderFromRow(firstRow);
    const poMap = getPoMappingForRow(workOrder);
    const moveLevel = poMap.assignlevelmovetostage;

    if (shouldMoveToErection(moveLevel) ) {
      await handleDirectMoveToErection();
    } else if (shouldMoveToAlignment(moveLevel)) {
      await handleDirectMoveToAlignment();   // New function below
    }
    // else → only fabrication + ra details → perfect

    // Cleanup localStorage
    localStorage.setItem(getStorageKey(STORAGE_KEYS.SUBMITTED_FLAG), "1");
    [
      getStorageKey(STORAGE_KEYS.RA_NO),
      getStorageKey(STORAGE_KEYS.EDITED_ROWS),
      getStorageKey(STORAGE_KEYS.FABRICATION_STAGES),
      getStorageKey(STORAGE_KEYS.REMARKS),
      getStorageKey(STORAGE_KEYS.ORIGINAL_VALUES),
      getStorageKey(STORAGE_KEYS.SUB_AGENCY_DATA),
    ].forEach((k) => localStorage.removeItem(k));

    setShowSubmitToast(true);
    setTimeout(() => setShowSubmitToast(false), 2500);

     
  } catch (e) {
    toast.error("Submit failed: " + e.message);
  } finally {
    setSavingFinishAll(false);
  }
};




const updateFabricationDrawingEntries = async () => {
  try {
    const markQtyHeader = Number(selectedFiltersDisplay.markQty || 0);
    const markWgtSum = calculateLiveMarkWgt();
    const totalMarkedWgtHeader = markWgtSum * markQtyHeader;
    const rowCount = filteredData.length;
    const distributedTotalMarkedWgt = rowCount > 0 ? totalMarkedWgtHeader / rowCount : 0;

    const fabricationEntries = filteredData.map((row) => {
      const actualWorkOrder = getWorkOrderFromRow(row);
      const poMap = getPoMappingForRow(actualWorkOrder);

      return {
        id: fabricationEntryIds[row.lineId] || null,
        workOrder: actualWorkOrder || selectedWorkOrder.join(","),
        buildingName: selectedPlantLocation.join(","),
        drawingNo: row.drawingNo,
        markNo: row.markNo,
        raNo: selectedFiltersDisplay.raNo || "Not assigned",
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
        subAgencyWorkOrderNumber: selectedSubAgencyWorkOrder.length > 0 ? selectedSubAgencyWorkOrder.join(", ") : "Not assigned",

        createdBy: "system",
        lastUpdatedBy: "system",

        // THESE 5 WILL NOW SAVE CORRECTLY
        // sourcemodule: poMap.sourcemodule || null,
        assignlevelmovetostage: poMap.assignlevelmovetostage || null,
        targetLineId: poMap.targetLineId || null,
        targetlinenumber: poMap.targetlinenumber || null,
        // parentlineId: poMap.parentlineId || null,
         sourcemodule: serviceDescription || null,     // ←  
        parentlineId: poLineId || null,                

      };
    });

     console.log("Sending payload:", JSON.stringify(fabricationEntries, null, 2));
   const res = await api.post(`${API_NATURAL.API_FABRICATION_DATABASESEARCH}/createFabricationDrawingEntries/details`, fabricationEntries);

const result = res.data;
if (result.data && Array.isArray(result.data)) {
  const updatedIds = {};
  result.data.forEach((entry) => {
    if (entry.lineId && entry.id) updatedIds[entry.lineId] = entry.id;
  });
  setFabricationEntryIds((prev) => ({ ...prev, ...updatedIds }));
}

 
return result;
  } catch (e) {
    console.error("Error saving fabrication entries:", e);
    throw e;
  }
};

  const saveRaNoAssignedDetailsAll = async () => {
    try {
      const originalQty =
        baselineMarkQty != null ? Number(baselineMarkQty) : Number(selectedFiltersDisplay.markQty || 0)
      const updatedQty = Number(selectedFiltersDisplay.markQty || 0)
      const differenceQty = Math.max(originalQty - updatedQty, 0)

      const payload = filteredData.map((row) => ({
        workOrder: Array.isArray(selectedWorkOrder) ? selectedWorkOrder.join(",") : selectedWorkOrder,
        buildingName: Array.isArray(selectedPlantLocation) ? selectedPlantLocation.join(",") : selectedPlantLocation,
        orderId: row.orderId || null,
        drawingNo: row.drawingNo || "",
        markNo: row.markNo || "",
        raNo: selectedFiltersDisplay.raNo.trim(),
        lineId: row.lineId,
        drawingEntryId: row.lineId,
        originalMarkedQty: originalQty,
        updatedMarkedQty: updatedQty,
        differenceQty: differenceQty,
        diffDrawingMarkedQty: differenceQty,
        createdBy: "system",
        lastUpdatedBy: "system",
      }))

      const res = await api.post(`${API_NATURAL.API_FABRICATION_DATABASESEARCH}/saveRaNoAssignedDetailsAll/details`, payload);

return res.data;
    } catch (e) {
      console.warn("Warning: ra_no_assigned_detais_all persistence failed:", e)
    }
  }
 const handleDirectMoveToErection = async () => {
    try {
      const entriesToMove = [...filteredData]
      if (entriesToMove.length === 0) {
        toast.error("No entries to move")
        return
      }

      const markQtyHeader = Number(selectedFiltersDisplay.markQty || 0)
      if (markQtyHeader <= 0) {
        toast.error("Mark Quantity must be > 0")
        return
      }
      if (!selectedFiltersDisplay.raNo || selectedFiltersDisplay.raNo.trim() === "") {
        toast.error("RA No is required to move to erection")
        return
      }

      const erectionEntries = entriesToMove.map((item) => {
         const poMap = getPoMappingForRow(item.attribute1V || selectedWorkOrder[0])

        return {
          drawingNo: item.drawingNo?.trim() || "",
          markNo: item.markNo?.trim() || "",
          markedQty: markQtyHeader,
          totalMarkedWgt: calculateLiveMarkWgt() * markQtyHeader,
          sessionCode: item.sessionCode?.trim() || "",
          sessionName: item.sessionName?.trim() || "",
          sessionWeight: Number(item.sessionWeight) || 0,
          width: Number(item.width) || 0,
          length: Number(item.length) || 0,
          itemQty: Number(item.itemQty) || 0,
          itemWeight: Number(item.itemWeight) || 0,
          totalItemWeight: Number(item.totalItemWeight) || 0,
          orderId: item.orderId || item.attribute1N || null,
          raNo: selectedFiltersDisplay.raNo.trim(),
          tenantId: item.tenantId?.trim() || "DEFAULT_TENANT",
          createdBy: "system",
          lastUpdatedBy: "system",
          status: "erection",
          attribute1V: item.attribute1V?.trim() || null,
          attribute2V: item.attribute2V?.trim() || null,
          attribute3V: item.attribute3V?.trim() || null,
          attribute4V: item.attribute4V?.trim() || null,
          attribute1N: item.attribute1N || null,
          attribute2N: item.attribute2N || null,
          attribute3N: item.attribute3N || null,
          attribute4N: item.attribute4N || null,
          attribute5N: item.attribute5N || null,
          drawingWeight: Number(item.drawingWeight) || null,
          markWeight: Number(item.markWeight) || null,
          cuttingStage: fabricationStages[item.lineId]?.cutting ? "Y" : "N",
          fitUpStage: fabricationStages[item.lineId]?.fitUp ? "Y" : "N",
          weldingStage: fabricationStages[item.lineId]?.welding ? "Y" : "N",
          finishingStage: fabricationStages[item.lineId]?.finishing ? "Y" : "N",
          drawingEntryId: item.lineId,

          // === NEW FIELDS ADDED HERE TOO ===
          //  sourcemodule: poMap.sourcemodule,
      assignlevelmovetostage: poMap.assignlevelmovetostage,
      targetLineId: poMap.targetLineId,
      targetlinenumber: poMap.targetlinenumber,   // exact name
      // parentlineId: poMap.parentlineId,
      sourcemodule: serviceDescription || null,     // ←  
        parentlineId: poLineId || null,                
        }
      })

      const response = await api.post(
  `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/createBulkErectionDrawingEntriesByRaNo/details`,
  {
    raNo: selectedFiltersDisplay.raNo,
    entries: erectionEntries,
  }
);

toast.success(`${response.data.createdCount || 0} entries moved to Erection!`);
setShowMoveToast(true);
setTimeout(() => setShowMoveToast(false), 3000);
    } catch (e) {
      toast.error("Move to Erection failed: " + e.message)
      throw e
    }
  }



  //alignment storage
const handleDirectMoveToAlignment = async () => {
  try {
    const entriesToMove = [...filteredData];
    if (entriesToMove.length === 0) {
      toast.error("No entries to move");
      return;
    }

    const markQtyHeader = Number(selectedFiltersDisplay.markQty || 0);
    if (markQtyHeader <= 0) {
      toast.error("Mark Quantity must be > 0");
      return;
    }
    if (!selectedFiltersDisplay.raNo || selectedFiltersDisplay.raNo.trim() === "") {
      toast.error("RA No is required");
      return;
    }

    const totalMarkedWgtHeader = calculateLiveMarkWgt() * markQtyHeader;
    const rowCount = entriesToMove.length;
    const distributedTotalMarkedWgt = rowCount > 0 ? totalMarkedWgtHeader / rowCount : 0;

    // Determine target stage
    const firstRow = entriesToMove[0];
    const workOrder = getWorkOrderFromRow(firstRow);
    const poMap = getPoMappingForRow(workOrder);
    const moveToStage = poMap?.assignlevelmovetostage?.trim().toLowerCase();

    if (!moveToStage || !["alignment", "painting"].includes(moveToStage)) {
      toast.error(`Invalid assignlevelmovetostage: ${poMap?.assignlevelmovetostage || 'null'}. Cannot move.`);
      return;
    }

    const isPainting = moveToStage === "painting";
    const endpoint = isPainting
      ? `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/createPaintingDrawingEntry/details`
      : `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/createAlignmentDrawingEntry/details`;

    const successMessage = isPainting ? "moved to Painting!" : "moved to Alignment!";

    let successCount = 0;

    // 1. Save individual records
    for (const item of entriesToMove) {
      const poMapItem = getPoMappingForRow(item.attribute1V || selectedWorkOrder[0]);

      const payload = {
        drawingNo: item.drawingNo?.trim() || "",
        markNo: item.markNo?.trim() || "",
        markedQty: markQtyHeader,
        totalMarkedWgt: Number(distributedTotalMarkedWgt.toFixed(3)),

        sessionCode: item.sessionCode?.trim() || "",
        sessionName: item.sessionName?.trim() || "",
        sessionWeight: Number(item.sessionWeight) || 0,

        width: Number(item.width) || 0,
        length: Number(item.length) || 0,
        itemQty: Number(item.itemQty) || 0,
        itemWeight: Number(item.itemWeight) || 0,
        totalItemWeight: Number(item.totalItemWeight) || 0,

        raNo: selectedFiltersDisplay.raNo.trim(),
        orderId: item.orderId || null,

        attribute1V: item.attribute1V?.trim() || null,
        attribute2V: item.attribute2V?.trim() || null,
        attribute3V: item.attribute3V?.trim() || null,
        attribute4V: item.attribute4V?.trim() || null,
        attribute5V: item.attribute5V?.trim() || null,

        attribute1N: item.attribute1N || null,
        attribute2N: item.attribute2N || null,
        attribute3N: item.attribute3N || null,
        attribute4N: item.attribute4N || null,
        attribute5N: item.attribute5N || null,

        drawingWeight: Number(item.drawingWeight) || null,
        markWeight: Number(item.markWeight) || null,

        cuttingStage: fabricationStages[item.lineId]?.cutting ? "Y" : "N",
        fitUpStage: fabricationStages[item.lineId]?.fitUp ? "Y" : "N",
        weldingStage: fabricationStages[item.lineId]?.welding ? "Y" : "N",
        finishingStage: fabricationStages[item.lineId]?.finishing ? "Y" : "N",

        assignlevelmovetostage: poMapItem.assignlevelmovetostage || null,
        targetLineId: poMapItem.targetLineId || null,
        targetlinenumber: poMapItem.targetlinenumber || null,
        sourcemodule: serviceDescription || null,
        parentlineId: poLineId || null,

        subAgencyName: selectedSubAgencyName.length > 0 ? selectedSubAgencyName.join(", ") : null,
        subAgencyWorkOrderName: selectedSubAgencyWorkOrder.length > 0 ? selectedSubAgencyWorkOrder.join(", ") : null,

        tenantId: item.tenantId?.trim() || "DEFAULT",
        createdBy: "system",
        lastUpdatedBy: "system",

        status: isPainting ? "painting" : "alignment"
      };

     const response = await api.post(endpoint, payload);

successCount++;
    }

    toast.success(`${successCount}/${entriesToMove.length} items ${successMessage}`);

    // 2. Save SUMMARY rows (for BOTH Alignment & Painting)
    try {
      const groups = {};
      filteredData.forEach((row) => {
        const key = `${row.drawingNo}|${row.markNo}`;
        if (!groups[key]) groups[key] = [];
        groups[key].push(row);
      });

      const promises = Object.keys(groups).map(async (key) => {
        const groupRows = groups[key];
        const groupMarkWgt = groupRows.reduce(
          (sum, r) => sum + (Number.parseFloat(r.totalItemWeight) || 0),
          0
        );
        const groupMarkQty = Number.parseFloat(groupRows[0].markedQty) || 0;
        const groupTotal = groupMarkWgt * groupMarkQty;

        const groupDrawing = groupRows[0].drawingNo;
        const groupMark = groupRows[0].markNo;
        const groupProject = groupRows[0].attribute3V || null;
        const groupOrderId = groupRows[0].orderId || null;
        const groupWorkOrder = getWorkOrderFromRow(groupRows[0]);
        const groupBuilding =
          groupRows[0].attribute2V ||
          (selectedPlantLocation.length > 0 ? selectedPlantLocation[0] : null);

        const summaryEndpoint = isPainting
          ? `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/painting-assigned/paintingassignedrano/details`
          : `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/alignment-assigned-ra-no/alignmentassignedrano/details`;

        const dataModuleValue = isPainting ? "Painting" : "Alignment";

        const dto = {
          drawingNo: groupDrawing,
          markNo: groupMark,
          raNo: selectedFiltersDisplay.raNo.trim(),
          markWeight: Number(groupMarkWgt.toFixed(3)),
          markQty: groupMarkQty,
          totalMarkWeight: Number(groupTotal.toFixed(3)),
          originalMarkQty: groupMarkQty,
          remainingQty: groupMarkQty,
          assignedQty: 0,
          workOrder: groupWorkOrder,
          buildingName: groupBuilding,
          projectName: groupProject,
          subAgencyName:
            selectedSubAgencyName.length > 0 ? selectedSubAgencyName.join(", ") : null,
          subAgencyWorkOrder:
            selectedSubAgencyWorkOrder.length > 0 ? selectedSubAgencyWorkOrder.join(", ") : null,
          serviceDesc: serviceDescription || null,
          dataModule: dataModuleValue,
          orderId: groupOrderId,
        };

        console.log(`Sending ${dataModuleValue} summary DTO for ${key}:`, dto);

        const response = await api.post(summaryEndpoint, dto);

return response.data;
      });

      await Promise.all(promises);
      toast.success(`Successfully saved ${isPainting ? "Painting" : "Alignment"} Assigned RA summaries!`);
    } catch (summaryError) {
      console.error(`Error saving ${isPainting ? "Painting" : "Alignment"} RA summaries:`, summaryError);
      toast.error(`Failed to save ${isPainting ? "Painting" : "Alignment"} RA summaries: ${summaryError.message}`);
    }

    setShowMoveToast(true);
    setTimeout(() => setShowMoveToast(false), 4000);
  } catch (e) {
    console.error("Move to Alignment/Painting failed:", e);
    toast.error("Operation failed: " + e.message);
  }
};

  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [itemToDelete, setItemToDelete] = useState(null)

   const fetchUserRole = async () => {
  try {
    const token = localStorage.getItem("authToken") || localStorage.getItem("token");
    if (!token) {
      setRoleLoaded(true);
      return;
    }
    let parsedToken = token;
    if (token.startsWith('"')) parsedToken = JSON.parse(token);

    const res = await api.get(`${API_NATURAL.API_URL}/user/role`, {
      headers: { Authorization: `Bearer ${parsedToken}` },
    });

    const rawRole = res.data.role || "";
    const role = rawRole.toString().trim().toLowerCase().replace(/_/g, " ").replace(/\s+/g, " ");
    setUserRole(role || "read-only");
    const allowedRoles = ["admin", "super admin", "security admin"];
    const allowed = allowedRoles.includes(role);
    setCanSubmitFabrication(allowed);
  } catch (err) {
    console.error("Role fetch error:", err);
    setUserRole("");
    setCanSubmitFabrication(false);
  } finally {
    setRoleLoaded(true);
  }
};

  useEffect(() => {
    fetchUserRole();
  }, []);

  const handleDeleteClick = (lineId) => {
    setItemToDelete(lineId)
    setShowDeleteModal(true)
    document.body.classList.add("modal-open")
  }

  const handleDeleteConfirm = async () => {
    if (!itemToDelete) return
    try {
      setLoading(true)
      setShowDeleteModal(false)
      document.body.classList.remove("modal-open")
      const response = await api.delete(
        `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/deleteBitsDrawingEntry/details?lineId=${itemToDelete}`,
       
      )
      if (response) {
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

  const handleDeleteCancel = () => {
    setShowDeleteModal(false)
    setItemToDelete(null)
    document.body.classList.remove("modal-open")
  }
  const handleMarkNoSelection = (markNo) => {
    setSelectedMarkNosForErection((prev) =>
      prev.includes(markNo) ? prev.filter((m) => m !== markNo) : [...prev, markNo],
    )
  }

  const handleSaveToErection = async () => {
    if (selectedMarkNosForErection.length === 0) {
      toast.warning("Please select at least one Mark No.")
      return
    }
    try {
      setLoading(true)
      const entriesToMove = []
      for (const markNo of selectedMarkNosForErection) {
        const entries = tableData.filter((item) => item.markNo === markNo)
        entriesToMove.push(...entries)
      }
      if (entriesToMove.length === 0) {
        toast.error("No entries found for selected Mark Numbers")
        return
      }

      const markQtyHeader = Number(selectedFiltersDisplay.markQty || 0)
      if (markQtyHeader <= 0) {
        toast.error("Mark Quantity must be greater than 0")
        return
      }

      if (!selectedFiltersDisplay.raNo || selectedFiltersDisplay.raNo.trim() === "") {
        toast.error("RA No is required to move to erection")
        return
      }

      const erectionEntries = entriesToMove.map((item) => ({
        drawingNo: item.drawingNo?.trim() || "",
        markNo: item.markNo?.trim() || "",
        markedQty: markQtyHeader,
        totalMarkedWgt: calculateLiveMarkWgt() * markQtyHeader,
        sessionCode: item.sessionCode?.trim() || "",
        sessionName: item.sessionName?.trim() || "",
        sessionWeight: Number(item.sessionWeight) || 0,
        width: Number(item.width) || 0,
        length: Number(item.length) || 0,
        itemQty: Number(item.itemQty) || 0,
        itemWeight: Number(item.itemWeight) || 0,
        totalItemWeight: Number(item.totalItemWeight) || 0,
        orderId: item.orderId || item.attribute1N || null,
        raNo: selectedFiltersDisplay.raNo.trim(),
        tenantId: item.tenantId?.trim() || "DEFAULT_TENANT",
        createdBy: "system",
        lastUpdatedBy: "system",
        status: "erection",
        attribute1V: item.attribute1V?.trim() || null,
        attribute2V: item.attribute2V?.trim() || null,
        attribute3V: item.attribute3V?.trim() || null,
        attribute4V: item.attribute4V?.trim() || null,
        attribute1N: item.attribute1N || null,
        attribute2N: item.attribute2N || null,
        attribute3N: item.attribute3N || null,
        attribute4N: item.attribute4N || null,
        attribute5N: item.attribute5N || null,
        drawingWeight: Number(item.drawingWeight) || null,
        markWeight: Number(item.markWeight) || null,
        cuttingStage: fabricationStages[item.lineId]?.cutting ? "Y" : "N",
        fitUpStage: fabricationStages[item.lineId]?.fitUp ? "Y" : "N",
        weldingStage: fabricationStages[item.lineId]?.welding ? "Y" : "N",
        finishingStage: fabricationStages[item.lineId]?.finishing ? "Y" : "N",
        drawingEntryId: item.lineId,
      }))

      for (const entry of erectionEntries) {
        if (!entry.drawingNo || !entry.markNo) {
          toast.error("All entries must have Drawing No and Mark No")
          return
        }
      }

      console.log("Sending to endpoint:", {
        raNo: selectedFiltersDisplay.raNo,
        entries: erectionEntries,
      })

     const response = await api.post(
  `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/createBulkErectionDrawingEntriesByRaNo/details`,
  {
    raNo: selectedFiltersDisplay.raNo,
    entries: erectionEntries,
  }
);

const result = response.data;
console.log("Response from endpoint:", result);
setShowMoveToast(true);
setTimeout(() => setShowMoveToast(false), 3000);
const message = `${result.createdCount} entries created. Total processed: ${entriesToMove.length}`;
toast.success(message);
setShowMoveToErectionPopup(false);
setSelectedMarkNosForErection([]);

       
    } catch (e) {
      console.error("Error in handleSaveToErection:", e)
      toast.error("Error moving to Erection: " + e.message)
    } finally {
      setLoading(false)
    }
  }
  const handleKeyDown = (e, rowIndex, colIndex) => {
    const totalRows = filteredData.length
    const totalCols = EDITABLE_COLUMNS.length
    switch (e.key) {
      case "ArrowRight":
      case "Tab":
        e.preventDefault()
        {
          const nextCol = colIndex < totalCols - 1 ? colIndex + 1 : 0
          const nextRow = nextCol === 0 ? (rowIndex < totalRows - 1 ? rowIndex + 1 : 0) : rowIndex
          focusCell(nextRow, colIndex)
        }
        break
      case "ArrowLeft":
        e.preventDefault()
        {
          const prevCol = colIndex > 0 ? colIndex - 1 : totalCols - 1
          const prevRow = prevCol === totalCols - 1 ? (rowIndex > 0 ? rowIndex - 1 : totalRows - 1) : rowIndex
          focusCell(prevRow, colIndex)
        }
        break
      case "ArrowUp":
        e.preventDefault()
        {
          const upRow = rowIndex > 0 ? rowIndex - 1 : totalRows - 1
          focusCell(upRow, colIndex)
        }
        break
      case "ArrowDown":
        e.preventDefault()
        {
          const downRow = rowIndex < totalRows - 1 ? rowIndex + 1 : 0
          focusCell(downRow, colIndex)
        }
        break
      case "Enter":
        e.preventDefault()
        {
          const enterNextRow = rowIndex < totalRows - 1 ? rowIndex + 1 : 0
          focusCell(enterNextRow, colIndex)
        }
        break
    }
  }

  const focusCell = (rowIndex, colIndex) => {
    const cellKey = `${rowIndex}_${colIndex}`
    const inputRef = inputRefs.current[cellKey]
    if (inputRef) {
      inputRef.focus()
      setCurrentFocusedCell({ row: rowIndex, col: colIndex })
    }
  }

  const MultiSelectDropdown = ({ options, selectedValues, onChange, placeholder, disabled = false }) => {
    const [isOpen, setIsOpen] = useState(false)
    const toggle = () => {
      if (!disabled) setIsOpen((o) => !o)
    }
    const handleOptionClick = (option) => {
      const exists = selectedValues.includes(option)
      const next = exists ? selectedValues.filter((v) => v !== option) : [...selectedValues, option]
      onChange(next)
    }
    const handleSelectAll = () => {
      if (selectedValues.length === options.length) onChange([])
      else onChange([...options])
    }
    return (
      <div className="fab-multiselect-container" style={{ position: "relative" }}>
        <div
          className={`fab-dropdown-cheetah ${disabled ? "disabled" : ""}`}
          onClick={toggle}
          style={{
            cursor: disabled ? "not-allowed" : "pointer",
            backgroundColor: disabled ? "#f5f5f5" : "white",
            color: disabled ? "#999" : "inherit",
          }}
        >
          {selectedValues.length === 0
            ? placeholder
            : selectedValues.length === 1
              ? selectedValues[0]
              : `${selectedValues.length} selected`}
          <span style={{ float: "right" }}>▼</span>
        </div>
        {isOpen && !disabled && (
          <div className="fab-multiselect-dropdown">
            {options.length > 0 && (
              <div
                className="fab-multiselect-option"
                onClick={handleSelectAll}
                style={{
                  padding: "8px 12px",
                  cursor: "pointer",
                  borderBottom: "1px solid #eee",
                  fontWeight: "bold",
                  backgroundColor: selectedValues.length === options.length ? "#e8f5e8" : "#f8f9fa",
                  color: selectedValues.length === options.length ? "#2e7d32" : "#1976d2",
                }}
              >
                <input type="checkbox" checked={selectedValues.length === options.length} readOnly />
                <span style={{ marginLeft: 8 }}>
                  {selectedValues.length === options.length ? "✓ Deselect All" : "Select All"}
                </span>
              </div>
            )}
            {options.map((option, idx) => (
              <div
                key={idx}
                className="fab-multiselect-option"
                onClick={() => handleOptionClick(option)}
                style={{
                  padding: "8px 12px",
                  cursor: "pointer",
                  backgroundColor: selectedValues.includes(option) ? "#e3f2fd" : "white",
                  borderBottom: idx < options.length - 1 ? "1px solid #eee" : "none",
                }}
              >
                <input type="checkbox" checked={selectedValues.includes(option)} readOnly />
                <span style={{ marginLeft: 8 }}>{option}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }


  const SingleSelectDropdown = ({ options, selectedValue, onChange, placeholder, disabled = false }) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleOptionClick = (option) => {
    onChange(option === selectedValue ? "" : option);  
    setIsOpen(false);
  };

  return (
    <div className="fab-multiselect-container" style={{ position: "relative" }}>
      <div
        className={`fab-dropdown-cheetah ${disabled ? "disabled" : ""}`}
        onClick={() => !disabled && setIsOpen((o) => !o)}
        style={{
          cursor: disabled ? "not-allowed" : "pointer",
          backgroundColor: disabled ? "#f5f5f5" : "white",
          color: disabled ? "#999" : "inherit",
        }}
      >
        {selectedValue || placeholder}
        <span style={{ float: "right" }}>▼</span>
      </div>
      {isOpen && !disabled && (
        <div className="fab-multiselect-dropdown">
          {options.map((option, idx) => (
            <div
              key={idx}
              className="fab-multiselect-option"
              onClick={() => handleOptionClick(option)}
              style={{
                padding: "8px 12px",
                cursor: "pointer",
                backgroundColor: selectedValue === option ? "#e3f2fd" : "white",
                borderBottom: idx < options.length - 1 ? "1px solid #eee" : "none",
              }}
            >
              <span>{option}</span>
            </div>
          ))}
          {options.length === 0 && (
            <div style={{ padding: "8px 12px", color: "#2a4365", fontSize: "12px" }}>Fabrication for Selected BUilding Name & Drawing no associated Mark No is been Completed</div>
          )}
        </div>
      )}
    </div>
  );
};
  const SubAgencyDropdown = ({
    options,
    selectedValues,
    onChange,
    placeholder,
    disabled = false,
    searchValue,
    onSearchChange,
  }) => {
    const [isOpen, setIsOpen] = useState(false)
    const filteredOptions = options.filter((option) => option.toLowerCase().includes(searchValue.toLowerCase()))
    const handleOptionClick = (option) => {
      const next = selectedValues.includes(option)
        ? selectedValues.filter((i) => i !== option)
        : [...selectedValues, option]
      onChange(next)
      // Persist sub-agency selection when changes are made
      savePersistedData(STORAGE_KEYS.SUB_AGENCY_DATA, {
        subAgencyName: selectedSubAgencyName, // This needs to be correctly updated based on which dropdown is being used
        subAgencyWorkOrder: selectedSubAgencyWorkOrder, // This needs to be correctly updated based on which dropdown is being used
      })
    }
    const handleSelectAll = () => {
      if (selectedValues.length === filteredOptions.length) onChange([])
      else onChange([...filteredOptions])
    }
    return (
      <div className="fab-subagency-dropdown-container">
        <div
          className={`fab-subagency-dropdown-display ${disabled ? "disabled" : ""}`}
          onClick={() => !disabled && setIsOpen(!isOpen)}
        >
          {loadingSubAgency ? (
            <>
              <AiOutlineLoading3Quarters className="fab-spin-icon-polar" size={14} />
              <span>Loading...</span>
            </>
          ) : (
            <>
              {selectedValues.length === 0
                ? placeholder
                : selectedValues.length === 1
                  ? selectedValues[0]
                  : `${selectedValues.length} selected`}
              <span className="fab-dropdown-arrow">▼</span>
            </>
          )}
        </div>
        {isOpen && !disabled && (
          <div className="fab-subagency-dropdown-menu">
            <div className="fab-subagency-search-container">
              <FaSearch className="fab-search-icon" />
              <input
                type="text"
                placeholder="Search..."
                value={searchValue}
                onChange={(e) => onSearchChange(e.target.value)}
                className="fab-subagency-search-input"
                autoFocus
              />
            </div>
            {filteredOptions.length > 0 && (
              <div className="fab-subagency-option fab-select-all" onClick={handleSelectAll}>
                <input type="checkbox" checked={selectedValues.length === filteredOptions.length} readOnly />
                <span>{selectedValues.length === filteredOptions.length ? "✓ Deselect All" : "Select All"}</span>
              </div>
            )}
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option, index) => (
                <div
                  key={index}
                  className={`fab-subagency-option ${selectedValues.includes(option) ? "selected" : ""}`}
                  onClick={() => handleOptionClick(option)}
                >
                  <input type="checkbox" checked={selectedValues.includes(option)} readOnly />
                  <span>{option}</span>
                </div>
              ))
            ) : (
              <div className="fab-subagency-no-results">No results found</div>
            )}
          </div>
        )}
      </div>
    )
  }
  

  return (
    <div className="fab-container-mammoth">
      <div className="fab-header-elephant">
        <div className="fab-title-tiger">
          <h3>Search for Fabrication Details</h3>
        </div>
        <div className="fab-header-buttons" style={{ position: "relative" }}>
          {onClear && (
            <button
              className="fab-button-giraffe fab-clear-btn"
              onClick={onClear}
              style={{ background: "linear-gradient(135deg, #e53e3e 0%, #c53030 100%)", marginRight: "10px" }}
            >
              <span>Clear</span>
            </button>
          )}

          {showMoveToast && <div className="fab_toast_hyfi">Moved Successfully!</div>}

           <button
            className="fab-button-giraffe fab-finish-all-btn"
            onClick={handleFinishAllClick}
            disabled={
              isQtyInvalid ||
              savingFinishAll ||
              loading ||
              filteredData.length === 0 ||
              !raNoAssigned ||
              !roleLoaded ||
              !canSubmitFabrication
            }
            style={{
              background: roleLoaded && canSubmitFabrication
                ? "linear-gradient(135deg, #48bb78 0%, #38a169 100%)"
                : "#a0aec0",
              cursor: roleLoaded && canSubmitFabrication ? "pointer" : "not-allowed",
              opacity: roleLoaded ? (canSubmitFabrication ? 1 : 0.7) : 0.6,
            }}
            title={
              !roleLoaded ? "Loading permissions..."
              : !canSubmitFabrication ? "Access Restricted"
              : isQtyInvalid ? "Mark Qty exceeds allowed value" : undefined
            }
          >
            {savingFinishAll ? (
              <>
                <AiOutlineLoading3Quarters className="fab-spin-icon-polar" />
                <span>Submitting All...</span>
              </>
            ) : (
              <>
                <MdCheck />
                <span style={{ fontWeight: "bold" }}>Submit</span>
              </>
            )}
            {raNoAssigned && <span className="fab_assigned_hyfi">RA NO assigned</span>}
          </button>
          

          {/* Small success toast beside Submit */}
          {showSubmitToast && <div className="fab_sub_mit_toast_hyfi">Data submitted successfully ✅</div>}
          <button
            className="fab-button-giraffe fab-save-stages-btn"
            onClick={handleSaveChanges}
            disabled={saving || loading || filteredData.length === 0}
          >
            {saving ? (
              <>
                <AiOutlineLoading3Quarters className="fab-spin-icon-polar" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <MdSave />
                <span>Save Changes</span>
              </>
            )}
          </button>

          {showAssignRaNoInput ? (
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <input
                type="text"
                placeholder="Enter RA NO"
                value={assignRaNoValue}
                onChange={(e) => setAssignRaNoValue(e.target.value)}
                className="fab-dropdown-cheetah"
                style={{ width: "150px" }}
                disabled={savingAssignRaNo}
                autoFocus
              />
              <button
                onClick={handleAssignRaNoSave}
                disabled={savingAssignRaNo || !assignRaNoValue.trim()}
                className="fab-edit-save-button"
                title="Save RA NO"
              >
                {savingAssignRaNo ? (
                  <AiOutlineLoading3Quarters className="fab-spin-icon-polar" size={16} />
                ) : (
                  <MdCheck size={16} />
                )}
              </button>
              <button
                onClick={handleAssignRaNoCancel}
                disabled={savingAssignRaNo}
                className="fab-edit-cancel-button"
                title="Cancel"
              >
                <MdClose size={16} />
              </button>
            </div>
          ) : (
            searchPerformed && (
              <button
                className="fab-button-giraffe fab-assign-rano-btn"
                onClick={handleAssignRaNoClick}
                disabled={loading || filteredData.length === 0}
                style={{ background: "linear-gradient(135deg, #4299e1 0%, #3182ce 100%)" }}
              >
                <MdSave />
                <span>{raNoAssigned ? `RA NO: ${selectedFiltersDisplay.raNo}` : "Assign RA NO"}</span>
              </button>
            )
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="fab-filter-section-zebra">
        <div className="fab-filter-container-hippo">
          <div className="fab-filter-row-rhino">
            <MultiSelectDropdown
              options={workOrders}
              selectedValues={selectedWorkOrder}
              onChange={(val) => handleWorkOrderChange(val, false)}
              placeholder="Select Work Order(s)"
            />
            <MultiSelectDropdown
              options={plantLocations}
              selectedValues={selectedPlantLocation}
              onChange={handleBuildingNameChange}
              placeholder="Select Building Name(s)"
              disabled={selectedWorkOrder.length === 0}
            />
            <MultiSelectDropdown
              options={drawingNumbers}
              selectedValues={selectedDrawingNo}
              onChange={handleDrawingNoChange}
              placeholder="Select Drawing No(s)"
              disabled={selectedWorkOrder.length === 0 || selectedPlantLocation.length === 0}
            />
          <SingleSelectDropdown
  options={markNumbers}
  selectedValue={selectedMarkNo[0] || ""}
  onChange={(val) => setSelectedMarkNo(val ? [val] : [])}
  placeholder="Select Mark No"
  disabled={selectedWorkOrder.length === 0 || selectedPlantLocation.length === 0}  // ← fix
/>
            <button className="fab-search-button-leopard" onClick={handleSearch} disabled={loading}>
              <span>Search</span>
            </button>
          </div>
        </div>
      </div>

      {/* Selected Filters and Aggregates */}
      {searchPerformed &&
        (selectedFiltersDisplay.workOrder.length > 0 ||
          selectedFiltersDisplay.buildingName.length > 0 ||
          selectedFiltersDisplay.drawingNo.length > 0 ||
          selectedFiltersDisplay.markNo.length > 0) && (
          <div className="fab-selected-filters-section">
            <div className="fab-selected-filters-container">
              <h4>Selected Filters:</h4>
              <div className="fab-selected-filters-grid">
                {selectedFiltersDisplay.workOrder.length > 0 && (
                  <div className="fab-filter-item">
                    <span className="fab-filter-label">Work Order:</span>
                    <span className="fab-filter-value">
                      {selectedFiltersDisplay.workOrder.length === 1
                        ? selectedFiltersDisplay.workOrder[0]
                        : `${selectedFiltersDisplay.workOrder.length} selected`}
                    </span>
                  </div>
                )}
                {selectedFiltersDisplay.buildingName.length > 0 && (
                  <div className="fab-filter-item">
                    <span className="fab-filter-label">Building Name:</span>
                    <span className="fab-filter-value">
                      {selectedFiltersDisplay.buildingName.length === 1
                        ? selectedFiltersDisplay.buildingName[0]
                        : `${selectedFiltersDisplay.buildingName.length} selected`}
                    </span>
                  </div>
                )}
                {selectedFiltersDisplay.drawingNo.length > 0 && (
                  <div className="fab-filter-item">
                    <span className="fab-filter-label">Drawing No:</span>
                    <span className="fab-filter-value">
                      {selectedFiltersDisplay.drawingNo.length === 1
                        ? selectedFiltersDisplay.drawingNo[0]
                        : `${selectedFiltersDisplay.drawingNo.length} selected`}
                    </span>
                  </div>
                )}
                {selectedFiltersDisplay.markNo.length > 0 && (
                  <div className="fab-filter-item">
                    <span className="fab-filter-label">Mark No:</span>
                    <span className="fab-filter-value">
                      {selectedFiltersDisplay.markNo.length === 1
                        ? selectedFiltersDisplay.markNo[0]
                        : `${selectedFiltersDisplay.markNo.length} selected`}
                    </span>
                  </div>
                )}
                {filteredData.length > 0 && (
                  <>
                    <div className="fab-filter-item">
                      <span className="fab-filter-label">Mark Wgt:</span>
                      <span className="fab-filter-value">{formatNumber(selectedFiltersDisplay.markWgt)}</span>
                    </div>
                    <div className="fab-filter-item">
                      <span className="fab-filter-label">Mark Qty:</span>
                      <div className="fab-filter-value-with-edit">
                        {editingMarkQty ? (
                          <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                            <input
                              type="number"
                              value={editMarkQtyValue}
                              onChange={(e) => setEditMarkQtyValue(e.target.value)}
                              className="fab-edit-input-deer"
                              style={{
                                width: "80px",
                                fontSize: "12px",
                                padding: "4px 8px",
                                border: isQtyInvalid ? "2px solid #e53e3e" : "1px solid #ccc",
                                borderRadius: 4,
                              }}
                              aria-invalid={isQtyInvalid}
                              max={baselineMarkQty != null ? baselineMarkQty : undefined}
                              disabled={savingMarkQty}
                            />
                            <button
                              onClick={handleSaveMarkQty}
                              disabled={savingMarkQty || isQtyInvalid}
                              className="fab-action-button-elk fab-save-button-impala"
                              style={{
                                cursor: savingMarkQty || isQtyInvalid ? "not-allowed" : "pointer",
                              }}
                              title={isQtyInvalid ? "Mark Qty exceeds allowed value" : undefined}
                            >
                              {savingMarkQty ? <AiOutlineLoading3Quarters className="fab-spin-icon-polar" /> : "Save"}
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
                        ) : (
                          <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                            <span className="fab-filter-value">{formatNumber(selectedFiltersDisplay.markQty)}</span>
                            <button onClick={handleEditMarkQty} className="fab-edit-icon-button" title="Edit Mark Qty">
                              <MdEdit />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="fab-filter-item">
                      <span className="fab-filter-label">Total Mark Weight:</span>
                      <span className="fab-filter-value">{formatNumber(selectedFiltersDisplay.totalMarkWeight)}</span>
                    </div>
                    <div className="fab-filter-item">
                      <span className="fab-filter-label">RA NO:</span>
                      <span
                        className={`fab-filter-value ${selectedFiltersDisplay.raNo === "Not assigned yet" ? "fab-filter-value-unassigned" : ""}`}
                      >
                        {selectedFiltersDisplay.raNo}
                      </span>
                    </div>
                    <div className="fab-filter-item">
          <span className="fab-filter-label">Service Description:</span>
          <span className="fab-filter-value">
            {serviceDescription || "Not selected"}
          </span>
        </div>

        <div className="fab-filter-item">
  <span className="fab-filter-label">UOM:</span>
  <span className="fab-filter-value">{displayUom}</span>
</div>

<div className="fab-filter-item">
  <span className="fab-filter-label">Drawing Entry Flag:</span>
  <span className={`fab-filter-value ${displayDrawingEntryFlag === "Y" ? "fab-flag-y" : "fab-flag-other"}`}>
    {displayDrawingEntryFlag}
  </span>
</div>
        {/* <div className="fab-filter-item">
          <span className="fab-filter-label">PO Line ID (Parent):</span>
          <span className="fab-filter-value">
            {poLineId || "Not available"}
          </span>
        </div> */}
                    <SubAgencyDropdown
                      options={subAgencyNames}
                      selectedValues={selectedSubAgencyName}
                      onChange={(values) => {
                        setSelectedSubAgencyName(values)
                        savePersistedData(STORAGE_KEYS.SUB_AGENCY_DATA, {
                          subAgencyName: values,
                          subAgencyWorkOrder: selectedSubAgencyWorkOrder,
                        })
                      }}
                      placeholder="Select Sub Agency Name"
                      disabled={selectedWorkOrder.length === 0 || loadingSubAgency}
                      searchValue={subAgencyNameSearch}
                      onSearchChange={setSubAgencyNameSearch}
                    />
                    <SubAgencyDropdown
                      options={subAgencyWorkOrders}
                      selectedValues={selectedSubAgencyWorkOrder}
                      onChange={(values) => {
                        setSelectedSubAgencyWorkOrder(values)
                        savePersistedData(STORAGE_KEYS.SUB_AGENCY_DATA, {
                          subAgencyName: selectedSubAgencyName,
                          subAgencyWorkOrder: values,
                        })
                      }}
                      placeholder="Select Sub Agency Work Order"
                      disabled={selectedWorkOrder.length === 0 || loadingSubAgency}
                      searchValue={subAgencyWorkOrderSearch}
                      onSearchChange={setSubAgencyWorkOrderSearch}
                    />
                  </>
                )}
                  {searchPerformed && selectedDrawingNo.length > 0 && selectedMarkNo.length > 0 && (
  <div className="fab-selected-filters-section" style={{ marginTop: "15px" }}>
    <div className="fab-selected-filters-container">
      <h4 style={{ marginBottom: "10px", color: "#2d3748" }}>
        <FaFilePdf style={{ marginRight: "8px", color: "#e53e3e" }} />
        Attached Files
      </h4>
      <AttachedFilesProduction
        drawingNos={selectedDrawingNo}
        markNos={selectedMarkNo}
      />
      
    </div>
  </div>
)}
              </div>
            </div>
          </div>
        )}

      {/* Table */}
      <div className="fab-table-container-lynx">
        {loading && (
          <div className="fab-loading-overlay-panther">
            <div className="fab-loading-spinner-jaguar">
              <AiOutlineLoading3Quarters />
            </div>
            <div className="fab-loading-text-cougar">Loading...</div>
          </div>
        )}
        <div className="fab-table-wrapper-bear">
          <table className="fab-table-wolf">
            <thead>
              <tr>
                <th>Items #</th>
                <th>Item No</th>
                <th>Section Code</th>
                <th>Section Name</th>
                <th>Section Weight</th>
                <th>Width</th>
                <th>Length</th>
                <th>Item Qty</th>
                <th>Item Weight</th>
                <th>Total Item Weight</th>
                <th className="fab-process-header">
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <input
                      type="checkbox"
                      checked={selectAllStages.cutting}
                      onChange={(e) => handleHeaderStageChange("cutting", e.target.checked)}
                      style={{ marginRight: "5px", transform: "scale(0.8)" }}
                    />
                    Cutting
                  </div>
                </th>
                <th className="fab-process-header">
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <input
                      type="checkbox"
                      checked={selectAllStages.fitUp}
                      onChange={(e) => handleHeaderStageChange("fitUp", e.target.checked)}
                      style={{ marginRight: "5px", transform: "scale(0.8)" }}
                    />
                    Fit Up
                  </div>
                </th>
                <th className="fab-process-header">
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <input
                      type="checkbox"
                      checked={selectAllStages.welding}
                      onChange={(e) => handleHeaderStageChange("welding", e.target.checked)}
                      style={{ marginRight: "5px", transform: "scale(0.8)" }}
                    />
                    Welding
                  </div>
                </th>
                <th className="fab-process-header">
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <input
                      type="checkbox"
                      checked={selectAllStages.finishing}
                      onChange={(e) => handleHeaderStageChange("finishing", e.target.checked)}
                      style={{ marginRight: "5px", transform: "scale(0.8)" }}
                    />
                    Finishing
                  </div>
                </th>
                <th className="fab-process-header">Remarks</th>
                <th>Actions</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((row, index) => (
                <tr key={`row_${index}`} className="fab-table-row-fox">
                  <td>
                    <div className="fab-order-icon-rabbit">
                      <IoMdOpen />
                    </div>
                  </td>
                  <td>
                    <input
                      ref={(el) => (inputRefs.current[`${index}_0`] = el)}
                      type="text"
                      value={row.attribute1N || ""}
                      onChange={(e) => handleInputChange(row.lineId, "attribute1N", e.target.value)}
                      onKeyDown={(e) => handleKeyDown(e, index, 0)}
                      className="fab-edit-input-deer"
                    />
                  </td>
                  <td>
                    <div style={{ position: "relative" }}>
                      <div
                        ref={(el) => (inputRefs.current[`${index}_1`] = el)}
                        className="fab-section-code-dropdown"
                        onClick={() => {
                          setEditingRow(row.lineId)
                          setEditFormData({ ...editFormData, sectionCode: row.sessionCode })
                          setShowSectionCodeDropdown(!showSectionCodeDropdown)
                        }}
                        onKeyDown={(e) => handleKeyDown(e, index, 1)}
                        tabIndex={0}
                      >
                        <span>{row.sessionCode || "Select Code"}</span>
                        {showSectionCodeDropdown && editingRow === row.lineId ? <FaChevronUp /> : <FaChevronDown />}
                      </div>
                      {showSectionCodeDropdown && editingRow === row.lineId && (
                        <div className="fab-sec_code_drop">
                          <div style={{ padding: "8px" }}>
                            <input
                              type="text"
                              placeholder="Search section codes..."
                              value={sectionCodeSearch}
                              onChange={(e) => handleSectionCodeSearch(e.target.value)}
                              style={{
                                width: "100%",
                                padding: "4px 8px",
                                border: "1px solid " + (isQtyInvalid ? "#e53e3e" : "#ddd"),
                                borderRadius: "4px",
                                fontSize: "12px",
                              }}
                              autoFocus
                            />
                          </div>
                          <div style={{ maxHeight: "150px", overflowY: "auto" }}>
                            {filteredServiceCodes.map((service, idx) => (
                              <div
                                key={idx}
                                onClick={() => handleSectionCodeSelectForRow(service, row.lineId)}
                                style={{
                                  padding: "8px 12px",
                                  cursor: "pointer",
                                  borderBottom: "1px solid #eee",
                                  fontSize: "12px",
                                }}
                                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#f0f0f0")}
                                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "white")}
                              >
                                <div style={{ fontWeight: "bold" }}>{service.code}</div>
                                <div style={{ fontSize: "11px", color: "#666" }}>{service.name}</div>
                                <div style={{ fontSize: "10px", color: "#999" }}>Weight: {service.wgt}</div>
                              </div>
                            ))}
                            {filteredServiceCodes.length === 0 && (
                              <div style={{ padding: "12px", textAlign: "center", color: "#999", fontSize: "12px" }}>
                                No section codes found
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </td>
                  <td>
                    <input
                      ref={(el) => (inputRefs.current[`${index}_2`] = el)}
                      type="text"
                      value={row.sessionName || ""}
                      onChange={(e) => handleInputChange(row.lineId, "sessionName", e.target.value)}
                      onKeyDown={(e) => handleKeyDown(e, index, 2)}
                      className="fab-edit-input-deer"
                      readOnly
                      style={{ backgroundColor: "#f5f5f5" }}
                    />
                  </td>
                  <td>
                    <input
                      ref={(el) => (inputRefs.current[`${index}_3`] = el)}
                      type="number"
                      step="0.001"
                      value={row.sessionWeight || ""}
                      onChange={(e) => handleInputChange(row.lineId, "sessionWeight", e.target.value)}
                      onKeyDown={(e) => handleKeyDown(e, index, 3)}
                      className="fab-edit-input-deer"
                    />
                  </td>
                  <td>
                    <input
                      ref={(el) => (inputRefs.current[`${index}_4`] = el)}
                      type="number"
                      value={row.width || ""}
                      onChange={(e) => handleInputChange(row.lineId, "width", e.target.value)}
                      onKeyDown={(e) => handleKeyDown(e, index, 4)}
                      className="fab-edit-input-deer"
                    />
                  </td>
                  <td>
                    <input
                      ref={(el) => (inputRefs.current[`${index}_5`] = el)}
                      type="number"
                      value={row.length || ""}
                      onChange={(e) => handleInputChange(row.lineId, "length", e.target.value)}
                      onKeyDown={(e) => handleKeyDown(e, index, 5)}
                      className="fab-edit-input-deer"
                    />
                  </td>
                  <td>
                    <input
                      ref={(el) => (inputRefs.current[`${index}_6`] = el)}
                      type="number"
                      value={row.itemQty || ""}
                      onChange={(e) => handleInputChange(row.lineId, "itemQty", e.target.value)}
                      onKeyDown={(e) => handleKeyDown(e, index, 6)}
                      className="fab-edit-input-deer"
                    />
                  </td>
                  <td>
                    <input
                      ref={(el) => (inputRefs.current[`${index}_7`] = el)}
                      type="number"
                      step="0.001"
                      value={row.itemWeight || ""}
                      onChange={(e) => handleInputChange(row.lineId, "itemWeight", e.target.value)}
                      onKeyDown={(e) => handleKeyDown(e, index, 7)}
                      className="fab-edit-input-deer"
                      readOnly
                      style={{ backgroundColor: "#f5f5f5" }}
                    />
                  </td>
                  <td>
                    <input
                      ref={(el) => (inputRefs.current[`${index}_8`] = el)}
                      type="number"
                      step="0.001"
                      value={row.totalItemWeight || ""}
                      onChange={(e) => handleInputChange(row.lineId, "totalItemWeight", e.target.value)}
                      onKeyDown={(e) => handleKeyDown(e, index, 8)}
                      className="fab-edit-input-deer"
                      readOnly
                      style={{ backgroundColor: "#f5f5f5" }}
                    />
                  </td>
                  {FABRICATION_STAGES.map((stage) => (
                    <td key={`${row.lineId}_${stage}`} className="fab-process-cell">
                      <div className="fab-checkbox-container">
                        <input
                          type="checkbox"
                          id={`${row.lineId}_${stage}`}
                          checked={fabricationStages[row.lineId]?.[stage] || false}
                          onChange={(e) => handleStageChange(row.lineId, stage, e.target.checked)}
                          className="fab-process-checkbox"
                          style={{ transform: "scale(0.8)" }}
                          aria-label={`${STAGE_LABELS[stage]} for ${row.markNo || "item"}`}
                        />
                        <label
                          htmlFor={`${row.lineId}_${stage}`}
                          className="fab-checkbox-label"
                          title={`Mark ${STAGE_LABELS[stage]} as ${fabricationStages[row.lineId]?.[stage] ? "incomplete" : "complete"}`}
                        />
                      </div>
                    </td>
                  ))}
                  <td className="fab-process-cell">
                    <input
                      type="text"
                      placeholder="Enter the Remarks"
                      value={remarksValues[row.lineId] || ""}
                      onChange={(e) => updateRemarks(row.lineId, e.target.value)}
                      className="fab-edit-input-deer"
                      style={{ minWidth: "150px" }}
                    />
                  </td>
                  <td>
                    <div className="fab-actions-container-yak">
                      <button
                        onClick={() => handleDeleteClick(row.lineId)}
                        className="fab-action-button-elk fab-delete-button-bison"
                        title="Delete"
                      >
                        <MdDelete />
                      </button>
                    </div>
                  </td>
                  <td>
                    <span className="fab-status-badge-moose">Fabrication</span>
                  </td>
                </tr>
              ))}
              {filteredData.length > 0 && (
                <tr
                  className="fab-total-row"
                  style={{ backgroundColor: "#f8f9fa", fontWeight: "bold", borderTop: "2px solid #dee2e6" }}
                >
                  <td colSpan="9" style={{ textAlign: "right", padding: "12px", fontSize: "14px" }}>
                    <strong>Total:</strong>
                  </td>
                  <td style={{ padding: "12px", fontSize: "14px", color: "#2c5282" }}>
                    <strong>
                      {formatNumber(
                        filteredData.reduce((total, row) => total + Number.parseFloat(row.totalItemWeight || 0), 0),
                      )}
                    </strong>
                  </td>
                  <td colSpan="7"></td>
                </tr>
              )}
              {filteredData.length === 0 && !loading && (
                <tr className="fab-empty-row-camel">
                  <td colSpan="17">
                    <div className="fab-empty-state-llama">
                      <div className="fab-empty-text-alpaca">
                        {selectedDrawingNo.length > 0 || selectedMarkNo.length > 0
                          ? "No records found for the selected criteria."
                          : hasPersistedData && persistedRaNo
                            ? `Please search to load your previous work with RA NO: ${persistedRaNo}`
                            : "Please select Drawing No and/or Mark No and click Search to view records."}
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showMoveToErectionPopup && (
        <div className="fab-popup-overlay-shark">
          <div className="fab-popup-container-whale">
            <div className="fab-popup-header-dolphin">
              <h3>Mark No.</h3>
              <button onClick={() => setShowMoveToErectionPopup(false)} className="fab-popup-close-octopus">
                ✕
              </button>
            </div>
            <div className="fab-popup-content-squid">
              <div className="fab-multiselect-container-jellyfish">
                <div className="fab-multiselect-label-starfish">Select Mark No(s):</div>
                <div className="fab-multiselect-options-seahorse">
                  {availableMarkNosForErection.map((markNo, index) => (
                    <label key={`popup_mark_${index}`} className="fab-checkbox-label-crab">
                      <input
                        type="checkbox"
                        checked={selectedMarkNosForErection.includes(markNo)}
                        onChange={() => handleMarkNoSelection(markNo)}
                        className="fab-checkbox-input-lobster"
                      />
                      <span className="fab-checkbox-text-shrimp">{markNo}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
            <div className="fab-popup-actions-turtle">
              <button
                onClick={() => setShowMoveToErectionPopup(false)}
                className="fab-popup-button-seal fab-cancel-button-walrus"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveToErection}
                className="fab-popup-button-seal fab-save-button-penguin"
                disabled={loading || selectedMarkNosForErection.length === 0}
              >
                {loading ? (
                  <>
                    <AiOutlineLoading3Quarters className="fab-spin-icon-polar" />
                    <span>Moving...</span>
                  </>
                ) : (
                  <>
                    <MdSave />
                    <span>Finish All</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {showDeleteModal && (
        <div className="fab-popup-overlay-shark">
          <div className="fab-popup-container-whale">
            <div className="fab-popup-header-dolphin">
              <h3>Confirm Delete</h3>
              <button onClick={handleDeleteCancel} className="fab-popup-close-octopus">
                ✕
              </button>
            </div>
            <div className="fab-popup-content-squid">
              <div className="fab-multiselect-container-jellyfish">
                <div className="fab-multiselect-label-starfish">
                  Are you sure you want to delete this record? This action cannot be undone.
                </div>
              </div>
            </div>
            <div className="fab-popup-actions-turtle">
              <button onClick={handleDeleteCancel} className="fab-popup-button-seal fab-cancel-button-walrus">
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="fab-popup-button-seal fab-delete-button-penguin"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <AiOutlineLoading3Quarters className="fab-spin-icon-polar" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <MdDelete />
                    <span>Delete</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

       {showAccessPopup && (
        <div className="fabri-node1">
          <div className="fabri-node2">
            <h2 style={{ color: "#ef4444", marginBottom: "15px" }}>Access Restricted</h2>
            <p style={{ marginBottom: "25px", color: "#475569", fontSize: "15px" }}>
              Your role is <b>{userRole.toUpperCase()}</b>. <br />
              You don’t have permission to <b>submit fabrication entries</b>.
            </p>
            <button onClick={() => setShowAccessPopup(false)} className="fabri-node2">OK</button>
          </div>
        </div>
      )}
       
      
    </div>
  )
}

export default FabricationDatabasesearch;
 