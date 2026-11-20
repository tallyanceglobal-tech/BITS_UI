import React, { useState, useEffect, useRef } from "react";
import { IoMdOpen } from "react-icons/io";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { MdSave, MdEdit, MdDelete, MdCheck, MdClose } from "react-icons/md";
import { FaChevronDown, FaChevronUp, FaSearch } from "react-icons/fa";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../Fabrication Design/FabricationDatabasesearch.css";
import API_NATURAL from "../config/api";

const FabricationDatabasesearchProd = ({ onClear, selectedFilters = {} }) => {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [tableData, setTableData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [drawingNumbers, setDrawingNumbers] = useState([]);
  const [markNumbers, setMarkNumbers] = useState([]);
  const [workOrders, setWorkOrders] = useState([]);
  const [plantLocations, setPlantLocations] = useState([]);
  const [selectedDrawingNo, setSelectedDrawingNo] = useState(selectedFilters.drawingNo || []);
  const [selectedMarkNo, setSelectedMarkNo] = useState(selectedFilters.markNo || []);
  const [selectedWorkOrder, setSelectedWorkOrder] = useState(selectedFilters.workOrder ? [selectedFilters.workOrder] : []);
  const [selectedPlantLocation, setSelectedPlantLocation] = useState(selectedFilters.plantLocation || []);
  const [filterRaNo, setFilterRaNo] = useState("");
  const [savingFilterRaNo, setSavingFilterRaNo] = useState(false);
  const [subAgencyNames, setSubAgencyNames] = useState([]);
  const [subAgencyWorkOrders, setSubAgencyWorkOrders] = useState([]);
  const [selectedSubAgencyName, setSelectedSubAgencyName] = useState([]);
  const [selectedSubAgencyWorkOrder, setSelectedSubAgencyWorkOrder] = useState([]);
  const [loadingSubAgency, setLoadingSubAgency] = useState(false);
  const [showSubAgencyNameDropdown, setShowSubAgencyNameDropdown] = useState(false);
  const [showSubAgencyWorkOrderDropdown, setShowSubAgencyWorkOrderDropdown] = useState(false);
  const [subAgencyNameSearch, setSubAgencyNameSearch] = useState("");
  const [subAgencyWorkOrderSearch, setSubAgencyWorkOrderSearch] = useState("");
  const [selectedFiltersDisplay, setSelectedFiltersDisplay] = useState({
    workOrder: selectedFilters.workOrder ? [selectedFilters.workOrder] : [],
    buildingName: selectedFilters.plantLocation || [],
    drawingNo: selectedFilters.drawingNo || [],
    markNo: selectedFilters.markNo || [],
    totalMarkWeight: 0,
    markWgt: 0,
    markQty: 0,
    raNo: "Not assigned yet",
    subAgencyName: "",
    subAgencyWorkOrderName: "",
  });
  const [editingMarkQty, setEditingMarkQty] = useState(false);
  const [editMarkQtyValue, setEditMarkQtyValue] = useState("");
  const [savingMarkQty, setSavingMarkQty] = useState(false);
  const [raNoValues, setRaNoValues] = useState({});
  const [savingRaNo, setSavingRaNo] = useState({});
  const [remarksValues, setRemarksValues] = useState({});
  const [originalValues, setOriginalValues] = useState({});
  const [showMoveToErectionPopup, setShowMoveToErectionPopup] = useState(false);
  const [selectedMarkNosForErection, setSelectedMarkNosForErection] = useState([]);
  const [availableMarkNosForErection, setAvailableMarkNosForErection] = useState([]);
  const [editingRow, setEditingRow] = useState(null);
  const [editFormData, setEditFormData] = useState({});
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [fabricationStages, setFabricationStages] = useState({});
  const [searchPerformed, setSearchPerformed] = useState(false);
  const [savingFinishAll, setSavingFinishAll] = useState(false);
  const [showAssignRaNoInput, setShowAssignRaNoInput] = useState(false);
  const [assignRaNoValue, setAssignRaNoValue] = useState("");
  const [savingAssignRaNo, setSavingAssignRaNo] = useState(false);
  const [raNoAssigned, setRaNoAssigned] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [fabricationEntryIds, setFabricationEntryIds] = useState({});
  const [serviceCodes, setServiceCodes] = useState([]);
  const [showSectionCodeDropdown, setShowSectionCodeDropdown] = useState(false);
  const [sectionCodeSearch, setSectionCodeSearch] = useState("");
  const [filteredServiceCodes, setFilteredServiceCodes] = useState([]);
  const inputRefs = useRef({});
  const [currentFocusedCell, setCurrentFocusedCell] = useState({ row: -1, col: -1 });
  const [persistedRaNo, setPersistedRaNo] = useState("");
  const [persistedEditedRows, setPersistedEditedRows] = useState({});
  const [hasPersistedData, setHasPersistedData] = useState(false);
  const [autoSelectedWorkOrder, setAutoSelectedWorkOrder] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectAllStages, setSelectAllStages] = useState({
    cutting: false,
    fitUp: false,
    welding: false,
    finishing: false,
  });

  const FABRICATION_STAGES = ["cutting", "fitUp", "welding", "finishing"];
  const STORAGE_KEYS = {
    RA_NO: "fabrication_assigned_ra_no",
    EDITED_ROWS: "fabrication_edited_rows",
    FABRICATION_STAGES: "fabrication_stages",
    REMARKS: "fabrication_remarks",
    ORIGINAL_VALUES: "fabrication_original_values",
    SEARCH_CRITERIA: "fabrication_search_criteria",
    SUB_AGENCY_DATA: "fabrication_sub_agency_data",
  };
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
  ];

  const getStorageKey = (baseKey) => {
    const criteria = `${selectedWorkOrder.join(",")}_${selectedPlantLocation.join(",")}_${selectedDrawingNo.join(",")}_${selectedMarkNo.join(",")}`;
    return `${baseKey}_${criteria}`;
  };

  // Enhanced auto-selection and auto-search
  useEffect(() => {
    if (selectedFilters.workOrder && !autoSelectedWorkOrder) {
      console.log("🔄 Auto-selecting filters from external component:", selectedFilters);
      setAutoSelectedWorkOrder(true);
      fetchDropdownData().then(() => {
        handleWorkOrderChange([selectedFilters.workOrder], true).then(() => {
          if (selectedFilters.plantLocation) {
            setSelectedPlantLocation([selectedFilters.plantLocation]);
            setSelectedFiltersDisplay((prev) => ({
              ...prev,
              buildingName: [selectedFilters.plantLocation],
            }));
          }
          if (selectedFilters.drawingNo && selectedFilters.markNo) {
            handleDrawingNoChange(selectedFilters.drawingNo).then(() => {
              setSelectedMarkNo(selectedFilters.markNo);
              setSelectedFiltersDisplay((prev) => ({
                ...prev,
                drawingNo: selectedFilters.drawingNo,
                markNo: selectedFilters.markNo,
              }));
              // Trigger auto-search after all filters are set
              handleSearch();
            });
          }
        });
      });
    }
  }, [selectedFilters, autoSelectedWorkOrder]);

  // Load persisted data and service codes
  useEffect(() => {
    if (searchPerformed && selectedWorkOrder.length > 0) {
      loadPersistedData();
    }
  }, [searchPerformed, selectedWorkOrder, selectedPlantLocation, selectedDrawingNo, selectedMarkNo]);

  useEffect(() => {
    fetchServiceCodes();
  }, []);

  // Update calculations
  useEffect(() => {
    if (editingMarkQty && editMarkQtyValue) {
      const newMarkQty = Number.parseFloat(editMarkQtyValue) || 0;
      const markWgt = calculateLiveMarkWgt();
      const newTotalMarkWeight = markWgt * newMarkQty;
      setSelectedFiltersDisplay((prev) => ({
        ...prev,
        markQty: newMarkQty,
        totalMarkWeight: newTotalMarkWeight,
      }));
    }
  }, [editMarkQtyValue, filteredData, editFormData]);

  useEffect(() => {
    if (searchPerformed && filteredData.length > 0) {
      updateLiveCalculations();
    }
  }, [filteredData, editFormData, searchPerformed]);

  useEffect(() => {
    if (selectedWorkOrder.length > 0) {
      fetchSubAgencyData();
    } else {
      setSubAgencyNames([]);
      setSubAgencyWorkOrders([]);
      setSelectedSubAgencyName([]);
      setSelectedSubAgencyWorkOrder([]);
    }
  }, [selectedWorkOrder]);

  const loadInitialPersistedData = () => {
    try {
      const allKeys = Object.keys(localStorage);
      const fabricationKeys = allKeys.filter((key) => key.includes("fabrication_"));
      if (fabricationKeys.length > 0) {
        let latestRaNo = "";
        let latestEditedRows = {};
        fabricationKeys.forEach((key) => {
          if (key.includes("fabrication_assigned_ra_no")) {
            const raNo = localStorage.getItem(key);
            if (raNo && raNo !== "Not assigned yet") {
              latestRaNo = raNo;
            }
          }
          if (key.includes("fabrication_edited_rows")) {
            const editedRows = localStorage.getItem(key);
            if (editedRows) {
              latestEditedRows = JSON.parse(editedRows);
            }
          }
        });
        if (latestRaNo || Object.keys(latestEditedRows).length > 0) {
          setPersistedRaNo(latestRaNo);
          setPersistedEditedRows(latestEditedRows);
          setHasPersistedData(true);
        }
      }
    } catch (error) {
      console.error("Error loading initial persisted data:", error);
    }
  };

  const calculateLiveMarkWgt = () => {
    let totalItemWeightSum = 0;
    filteredData.forEach((row) => {
      if (editingRow === row.lineId && editFormData.totalItemWeight) {
        totalItemWeightSum += Number.parseFloat(editFormData.totalItemWeight) || 0;
      } else {
        totalItemWeightSum += Number.parseFloat(row.totalItemWeight) || 0;
      }
    });
    return totalItemWeightSum;
  };

  const updateLiveCalculations = () => {
    const markWgt = calculateLiveMarkWgt();
    const markQty = selectedFiltersDisplay.markQty || 0;
    const totalMarkWeight = markWgt * markQty;
    setSelectedFiltersDisplay((prev) => ({
      ...prev,
      markWgt: markWgt,
      totalMarkWeight: totalMarkWeight,
    }));
  };

  const fetchSubAgencyData = async () => {
    if (selectedWorkOrder.length === 0) return;
    try {
      setLoadingSubAgency(true);
      const allSubAgencyNames = new Set();
      const allSubAgencyWorkOrders = new Set();
      for (const workOrder of selectedWorkOrder) {
        const response = await fetch(
          `${API_NATURAL.API_FABRICATION_DATABASESEARCH.replace("/fabricationDatabasesearch", "")}/workOrderOut/getSubAgencyDetails?referenceWorkOrder=${encodeURIComponent(workOrder)}`
        );
        if (response.ok) {
          const data = await response.json();
          if (data.subAgencyName && data.subAgencyName.trim()) {
            allSubAgencyNames.add(data.subAgencyName.trim());
          }
          if (data.subAgencyWorkOrderName && data.subAgencyWorkOrderName.trim()) {
            allSubAgencyWorkOrders.add(data.subAgencyWorkOrderName.trim());
          }
        }
      }
      setSubAgencyNames(Array.from(allSubAgencyNames));
      setSubAgencyWorkOrders(Array.from(allSubAgencyWorkOrders));
    } catch (error) {
      console.error("Error fetching sub agency data:", error);
      toast.error("Error fetching sub agency data: " + error.message);
    } finally {
      setLoadingSubAgency(false);
    }
  };

  const loadPersistedDataFromDatabase = async () => {
    if (selectedWorkOrder.length === 0 || selectedDrawingNo.length === 0 || selectedMarkNo.length === 0) return;
    try {
      const params = new URLSearchParams({
        workOrder: selectedWorkOrder.join(","),
        drawingNo: selectedDrawingNo.join(","),
        markNo: selectedMarkNo.join(","),
      });
      const response = await fetch(
        `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/getFabricationEntriesByMultipleFilters/details?${params.toString()}`
      );
      if (response.ok) {
        const result = await response.json();
        if (result.success && result.data?.length > 0) {
          const firstEntry = result.data[0];
          if (firstEntry.raNo && firstEntry.raNo !== "Not assigned yet") {
            setPersistedRaNo(firstEntry.raNo);
            setSelectedFiltersDisplay((prev) => ({ ...prev, raNo: firstEntry.raNo }));
            setRaNoAssigned(true);
            localStorage.setItem(getStorageKey(STORAGE_KEYS.RA_NO), firstEntry.raNo);
          }
          if (firstEntry.subAgencyName && firstEntry.subAgencyName !== "Not assigned") {
            setSelectedSubAgencyName(firstEntry.subAgencyName.split(", "));
          }
          if (firstEntry.subAgencyWorkOrderNumber && firstEntry.subAgencyWorkOrderNumber !== "Not assigned") {
            setSelectedSubAgencyWorkOrder(firstEntry.subAgencyWorkOrderNumber.split(", "));
          }
          const editedRowsMap = {};
          const stagesMap = {};
          const remarksMap = {};
          result.data.forEach((entry) => {
            if (entry.lineId) {
              editedRowsMap[entry.lineId] = {
                sessionCode: entry.sessionCode,
                sessionName: entry.sessionName,
                sessionWeight: entry.sessionWeight,
                width: entry.width,
                length: entry.length,
                itemQty: entry.itemQty,
                itemWeight: entry.itemWeight,
                totalItemWeight: entry.totalItemWeight,
              };
              stagesMap[entry.lineId] = {
                cutting: entry.cuttingStage === "Y",
                fitUp: entry.fitUpStage === "Y",
                welding: entry.weldingStage === "Y",
                finishing: entry.finishingStage === "Y",
              };
              if (entry.remarks) remarksMap[entry.lineId] = entry.remarks;
            }
          });
          setPersistedEditedRows(editedRowsMap);
          setFabricationStages(stagesMap);
          setRemarksValues(remarksMap);
          savePersistedData(STORAGE_KEYS.EDITED_ROWS, editedRowsMap);
          savePersistedData(STORAGE_KEYS.FABRICATION_STAGES, stagesMap);
          savePersistedData(STORAGE_KEYS.REMARKS, remarksMap);
        }
      }
    } catch (error) {
      console.error("Error loading persisted data from database:", error);
    }
  };

  const fetchServiceCodes = async () => {
    try {
      const response = await fetch(`${API_NATURAL.API_FABRICATION_DATABASESEARCH}/service_code_entry/all`);
      if (response.ok) {
        const data = await response.json();
        setServiceCodes(data || []);
        setFilteredServiceCodes(data || []);
      } else {
        toast.error("Failed to fetch service codes");
      }
    } catch (error) {
      console.error("Error fetching service codes:", error);
      toast.error("Error fetching service codes: " + error.message);
    }
  };

  const handleSectionCodeSelect = (selectedService, lineId) => {
    const previousSectionName = editFormData.sectionName || "";
    const updatedFormData = {
      ...editFormData,
      sectionCode: selectedService.code,
      sectionName: selectedService.name,
      sectionWeight: selectedService.wgt || 0,
    };
    const width = Number.parseFloat(updatedFormData.width) || 1000;
    const length = Number.parseFloat(updatedFormData.length) || 0;
    const sectionWeight = Number.parseFloat(selectedService.wgt) || 0;
    const itemQty = Number.parseFloat(updatedFormData.itemQty) || 0;
    if (width > 0 && length > 0 && sectionWeight > 0) {
      const itemWeight = (width / 1000) * (length / 1000) * sectionWeight;
      const totalItemWeight = itemWeight * itemQty;
      updatedFormData.itemWeight = itemWeight.toFixed(3);
      updatedFormData.totalItemWeight = totalItemWeight.toFixed(3);
    }
    setEditFormData(updatedFormData);
    if (previousSectionName && previousSectionName !== selectedService.name) {
      const newRemarks = { ...remarksValues, [lineId]: previousSectionName };
      setRemarksValues(newRemarks);
      savePersistedData(STORAGE_KEYS.REMARKS, newRemarks);
    }
    setShowSectionCodeDropdown(false);
    setSectionCodeSearch("");
    updateLiveCalculations();
  };

  const calculateItemWeight = (width, length, sectionWeight, itemQty) => {
    const w = Number.parseFloat(width) || 1000;
    const l = Number.parseFloat(length) || 0;
    const sw = Number.parseFloat(sectionWeight) || 0;
    const iq = Number.parseFloat(itemQty) || 0;
    const itemWeight = (w / 1000) * (l / 1000) * sw;
    const totalItemWeight = itemWeight * iq;
    return {
      itemWeight: itemWeight.toFixed(3),
      totalItemWeight: totalItemWeight.toFixed(3),
    };
  };

  const handleKeyDown = (e, rowIndex, colIndex) => {
    const totalRows = filteredData.length;
    const totalCols = EDITABLE_COLUMNS.length;
    switch (e.key) {
      case "ArrowRight":
      case "Tab":
        e.preventDefault();
        const nextCol = colIndex < totalCols - 1 ? colIndex + 1 : 0;
        const nextRow = nextCol === 0 ? (rowIndex < totalRows - 1 ? rowIndex + 1 : 0) : rowIndex;
        focusCell(nextRow, nextCol);
        break;
      case "ArrowLeft":
        e.preventDefault();
        const prevCol = colIndex > 0 ? colIndex - 1 : totalCols - 1;
        const prevRow = prevCol === totalCols - 1 ? (rowIndex > 0 ? rowIndex - 1 : totalRows - 1) : rowIndex;
        focusCell(prevRow, prevCol);
        break;
      case "ArrowUp":
        e.preventDefault();
        const upRow = rowIndex > 0 ? rowIndex - 1 : totalRows - 1;
        focusCell(upRow, colIndex);
        break;
      case "ArrowDown":
        e.preventDefault();
        const downRow = rowIndex < totalRows - 1 ? rowIndex + 1 : 0;
        focusCell(downRow, colIndex);
        break;
      case "Enter":
        e.preventDefault();
        const enterNextRow = rowIndex < totalRows - 1 ? rowIndex + 1 : 0;
        focusCell(enterNextRow, colIndex);
        break;
    }
  };

  const focusCell = (rowIndex, colIndex) => {
    const cellKey = `${rowIndex}_${colIndex}`;
    const inputRef = inputRefs.current[cellKey];
    if (inputRef) {
      inputRef.focus();
      setCurrentFocusedCell({ row: rowIndex, col: colIndex });
    }
  };

  const loadPersistedData = () => {
    try {
      const raNoKey = getStorageKey(STORAGE_KEYS.RA_NO);
      const editedRowsKey = getStorageKey(STORAGE_KEYS.EDITED_ROWS);
      const stagesKey = getStorageKey(STORAGE_KEYS.FABRICATION_STAGES);
      const remarksKey = getStorageKey(STORAGE_KEYS.REMARKS);
      const originalValuesKey = getStorageKey(STORAGE_KEYS.ORIGINAL_VALUES);
      const subAgencyKey = getStorageKey(STORAGE_KEYS.SUB_AGENCY_DATA);
      const savedRaNo = localStorage.getItem(raNoKey);
      if (savedRaNo && savedRaNo !== "Not assigned yet") {
        setSelectedFiltersDisplay((prev) => ({ ...prev, raNo: savedRaNo }));
        setRaNoAssigned(true);
      }
      const savedEditedRows = localStorage.getItem(editedRowsKey);
      if (savedEditedRows) {
        const editedRows = JSON.parse(savedEditedRows);
        applyEditedRowsToTableData(editedRows);
      }
      const savedStages = localStorage.getItem(stagesKey);
      if (savedStages) {
        setFabricationStages(JSON.parse(savedStages));
      }
      const savedRemarks = localStorage.getItem(remarksKey);
      if (savedRemarks) {
        setRemarksValues(JSON.parse(savedRemarks));
      }
      const savedOriginalValues = localStorage.getItem(originalValuesKey);
      if (savedOriginalValues) {
        setOriginalValues(JSON.parse(savedOriginalValues));
      }
      const savedSubAgencyData = localStorage.getItem(subAgencyKey);
      if (savedSubAgencyData) {
        const subAgencyData = JSON.parse(savedSubAgencyData);
        if (subAgencyData.subAgencyName?.length > 0) {
          setSelectedSubAgencyName(subAgencyData.subAgencyName);
        }
        if (subAgencyData.subAgencyWorkOrder?.length > 0) {
          setSelectedSubAgencyWorkOrder(subAgencyData.subAgencyWorkOrder);
        }
      }
    } catch (error) {
      console.error("Error loading persisted data:", error);
    }
  };

  const savePersistedData = (key, data) => {
    try {
      const storageKey = getStorageKey(key);
      localStorage.setItem(storageKey, JSON.stringify(data));
    } catch (error) {
      console.error("Error saving persisted data:", error);
    }
  };

  const applyEditedRowsToTableData = (editedRows) => {
    setTableData((prevData) =>
      prevData.map((row) => {
        const editedRow = editedRows[row.lineId];
        return editedRow ? { ...row, ...editedRow } : row;
      })
    );
    setFilteredData((prevData) =>
      prevData.map((row) => {
        const editedRow = editedRows[row.lineId];
        return editedRow ? { ...row, ...editedRow } : row;
      })
    );
  };

  const saveEditedRowToStorage = (lineId, editedData, originalData) => {
    try {
      const savedEditedRows = localStorage.getItem(getStorageKey(STORAGE_KEYS.EDITED_ROWS));
      const editedRows = savedEditedRows ? JSON.parse(savedEditedRows) : {};
      editedRows[lineId] = editedData;
      savePersistedData(STORAGE_KEYS.EDITED_ROWS, editedRows);
      const savedOriginalValues = localStorage.getItem(getStorageKey(STORAGE_KEYS.ORIGINAL_VALUES));
      const originalValues = savedOriginalValues ? JSON.parse(savedOriginalValues) : {};
      if (!originalValues[lineId]) {
        originalValues[lineId] = originalData;
        savePersistedData(STORAGE_KEYS.ORIGINAL_VALUES, originalValues);
      }
    } catch (error) {
      console.error("Error saving edited row:", error);
    }
  };

  const STAGE_LABELS = {
    cutting: "Cutting",
    fitUp: "Fit Up",
    welding: "Welding",
    finishing: "Finishing",
  };

  const STAGE_FIELD_MAPPING = {
    cutting: "cuttingStage",
    fitUp: "fitUpStage",
    welding: "weldingStage",
    finishing: "finishingStage",
  };

  const initializeFabricationStagesFromData = (lineId, rowData) => {
    const savedStages = localStorage.getItem(getStorageKey(STORAGE_KEYS.FABRICATION_STAGES));
    let persistedStages = {};
    if (savedStages) {
      try {
        persistedStages = JSON.parse(savedStages);
      } catch (error) {
        console.error("Error parsing saved stages:", error);
      }
    }
    if (persistedStages[lineId]) {
      setFabricationStages((prev) => ({
        ...prev,
        [lineId]: persistedStages[lineId],
      }));
    } else {
      setFabricationStages((prev) => ({
        ...prev,
        [lineId]: {
          cutting: rowData.cuttingStage === "Y",
          fitUp: rowData.fitUpStage === "Y",
          welding: rowData.weldingStage === "Y",
          finishing: rowData.finishingStage === "Y",
        },
      }));
    }
  };

  const handleRemarksChange = (lineId, value) => {
    const newRemarks = { ...remarksValues, [lineId]: value };
    setRemarksValues(newRemarks);
    savePersistedData(STORAGE_KEYS.REMARKS, newRemarks);
  };

  const handleEditMarkQty = () => {
    setEditingMarkQty(true);
    setEditMarkQtyValue(selectedFiltersDisplay.markQty.toString());
  };

  const handleSaveMarkQty = async () => {
    if (!editMarkQtyValue || editMarkQtyValue.trim() === "") {
      toast.warning("Please enter a valid Mark Qty value");
      return;
    }
    const newMarkQty = Number.parseFloat(editMarkQtyValue);
    if (isNaN(newMarkQty) || newMarkQty <= 0) {
      toast.warning("Please enter a valid positive number for Mark Qty");
      return;
    }
    try {
      setSavingMarkQty(true);
      const updatedMarkWgt = calculateLiveMarkWgt();
      const newTotalMarkWeight = updatedMarkWgt * newMarkQty;
      setSelectedFiltersDisplay((prev) => ({
        ...prev,
        markQty: newMarkQty,
        markWgt: updatedMarkWgt,
        totalMarkWeight: newTotalMarkWeight,
      }));
      setTableData((prev) => prev.map((row) => ({ ...row, markedQty: newMarkQty })));
      setFilteredData((prev) => prev.map((row) => ({ ...row, markedQty: newMarkQty })));
      setEditingMarkQty(false);
      setEditMarkQtyValue("");
      toast.success("Mark Qty updated locally! Click 'Finish All' to save to database.");
    } catch (error) {
      console.error("Error updating Mark Qty:", error);
      toast.error("Error updating Mark Qty: " + error.message);
    } finally {
      setSavingMarkQty(false);
    }
  };

  const handleCancelEditMarkQty = () => {
    setEditingMarkQty(false);
    setEditMarkQtyValue("");
  };

  const handleStageChange = (lineId, stage, checked) => {
    setFabricationStages((prev) => {
      const currentStages = prev[lineId] || {
        cutting: false,
        fitUp: false,
        welding: false,
        finishing: false,
      };
      const newStages = { ...currentStages };
      const stageIndex = FABRICATION_STAGES.indexOf(stage);
      if (checked) {
        for (let i = 0; i <= stageIndex; i++) {
          newStages[FABRICATION_STAGES[i]] = true;
        }
      } else {
        for (let i = stageIndex; i < FABRICATION_STAGES.length; i++) {
          newStages[FABRICATION_STAGES[i]] = false;
        }
      }
      const updatedStages = { ...prev, [lineId]: newStages };
      savePersistedData(STORAGE_KEYS.FABRICATION_STAGES, updatedStages);
      return updatedStages;
    });
  };

  const handleHeaderStageChange = (stage, checked) => {
    const stageIndex = FABRICATION_STAGES.indexOf(stage);
    const newSelectAllStages = { ...selectAllStages };
    newSelectAllStages[stage] = checked;
    if (checked) {
      for (let i = 0; i <= stageIndex; i++) {
        newSelectAllStages[FABRICATION_STAGES[i]] = true;
      }
    } else {
      for (let i = stageIndex; i < FABRICATION_STAGES.length; i++) {
        newSelectAllStages[FABRICATION_STAGES[i]] = false;
      }
    }
    setSelectAllStages(newSelectAllStages);
    setFabricationStages((prev) => {
      const updatedStages = { ...prev };
      filteredData.forEach((row) => {
        const currentRowStages = updatedStages[row.lineId] || {
          cutting: false,
          fitUp: false,
          welding: false,
          finishing: false,
        };
        const newRowStages = { ...currentRowStages };
        if (checked) {
          for (let i = 0; i <= stageIndex; i++) {
            newRowStages[FABRICATION_STAGES[i]] = true;
          }
        } else {
          for (let i = stageIndex; i < FABRICATION_STAGES.length; i++) {
            newRowStages[FABRICATION_STAGES[i]] = false;
          }
        }
        updatedStages[row.lineId] = newRowStages;
      });
      savePersistedData(STORAGE_KEYS.FABRICATION_STAGES, updatedStages);
      return updatedStages;
    });
  };

  const handleAssignRaNoClick = () => {
    setShowAssignRaNoInput(true);
    setAssignRaNoValue(selectedFiltersDisplay.raNo !== "Not assigned yet" ? selectedFiltersDisplay.raNo : "");
  };

  const handleAssignRaNoSave = async () => {
    if (!assignRaNoValue || assignRaNoValue.trim() === "") {
      toast.warning("Please enter RA NO value");
      return;
    }
    setSavingAssignRaNo(true);
    try {
      const trimmedRaNo = assignRaNoValue.trim();
      setTableData((prev) => prev.map((row) => ({ ...row, raNo: trimmedRaNo })));
      setFilteredData((prev) => prev.map((row) => ({ ...row, raNo: trimmedRaNo })));
      setSelectedFiltersDisplay((prev) => ({ ...prev, raNo: trimmedRaNo }));
      localStorage.setItem(getStorageKey(STORAGE_KEYS.RA_NO), trimmedRaNo);
      setRaNoAssigned(true);
      setShowAssignRaNoInput(false);
      setAssignRaNoValue("");
      toast.success(`RA NO assigned: ${trimmedRaNo}. Click 'Finish All' to save to database.`);
    } catch (error) {
      console.error("Error assigning RA NO:", error);
      toast.error("Error assigning RA NO: " + error.message);
    } finally {
      setSavingAssignRaNo(false);
    }
  };

  const handleAssignRaNoCancel = () => {
    setShowAssignRaNoInput(false);
    setAssignRaNoValue("");
  };

  const handleFinishAllClick = async () => {
    if (filteredData.length === 0) {
      toast.warning("No data to process");
      return;
    }
    if (!raNoAssigned) {
      toast.warning("Please assign RA NO first before finishing all");
      return;
    }
    setSavingFinishAll(true);
    try {
      await updateFabricationDrawingEntries();
      await handleDirectMoveToErection();
      const keysToRemove = [
        getStorageKey(STORAGE_KEYS.RA_NO),
        getStorageKey(STORAGE_KEYS.EDITED_ROWS),
        getStorageKey(STORAGE_KEYS.FABRICATION_STAGES),
        getStorageKey(STORAGE_KEYS.REMARKS),
        getStorageKey(STORAGE_KEYS.ORIGINAL_VALUES),
        getStorageKey(STORAGE_KEYS.SUB_AGENCY_DATA),
      ];
      keysToRemove.forEach((key) => localStorage.removeItem(key));
      toast.success("Successfully stored in database and moved to erection!");
    } catch (error) {
      console.error("Error in Finish All process:", error);
      toast.error("Error in Finish All process: " + error.message);
    } finally {
      setSavingFinishAll(false);
    }
  };

  const handleDirectMoveToErection = async () => {
    try {
      const entriesToMove = [...filteredData];
      if (entriesToMove.length === 0) {
        toast.error("No entries found to move");
        return;
      }
      const erectionEntries = entriesToMove.map((item) => ({
        lineId: item.lineId,
        drawingNo: item.drawingNo || "",
        markNo: item.markNo || "",
        markedQty: item.markedQty || 1,
        totalMarkedWgt: item.totalMarkedWgt || 0,
        sessionCode: item.sessionCode || "",
        sessionName: item.sessionName || "",
        sessionWeight: item.sessionWeight || 0,
        width: item.width || 0,
        length: item.length || 0,
        itemQty: item.itemQty || 0,
        itemWeight: item.itemWeight || 0,
        totalItemWeight: item.totalItemWeight || 0,
        orderId: item.orderId || item.attribute1N || null,
        raNo: item.raNo || null,
        tenantId: item.tenantId || "DEFAULT_TENANT",
        createdBy: "system",
        lastUpdatedBy: "system",
        status: "erection",
        attribute1V: item.attribute1V || null,
        attribute2V: item.attribute2V || null,
        attribute3V: item.attribute3V || null,
        attribute4V: item.attribute5V || null,
        attribute1N: item.attribute1N || null,
        attribute2N: item.attribute2N || null,
        attribute3N: item.attribute3N || null,
        attribute4N: item.attribute4N || null,
        attribute5N: item.attribute5N || null,
        drawingWeight: item.drawingWeight || null,
        markWeight: item.markWeight || null,
        cuttingStage: fabricationStages[item.lineId]?.cutting ? "Y" : "N",
        fitUpStage: fabricationStages[item.lineId]?.fitUp ? "Y" : "N",
        weldingStage: fabricationStages[item.lineId]?.welding ? "Y" : "N",
        finishingStage: fabricationStages[item.lineId]?.finishing ? "Y" : "N",
      }));
      const response = await fetch(
        `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/createBulkErectionDrawingEntriesWithDuplicateCheck/details`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(erectionEntries),
        }
      );
      if (response.ok) {
        const result = await response.json();
        let successMessage = "";
        if (result.updatedCount > 0) successMessage += `${result.updatedCount} entries updated, `;
        if (result.createdCount > 0) successMessage += `${result.createdCount} entries created, `;
        if (result.skippedCount > 0) successMessage += `${result.skippedCount} skipped as duplicates. `;
        successMessage += `Total processed: ${entriesToMove.length}`;
        toast.success(successMessage);
      } else {
        toast.error(`Failed to move to erection: ${await response.text()}`);
      }
    } catch (error) {
      console.error("Error moving to erection:", error);
      toast.error("Error moving to Erection: " + error.message);
    }
  };

  const updateFabricationDrawingEntries = async () => {
    try {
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
        markedQty: row.markedQty,
        totalMarkedWgt: row.totalMarkedWgt,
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
      }));
      const response = await fetch(
        `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/createOrUpdateFabricationDrawingEntries/details`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(fabricationEntries),
        }
      );
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return await response.json();
    } catch (error) {
      console.error("Error storing/updating fabrication drawing entries:", error);
      throw error;
    }
  };

  const loadExistingFabricationData = async (data) => {
    try {
      const lineIds = data.map((row) => row.lineId);
      const promises = lineIds.map((lineId) =>
        fetch(`${API_NATURAL.API_FABRICATION_DATABASESEARCH}/getFabricationEntryByLineId/details?lineId=${lineId}`)
          .then((response) => (response.ok ? response.json() : { data: null }))
          .catch(() => ({ data: null }))
      );
      const results = await Promise.all(promises);
      const existingEntryIds = {};
      const existingRemarks = {};
      let foundRaNo = "Not assigned yet";
      for (let i = 0; i < lineIds.length; i++) {
        const result = results[i];
        if (result.data) {
          const entry = result.data;
          existingEntryIds[lineIds[i]] = entry.id;
          existingRemarks[lineIds[i]] = entry.remarks || "";
          if (entry.raNo && entry.raNo.trim() && foundRaNo === "Not assigned yet") {
            foundRaNo = entry.raNo.trim();
          }
        }
      }
      setFabricationEntryIds(existingEntryIds);
      setRemarksValues((prev) => ({ ...prev, ...existingRemarks }));
      const persistedRaNoKey = getStorageKey(STORAGE_KEYS.RA_NO);
      const persistedRaNo = localStorage.getItem(persistedRaNoKey);
      if (persistedRaNo && persistedRaNo !== "Not assigned yet") {
        setSelectedFiltersDisplay((prev) => ({ ...prev, raNo: persistedRaNo }));
        setRaNoAssigned(true);
      } else if (foundRaNo !== "Not assigned yet") {
        setSelectedFiltersDisplay((prev) => ({ ...prev, raNo: foundRaNo }));
        setRaNoAssigned(true);
        localStorage.setItem(persistedRaNoKey, foundRaNo);
      }
      await loadPersistedDataFromDatabase();
    } catch (error) {
      console.error("Error loading existing fabrication data:", error);
    }
  };

  const handleSaveChanges = async () => {
    try {
      setSaving(true);
      filteredData.forEach((row) => {
        const originalRow = originalValues[row.lineId] || {};
        const editedRowData = {
          sessionCode: row.sessionCode,
          sessionName: row.sessionName,
          sessionWeight: row.sessionWeight,
          width: row.width,
          length: row.length,
          itemQty: row.itemQty,
          itemWeight: row.itemWeight,
          totalItemWeight: row.totalItemWeight,
        };
        saveEditedRowToStorage(row.lineId, editedRowData, originalRow);
      });
      toast.success("All changes saved locally! Click 'Finish All' to save to database.");
    } catch (error) {
      console.error("Error saving changes:", error);
      toast.error("Error saving changes: " + error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleRaNoChange = (lineId, value) => {
    setRaNoValues((prev) => ({ ...prev, [lineId]: value }));
  };

  const handleSaveRaNo = async (lineId) => {
    const raNoValue = raNoValues[lineId];
    if (!raNoValue || raNoValue.trim() === "") {
      toast.warning("Please enter RA.NO value");
      return;
    }
    try {
      setSavingRaNo((prev) => ({ ...prev, [lineId]: true }));
      setTableData((prev) => prev.map((row) => (row.lineId === lineId ? { ...row, raNo: raNoValue.trim() } : row)));
      setFilteredData((prev) => prev.map((row) => (row.lineId === lineId ? { ...row, raNo: raNoValue.trim() } : row)));
      toast.success("RA.NO updated locally! Click 'Finish All' to save to database.");
    } catch (error) {
      console.error("Error saving RA.NO:", error);
      toast.error("Error saving RA.NO: " + error.message);
    } finally {
      setSavingRaNo((prev) => ({ ...prev, [lineId]: false }));
    }
  };

  const handleSaveFilterRaNo = async () => {
    if (!filterRaNo || filterRaNo.trim() === "") {
      toast.warning("Please enter RA.NO value");
      return;
    }
    if (selectedDrawingNo.length === 0 || selectedMarkNo.length === 0) {
      toast.warning("Please select both Drawing No and Mark No before saving RA.NO");
      return;
    }
    try {
      setSavingFilterRaNo(true);
      const matchingEntries = filteredData.filter(
        (row) => selectedDrawingNo.includes(row.drawingNo) && selectedMarkNo.includes(row.markNo)
      );
      if (matchingEntries.length === 0) {
        toast.warning("No entries found for the selected Drawing No and Mark No");
        return;
      }
      setTableData((prev) =>
        prev.map((row) =>
          selectedDrawingNo.includes(row.drawingNo) && selectedMarkNo.includes(row.markNo)
            ? { ...row, raNo: filterRaNo.trim() }
            : row
        )
      );
      setFilteredData((prev) =>
        prev.map((row) =>
          selectedDrawingNo.includes(row.drawingNo) && selectedMarkNo.includes(row.markNo)
            ? { ...row, raNo: filterRaNo.trim() }
            : row
        )
      );
      const updatedRaNoValues = { ...raNoValues };
      matchingEntries.forEach((entry) => {
        updatedRaNoValues[entry.lineId] = filterRaNo.trim();
      });
      setRaNoValues(updatedRaNoValues);
      setSelectedFiltersDisplay((prev) => ({ ...prev, raNo: filterRaNo.trim() }));
      setFilterRaNo("");
      toast.success(
        `RA.NO updated locally for ${matchingEntries.length} entries! Click 'Finish All' to save to database.`
      );
    } catch (error) {
      console.error("Error saving filter RA.NO:", error);
      toast.error("Error saving RA.NO: " + error.message);
    } finally {
      setSavingFilterRaNo(false);
    }
  };

  const fetchDropdownData = async () => {
    try {
      setLoading(true);
      console.log("🔄 Fetching dropdown data...");
      const [workOrderResponse, plantLocationResponse] = await Promise.all([
        fetch(`${API_NATURAL.API_FABRICATION_DATABASESEARCH}/getDistinctWorkOrdersFromDrawingEntry/details`),
        fetch(`${API_NATURAL.API_FABRICATION_DATABASESEARCH}/getDistinctPlantLocations/details`),
      ]);
      if (workOrderResponse.ok) {
        const workOrderData = await workOrderResponse.json();
        setWorkOrders(workOrderData || []);
      } else {
        console.error("Failed to fetch work orders:", workOrderResponse.status);
        toast.error("Failed to fetch work orders");
      }
      if (plantLocationResponse.ok) {
        const plantLocationData = await plantLocationResponse.json();
        setPlantLocations(plantLocationData || []);
      } else {
        console.error("Failed to fetch plant locations:", plantLocationResponse.status);
        toast.error("Failed to fetch plant locations");
      }
    } catch (error) {
      console.error("Error fetching dropdown data:", error);
      toast.error("Error fetching dropdown data: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleWorkOrderChange = async (workOrders, skipDrawingFetch = false) => {
    setSelectedWorkOrder(workOrders);
    setSelectedFiltersDisplay((prev) => ({ ...prev, workOrder: workOrders }));
    setSelectedDrawingNo([]);
    setSelectedMarkNo([]);
    setDrawingNumbers([]);
    setMarkNumbers([]);
    setTableData([]);
    setFilteredData([]);
    setSearchPerformed(false);
    if (workOrders.length === 0) return;
    if (!skipDrawingFetch) {
      try {
        setLoading(true);
        const params = new URLSearchParams({ workOrder: workOrders.join(",") });
        const response = await fetch(
          `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/getDistinctDrawingNosByWorkOrder/details?${params.toString()}`
        );
        if (response.ok) {
          const drawingNos = await response.json();
          setDrawingNumbers(drawingNos || []);
        } else {
          toast.error("Failed to fetch drawing numbers");
        }
      } catch (error) {
        console.error("Error fetching drawing numbers:", error);
        toast.error("Error fetching drawing numbers: " + error.message);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleDrawingNoChange = async (drawingNos) => {
    setSelectedDrawingNo(drawingNos);
    setSelectedFiltersDisplay((prev) => ({ ...prev, drawingNo: drawingNos }));
    setSelectedMarkNo([]);
    setMarkNumbers([]);
    setTableData([]);
    setFilteredData([]);
    setSearchPerformed(false);
    if (drawingNos.length === 0 || selectedWorkOrder.length === 0) return;
    try {
      setLoading(true);
      const params = new URLSearchParams({
        workOrder: selectedWorkOrder.join(","),
        drawingNo: drawingNos.join(","),
      });
      const response = await fetch(
        `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/getDistinctMarkNosByWorkOrderAndDrawingNo/details?${params.toString()}`
      );
      if (response.ok) {
        const markNos = await response.json();
        setMarkNumbers(markNos || []);
      } else {
        toast.error("Failed to fetch mark numbers");
      }
    } catch (error) {
      console.error("Error fetching mark numbers:", error);
      toast.error("Error fetching mark numbers: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (selectedWorkOrder.length === 0 || selectedDrawingNo.length === 0 || selectedMarkNo.length === 0) {
      toast.warning("Please select Work Order, Drawing No, and Mark No");
      return;
    }
    try {
      setLoading(true);
      const params = new URLSearchParams({
        workOrder: selectedWorkOrder.join(","),
        drawingNo: selectedDrawingNo.join(","),
        markNo: selectedMarkNo.join(","),
      });
      const response = await fetch(
        `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/getFabricationEntriesByMultipleFilters/details?${params.toString()}`
      );
      if (response.ok) {
        const result = await response.json();
        if (result.success && result.data?.length > 0) {
          setTableData(result.data);
          setFilteredData(result.data);
          setSearchPerformed(true);
          await loadExistingFabricationData(result.data);
          const markQty = result.data[0]?.markedQty || 1;
          const markWgt = calculateLiveMarkWgt();
          const totalMarkWeight = markWgt * markQty;
          setSelectedFiltersDisplay((prev) => ({
            ...prev,
            markQty,
            markWgt,
            totalMarkWeight,
          }));
          toast.success(`Found ${result.data.length} records`);
        } else {
          setTableData([]);
          setFilteredData([]);
          setSearchPerformed(true);
          toast.info("No records found for the selected criteria");
        }
      } else {
        toast.error("Failed to fetch data");
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Error fetching data: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const renderDropdown = (label, options, selected, onChange, searchTerm, setSearchTerm, showDropdown, setShowDropdown) => (
    <div className="fabdb-dropdown-container">
      <label>{label}</label>
      <div className="fabdb-dropdown">
        <div
          className="fabdb-dropdown-toggle"
          onClick={() => setShowDropdown(!showDropdown)}
        >
          {selected.length > 0 ? selected.join(", ") : `Select ${label}`}
          {showDropdown ? <FaChevronUp /> : <FaChevronDown />}
        </div>
        {showDropdown && (
          <div className="fabdb-dropdown-menu">
            <input
              type="text"
              placeholder={`Search ${label}...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="fabdb-dropdown-search"
            />
            <div className="fabdb-dropdown-options">
              {options
                .filter((option) => option.toLowerCase().includes(searchTerm.toLowerCase()))
                .map((option) => (
                  <div
                    key={option}
                    className="fabdb-dropdown-option"
                    onClick={() => {
                      onChange([option]);
                      setShowDropdown(false);
                      setSearchTerm("");
                    }}
                  >
                    {option}
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="fabdb-container">
      <div className="fabdb-header">
        <h2>Fabrication Database Search</h2>
        <button
          className="prodwrap-back-button"
          onClick={onClear}
          disabled={loading || saving}
          style={{
            padding: "8px 16px",
            backgroundColor: "#4a90e2",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: (loading || saving) ? "not-allowed" : "pointer",
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <FaChevronUp style={{ transform: "rotate(-90deg)" }} />
          Back to Production
        </button>
      </div>
      <div className="fabdb-filter-section">
        {renderDropdown(
          "Work Order",
          workOrders,
          selectedWorkOrder,
          handleWorkOrderChange,
          "",
          () => {},
          false,
          () => {}
        )}
        {renderDropdown(
          "Plant Location",
          plantLocations,
          selectedPlantLocation,
          (value) => {
            setSelectedPlantLocation(value);
            setSelectedFiltersDisplay((prev) => ({ ...prev, buildingName: value }));
          },
          "",
          () => {},
          false,
          () => {}
        )}
        {renderDropdown(
          "Drawing No",
          drawingNumbers,
          selectedDrawingNo,
          handleDrawingNoChange,
          "",
          () => {},
          false,
          () => {}
        )}
        {renderDropdown(
          "Mark No",
          markNumbers,
          selectedMarkNo,
          (value) => {
            setSelectedMarkNo(value);
            setSelectedFiltersDisplay((prev) => ({ ...prev, markNo: value }));
          },
          "",
          () => {},
          false,
          () => {}
        )}
        <div className="fabdb-action-buttons">
          <button
            className="fabdb-search-button"
            onClick={handleSearch}
            disabled={loading || selectedWorkOrder.length === 0 || selectedDrawingNo.length === 0 || selectedMarkNo.length === 0}
          >
            <FaSearch /> Search
          </button>
        </div>
      </div>
      {searchPerformed && (
        <div className="fabdb-table-container">
          <table className="fabdb-table">
            <thead>
              <tr>
                <th>Item No</th>
                <th>Section Code</th>
                <th>Section Name</th>
                <th>Section Weight</th>
                <th>Width</th>
                <th>Length</th>
                <th>Item Qty</th>
                <th>Item Weight</th>
                <th>Total Item Weight</th>
                {FABRICATION_STAGES.map((stage) => (
                  <th key={stage}>
                    <input
                      type="checkbox"
                      checked={selectAllStages[stage]}
                      onChange={(e) => handleHeaderStageChange(stage, e.target.checked)}
                    />
                    {STAGE_LABELS[stage]}
                  </th>
                ))}
                <th>Remarks</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((row, rowIndex) => (
                <tr key={row.lineId}>
                  {EDITABLE_COLUMNS.map((col, colIndex) => (
                    <td key={col}>
                      {editingRow === row.lineId && col !== "sectionName" ? (
                        col === "sectionCode" ? (
                          <div className="fabdb-dropdown">
                            <input
                              type="text"
                              value={sectionCodeSearch}
                              onChange={(e) => {
                                setSectionCodeSearch(e.target.value);
                                setFilteredServiceCodes(
                                  serviceCodes.filter((sc) =>
                                    sc.code.toLowerCase().includes(e.target.value.toLowerCase())
                                  )
                                );
                                setShowSectionCodeDropdown(true);
                              }}
                              ref={(el) => (inputRefs.current[`${rowIndex}_${colIndex}`] = el)}
                              onKeyDown={(e) => handleKeyDown(e, rowIndex, colIndex)}
                            />
                            {showSectionCodeDropdown && (
                              <div className="fabdb-dropdown-menu">
                                {filteredServiceCodes.map((sc) => (
                                  <div
                                    key={sc.code}
                                    className="fabdb-dropdown-option"
                                    onClick={() => handleSectionCodeSelect(sc, row.lineId)}
                                  >
                                    {sc.code}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ) : (
                          <input
                            type="text"
                            value={editFormData[col] || ""}
                            onChange={(e) => {
                              const newFormData = { ...editFormData, [col]: e.target.value };
                              if (["width", "length", "sectionWeight", "itemQty"].includes(col)) {
                                const { itemWeight, totalItemWeight } = calculateItemWeight(
                                  col === "width" ? e.target.value : editFormData.width,
                                  col === "length" ? e.target.value : editFormData.length,
                                  col === "sectionWeight" ? e.target.value : editFormData.sectionWeight,
                                  col === "itemQty" ? e.target.value : editFormData.itemQty
                                );
                                newFormData.itemWeight = itemWeight;
                                newFormData.totalItemWeight = totalItemWeight;
                              }
                              setEditFormData(newFormData);
                            }}
                            ref={(el) => (inputRefs.current[`${rowIndex}_${colIndex}`] = el)}
                            onKeyDown={(e) => handleKeyDown(e, rowIndex, colIndex)}
                          />
                        )
                      ) : (
                        row[col] || ""
                      )}
                    </td>
                  ))}
                  {FABRICATION_STAGES.map((stage) => (
                    <td key={stage}>
                      <input
                        type="checkbox"
                        checked={fabricationStages[row.lineId]?.[stage] || false}
                        onChange={(e) => handleStageChange(row.lineId, stage, e.target.checked)}
                        disabled={editingRow !== null && editingRow !== row.lineId}
                      />
                    </td>
                  ))}
                  <td>
                    <input
                      type="text"
                      value={remarksValues[row.lineId] || ""}
                      onChange={(e) => handleRemarksChange(row.lineId, e.target.value)}
                      disabled={editingRow !== null && editingRow !== row.lineId}
                    />
                  </td>
                  <td>
                    {editingRow === row.lineId ? (
                      <>
                        <button
                          onClick={() => {
                            setTableData((prev) =>
                              prev.map((r) =>
                                r.lineId === row.lineId ? { ...r, ...editFormData } : r
                              )
                            );
                            setFilteredData((prev) =>
                              prev.map((r) =>
                                r.lineId === row.lineId ? { ...r, ...editFormData } : r
                              )
                            );
                            setEditingRow(null);
                            setEditFormData({});
                          }}
                        >
                          <MdCheck />
                        </button>
                        <button
                          onClick={() => {
                            setEditingRow(null);
                            setEditFormData({});
                          }}
                        >
                          <MdClose />
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => {
                            setEditingRow(row.lineId);
                            setEditFormData({
                              itemNo: row.itemNo,
                              sectionCode: row.sectionCode,
                              sectionName: row.sectionName,
                              sectionWeight: row.sectionWeight,
                              width: row.width,
                              length: row.length,
                              itemQty: row.itemQty,
                              itemWeight: row.itemWeight,
                              totalItemWeight: row.totalItemWeight,
                            });
                          }}
                          disabled={editingRow !== null}
                        >
                          <MdEdit />
                        </button>
                        <button
                          onClick={() => {
                            setItemToDelete(row);
                            setShowDeleteModal(true);
                          }}
                          disabled={editingRow !== null}
                        >
                          <MdDelete />
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="fabdb-selected-filters">
            <h3>Selected Filters</h3>
            <p>Work Order: {selectedFiltersDisplay.workOrder.join(", ") || "None"}</p>
            <p>Building Name: {selectedFiltersDisplay.buildingName.join(", ") || "None"}</p>
            <p>Drawing No: {selectedFiltersDisplay.drawingNo.join(", ") || "None"}</p>
            <p>Mark No: {selectedFiltersDisplay.markNo.join(", ") || "None"}</p>
            <p>
              Mark Qty:{" "}
              {editingMarkQty ? (
                <>
                  <input
                    type="text"
                    value={editMarkQtyValue}
                    onChange={(e) => setEditMarkQtyValue(e.target.value)}
                    style={{ width: "60px" }}
                  />
                  <button onClick={handleSaveMarkQty} disabled={savingMarkQty}>
                    <MdCheck />
                  </button>
                  <button onClick={handleCancelEditMarkQty}>
                    <MdClose />
                  </button>
                </>
              ) : (
                <>
                  {selectedFiltersDisplay.markQty || 0}
                  <button onClick={handleEditMarkQty} disabled={editingRow !== null}>
                    <MdEdit />
                  </button>
                </>
              )}
            </p>
            <p>Mark Wgt: {selectedFiltersDisplay.markWgt.toFixed(3)}</p>
            <p>Total Mark Weight: {selectedFiltersDisplay.totalMarkWeight.toFixed(3)}</p>
            <p>
              RA NO:{" "}
              {showAssignRaNoInput ? (
                <>
                  <input
                    type="text"
                    value={assignRaNoValue}
                    onChange={(e) => setAssignRaNoValue(e.target.value)}
                  />
                  <button onClick={handleAssignRaNoSave} disabled={savingAssignRaNo}>
                    <MdCheck />
                  </button>
                  <button onClick={handleAssignRaNoCancel}>
                    <MdClose />
                  </button>
                </>
              ) : (
                <>
                  {selectedFiltersDisplay.raNo}
                  <button onClick={handleAssignRaNoClick} disabled={editingRow !== null}>
                    <MdEdit />
                  </button>
                </>
              )}
            </p>
            <p>Sub Agency Name: {selectedSubAgencyName.join(", ") || "None"}</p>
            <p>Sub Agency Work Order: {selectedSubAgencyWorkOrder.join(", ") || "None"}</p>
          </div>
          <div className="fabdb-action-buttons">
            <button
              onClick={handleSaveChanges}
              disabled={saving || editingRow !== null}
            >
              <MdSave /> Save Changes
            </button>
            <button
              onClick={handleFinishAllClick}
              disabled={savingFinishAll || !raNoAssigned}
            >
              Finish All
            </button>
          </div>
        </div>
      )}
      {showDeleteModal && (
        <div className="fabdb-modal">
          <div className="fabdb-modal-content">
            <h3>Confirm Delete</h3>
            <p>Are you sure you want to delete this item?</p>
            <button onClick={() => {
              // Implement delete logic if needed
              setShowDeleteModal(false);
              setItemToDelete(null);
            }}>
              Confirm
            </button>
            <button onClick={() => {
              setShowDeleteModal(false);
              setItemToDelete(null);
            }}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default FabricationDatabasesearchProd;