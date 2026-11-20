import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { MdSave } from "react-icons/md";
import { FaCheck, FaArrowLeft, FaTrash, FaPaperclip } from "react-icons/fa";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../Drawingentrydesign/cubicmeterdrawingentrydesign.css";
import api from "../config/apiinstance";
import DuplicateMarkNo from "../Drawing Entry Component/Duplicatemarkno";
import ServiceCodeSelector from "../Drawing Entry Component/servicecodehandler";
import ImportExcel from "../Drawing Entry Component/importexcelfilepopup";
import Attachmentdrawingfileimport from "../Drawing Entry Component/attachmentdrawingentryfile";
import CumRefMarkNo from "../Drawing Entry Component/cubicmeterrefmarkno";
import { CiImport } from "react-icons/ci";
import { BiExport } from "react-icons/bi";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { ToastContainer } from "react-toastify";
import API_NATURAL from "../config/api";

const API_BASE_URL = `${API_NATURAL.MAIN_API}/api/V2.0`;

const CubicMeterDrawingEntry = ({ initialData, filterData, onBackToSearch, onSaveSuccess, isEditMode }) => {
  const [drawingEntryData, setDrawingEntryData] = useState({
    id: "cubic_meter_drawing_entry_1",
    workOrder: "",
    orderId: null,
    clientName: "",
    serviceDescription: "",
    uom: "",
    department: "",
    workLocation: "",
    buildingName: "",
    drawingNo: "",
    drawingReceivedDate: "",
    targetDate: "",
    markNo: "",
    eachMarkLength: "",
    markQty: "",
    totalMarkLength: "",
    dataModuleAssigned: "",
    attachedFileName: "",
    attachedFileDate: "",
  });

  const [bomEntryRows, setBomEntryRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [department, setDepartment] = useState("N/A");
  const [workLocation, setWorkLocation] = useState("N/A");
  const [parentLineId, setParentLineId] = useState(null);
  const [showDuplicateMarkNoPopup, setShowDuplicateMarkNoPopup] = useState(false);
  const [duplicateMarkNoData, setDuplicateMarkNoData] = useState(null);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showAttachmentModal, setShowAttachmentModal] = useState(false);
  const [showRefMarkNoModal, setShowRefMarkNoModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isImportedData, setIsImportedData] = useState(false);
  const [hasUnsavedImportedData, setHasUnsavedImportedData] = useState(false);

  const inputRefs = useRef({});
  const drawingInputRefs = useRef({});
  const fieldOrder = ["itemNo", "sectionCode", "section", "lengthMm", "widthMm", "heightMm", "itemQty", "remarks"];
  const drawingFieldOrder = ["buildingName", "drawingNo", "drawingReceivedDate", "targetDate", "markNo", "markQty"];

  const displayUom = filterData?.uom || drawingEntryData.uom || "CUM";

  const createNewBomRow = () => ({
    id: `cubic_meter_row_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    itemNo: "", sectionCode: "", section: "",
    lengthMm: "", widthMm: "", heightMm: "", itemQty: "", totalVolume: "", remarks: "",
  });

  const resetFormAfterSave = () => {
    setDrawingEntryData({
      id: "cubic_meter_drawing_entry_1",
      workOrder: drawingEntryData.workOrder,
      orderId: drawingEntryData.orderId,
      clientName: "", serviceDescription: "", uom: "", department: "", workLocation: "",
      buildingName: "", drawingNo: "", drawingReceivedDate: "", targetDate: "",
      markNo: "", eachMarkLength: "", markQty: "", totalMarkLength: "",
      dataModuleAssigned: "", attachedFileName: "", attachedFileDate: "",
    });
    setBomEntryRows([createNewBomRow()]);
    setSelectedFile(null);
    setIsImportedData(false);
    setHasUnsavedImportedData(false);
    onSaveSuccess();
  };

  const handleSectionCodeSelect = async (rowId, code, name) => {
    setBomEntryRows((prev) =>
      prev.map((row) =>
        String(row.id) === String(rowId) ? { ...row, sectionCode: code, section: name } : row
      )
    );
    try {
      const response = await api.get(`${API_BASE_URL}/service_code_entry/code/${code}`);
      const data = response.data;
      setBomEntryRows((prev) =>
        prev.map((row) =>
          String(row.id) === String(rowId)
            ? { ...row, sectionCode: code, section: data.name || name }
            : row
        )
      );
    } catch (error) {
      console.error("Failed to fetch section name:", error);
    }
  };

  useEffect(() => {
    if (initialData && initialData.length > 0) {
      const firstEntry = initialData[0];
      setDrawingEntryData({
        ...drawingEntryData,
        workOrder: firstEntry.attribute1V || "",
        orderId: firstEntry.orderId || null,
        clientName: firstEntry.clientName || "",
        serviceDescription: firstEntry.serviceDescAssigned || "",
        uom: firstEntry.uom || filterData?.uom || "",
        department: firstEntry.attribute3V || "",
        workLocation: firstEntry.attribute4V || "",
        buildingName: firstEntry.attribute2V || "",
        drawingNo: firstEntry.drawingNo || "",
        drawingReceivedDate: firstEntry.drawingReceivedDate || "",
        targetDate: firstEntry.targetDate || "",
        markNo: firstEntry.markNo || "",
        eachMarkLength: firstEntry.totalItemWeight?.toFixed(3) || "",
        markQty: firstEntry.markedQty?.toString() || "",
        totalMarkLength: firstEntry.totalMarkedWgt?.toFixed(3) || "",
        dataModuleAssigned: firstEntry.dataModuleAssigned || "",
        attachedFileName: firstEntry.attachedFileName || "",
        attachedFileDate: firstEntry.attachedFileDate || "",
      });
      const bomRows = initialData.map((entry) => ({
        id: entry.lineId,
        itemNo: entry.attribute1N?.toString() || "",
        sectionCode: entry.sessionCode || "",
        section: entry.sessionName || "",
        lengthMm: entry.lengthMm?.toString() || "",
        widthMm: entry.widthMm?.toString() || "",
        heightMm: entry.heightMm?.toString() || "",
        itemQty: entry.itemQtyNew?.toString() || "",
        totalVolume: entry.totalLengthMtr?.toFixed(3) || "",
        remarks: entry.remarks || "",
      }));
      setBomEntryRows(bomRows);
      setDepartment(firstEntry.attribute3V || "N/A");
      setWorkLocation(firstEntry.attribute4V || "N/A");
      setParentLineId(firstEntry.parentLineId || null);
    } else if (filterData) {
      setDrawingEntryData((prev) => ({
        ...prev,
        workOrder: filterData.workOrderNumber || "",
        clientName: filterData.clientName || "",
        serviceDescription: filterData.serviceDescription || "",
        uom: filterData.uom || "",
        dataModuleAssigned: filterData.dataModule || "",
      }));
      setBomEntryRows([createNewBomRow()]);
    }
  }, [initialData, filterData]);

  useEffect(() => { if (!initialData) setBomEntryRows([createNewBomRow()]); }, [initialData]);

  useEffect(() => {
    if (drawingInputRefs.current["buildingName"]) {
      drawingInputRefs.current["buildingName"].focus();
      drawingInputRefs.current["buildingName"].select();
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => { if (e.ctrlKey && e.key === "s") { e.preventDefault(); handleSaveAll(); } };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [bomEntryRows, drawingEntryData]);

  useEffect(() => {
    const fetchWorkOrderDetails = async () => {
      const workOrderNumber = filterData?.workOrderNumber || drawingEntryData.workOrder;
      if (!workOrderNumber) return;
      try {
        const base64WorkOrder = btoa(workOrderNumber);
        let response = await api.get(`${API_BASE_URL}/getworkorder/base64/${base64WorkOrder}`);
        let data;
        if (response) data = response.data;
        else { response = await api.post(`${API_BASE_URL}/getworkorder/number`, { workOrder: workOrderNumber }); if (response) data = response.data; }
        if (data) {
          setDepartment(data.department || "N/A");
          setWorkLocation(data.workLocation || "N/A");
          setDrawingEntryData((prev) => ({ ...prev, orderId: data.orderId || null, clientName: data.clientName || prev.clientName || "" }));
        }
      } catch (error) { toast.error("Failed to load work order details"); }
    };
    fetchWorkOrderDetails();
  }, [filterData?.workOrderNumber, drawingEntryData.workOrder]);

  useEffect(() => {
    const fetchParentLineId = async () => {
      if (!drawingEntryData.orderId) { setParentLineId(null); return; }
      try {
        const response = await api.get(`${API_BASE_URL}/getAllBitsLines/details`);
        if (!response) throw new Error("Failed to search PO lines");
        const allLines = response.data;
        const filteredLines = allLines.filter((line) => String(line.orderId).trim() === String(drawingEntryData.orderId).trim());
        if (filteredLines.length === 0) { setParentLineId(null); return; }
        const selectedServiceDesc = (filterData?.serviceDescription || drawingEntryData.serviceDescription || "").trim().toUpperCase();
        let matchedLine = filteredLines.find((line) => (line.serviceDesc || "").trim().toUpperCase() === selectedServiceDesc);
        if (!matchedLine) matchedLine = filteredLines.find((line) => (line.dataModule || "").trim().toUpperCase() === "FABRICATION") || filteredLines[0];
        setParentLineId(matchedLine?.lineId || null);
      } catch (error) { setParentLineId(null); }
    };
    fetchParentLineId();
  }, [drawingEntryData.orderId, filterData?.serviceDescription, drawingEntryData.serviceDescription]);

  const totalBomVolume = useMemo(() => bomEntryRows.reduce((sum, row) => sum + (parseFloat(row.totalVolume) || 0), 0), [bomEntryRows]);

  const updateEachMarkLength = useCallback(() => {
    if (totalBomVolume > 0) {
      const markQty = parseFloat(drawingEntryData.markQty) || 0;
      setDrawingEntryData((prev) => ({ ...prev, eachMarkLength: totalBomVolume.toFixed(3), totalMarkLength: (totalBomVolume * markQty).toFixed(3) }));
    } else {
      setDrawingEntryData((prev) => ({ ...prev, eachMarkLength: "", totalMarkLength: "" }));
    }
  }, [totalBomVolume, drawingEntryData.markQty]);

  useEffect(() => { updateEachMarkLength(); }, [totalBomVolume, drawingEntryData.markQty, updateEachMarkLength]);

  const focusField = (rowId, fieldName) => {
    const el = inputRefs.current[`${rowId}_${fieldName}`];
    if (el) { setTimeout(() => { el.focus(); el.select(); }, 10); }
  };
  const focusDrawingField = (fieldName) => {
    const el = drawingInputRefs.current[fieldName];
    if (el) { setTimeout(() => { el.focus(); el.select(); }, 10); }
  };
  const getNextField = (f) => { const i = fieldOrder.indexOf(f); return i < fieldOrder.length - 1 ? fieldOrder[i + 1] : null; };
  const getPreviousField = (f) => { const i = fieldOrder.indexOf(f); return i > 0 ? fieldOrder[i - 1] : null; };
  const getNextDrawingField = (f) => { const i = drawingFieldOrder.indexOf(f); return i < drawingFieldOrder.length - 1 ? drawingFieldOrder[i + 1] : null; };
  const getPreviousDrawingField = (f) => { const i = drawingFieldOrder.indexOf(f); return i > 0 ? drawingFieldOrder[i - 1] : null; };
  const findRowIndex = (rowId) => bomEntryRows.findIndex((row) => String(row.id) === String(rowId));

  const addNewRowIfNeeded = () => {
    const lastRow = bomEntryRows[bomEntryRows.length - 1];
    const isEmpty = !lastRow.itemNo && !lastRow.sectionCode && !lastRow.section && !lastRow.lengthMm && !lastRow.widthMm && !lastRow.heightMm && !lastRow.itemQty;
    if (!isEmpty) { const newRow = createNewBomRow(); setBomEntryRows((prev) => [...prev, newRow]); return newRow.id; }
    return lastRow.id;
  };

  const handleKeyDown = (e, rowId, fieldName) => {
    const rowIndex = findRowIndex(rowId);
    switch (e.key) {
      case "Enter":
        e.preventDefault();
        if (fieldName === "remarks") { const nextRowId = addNewRowIfNeeded(); setTimeout(() => focusField(nextRowId, "itemNo"), 5); }
        else { const nextField = getNextField(fieldName); if (nextField) setTimeout(() => focusField(rowId, nextField), 5); else { const nextRowId = addNewRowIfNeeded(); setTimeout(() => focusField(nextRowId, "itemNo"), 5); } }
        break;
      case "Tab": e.preventDefault(); const ntf = getNextField(fieldName); if (ntf) focusField(rowId, ntf); else { const nr = addNewRowIfNeeded(); focusField(nr, "itemNo"); } break;
      case "ArrowRight": e.preventDefault(); const rf = getNextField(fieldName); if (rf) focusField(rowId, rf); else { const nr = addNewRowIfNeeded(); focusField(nr, "itemNo"); } break;
      case "ArrowLeft": e.preventDefault(); const lf = getPreviousField(fieldName); if (lf) focusField(rowId, lf); else if (rowIndex > 0) focusField(bomEntryRows[rowIndex - 1].id, fieldOrder[fieldOrder.length - 1]); else focusDrawingField("markQty"); break;
      case "ArrowDown": e.preventDefault(); if (rowIndex < bomEntryRows.length - 1) focusField(bomEntryRows[rowIndex + 1].id, fieldName); else { const nr = addNewRowIfNeeded(); focusField(nr, fieldName); } break;
      case "ArrowUp": e.preventDefault(); if (rowIndex > 0) focusField(bomEntryRows[rowIndex - 1].id, fieldName); else focusDrawingField("markQty"); break;
      default: break;
    }
  };

  const handleDrawingKeyDown = (e, fieldName) => {
    switch (e.key) {
      case "Enter": case "Tab": case "ArrowRight":
        e.preventDefault();
        const nf = getNextDrawingField(fieldName);
        if (nf) focusDrawingField(nf); else if (bomEntryRows.length > 0) focusField(bomEntryRows[0].id, "itemNo");
        break;
      case "ArrowLeft": e.preventDefault(); const pf = getPreviousDrawingField(fieldName); if (pf) focusDrawingField(pf); break;
      case "ArrowDown": e.preventDefault(); if (bomEntryRows.length > 0) focusField(bomEntryRows[0].id, "itemNo"); break;
      case "ArrowUp": e.preventDefault(); const pf2 = getPreviousDrawingField(fieldName); if (pf2) focusDrawingField(pf2); break;
      default: break;
    }
  };

  const handleDrawingEntryInputChange = (e) => {
    const { name, value } = e.target;
    setDrawingEntryData((prev) => {
      const updatedData = { ...prev, [name]: value };
      if (name === "markQty") updatedData.totalMarkLength = ((parseFloat(updatedData.eachMarkLength) || 0) * (parseFloat(value) || 0)).toFixed(3);
      return updatedData;
    });
  };

  const handleBomInputChange = (rowId, e) => {
    const { name, value } = e.target;
    setBomEntryRows((prev) =>
      prev.map((row) => {
        if (String(row.id) === String(rowId)) {
          const updatedRow = { ...row, [name]: value };
          if (name === "lengthMm" || name === "widthMm" || name === "heightMm" || name === "itemQty") {
            const l = parseFloat(name === "lengthMm" ? value : updatedRow.lengthMm) || 0;
            const w = parseFloat(name === "widthMm" ? value : updatedRow.widthMm) || 0;
            const h = parseFloat(name === "heightMm" ? value : updatedRow.heightMm) || 0;
            const q = parseFloat(name === "itemQty" ? value : updatedRow.itemQty) || 0;
            updatedRow.totalVolume = ((l / 1000) * (w / 1000) * (h / 1000) * q).toFixed(3);
          }
          return updatedRow;
        }
        return row;
      })
    );
  };

  const handleRemoveBomRow = (rowId) => {
    if (bomEntryRows.length <= 1 && !isEditMode) { toast.warning("At least one BOM entry is required for new entries"); return; }
    setBomEntryRows((prev) => prev.filter((row) => String(row.id) !== String(rowId)));
    toast.success("BOM entry removed");
  };

  const handleExport = async () => {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet("CUM Template", { views: [{ state: "frozen", ySplit: 1 }] });
    const headers = ["Building Name","Drawing No","Mark No","Each Mark Length","Mark Qty","Total Mark Length","Item No","Section Code","Section Name","Length mm","Width mm","Height mm","Item Qty","Total Length","Remarks"];
    ws.columns = headers.map(h => ({ header: h, width: 18 }));
    const headerRow = ws.getRow(1);
    headerRow.values = headers;
    headerRow.font = { bold: true };
    headerRow.alignment = { horizontal: "center", vertical: "middle" };
    const pinkFill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFFC0CB" } };
    for (let r = 2; r <= 1001; r++) {
      const row = ws.getRow(r);
      row.getCell(14).value = { formula: `IF(AND(ISNUMBER(J${r}),ISNUMBER(K${r}),ISNUMBER(L${r}),ISNUMBER(M${r})),(J${r}/1000)*(K${r}/1000)*(L${r}/1000)*M${r},"")` };
      row.getCell(14).fill = pinkFill;
      row.getCell(4).value = { formula: `IF(ISNUMBER(N${r}),N${r},"")` };
      row.getCell(4).fill = pinkFill;
      row.getCell(6).value = { formula: `IF(AND(ISNUMBER(D${r}),ISNUMBER(E${r})),D${r}*E${r},"")` };
      row.getCell(6).fill = pinkFill;
      row.commit();
    }
    const buffer = await wb.xlsx.writeBuffer();
    saveAs(new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), "CUM_Entry_Template.xlsx");
    toast.success("CUM Excel template downloaded!");
  };

  const uploadFileToBackend = async (file) => {
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await api.post(`${API_BASE_URL}/uploadDrawingFile/details`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response.data;
    } catch (error) {
      toast.error("File upload failed: " + (error.response?.data?.error || error.message));
      return null;
    }
  };

  const handleAttachFile = (file) => {
    setSelectedFile(file);
    setDrawingEntryData((prev) => ({ ...prev, attachedFileName: file.name, attachedFileDate: new Date().toISOString().split("T")[0] }));
    toast.success(`File "${file.name}" attached`);
  };

  const handleImportData = (importedData) => {
    setIsImportedData(true);
    setHasUnsavedImportedData(true);
    if (importedData.drawingEntry) {
      setDrawingEntryData((prev) => ({
        ...prev,
        buildingName: importedData.drawingEntry.buildingName || prev.buildingName,
        drawingNo: importedData.drawingEntry.drawingNo || prev.drawingNo,
        markNo: importedData.drawingEntry.markNo || prev.markNo,
        markQty: importedData.drawingEntry.markQty || prev.markQty,
      }));
    }
    if (importedData.bomEntries && importedData.bomEntries.length > 0) {
      setBomEntryRows(importedData.bomEntries.map((b) => {
        const l = parseFloat(b.lengthMm) || 0;
        const w = parseFloat(b.widthMm) || 0;
        const h = parseFloat(b.heightMm) || 0;
        const q = parseFloat(b.itemQty) || 0;
        return {
          id: `imported_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          itemNo: b.itemNo || "", sectionCode: b.sectionCode || "", section: b.sectionName || "",
          lengthMm: b.lengthMm || "", widthMm: b.widthMm || "", heightMm: b.heightMm || "",
          itemQty: b.itemQty || "",
          totalVolume: ((l / 1000) * (w / 1000) * (h / 1000) * q).toFixed(3) || b.totalLength || "",
          remarks: b.remarks || "",
        };
      }));
    }
    toast.success("Imported data loaded. Click Save to store.");
    setShowImportModal(false);
  };

  const handleRefMarkNoConfirm = ({ drawingEntryData: refData, bomEntries }) => {
    setDrawingEntryData((prev) => ({
      ...prev,
      buildingName: refData.buildingName || prev.buildingName,
      drawingNo: refData.drawingNo || prev.drawingNo,
      drawingReceivedDate: refData.drawingReceivedDate || prev.drawingReceivedDate,
      targetDate: refData.targetDate || prev.targetDate,
      markNo: "",
      markQty: refData.markQty || prev.markQty,
    }));
    setBomEntryRows(
      bomEntries.map((b) => {
        const l = parseFloat(b.lengthMm) || 0;
        const w = parseFloat(b.widthMm) || 0;
        const h = parseFloat(b.heightMm) || 0;
        const q = parseFloat(b.itemQty) || 0;
        return {
          id: `ref_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          itemNo: b.itemNo || "",
          sectionCode: b.sectionCode || "",
          section: b.section || "",
          lengthMm: b.lengthMm || "",
          widthMm: b.widthMm || "",
          heightMm: b.heightMm || "",
          itemQty: b.itemQty || "",
          totalVolume: b.totalVolume || ((l / 1000) * (w / 1000) * (h / 1000) * q).toFixed(3),
          remarks: b.remarks || "",
        };
      })
    );
    setShowRefMarkNoModal(false);
    setIsImportedData(true);
    setHasUnsavedImportedData(true);
  };

  const checkMarkNoDuplicate = async (markNoToCheck) => {
    if (!markNoToCheck?.trim()) return false;
    try {
      const response = await api.get(`${API_BASE_URL}/searchBitsDrawingEntriesByMarkNo/details?markNo=${encodeURIComponent(markNoToCheck.trim())}`);
      const data = response.data || [];
      const cumData = data.filter((item) => item.drawingentryFlag === "CUM-Y");
      if (cumData.length === 0) return false;
      if (isEditMode && initialData?.length > 0) {
        const currentMarkIds = initialData.map(item => item.lineId || item.id).filter(Boolean);
        if (cumData.some(existing => currentMarkIds.includes(existing.lineId || existing.id))) return false;
      }
      const existing = cumData[0];
      setDuplicateMarkNoData({ drawingNo: existing.drawingNo || "N/A", buildingName: existing.attribute2V || "N/A", markWeight: existing.markWeight || "N/A", markQty: existing.markedQty || "N/A", createdDate: existing.createdDate || new Date().toLocaleDateString() });
      return true;
    } catch (err) {
      toast.error("Failed to check duplicate Mark No");
      return false;
    }
  };

  const handleSaveAll = async () => {
    setLoading(true);
    try {
      if (!drawingEntryData.drawingNo || !drawingEntryData.markNo || !drawingEntryData.markQty) { toast.error("Drawing No, Mark No, and Mark Qty are required"); return; }
      const qty = parseInt(drawingEntryData.markQty, 10);
      if (isNaN(qty) || qty <= 0) { toast.error("Mark Qty must be a positive integer"); return; }
      const validRows = bomEntryRows.filter((r) => r.itemNo || r.sectionCode || r.section || r.lengthMm || r.widthMm || r.heightMm || r.itemQty);
      if (validRows.length === 0) { toast.error("Add at least one valid BOM row"); return; }
      const isDuplicate = await checkMarkNoDuplicate(drawingEntryData.markNo);
      if (isDuplicate) { setShowDuplicateMarkNoPopup(true); return; }

      let fileDetails = null;
      let fileUploadDate = drawingEntryData.attachedFileDate;
      if (selectedFile) {
        fileDetails = await uploadFileToBackend(selectedFile);
        if (!fileDetails) { toast.error("File upload failed. Please try again."); return; }
        fileUploadDate = new Date().toISOString().split("T")[0];
      }

      const payload = validRows.map((row) => ({
        lineId: row.id && Number.isInteger(parseInt(row.id)) ? parseInt(row.id) : null,
        drawingNo: drawingEntryData.drawingNo.trim(),
        drawingReceivedDate: drawingEntryData.drawingReceivedDate || null,
        targetDate: drawingEntryData.targetDate || null,
        markNo: drawingEntryData.markNo.trim(),
        markedQty: qty,
        totalMarkedWgt: parseFloat(drawingEntryData.totalMarkLength) || 0,
        markWeight: parseFloat(drawingEntryData.eachMarkLength) || 0,
        totalItemWeight: parseFloat(drawingEntryData.eachMarkLength) || 0,
        sessionCode: row.sectionCode || "",
        sessionName: row.section?.trim() || "",
        orderId: drawingEntryData.orderId,
        attribute1V: drawingEntryData.workOrder?.trim() || "",
        attribute2V: drawingEntryData.buildingName?.trim() || "",
        attribute3V: department.trim() !== "N/A" ? department.trim() : "",
        attribute4V: workLocation.trim() !== "N/A" ? workLocation.trim() : "",
        attribute1N: parseFloat(row.itemNo) || null,
        lengthMm: parseFloat(row.lengthMm) || null,
        widthMm: parseFloat(row.widthMm) || null,
        heightMm: parseFloat(row.heightMm) || null,
        itemQtyNew: parseFloat(row.itemQty) || null,
        totalLengthMtr: parseFloat(row.totalVolume) || null,
        remarks: row.remarks?.trim() || "",
        uom: displayUom.trim(),
        drawingentryFlag: "CUM-Y",
        parentLineId: parentLineId || null,
        dataModuleAssigned: drawingEntryData.dataModuleAssigned || filterData?.dataModule || null,
        serviceDescAssigned: drawingEntryData.serviceDescription || filterData?.serviceDescription || null,
        fileName: fileDetails ? fileDetails.fileName : drawingEntryData.attachedFileName || "",
        fileType: fileDetails ? fileDetails.fileType : "",
        attachedFileName: fileDetails ? fileDetails.originalFileName : drawingEntryData.attachedFileName || "",
        attachedFilePath: fileDetails ? fileDetails.fullFilePath : "",
        fileUrl: fileDetails ? `${API_BASE_URL}/files/${fileDetails.fileName}` : "",
        fileUploadDate: fileUploadDate,
      }));

      if (isEditMode) await api.put(`${API_BASE_URL}/updateBulk`, payload);
      else await api.post(`${API_BASE_URL}/createBulkBitsDrawingEntries/details`, payload);

      toast.success(isEditMode ? "Updated successfully!" : `Saved ${payload.length} entries successfully!`);
      onSaveSuccess();
      if (!isEditMode) resetFormAfterSave();
    } catch (err) {
      toast.error(err.message || "Failed to save/update");
    } finally {
      setLoading(false);
    }
  };

  const handleDuplicateConfirm = async () => {
    setShowDuplicateMarkNoPopup(false);
    setDuplicateMarkNoData(null);
    setLoading(true);
    try {
      const currentWorkOrder = drawingEntryData.workOrder?.trim().toUpperCase();
      const markNoToCheck = drawingEntryData.markNo?.trim();
      if (!markNoToCheck || !currentWorkOrder) { toast.error("Mark No or Work Order missing"); return; }
      const response = await api.get(`${API_BASE_URL}/searchBitsDrawingEntriesByMarkNo/details?markNo=${encodeURIComponent(markNoToCheck)}`);
      let existing = (response.data || []).filter(
        item => item.attribute1V?.trim().toUpperCase() === currentWorkOrder && item.drawingentryFlag === "CUM-Y"
      );
      if (existing.length === 0) { toast.info("No existing CUM records found to update"); resetFormAfterSave(); return; }

      const grandMarkedQty = Number(existing[0].markedQty || 0) + (Number(drawingEntryData.markQty) || 0);
      const grandTotalMarkedWgt = Number(existing[0].totalMarkedWgt || 0) + ((Number(drawingEntryData.eachMarkLength) || 0) * (Number(drawingEntryData.markQty) || 0));
      const base = [...existing].sort((a, b) => new Date(b.creationDate || 0) - new Date(a.creationDate || 0))[0];

      let fileDetails = null;
      if (selectedFile) fileDetails = await uploadFileToBackend(selectedFile);

      for (const row of existing) {
        const updatedDto = {
          lineId: row.lineId,
          drawingNo: drawingEntryData.drawingNo || row.drawingNo || base.drawingNo || "",
          drawingReceivedDate: drawingEntryData.drawingReceivedDate || null,
          targetDate: drawingEntryData.targetDate || null,
          markNo: drawingEntryData.markNo || row.markNo || "",
          markedQty: grandMarkedQty,
          totalMarkedWgt: Number(grandTotalMarkedWgt.toFixed(4)),
          markWeight: Number(row.markWeight || 0),
          totalItemWeight: Number(row.totalItemWeight || 0),
          sessionCode: row.sessionCode || "",
          sessionName: row.sessionName || "",
          lengthMm: Number(row.lengthMm || 0),
          widthMm: Number(row.widthMm || 0),
          heightMm: Number(row.heightMm || 0),
          itemQtyNew: Number(row.itemQtyNew || 0),
          totalLengthMtr: Number(row.totalLengthMtr || 0),
          remarks: row.remarks || "",
          orderId: drawingEntryData.orderId || row.orderId,
          attribute1V: drawingEntryData.workOrder || row.attribute1V || "",
          attribute2V: drawingEntryData.buildingName || row.attribute2V || "",
          attribute3V: department.trim() !== "N/A" ? department.trim() : row.attribute3V || "",
          attribute4V: workLocation.trim() !== "N/A" ? workLocation.trim() : row.attribute4V || "",
          attribute1N: Number(row.attribute1N || 0),
          uom: displayUom.trim(),
          drawingentryFlag: "CUM-Y",
          parentLineId: parentLineId || row.parentLineId || null,
          serviceDescAssigned: drawingEntryData.serviceDescription || row.serviceDescAssigned || null,
          dataModuleAssigned: drawingEntryData.dataModuleAssigned || row.dataModuleAssigned || null,
          tenantId: row.tenantId || "DEFAULT",
          lastUpdatedBy: "system_merge",
          fileName: fileDetails ? fileDetails.fileName : row.fileName || "",
          fileType: fileDetails ? fileDetails.fileType : row.fileType || "",
          attachedFileName: fileDetails ? fileDetails.originalFileName : row.attachedFileName || "",
          attachedFilePath: fileDetails ? fileDetails.fullFilePath : row.attachedFilePath || "",
          fileUrl: fileDetails ? `${API_BASE_URL}/files/${fileDetails.fileName}` : row.fileUrl || "",
        };
        await api.put(`${API_BASE_URL}/updateBitsDrawingEntry/details?lineId=${row.lineId}`, updatedDto);
      }
      toast.success(`Updated ${existing.length} existing CUM entries with summed quantities`);
      resetFormAfterSave();
    } catch (error) {
      toast.error("Failed to update: " + (error.response?.data?.message || error.message || "Unknown error"));
    } finally {
      setLoading(false);
    }
  };

  const handleDuplicateCancel = () => { setShowDuplicateMarkNoPopup(false); setDuplicateMarkNoData(null); setLoading(false); };

  return (
    <div className="cubicElephantMeteration">
      <div className="selectedConfigContainer">
        <div className="selectedConfigHeader">SELECTED FILTERS:</div>
        <div className="selectedConfigItems">
          <div className="configItem"><span className="configLabel">WORK ORDER:</span><span className="configValue">{drawingEntryData.workOrder || "N/A"}</span></div>
          <div className="configItem"><span className="configLabel">CLIENT NAME:</span><span className="configValue">{drawingEntryData.clientName || "N/A"}</span></div>
          <div className="configItem"><span className="configLabel">SERVICE DESCRIPTION:</span><span className="configValue">{drawingEntryData.serviceDescription || "N/A"}</span></div>
          <div className="configItem"><span className="configLabel">DEPARTMENT:</span><span className="configValue">{department}</span></div>
          <div className="configItem"><span className="configLabel">WORK LOCATION:</span><span className="configValue">{workLocation}</span></div>
          <div className="configItem">
            <span className="configLabel">DATA MODULE:</span>
            <span className="configValue" style={{ fontWeight: "600", color: drawingEntryData.dataModuleAssigned !== "Not Assigned" && drawingEntryData.dataModuleAssigned ? "#1e40af" : "#dc2626", backgroundColor: drawingEntryData.dataModuleAssigned !== "Not Assigned" && drawingEntryData.dataModuleAssigned ? "#dbeafe" : "#fee2e2", padding: "2px 8px", borderRadius: "4px" }}>
              {drawingEntryData.dataModuleAssigned || filterData?.dataModule || "Not Assigned"}
            </span>
          </div>
          <div className="configItem"><span className="configLabel">UOM:</span><span className="configValue">{displayUom}</span></div>
          <div className="configItem"><span className="configLabel">PARENT LINE ID:</span><span className="configValue">{parentLineId ?? "Not Found"}</span></div>
          {hasUnsavedImportedData && (
            <div className="configItem" style={{ backgroundColor: "#fff3cd", border: "1px solid #ffeaa7", borderRadius: "4px", padding: "4px 8px" }}>
              <span className="configLabel" style={{ color: "#856404", fontWeight: "bold" }}>STATUS:</span>
              <span className="configValue" style={{ color: "#856404", fontWeight: "bold" }}>📋 Imported Data (Click Save to Store)</span>
            </div>
          )}
        </div>
        <button className="backToDrawingEntryButton" onClick={onBackToSearch}>
          <FaArrowLeft className="backToDrawingEntryIcon" />
          {isEditMode ? "Back to Search" : "Back to Wrapper"}
        </button>
      </div>

      <div className="cubicLionMeteration">
        <div className="cubicTigerMeteration">
          <h3>{isEditMode ? "Edit Cubic Meter Entry" : "New Cubic Meter Entry"}</h3>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <button className="cubicGiraffeMeteration cubicSaveBtnMeteration" onClick={() => setShowImportModal(true)}><CiImport className="cubicRefreshIconMeteration" /><span>Import</span></button>
          <button className="cubicGiraffeMeteration cubicSaveBtnMeteration" onClick={() => setShowAttachmentModal(true)}><FaPaperclip className="cubicRefreshIconMeteration" /><span>Attach</span></button>
          {selectedFile && (
            <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "8px 14px", backgroundColor: "#d4edda", border: "1px solid #c3e6cb", borderRadius: "8px", fontSize: "14px", color: "#155724" }}>
              <FaPaperclip size={16} />
              <span style={{ fontWeight: "500" }}>{selectedFile.name}</span>
              <button onClick={() => { setSelectedFile(null); setDrawingEntryData(prev => ({...prev, attachedFileName: "", attachedFileDate: ""})); toast.info("File removed"); }} style={{ background: "transparent", border: "none", color: "#dc3545", fontSize: "18px", cursor: "pointer" }}>×</button>
            </div>
          )}
          <button className="cubicGiraffeMeteration cubicSaveBtnMeteration" onClick={handleExport}><BiExport className="cubicRefreshIconMeteration" /><span>Export</span></button>
          <button className="cubicGiraffeMeteration cubicSaveBtnMeteration" onClick={handleSaveAll} disabled={loading}>
            {loading ? (<><AiOutlineLoading3Quarters className="cubicSpinIconMeteration" /><span>{isEditMode ? "Updating..." : "Saving..."}</span></>) : (<><MdSave className="cubicRefreshIconMeteration" /><span>Save</span></>)}
          </button>
          <button className="cubicGiraffeMeteration cubicSaveBtnMeteration" onClick={() => setShowRefMarkNoModal(true)} disabled={loading}>
            <span>Ref Mark No</span>
          </button>
        </div>
      </div>

      <div className="cubicZebraMeteration">
        <div className="cubicHippoMeteration"><div className="cubicRhinoMeteration">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
            <h4 style={{ margin: 0, fontSize: "18px", fontWeight: "600", color: "black" }}>DRAWING ENTRY</h4>
          </div>
        </div></div>
      </div>

      <div className="cubicLeopardMeteration">
        {loading && (<div className="cubicPantherMeteration"><div className="cubicJaguarMeteration"><AiOutlineLoading3Quarters /></div><div className="cubicCougarMeteration">{isEditMode ? "Updating data..." : "Saving data..."}</div></div>)}
        <div className="cubicTableWrapperMeteration">
          <table className="cubicLynxMeteration">
            <thead>
              <tr>
                <th>Building Name</th><th>Drawing No</th><th>Drawing Received Date</th><th>Target Date</th>
                <th>Mark No</th><th>Each Mark Volume</th><th>Mark Qty</th><th>Total Mark Volume</th>
              </tr>
            </thead>
            <tbody>
              <tr className="cubicBearMeteration">
                <td><input ref={(el) => (drawingInputRefs.current["buildingName"] = el)} type="text" name="buildingName" value={drawingEntryData.buildingName} onChange={(e) => { if (/^[A-Za-z0-9\s]*$/.test(e.target.value)) handleDrawingEntryInputChange(e); }} onKeyDown={(e) => handleDrawingKeyDown(e, "buildingName")} className="cubicFoxMeteration" placeholder="Building Name" /></td>
                <td><input ref={(el) => (drawingInputRefs.current["drawingNo"] = el)} type="text" name="drawingNo" value={drawingEntryData.drawingNo} onChange={handleDrawingEntryInputChange} onKeyDown={(e) => handleDrawingKeyDown(e, "drawingNo")} className="cubicFoxMeteration" placeholder="Drawing No" required /></td>
                <td><input ref={(el) => (drawingInputRefs.current["drawingReceivedDate"] = el)} type="date" name="drawingReceivedDate" value={drawingEntryData.drawingReceivedDate} onChange={handleDrawingEntryInputChange} onKeyDown={(e) => handleDrawingKeyDown(e, "drawingReceivedDate")} className="cubicFoxMeteration" /></td>
                <td><input ref={(el) => (drawingInputRefs.current["targetDate"] = el)} type="date" name="targetDate" value={drawingEntryData.targetDate} onChange={handleDrawingEntryInputChange} onKeyDown={(e) => handleDrawingKeyDown(e, "targetDate")} className="cubicFoxMeteration" /></td>
                <td>
                  <input ref={(el) => (drawingInputRefs.current["markNo"] = el)} type="text" name="markNo" value={drawingEntryData.markNo}
                    onChange={(e) => { const val = e.target.value; if (/^[a-zA-Z0-9\-\/._\s]*$/.test(val)) setDrawingEntryData((prev) => ({ ...prev, markNo: val.toUpperCase() })); }}
                    onKeyDown={(e) => handleDrawingKeyDown(e, "markNo")} className="cubicFoxMeteration" placeholder="Mark No" required />
                </td>
                <td><input type="number" step="0.001" name="eachMarkLength" value={drawingEntryData.eachMarkLength || ""} className="cubicFoxMeteration readonly" placeholder="Each Mark Volume" readOnly /></td>
                <td><input ref={(el) => (drawingInputRefs.current["markQty"] = el)} type="number" name="markQty" value={drawingEntryData.markQty} onChange={(e) => { if (e.target.value === "" || /^[0-9]+$/.test(e.target.value)) handleDrawingEntryInputChange(e); }} onKeyDown={(e) => { if (["e","E","-","+"].includes(e.key)) e.preventDefault(); handleDrawingKeyDown(e, "markQty"); }} className="cubicFoxMeteration" placeholder="Mark Qty" min="1" max="1000" required /></td>
                <td><input type="number" step="0.001" name="totalMarkLength" value={drawingEntryData.totalMarkLength || ""} className="cubicFoxMeteration readonly" placeholder="Total Mark Volume" readOnly /></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="cubicZebraMeteration cubicServiceSectionMeteration">
        <div className="cubicHippoMeteration"><div className="cubicRhinoMeteration">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
            <h4 style={{ margin: 0, fontSize: "18px", fontWeight: "600", color: "black" }}>BOM ENTRY</h4>
          </div>
        </div></div>
      </div>

      <div className="cubicLeopardMeteration">
        <div className="cubicTableWrapperMeteration">
          <table className="cubicLynxMeteration cubicServiceTableMeteration">
            <thead>
              <tr><th>Item No</th><th>Section Code</th><th>Section</th><th>Length(mm)</th><th>Width(mm)</th><th>Height(mm)</th><th>Item QTY</th><th>Total Volume (M³)</th><th>Remarks</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {bomEntryRows.map((formData) => (
                <tr key={formData.id} className="cubicBearMeteration">
                  <td><input ref={(el) => (inputRefs.current[`${formData.id}_itemNo`] = el)} type="text" name="itemNo" value={formData.itemNo} onChange={(e) => { if (/^\d*\.?\d*$/.test(e.target.value)) handleBomInputChange(formData.id, e); }} onKeyDown={(e) => { if (e.key === "-") e.preventDefault(); handleKeyDown(e, formData.id, "itemNo"); }} className="cubicFoxMeteration cubicServiceInputMeteration" placeholder="Item No" /></td>
                  <td><ServiceCodeSelector value={formData.sectionCode} onSelect={(code, name) => handleSectionCodeSelect(formData.id, code, name)} placeholder="Select Code" /></td>
                  <td><input ref={(el) => (inputRefs.current[`${formData.id}_section`] = el)} type="text" name="section" value={formData.section} readOnly className="cubicFoxMeteration cubicServiceInputMeteration" placeholder="Section" /></td>
                  <td><input ref={(el) => (inputRefs.current[`${formData.id}_lengthMm`] = el)} type="number" step="0.01" name="lengthMm" value={formData.lengthMm} onChange={(e) => { if (e.target.value === "" || Number(e.target.value) >= 0) handleBomInputChange(formData.id, e); }} onKeyDown={(e) => { if (["e","E","-","+"].includes(e.key)) e.preventDefault(); handleKeyDown(e, formData.id, "lengthMm"); }} className="cubicFoxMeteration cubicServiceInputMeteration" placeholder="Length(mm)" min="0" /></td>
                  <td><input ref={(el) => (inputRefs.current[`${formData.id}_widthMm`] = el)} type="number" step="0.01" name="widthMm" value={formData.widthMm} onChange={(e) => { if (e.target.value === "" || Number(e.target.value) >= 0) handleBomInputChange(formData.id, e); }} onKeyDown={(e) => { if (["e","E","-","+"].includes(e.key)) e.preventDefault(); handleKeyDown(e, formData.id, "widthMm"); }} className="cubicFoxMeteration cubicServiceInputMeteration" placeholder="Width(mm)" min="0" /></td>
                  <td><input ref={(el) => (inputRefs.current[`${formData.id}_heightMm`] = el)} type="number" step="0.01" name="heightMm" value={formData.heightMm} onChange={(e) => { if (e.target.value === "" || Number(e.target.value) >= 0) handleBomInputChange(formData.id, e); }} onKeyDown={(e) => { if (["e","E","-","+"].includes(e.key)) e.preventDefault(); handleKeyDown(e, formData.id, "heightMm"); }} className="cubicFoxMeteration cubicServiceInputMeteration" placeholder="Height(mm)" min="0" /></td>
                  <td><input ref={(el) => (inputRefs.current[`${formData.id}_itemQty`] = el)} type="number" name="itemQty" value={formData.itemQty} onChange={(e) => { if (e.target.value === "" || Number(e.target.value) >= 0) handleBomInputChange(formData.id, e); }} onKeyDown={(e) => { if (["e","E","-","+"].includes(e.key)) e.preventDefault(); handleKeyDown(e, formData.id, "itemQty"); }} className="cubicFoxMeteration cubicServiceInputMeteration" placeholder="Item Qty" min="1" max="1000" /></td>
                  <td><input type="number" step="0.001" name="totalVolume" value={formData.totalVolume} className="cubicFoxMeteration cubicServiceInputMeteration readonly" placeholder="Total Volume (M³)" readOnly /></td>
                  <td><input ref={(el) => (inputRefs.current[`${formData.id}_remarks`] = el)} type="text" name="remarks" value={formData.remarks} onChange={(e) => handleBomInputChange(formData.id, e)} onKeyDown={(e) => handleKeyDown(e, formData.id, "remarks")} className="cubicFoxMeteration cubicServiceInputMeteration" placeholder="Remarks" /></td>
                  <td><div className="cubicActionsMeteration"><button onClick={() => handleRemoveBomRow(formData.id)} className="cubicActionButtonMeteration cubicDeleteButtonMeteration" title="Delete"><FaTrash /></button></div></td>
                </tr>
              ))}
              <tr className="cubicTotalRowMeteration">
                <td colSpan="7" className="cubicTotalLabelMeteration"><strong>Total</strong></td>
                <td className="cubicTotalValueMeteration"><strong>{totalBomVolume.toFixed(3)}</strong></td>
                <td colSpan="2"></td>
              </tr>
              {bomEntryRows.length === 0 && (
                <tr className="cubicYakMeteration"><td colSpan="10"><div className="cubicCamelMeteration"><div className="cubicLlamaMeteration">No BOM records found.</div></div></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showDuplicateMarkNoPopup && duplicateMarkNoData && (
        <DuplicateMarkNo isOpen={showDuplicateMarkNoPopup} onCancel={handleDuplicateCancel} onConfirm={handleDuplicateConfirm} markNo={drawingEntryData.markNo} existingData={duplicateMarkNoData} />
      )}

      {showImportModal && <ImportExcel isOpen={showImportModal} onClose={() => setShowImportModal(false)} onImport={handleImportData} mode="cum" />}
      {showAttachmentModal && <Attachmentdrawingfileimport isOpen={showAttachmentModal} onClose={() => setShowAttachmentModal(false)} onAttach={handleAttachFile} />}
      {showRefMarkNoModal && <CumRefMarkNo isOpen={showRefMarkNoModal} onClose={() => setShowRefMarkNoModal(false)} onConfirm={handleRefMarkNoConfirm} />}
      <ToastContainer />
    </div>
  );
};

export default CubicMeterDrawingEntry;