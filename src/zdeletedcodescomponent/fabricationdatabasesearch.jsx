import { useState, useEffect, useRef } from "react"
import { IoMdOpen } from "react-icons/io"
import { AiOutlineLoading3Quarters } from "react-icons/ai"
import { MdSave, MdEdit, MdCheck, MdClose } from "react-icons/md"
import { FaChevronDown, FaChevronUp } from "react-icons/fa"
import { toast } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import "../Fabrication Design/FabricationDatabasesearch.css"
import API_NATURAL from "../config/api"

import {FABRICATION_STAGES,STORAGE_KEYS,formatNumber,getStorageKey,savePersistedData,keyFor,
    fetchDropdownData,fetchSubAgencyData,fetchServiceCodes,handleWorkOrderChangeApi,handleBuildingNameChangeApi,getBitsQtyMapFor,
    getRaQtyMapsFor,computeRemainingMap,updateFabricationDrawingEntries,saveRaNoAssignedDetailsAll,fetchUserRole,handleDeleteConfirmApi,} from "../zdeletedcodescomponent/usefabricatedapi"

import FabricationMoving from "../zdeletedcodescomponent/fabricationmoving"
import { handleDirectMoveToErection, handleSaveToErection } from "../zdeletedcodescomponent/erectionhandler"
import { MultiSelectDropdown, SubAgencyDropdown } from "../zdeletedcodescomponent/fabricationui"
import MoveToErectionPopup from "../zdeletedcodescomponent/movetoerection"
import DeleteModal from "../zdeletedcodescomponent/deletemodal"
import AccessPopup from "../zdeletedcodescomponent/accesspopup"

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
  const [userRole, setUserRole] = useState("")
  const [canSubmitFabrication, setCanSubmitFabrication] = useState(false)
  const [roleLoaded, setRoleLoaded] = useState(false)
  const [showAccessPopup, setShowAccessPopup] = useState(false)
  const inputRefs = useRef({})
  const [baselineMarkQty, setBaselineMarkQty] = useState(null)
  const [selectAllStages, setSelectAllStages] = useState({
    cutting: false,
    fitUp: false,
    welding: false,
    finishing: false,
  })
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [itemToDelete, setItemToDelete] = useState(null)

  // Use the FabricationMoving hook
  const fabricationMovingHandlers = FabricationMoving({
  filteredData, setFilteredData, setTableData, fabricationStages, setFabricationStages, remarksValues, setRemarksValues, selectedFiltersDisplay, setSelectedFiltersDisplay, editingMarkQty, setEditingMarkQty, editMarkQtyValue, setEditMarkQtyValue, savingMarkQty, setSavingMarkQty,
  baselineMarkQty, selectAllStages, setSelectAllStages, serviceCodes, filteredServiceCodes, setFilteredServiceCodes, showSectionCodeDropdown, setShowSectionCodeDropdown, editingRow, setEditingRow, editFormData, setEditFormData, sectionCodeSearch, setSectionCodeSearch, selectedWorkOrder,
  selectedPlantLocation, selectedDrawingNo, selectedMarkNo, loading,
    handleDeleteClick: (lineId) => {
      setItemToDelete(lineId)
      setShowDeleteModal(true)
      document.body.classList.add("modal-open")
    },
    inputRefs,
  })

  const {isQtyInvalid,calculateLiveMarkWgt,updateLiveCalculations,handleInputChange,
    handleEditMarkQty,handleSaveMarkQty,handleCancelEditMarkQty,handleStageChange,
    handleHeaderStageChange,updateRemarks,handleSectionCodeSearch,handleSectionCodeSelectForRow,handleKeyDown,} = fabricationMovingHandlers

  useEffect(() => {
    fetchDropdownData(setLoading, setWorkOrders)
    fetchServiceCodes(setServiceCodes, setFilteredServiceCodes)
    loadInitialPersistedData()
  }, [])

  useEffect(() => {
    if (selectedFilters.workOrder && !autoSelectedWorkOrder) {
      setAutoSelectedWorkOrder(true)
      fetchDropdownData(setLoading, setWorkOrders).then(() => {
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
      fetchSubAgencyData(
        selectedWorkOrder,
        setLoadingSubAgency,
        setSubAgencyNames,
        setSubAgencyWorkOrders,
        setSelectedSubAgencyName,
        setSelectedSubAgencyWorkOrder,
      )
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

  useEffect(() => {
    fetchUserRole(setUserRole, setCanSubmitFabrication, setRoleLoaded)
  }, [])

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

  const handleWorkOrderChange = async (workOrdersNext, isAutoSelected = false) => {
    setSelectedWorkOrder(workOrdersNext)
    setSelectedPlantLocation([])
    setSelectedDrawingNo([])
    setSelectedMarkNo([])
    setPlantLocations([])
    setDrawingNumbers([])
    setMarkNumbers([])
    if (workOrdersNext.length === 0) return
    await handleWorkOrderChangeApi(workOrdersNext, setPlantLocations, isAutoSelected)
  }

  const handleBuildingNameChange = async (buildingsNext) => {
    setSelectedPlantLocation(buildingsNext)
    setSelectedDrawingNo([])
    setSelectedMarkNo([])
    setDrawingNumbers([])
    setMarkNumbers([])
    if (selectedWorkOrder.length === 0 || buildingsNext.length === 0) return
    await handleBuildingNameChangeApi(
      selectedWorkOrder,
      buildingsNext,
      setDrawingNumbers,
      setMarkNumbers,
      setAvailableMarkNosForErection,
    )
  }

  const filterMarksWithZeroDifference = async (marks, drawingNos) => {
    if (!marks || marks.length === 0) return []
    try {
      const bitsMap = await getBitsQtyMapFor(drawingNos, marks, selectedWorkOrder, selectedPlantLocation)
      const maps = await getRaQtyMapsFor(drawingNos, marks, selectedWorkOrder)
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
      const markPromises = drawingNos.map((drawingNo) =>
        fetch(
          `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/searchBitsDrawingEntries/details?drawingNo=${encodeURIComponent(drawingNo)}&page=0&size=1000&sortBy=creationDate&sortDir=asc`,
        ),
      )
      const markResponses = await Promise.all(markPromises)
      const markData = await Promise.all(markResponses.map((r) => (r.ok ? r.json() : { content: [] })))

      const allMarkNumbers = []
      markData.forEach((result) => {
        const data = result.content || result || []
        data.forEach((item) => {
          if (
            drawingNos.includes(item.drawingNo) &&
            selectedWorkOrder.includes(item.attribute1V) &&
            selectedPlantLocation.includes(item.attribute2V) &&
            item.markNo &&
            item.markNo.trim() !== ""
          ) {
            allMarkNumbers.push(item.markNo)
          }
        })
      })
      let uniqueMarkNumbers = [...new Set(allMarkNumbers)]
      uniqueMarkNumbers = await filterMarksWithZeroDifference(uniqueMarkNumbers, drawingNos)
      setMarkNumbers(uniqueMarkNumbers || [])
    } catch {
      setMarkNumbers([])
    }
  }

  const loadPersistedData = () => {
    try {
      const raNoKey = getStorageKey(
        STORAGE_KEYS.RA_NO,
        selectedWorkOrder,
        selectedPlantLocation,
        selectedDrawingNo,
        selectedMarkNo,
      )
      const editedRowsKey = getStorageKey(
        STORAGE_KEYS.EDITED_ROWS,
        selectedWorkOrder,
        selectedPlantLocation,
        selectedDrawingNo,
        selectedMarkNo,
      )
      const stagesKey = getStorageKey(
        STORAGE_KEYS.FABRICATION_STAGES,
        selectedWorkOrder,
        selectedPlantLocation,
        selectedDrawingNo,
        selectedMarkNo,
      )
      const remarksKey = getStorageKey(
        STORAGE_KEYS.REMARKS,
        selectedWorkOrder,
        selectedPlantLocation,
        selectedDrawingNo,
        selectedMarkNo,
      )
      const originalValuesKey = getStorageKey(
        STORAGE_KEYS.ORIGINAL_VALUES,
        selectedWorkOrder,
        selectedPlantLocation,
        selectedDrawingNo,
        selectedMarkNo,
      )
      const subAgencyKey = getStorageKey(
        STORAGE_KEYS.SUB_AGENCY_DATA,
        selectedWorkOrder,
        selectedPlantLocation,
        selectedDrawingNo,
        selectedMarkNo,
      )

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

      const savedRemarks = localStorage.getItem(remarksKey)
      if (savedRemarks) {
        setRemarksValues(JSON.parse(savedRemarks))
      }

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

  const initializeFabricationStagesFromData = (lineId, row) => {
    const savedStages = localStorage.getItem(
      getStorageKey(
        STORAGE_KEYS.FABRICATION_STAGES,
        selectedWorkOrder,
        selectedPlantLocation,
        selectedDrawingNo,
        selectedMarkNo,
      ),
    )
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
      const lineIds = dataRows.map((r) => r.lineId)
      const promises = lineIds.map((lineId) =>
        fetch(`${API_NATURAL.API_FABRICATION_DATABASESEARCH}/getFabricationEntryByLineId/details?lineId=${lineId}`)
          .then((r) => (r.ok ? r.json() : { data: null }))
          .catch(() => ({ data: null })),
      )
      const results = await Promise.all(promises)
      const ids = {}
      const remarks = {}
      const markDataMap = {}
      let foundRaNo = "Not assigned yet"

      for (let i = 0; i < lineIds.length; i++) {
        const entry = results[i]?.data
        if (entry) {
          ids[lineIds[i]] = entry.id
          remarks[lineIds[i]] = entry.remarks || ""
          markDataMap[lineIds[i]] = {
            markedQty: entry.markedQty,
            markedWeight: entry.markedWeight,
            totalMarkedWeight: entry.totalMarkedWeight,
          }
          if (entry.raNo && entry.raNo.trim() !== "" && foundRaNo === "Not assigned yet") {
            foundRaNo = entry.raNo.trim()
          }
        }
      }

      setFabricationEntryIds(ids)
      setRemarksValues((prev) => ({ ...prev, ...remarks }))

      if (Object.keys(markDataMap).length > 0) {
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
      }

      const raKey = getStorageKey(
        STORAGE_KEYS.RA_NO,
        selectedWorkOrder,
        selectedPlantLocation,
        selectedDrawingNo,
        selectedMarkNo,
      )
      const persisted = localStorage.getItem(raKey)
      if (persisted && persisted !== "Not assigned yet") {
        setSelectedFiltersDisplay((prev) => ({ ...prev, raNo: persisted }))
        setRaNoAssigned(true)
      } else if (foundRaNo !== "Not assigned yet") {
        setSelectedFiltersDisplay((prev) => ({ ...prev, raNo: foundRaNo }))
        setRaNoAssigned(true)
        localStorage.setItem(raKey, foundRaNo)
      }

      await loadPersistedDataFromDatabaseMarkOnly()
    } catch (e) {
      console.error("Error loading fabrication data for mark values:", e)
    }
  }

  const loadPersistedDataFromDatabaseMarkOnly = async () => {
    if (selectedWorkOrder.length === 0 || selectedDrawingNo.length === 0 || selectedMarkNo.length === 0) return
    try {
      const params = new URLSearchParams()
      params.append("workOrder", selectedWorkOrder.join(","))
      params.append("drawingNo", selectedDrawingNo.join(","))
      params.append("markNo", selectedMarkNo.join(","))
      const response = await fetch(
        `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/getFabricationEntriesByMultipleFilters/details?${params.toString()}`,
      )
      if (response.ok) {
        const result = await response.json()
        if (result?.success && Array.isArray(result.data) && result.data.length > 0) {
          const firstEntry = result.data[0]
          if (firstEntry.raNo && firstEntry.raNo !== "Not assigned yet") {
            setPersistedRaNo(firstEntry.raNo)
            setSelectedFiltersDisplay((prev) => ({ ...prev, raNo: firstEntry.raNo }))
            setRaNoAssigned(true)
            const raNoKey = getStorageKey(
              STORAGE_KEYS.RA_NO,
              selectedWorkOrder,
              selectedPlantLocation,
              selectedDrawingNo,
              selectedMarkNo,
            )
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
          setRemarksValues(remarksMap)
        }
      }
    } catch {}
  }

  const loadRaNoAssignedDeltas = async (rows) => {
    try {
      const marks = Array.from(new Set(rows.map((r) => r.markNo).filter(Boolean)))
      const drawings = Array.from(new Set(rows.map((r) => r.drawingNo).filter(Boolean)))

      const bitsMap = await getBitsQtyMapFor(drawings, marks, selectedWorkOrder, selectedPlantLocation)
      const maps = await getRaQtyMapsFor(drawings, marks, selectedWorkOrder)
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
              fetch(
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
            fetch(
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
            fetch(
              `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/searchBitsDrawingEntries/details?${params.toString()}`,
            ),
          )
        })
      }
      const responses = await Promise.all(searchReqs)
      const results = await Promise.all(responses.map((r) => (r.ok ? r.json() : { content: [] })))
      const merged = results.flatMap((r) => r.content || r || [])
      const unique = merged.filter((item, idx, self) => idx === self.findIndex((t) => t.lineId === item.lineId))
      unique.sort((a, b) => Number(a.attribute1N || 0) - Number(b.attribute1N || 0))

      setTableData(unique)
      setFilteredData(unique)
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
      savePersistedData(
        STORAGE_KEYS.ORIGINAL_VALUES,
        originalValuesMap,
        selectedWorkOrder,
        selectedPlantLocation,
        selectedDrawingNo,
        selectedMarkNo,
      )
      const firstRowQty = Number.parseFloat(unique[0]?.markedQty || 0)
      const markWgt = unique.reduce((sum, row) => sum + Number.parseFloat(row.totalItemWeight || 0), 0)
      const totalMarkWeight = firstRowQty * markWgt
      const persistedRaNoKey = getStorageKey(
        STORAGE_KEYS.RA_NO,
        selectedWorkOrder,
        selectedPlantLocation,
        selectedDrawingNo,
        selectedMarkNo,
      )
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

      setBaselineMarkQty(firstRowQty)

      await loadExistingFabricationDataForMarkOnly(unique)
      const hasSubmittedFlag =
        localStorage.getItem(
          getStorageKey(
            STORAGE_KEYS.SUBMITTED_FLAG,
            selectedWorkOrder,
            selectedPlantLocation,
            selectedDrawingNo,
            selectedMarkNo,
          ),
        ) === "1"
      if (hasSubmittedFlag) {
        await loadRaNoAssignedDeltas(unique)
      }

      setSearchPerformed(true)
      setRaNoAssigned(ra !== "Not assigned yet")

      toast.success(`Found ${unique.length} records. All rows are now editable.`)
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

  const handleSaveChanges = async () => {
    try {
      setSaving(true)
      const editedRows = {}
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
        }
      })
      savePersistedData(
        STORAGE_KEYS.EDITED_ROWS,
        editedRows,
        selectedWorkOrder,
        selectedPlantLocation,
        selectedDrawingNo,
        selectedMarkNo,
      )
      savePersistedData(
        STORAGE_KEYS.ORIGINAL_VALUES,
        originalValues,
        selectedWorkOrder,
        selectedPlantLocation,
        selectedDrawingNo,
        selectedMarkNo,
      )
       
    } catch (e) {
      toast.error("Error saving changes: " + e.message)
    } finally {
      setSaving(false)
    }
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
      const trimmed = assignRaNoValue.trim()
      setTableData((prev) => prev.map((r) => ({ ...r, raNo: trimmed })))
      setFilteredData((prev) => prev.map((r) => ({ ...r, raNo: trimmed })))
      setSelectedFiltersDisplay((prev) => ({ ...prev, raNo: trimmed }))
      localStorage.setItem(
        getStorageKey(STORAGE_KEYS.RA_NO, selectedWorkOrder, selectedPlantLocation, selectedDrawingNo, selectedMarkNo),
        trimmed,
      )
      setRaNoAssigned(true)
      setShowAssignRaNoInput(false)
      setAssignRaNoValue("")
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

  const handleFinishAllClick = async () => {
    if (!roleLoaded) {
      toast.warning("Checking permissions...")
      return
    }
    if (!canSubmitFabrication) {
      setShowAccessPopup(true)
      return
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
      await updateFabricationDrawingEntries(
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
      )
      await saveRaNoAssignedDetailsAll(
        filteredData,
        selectedWorkOrder,
        selectedPlantLocation,
        selectedFiltersDisplay,
        baselineMarkQty,
      )
      await handleDirectMoveToErection(
        filteredData,
        selectedFiltersDisplay,
        fabricationStages,
        calculateLiveMarkWgt,
        setShowMoveToast,
        setShowMoveToErectionPopup,
        setSelectedMarkNosForErection,
      )
      localStorage.setItem(
        getStorageKey(
          STORAGE_KEYS.SUBMITTED_FLAG,
          selectedWorkOrder,
          selectedPlantLocation,
          selectedDrawingNo,
          selectedMarkNo,
        ),
        "1",
      )
      ;[
        getStorageKey(STORAGE_KEYS.RA_NO, selectedWorkOrder, selectedPlantLocation, selectedDrawingNo, selectedMarkNo),
        getStorageKey(
          STORAGE_KEYS.EDITED_ROWS,
          selectedWorkOrder,
          selectedPlantLocation,
          selectedDrawingNo,
          selectedMarkNo,
        ),
        getStorageKey(
          STORAGE_KEYS.FABRICATION_STAGES,
          selectedWorkOrder,
          selectedPlantLocation,
          selectedDrawingNo,
          selectedMarkNo,
        ),
        getStorageKey(
          STORAGE_KEYS.REMARKS,
          selectedWorkOrder,
          selectedPlantLocation,
          selectedDrawingNo,
          selectedMarkNo,
        ),
        getStorageKey(
          STORAGE_KEYS.ORIGINAL_VALUES,
          selectedWorkOrder,
          selectedPlantLocation,
          selectedDrawingNo,
          selectedMarkNo,
        ),
        getStorageKey(
          STORAGE_KEYS.SUB_AGENCY_DATA,
          selectedWorkOrder,
          selectedPlantLocation,
          selectedDrawingNo,
          selectedMarkNo,
        ),
      ].forEach((k) => {
        try {
          localStorage.removeItem(k)
        } catch {}
      })
      setShowSubmitToast(true)
      setTimeout(() => setShowSubmitToast(false), 2500)

      toast.success("Successfully stored in database and moved to erection!")
    } catch (e) {
      toast.error("Error in Finish All process: " + e.message)
    } finally {
      setSavingFinishAll(false)
    }
  }

  const handleDeleteClick = (lineId) => {
    setItemToDelete(lineId)
    setShowDeleteModal(true)
    document.body.classList.add("modal-open")
  }

  const handleDeleteConfirm = async () => {
    await handleDeleteConfirmApi(itemToDelete, setLoading, setShowDeleteModal, handleSearch, setItemToDelete)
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

  const handleSaveToErectionClick = async () => {
    await handleSaveToErection(
      selectedMarkNosForErection,
      tableData,
      selectedFiltersDisplay,
      fabricationStages,
      calculateLiveMarkWgt,
      setLoading,
      setShowMoveToast,
      setShowMoveToErectionPopup,
      setSelectedMarkNosForErection,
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
              background:
                roleLoaded && canSubmitFabrication ? "linear-gradient(135deg, #48bb78 0%, #38a169 100%)" : "#a0aec0",
              cursor: roleLoaded && canSubmitFabrication ? "pointer" : "not-allowed",
              opacity: roleLoaded ? (canSubmitFabrication ? 1 : 0.7) : 0.6,
            }}
            title={
              !roleLoaded
                ? "Loading permissions..."
                : !canSubmitFabrication
                  ? "Access Restricted"
                  : isQtyInvalid
                    ? "Mark Qty exceeds allowed value"
                    : undefined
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
            <MultiSelectDropdown
              options={markNumbers}
              selectedValues={selectedMarkNo}
              onChange={setSelectedMarkNo}
              placeholder="Select Mark No(s)"
              disabled={selectedWorkOrder.length === 0 || selectedPlantLocation.length === 0}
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
                    <SubAgencyDropdown
                      options={subAgencyNames}
                      selectedValues={selectedSubAgencyName}
                      onChange={(values) => {
                        setSelectedSubAgencyName(values)
                        savePersistedData(
                          STORAGE_KEYS.SUB_AGENCY_DATA,
                          {
                            subAgencyName: values,
                            subAgencyWorkOrder: selectedSubAgencyWorkOrder,
                          },
                          selectedWorkOrder,
                          selectedPlantLocation,
                          selectedDrawingNo,
                          selectedMarkNo,
                        )
                      }}
                      placeholder="Select Sub Agency Name"
                      disabled={selectedWorkOrder.length === 0 || loadingSubAgency}
                      searchValue={subAgencyNameSearch}
                      onSearchChange={setSubAgencyNameSearch}
                      loadingSubAgency={loadingSubAgency}
                      savePersistedData={savePersistedData}
                      STORAGE_KEYS={STORAGE_KEYS}
                      selectedSubAgencyName={selectedSubAgencyName}
                      selectedSubAgencyWorkOrder={selectedSubAgencyWorkOrder}
                      selectedWorkOrder={selectedWorkOrder}
                      selectedPlantLocation={selectedPlantLocation}
                      selectedDrawingNo={selectedDrawingNo}
                      selectedMarkNo={selectedMarkNo}
                    />
                    <SubAgencyDropdown
                      options={subAgencyWorkOrders}
                      selectedValues={selectedSubAgencyWorkOrder}
                      onChange={(values) => {
                        setSelectedSubAgencyWorkOrder(values)
                        savePersistedData(
                          STORAGE_KEYS.SUB_AGENCY_DATA,
                          {
                            subAgencyName: selectedSubAgencyName,
                            subAgencyWorkOrder: values,
                          },
                          selectedWorkOrder,
                          selectedPlantLocation,
                          selectedDrawingNo,
                          selectedMarkNo,
                        )
                      }}
                      placeholder="Select Sub Agency Work Order"
                      disabled={selectedWorkOrder.length === 0 || loadingSubAgency}
                      searchValue={subAgencyWorkOrderSearch}
                      onSearchChange={setSubAgencyWorkOrderSearch}
                      loadingSubAgency={loadingSubAgency}
                      savePersistedData={savePersistedData}
                      STORAGE_KEYS={STORAGE_KEYS}
                      selectedSubAgencyName={selectedSubAgencyName}
                      selectedSubAgencyWorkOrder={selectedSubAgencyWorkOrder}
                      selectedWorkOrder={selectedWorkOrder}
                      selectedPlantLocation={selectedPlantLocation}
                      selectedDrawingNo={selectedDrawingNo}
                      selectedMarkNo={selectedMarkNo}
                    />
                  </>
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
                                border: isQtyInvalid ? "2px solid #e53e3e" : "1px solid #ddd",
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
                          className="fab-checkbox-input"
                        />
                        <label htmlFor={`${row.lineId}_${stage}`} className="fab-checkbox-label"></label>
                      </div>
                    </td>
                  ))}
                  <td>
                    <input
                      type="text"
                      placeholder="Remarks"
                      value={remarksValues[row.lineId] || ""}
                      onChange={(e) => updateRemarks(row.lineId, e.target.value)}
                      className="fab-remarks-input"
                    />
                  </td>
                  <td>
                    <button className="fab-delete-button" onClick={() => handleDeleteClick(row.lineId)} title="Delete">
                      <span>🗑️</span>
                    </button>
                  </td>
                  <td>
                    <span
                      className={`fab-status-badge ${
                        fabricationStages[row.lineId]?.finishing ? "fab-status-complete" : "fab-status-pending"
                      }`}
                    >
                      {fabricationStages[row.lineId]?.finishing ? "Complete" : "Pending"}
                    </span>
                  </td>
                </tr>
              ))}
              {filteredData.length === 0 && !loading && (
                <tr>
                  <td colSpan={17} className="fab-no-data-cell">
                    {searchPerformed
                      ? "No records found matching the selected criteria."
                      : "Please select filters and click Search to view data."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Move to Erection Popup */}
      <MoveToErectionPopup
        showMoveToErectionPopup={showMoveToErectionPopup}
        setShowMoveToErectionPopup={setShowMoveToErectionPopup}
        availableMarkNosForErection={availableMarkNosForErection}
        selectedMarkNosForErection={selectedMarkNosForErection}
        handleMarkNoSelection={handleMarkNoSelection}
        handleSaveToErection={handleSaveToErectionClick}
        loading={loading}
      />

      {/* Delete Modal */}
      <DeleteModal
        showDeleteModal={showDeleteModal}
        handleDeleteCancel={handleDeleteCancel}
        handleDeleteConfirm={handleDeleteConfirm}
        loading={loading}
      />

      {/* Access Popup */}
      <AccessPopup showAccessPopup={showAccessPopup} setShowAccessPopup={setShowAccessPopup} userRole={userRole} />
    </div>
  )
}

export default FabricationDatabasesearch;










