import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { MdSave } from "react-icons/md";
import { FaArrowLeft, FaTrash, FaPaperclip } from "react-icons/fa";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../Drawingentrydesign/squaremeterdrawingentrydesign.css";
import api from "../config/apiinstance";
import DuplicateMarkNo from "../Drawing Entry Component/Duplicatemarkno";
import ServiceCodeSelector from "../Drawing Entry Component/servicecodehandler";
import ImportExcel from "../Drawing Entry Component/importexcelfilepopup";
import Attachmentdrawingfileimport from "../Drawing Entry Component/attachmentdrawingentryfile";
import SqmRefMarkNo from "../Drawing Entry Component/squaremeterrefmarkno";
import { CiImport } from "react-icons/ci";
import { BiExport } from "react-icons/bi";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { ToastContainer } from "react-toastify";
import API_NATURAL from "../config/api";

const API_BASE_URL = `${API_NATURAL.MAIN_API}/api/V2.0`;

const SquareMeterDrawingEntry = ({
  initialData,
  filterData,
  onBackToSearch,
  onSaveSuccess,
  isEditMode,
}) => {
  const [drawingEntryData, setDrawingEntryData] = useState({
    id: "square_meter_drawing_entry_1",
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
  const fieldOrder = ["itemNo", "sectionCode", "section", "lengthMm", "widthMm", "itemQty", "remarks"];
  const drawingFieldOrder = ["buildingName", "drawingNo", "drawingReceivedDate", "targetDate", "markNo", "markQty"];

  const displayUom = filterData?.uom || drawingEntryData.uom || "SQM";

  const generateUniqueId = () =>
    `square_meter_row_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

  const createNewBomRow = () => ({
    id: generateUniqueId(),
    itemNo: "",
    sectionCode: "",
    section: "",
    lengthMm: "",
    widthMm: "",
    itemQty: "",
    totalArea: "",
    remarks: "",
  });

  const resetFormAfterSave = () => {
    setDrawingEntryData({
      id: "square_meter_drawing_entry_1",
      workOrder: drawingEntryData.workOrder,
      orderId: drawingEntryData.orderId,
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
      setDrawingEntryData((prev) => ({
        ...prev,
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
      }));

      const bomRows = initialData.map((entry) => ({
        id: entry.lineId,
        itemNo: entry.attribute1N?.toString() || "",
        sectionCode: entry.sessionCode || "",
        section: entry.sessionName || "",
        lengthMm: entry.lengthMm?.toString() || "",
        widthMm: entry.widthMm?.toString() || "",
        itemQty: entry.itemQtyNew?.toString() || "",
        totalArea: entry.totalLengthMtr?.toFixed(3) || "",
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

  useEffect(() => {
    if (!initialData) {
      setBomEntryRows([createNewBomRow()]);
    }
  }, [initialData]);

  useEffect(() => {
    if (drawingInputRefs.current["buildingName"]) {
      drawingInputRefs.current["buildingName"].focus();
      drawingInputRefs.current["buildingName"].select();
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.key === "s") {
        e.preventDefault();
        handleSaveAll();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [bomEntryRows, drawingEntryData]);

  useEffect(() => {
    const fetchWorkOrderDetails = async () => {
      const workOrderNumber =
        filterData?.workOrderNumber || drawingEntryData.workOrder;
      if (!workOrderNumber) return;

      try {
        const base64WorkOrder = btoa(workOrderNumber);
        let response = await api.get(
          `${API_BASE_URL}/getworkorder/base64/${base64WorkOrder}`
        );
        let data;

        if (response) {
          data = response.data;
        } else {
          response = await api.post(`${API_BASE_URL}/getworkorder/number`, {
            workOrder: workOrderNumber,
          });
          if (response) data = response.data;
        }

        if (data) {
          setDepartment(data.department || "N/A");
          setWorkLocation(data.workLocation || "N/A");
          setDrawingEntryData((prev) => ({
            ...prev,
            orderId: data.orderId || null,
            clientName: data.clientName || prev.clientName || "",
          }));
        }
      } catch (error) {
        toast.error("Failed to load work order details");
      }
    };

    fetchWorkOrderDetails();
  }, [filterData?.workOrderNumber, drawingEntryData.workOrder]);

  useEffect(() => {
    const fetchParentLineId = async () => {
      if (!drawingEntryData.orderId) {
        setParentLineId(null);
        return;
      }

      try {
        const response = await api.get(
          `${API_BASE_URL}/getAllBitsLines/details`
        );
        if (!response) throw new Error("Failed to fetch PO lines");

        const allLines = response.data;
        const filteredLines = allLines.filter(
          (line) =>
            String(line.orderId).trim() ===
            String(drawingEntryData.orderId).trim()
        );

        if (filteredLines.length === 0) {
          setParentLineId(null);
          return;
        }

        const selectedServiceDesc = (
          filterData?.serviceDescription ||
          drawingEntryData.serviceDescription ||
          ""
        )
          .trim()
          .toUpperCase();

        let matchedLine = filteredLines.find(
          (line) =>
            (line.serviceDesc || "").trim().toUpperCase() === selectedServiceDesc
        );

        if (!matchedLine) {
          matchedLine =
            filteredLines.find(
              (line) =>
                (line.dataModule || "").trim().toUpperCase() === "FABRICATION"
            ) || filteredLines[0];
        }

        setParentLineId(matchedLine?.lineId || null);
      } catch (error) {
        setParentLineId(null);
      }
    };

    fetchParentLineId();
  }, [
    drawingEntryData.orderId,
    filterData?.serviceDescription,
    drawingEntryData.serviceDescription,
  ]);

  const totalBomArea = useMemo(() => {
    return bomEntryRows.reduce(
      (sum, row) => sum + (parseFloat(row.totalArea) || 0),
      0
    );
  }, [bomEntryRows]);

  const updateEachMarkLength = useCallback(() => {
    if (totalBomArea > 0) {
      const markQty = parseFloat(drawingEntryData.markQty) || 0;
      const totalMarkLength = totalBomArea * markQty;
      setDrawingEntryData((prev) => ({
        ...prev,
        eachMarkLength: totalBomArea.toFixed(3),
        totalMarkLength: totalMarkLength.toFixed(3),
      }));
    } else {
      setDrawingEntryData((prev) => ({
        ...prev,
        eachMarkLength: "",
        totalMarkLength: "",
      }));
    }
  }, [totalBomArea, drawingEntryData.markQty]);

  useEffect(() => {
    updateEachMarkLength();
  }, [totalBomArea, drawingEntryData.markQty, updateEachMarkLength]);

  const focusField = (rowId, fieldName) => {
    const el = inputRefs.current[`${rowId}_${fieldName}`];
    if (el) {
      setTimeout(() => {
        el.focus();
        el.select();
      }, 10);
    }
  };

  const focusDrawingField = (fieldName) => {
    const el = drawingInputRefs.current[fieldName];
    if (el) {
      setTimeout(() => {
        el.focus();
        el.select();
      }, 10);
    }
  };

  const getNextField = (currentField) => {
    const currentIndex = fieldOrder.indexOf(currentField);
    return currentIndex < fieldOrder.length - 1
      ? fieldOrder[currentIndex + 1]
      : null;
  };

  const getPreviousField = (currentField) => {
    const currentIndex = fieldOrder.indexOf(currentField);
    return currentIndex > 0 ? fieldOrder[currentIndex - 1] : null;
  };

  const getNextDrawingField = (currentField) => {
    const currentIndex = drawingFieldOrder.indexOf(currentField);
    return currentIndex < drawingFieldOrder.length - 1
      ? drawingFieldOrder[currentIndex + 1]
      : null;
  };

  const getPreviousDrawingField = (currentField) => {
    const currentIndex = drawingFieldOrder.indexOf(currentField);
    return currentIndex > 0 ? drawingFieldOrder[currentIndex - 1] : null;
  };

  const findRowIndex = (rowId) =>
    bomEntryRows.findIndex((row) => String(row.id) === String(rowId));

  const addNewRowIfNeeded = () => {
    const lastRow = bomEntryRows[bomEntryRows.length - 1];
    const isEmpty =
      !lastRow.itemNo &&
      !lastRow.sectionCode &&
      !lastRow.section &&
      !lastRow.lengthMm &&
      !lastRow.widthMm &&
      !lastRow.itemQty;
    if (!isEmpty) {
      const newRow = createNewBomRow();
      setBomEntryRows((prev) => [...prev, newRow]);
      return newRow.id;
    }
    return lastRow.id;
  };

  const handleKeyDown = (e, rowId, fieldName) => {
    const rowIndex = findRowIndex(rowId);
    switch (e.key) {
      case "Enter":
        e.preventDefault();
        if (fieldName === "remarks") {
          const nextRowId = addNewRowIfNeeded();
          setTimeout(() => focusField(nextRowId, "itemNo"), 5);
        } else {
          const nextField = getNextField(fieldName);
          if (nextField) {
            setTimeout(() => focusField(rowId, nextField), 5);
          } else {
            const nextRowId = addNewRowIfNeeded();
            setTimeout(() => focusField(nextRowId, "itemNo"), 5);
          }
        }
        break;
      case "Tab":
        e.preventDefault();
        const nextFieldTab = getNextField(fieldName);
        if (nextFieldTab) {
          focusField(rowId, nextFieldTab);
        } else {
          const nextRowId = addNewRowIfNeeded();
          focusField(nextRowId, "itemNo");
        }
        break;
      case "ArrowRight":
        e.preventDefault();
        const rightField = getNextField(fieldName);
        if (rightField) {
          focusField(rowId, rightField);
        } else {
          const nextRowId = addNewRowIfNeeded();
          focusField(nextRowId, "itemNo");
        }
        break;
      case "ArrowLeft":
        e.preventDefault();
        const leftField = getPreviousField(fieldName);
        if (leftField) {
          focusField(rowId, leftField);
        } else if (rowIndex > 0) {
          const prevRowId = bomEntryRows[rowIndex - 1].id;
          focusField(prevRowId, fieldOrder[fieldOrder.length - 1]);
        } else {
          focusDrawingField("markQty");
        }
        break;
      case "ArrowDown":
        e.preventDefault();
        if (rowIndex < bomEntryRows.length - 1) {
          const nextRowId = bomEntryRows[rowIndex + 1].id;
          focusField(nextRowId, fieldName);
        } else {
          const nextRowId = addNewRowIfNeeded();
          focusField(nextRowId, fieldName);
        }
        break;
      case "ArrowUp":
        e.preventDefault();
        if (rowIndex > 0) {
          const prevRowId = bomEntryRows[rowIndex - 1].id;
          focusField(prevRowId, fieldName);
        } else {
          focusDrawingField("markQty");
        }
        break;
      default:
        break;
    }
  };

  const handleDrawingKeyDown = (e, fieldName) => {
    switch (e.key) {
      case "Enter":
      case "Tab":
      case "ArrowRight":
        e.preventDefault();
        const nextField = getNextDrawingField(fieldName);
        if (nextField) {
          focusDrawingField(nextField);
        } else if (bomEntryRows.length > 0) {
          focusField(bomEntryRows[0].id, "itemNo");
        }
        break;
      case "ArrowLeft":
        e.preventDefault();
        const prevField = getPreviousDrawingField(fieldName);
        if (prevField) {
          focusDrawingField(prevField);
        }
        break;
      case "ArrowDown":
        e.preventDefault();
        if (bomEntryRows.length > 0) {
          focusField(bomEntryRows[0].id, "itemNo");
        }
        break;
      case "ArrowUp":
        e.preventDefault();
        const prevField2 = getPreviousDrawingField(fieldName);
        if (prevField2) {
          focusDrawingField(prevField2);
        }
        break;
      default:
        break;
    }
  };

  const handleDrawingEntryInputChange = (e) => {
    const { name, value } = e.target;
    setDrawingEntryData((prev) => {
      const updatedData = { ...prev, [name]: value };
      if (name === "markQty") {
        const eachMarkLength = parseFloat(updatedData.eachMarkLength) || 0;
        const markQty = parseFloat(value) || 0;
        updatedData.totalMarkLength = (eachMarkLength * markQty).toFixed(3);
      }
      return updatedData;
    });
  };

  const handleBomInputChange = (rowId, e) => {
    const { name, value } = e.target;
    setBomEntryRows((prev) =>
      prev.map((row) => {
        if (String(row.id) === String(rowId)) {
          const updatedRow = { ...row, [name]: value };
          if (
            name === "lengthMm" ||
            name === "widthMm" ||
            name === "itemQty"
          ) {
            const lengthMm =
              parseFloat(name === "lengthMm" ? value : updatedRow.lengthMm) ||
              0;
            const widthMm =
              parseFloat(name === "widthMm" ? value : updatedRow.widthMm) || 0;
            const itemQty =
              parseFloat(name === "itemQty" ? value : updatedRow.itemQty) || 0;
            updatedRow.totalArea = (
              (lengthMm / 1000) *
              (widthMm / 1000) *
              itemQty
            ).toFixed(3);
          }
          return updatedRow;
        }
        return row;
      })
    );
  };

  const handleRemoveBomRow = (rowId) => {
    if (bomEntryRows.length <= 1 && !isEditMode) {
      toast.warning("At least one BOM entry is required for new entries");
      return;
    }
    setBomEntryRows((prev) =>
      prev.filter((row) => String(row.id) !== String(rowId))
    );
    toast.success("BOM entry removed");
  };

  const handleExport = async () => {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet("SQM Template", {
      views: [{ state: "frozen", ySplit: 1 }],
    });

    const headers = [
      "Building Name",
      "Drawing No",
      "Mark No",
      "Each Mark Length",
      "Mark Qty",
      "Total Mark Length",
      "Item No",
      "Section Code",
      "Section Name",
      "Length mm",
      "Width mm",
      "Item Qty",
      "Total Length",
      "Remarks",
    ];

    ws.columns = headers.map((h) => ({ header: h, width: 18 }));

    const headerRow = ws.getRow(1);
    headerRow.values = headers;
    headerRow.font = { bold: true };
    headerRow.alignment = { horizontal: "center", vertical: "middle" };

    const pinkFill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFFFC0CB" },
    };

    const totalRows = 1000;

    for (let r = 2; r <= totalRows + 1; r++) {
      const row = ws.getRow(r);
      row.getCell(13).value = {
        formula: `IF(AND(ISNUMBER(J${r}),ISNUMBER(K${r}),ISNUMBER(L${r})),(J${r}/1000)*(K${r}/1000)*L${r},"")`,
      };
      row.getCell(13).fill = pinkFill;
      row.getCell(4).value = {
        formula: `IF(ISNUMBER(M${r}),M${r},"")`,
      };
      row.getCell(4).fill = pinkFill;
      row.getCell(6).value = {
        formula: `IF(AND(ISNUMBER(D${r}),ISNUMBER(E${r})),D${r}*E${r},"")`,
      };
      row.getCell(6).fill = pinkFill;
      row.commit();
    }

    const buffer = await wb.xlsx.writeBuffer();
    const blob = new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    saveAs(blob, "SQM_Entry_Template.xlsx");
    toast.success("SQM Excel template downloaded!");
  };

  const uploadFileToBackend = async (file) => {
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await api.post(
        `${API_BASE_URL}/uploadDrawingFile/details`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );
      return response.data;
    } catch (error) {
      toast.error(
        "File upload failed: " +
          (error.response?.data?.error || error.message)
      );
      return null;
    }
  };

  const handleAttachFile = (file) => {
    setSelectedFile(file);
    const currentDate = new Date().toISOString().split("T")[0];
    setDrawingEntryData((prev) => ({
      ...prev,
      attachedFileName: file.name,
      attachedFileDate: currentDate,
    }));
    toast.success(`File "${file.name}" attached`);
  };

  const handleImportData = (importedData) => {
    setIsImportedData(true);
    setHasUnsavedImportedData(true);

    if (importedData.drawingEntry) {
      setDrawingEntryData((prev) => ({
        ...prev,
        buildingName:
          importedData.drawingEntry.buildingName || prev.buildingName,
        drawingNo: importedData.drawingEntry.drawingNo || prev.drawingNo,
        markNo: importedData.drawingEntry.markNo || prev.markNo,
        markQty: importedData.drawingEntry.markQty || prev.markQty,
      }));
    }

    if (importedData.bomEntries && importedData.bomEntries.length > 0) {
      setBomEntryRows(
        importedData.bomEntries.map((b) => {
          const lengthMm = parseFloat(b.lengthMm) || 0;
          const widthMm = parseFloat(b.widthMm) || 0;
          const itemQty = parseFloat(b.itemQty) || 0;
          const totalArea = (
            (lengthMm / 1000) *
            (widthMm / 1000) *
            itemQty
          ).toFixed(3);
          return {
            id: `imported_${Date.now()}_${Math.random()
              .toString(36)
              .substr(2, 9)}`,
            itemNo: b.itemNo || "",
            sectionCode: b.sectionCode || "",
            section: b.sectionName || "",
            lengthMm: b.lengthMm || "",
            widthMm: b.widthMm || "",
            itemQty: b.itemQty || "",
            totalArea: totalArea || b.totalLength || "",
            remarks: b.remarks || "",
          };
        })
      );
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

    const processedRows = bomEntries.map((b) => {
      const lengthMm = parseFloat(b.lengthMm) || 0;
      const widthMm = parseFloat(b.widthMm) || 0;
      const itemQty = parseFloat(b.itemQty) || 0;
      const totalArea = ((lengthMm / 1000) * (widthMm / 1000) * itemQty).toFixed(3);
      return {
        id: `ref_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        itemNo: b.itemNo || "",
        sectionCode: b.sectionCode || "",
        section: b.section || "",
        lengthMm: b.lengthMm || "",
        widthMm: b.widthMm || "",
        itemQty: b.itemQty || "",
        totalArea: totalArea || b.totalArea || "",
        remarks: b.remarks || "",
      };
    });

    setBomEntryRows(processedRows);
    setShowRefMarkNoModal(false);
    setIsImportedData(true);
    setHasUnsavedImportedData(true);
  };

  const checkMarkNoDuplicate = async (markNoToCheck) => {
    if (!markNoToCheck?.trim()) return false;
    try {
      const response = await api.get(
        `${API_BASE_URL}/searchBitsDrawingEntriesByMarkNo/details?markNo=${encodeURIComponent(
          markNoToCheck.trim()
        )}`
      );
      const data = response.data || [];
      const sqmData = data.filter(
        (item) => item.drawingentryFlag === "SQM-Y"
      );
      if (sqmData.length === 0) return false;

      if (isEditMode && initialData?.length > 0) {
        const currentMarkIds = initialData
          .map((item) => item.lineId || item.id)
          .filter(Boolean);
        const foundInCurrent = sqmData.some((existing) =>
          currentMarkIds.includes(existing.lineId || existing.id)
        );
        if (foundInCurrent) return false;
      }

      const existing = sqmData[0];
      setDuplicateMarkNoData({
        drawingNo: existing.drawingNo || "N/A",
        buildingName: existing.attribute2V || "N/A",
        markWeight: existing.markWeight || "N/A",
        markQty: existing.markedQty || "N/A",
        createdDate:
          existing.createdDate || new Date().toLocaleDateString(),
      });
      return true;
    } catch (err) {
      toast.error("Failed to check duplicate Mark No");
      return false;
    }
  };

  const handleSaveAll = async () => {
    setLoading(true);

    try {
      if (
        !drawingEntryData.drawingNo ||
        !drawingEntryData.markNo ||
        !drawingEntryData.markQty
      ) {
        toast.error("Drawing No, Mark No, and Mark Qty are required");
        return;
      }

      const qty = parseInt(drawingEntryData.markQty, 10);
      if (isNaN(qty) || qty <= 0) {
        toast.error("Mark Qty must be a positive integer");
        return;
      }

      const validRows = bomEntryRows.filter(
        (r) =>
          r.itemNo ||
          r.sectionCode ||
          r.section ||
          r.lengthMm ||
          r.widthMm ||
          r.itemQty
      );
      if (validRows.length === 0) {
        toast.error("Add at least one valid BOM row");
        return;
      }

      const isDuplicate = await checkMarkNoDuplicate(drawingEntryData.markNo);
      if (isDuplicate) {
        setShowDuplicateMarkNoPopup(true);
        return;
      }

      let fileDetails = null;
      let fileUploadDate = drawingEntryData.attachedFileDate;
      if (selectedFile) {
        fileDetails = await uploadFileToBackend(selectedFile);
        if (!fileDetails) {
          toast.error("File upload failed. Please try again.");
          return;
        }
        fileUploadDate = new Date().toISOString().split("T")[0];
      }

      const payload = validRows.map((row) => ({
        drawingNo: drawingEntryData.drawingNo.trim(),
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
        attribute3V:
          department.trim() !== "N/A" ? department.trim() : "",
        attribute4V:
          workLocation.trim() !== "N/A" ? workLocation.trim() : "",
        attribute1N: parseFloat(row.itemNo) || null,
        lengthMm: parseFloat(row.lengthMm) || null,
        widthMm: parseFloat(row.widthMm) || null,
        itemQtyNew: parseFloat(row.itemQty) || null,
        totalLengthMtr: parseFloat(row.totalArea) || null,
        remarks: row.remarks?.trim() || "",
        uom: displayUom.trim(),
        drawingentryFlag: "SQM-Y",
        parentLineId: parentLineId || null,
        dataModuleAssigned:
          drawingEntryData.dataModuleAssigned ||
          filterData?.dataModule ||
          null,
        serviceDescAssigned:
          drawingEntryData.serviceDescription ||
          filterData?.serviceDescription ||
          null,
        drawingReceivedDate: drawingEntryData.drawingReceivedDate || null,
        targetDate: drawingEntryData.targetDate || null,
        fileName: fileDetails
          ? fileDetails.fileName
          : drawingEntryData.attachedFileName || "",
        fileType: fileDetails ? fileDetails.fileType : "",
        attachedFileName: fileDetails
          ? fileDetails.originalFileName
          : drawingEntryData.attachedFileName || "",
        attachedFilePath: fileDetails ? fileDetails.fullFilePath : "",
        fileUrl: fileDetails
          ? `${API_BASE_URL}/files/${fileDetails.fileName}`
          : "",
        fileUploadDate: fileUploadDate,
      }));

      if (isEditMode) {
        for (const row of validRows) {
          const lineId =
            row.id && !String(row.id).startsWith("square_meter_row_")
              ? row.id
              : null;
          if (lineId) {
            const dto = payload.find(
              (p) =>
                p.sessionCode === row.sectionCode &&
                p.attribute1N === (parseFloat(row.itemNo) || null)
            );
            await api.put(
              `${API_BASE_URL}/updateBitsDrawingEntry/details?lineId=${lineId}`,
              dto || payload[0]
            );
          }
        }
        toast.success("Updated successfully!");
        onSaveSuccess();
      } else {
        await api.post(
          `${API_BASE_URL}/createBulkBitsDrawingEntries/details`,
          payload
        );
        toast.success(`Saved ${payload.length} entries successfully!`);
        resetFormAfterSave();
      }
    } catch (err) {
      toast.error(
        err.response?.data?.message || err.message || "Failed to save"
      );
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

      if (!markNoToCheck || !currentWorkOrder) {
        toast.error("Mark No or Work Order missing");
        return;
      }

      const response = await api.get(
        `${API_BASE_URL}/searchBitsDrawingEntriesByMarkNo/details?markNo=${encodeURIComponent(
          markNoToCheck
        )}`
      );

      let existing = (response.data || []).filter(
        (item) =>
          item.attribute1V?.trim().toUpperCase() === currentWorkOrder &&
          item.drawingentryFlag === "SQM-Y"
      );

      if (existing.length === 0) {
        toast.info("No existing SQM records found to update");
        resetFormAfterSave();
        return;
      }

      const oldMarkedQty = Number(existing[0].markedQty || 0);
      const oldTotalMarkedWgt = Number(existing[0].totalMarkedWgt || 0);

      const newMarkedQty = Number(drawingEntryData.markQty) || 0;
      const newMarkWeight = Number(drawingEntryData.eachMarkLength) || 0;
      const newTotalMarkedWgt = newMarkWeight * newMarkedQty;

      const grandMarkedQty = oldMarkedQty + newMarkedQty;
      const grandTotalMarkedWgt = oldTotalMarkedWgt + newTotalMarkedWgt;

      let fileDetails = null;
      if (selectedFile) {
        fileDetails = await uploadFileToBackend(selectedFile);
      }

      for (const row of existing) {
        const updatedDto = {
          lineId: row.lineId,
          drawingNo:
            drawingEntryData.drawingNo || row.drawingNo || "",
          drawingReceivedDate:
            drawingEntryData.drawingReceivedDate || null,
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
          itemQtyNew: Number(row.itemQtyNew || 0),
          totalLengthMtr: Number(row.totalLengthMtr || 0),
          remarks: row.remarks || "",
          orderId: drawingEntryData.orderId || row.orderId,
          attribute1V:
            drawingEntryData.workOrder || row.attribute1V || "",
          attribute2V:
            drawingEntryData.buildingName || row.attribute2V || "",
          attribute3V:
            department.trim() !== "N/A"
              ? department.trim()
              : row.attribute3V || "",
          attribute4V:
            workLocation.trim() !== "N/A"
              ? workLocation.trim()
              : row.attribute4V || "",
          attribute1N: Number(row.attribute1N || 0),
          uom: displayUom.trim(),
          drawingentryFlag: "SQM-Y",
          parentLineId: parentLineId || row.parentLineId || null,
          serviceDescAssigned:
            drawingEntryData.serviceDescription ||
            row.serviceDescAssigned ||
            null,
          dataModuleAssigned:
            drawingEntryData.dataModuleAssigned ||
            row.dataModuleAssigned ||
            null,
          tenantId: row.tenantId || "DEFAULT",
          lastUpdatedBy: "system_merge",
          fileName: fileDetails
            ? fileDetails.fileName
            : row.fileName || "",
          fileType: fileDetails
            ? fileDetails.fileType
            : row.fileType || "",
          attachedFileName: fileDetails
            ? fileDetails.originalFileName
            : row.attachedFileName || "",
          attachedFilePath: fileDetails
            ? fileDetails.fullFilePath
            : row.attachedFilePath || "",
          fileUrl: fileDetails
            ? `${API_BASE_URL}/files/${fileDetails.fileName}`
            : row.fileUrl || "",
        };

        await api.put(
          `${API_BASE_URL}/updateBitsDrawingEntry/details?lineId=${row.lineId}`,
          updatedDto
        );
      }

      toast.success(
        `Updated ${existing.length} existing SQM entries with summed quantities`
      );
      resetFormAfterSave();
    } catch (error) {
      toast.error(
        "Failed to update: " +
          (error.response?.data?.message ||
            error.message ||
            "Unknown error")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDuplicateCancel = () => {
    setShowDuplicateMarkNoPopup(false);
    setDuplicateMarkNoData(null);
    setLoading(false);
  };

  return (
    <div className="squareElephantMeteration">
      <div className="selectedConfigContainer">
        <div className="selectedConfigHeader">SELECTED FILTERS:</div>
        <div className="selectedConfigItems">
          <div className="configItem">
            <span className="configLabel">WORK ORDER:</span>
            <span className="configValue">
              {drawingEntryData.workOrder || "N/A"}
            </span>
          </div>
          <div className="configItem">
            <span className="configLabel">CLIENT NAME:</span>
            <span className="configValue">
              {drawingEntryData.clientName || "N/A"}
            </span>
          </div>
          <div className="configItem">
            <span className="configLabel">SERVICE DESCRIPTION:</span>
            <span className="configValue">
              {drawingEntryData.serviceDescription || "N/A"}
            </span>
          </div>
          <div className="configItem">
            <span className="configLabel">DEPARTMENT:</span>
            <span className="configValue">{department}</span>
          </div>
          <div className="configItem">
            <span className="configLabel">WORK LOCATION:</span>
            <span className="configValue">{workLocation}</span>
          </div>
          <div className="configItem">
            <span className="configLabel">DATA MODULE:</span>
            <span
              className="configValue"
              style={{
                fontWeight: "600",
                color:
                  drawingEntryData.dataModuleAssigned &&
                  drawingEntryData.dataModuleAssigned !== "Not Assigned"
                    ? "#1e40af"
                    : "#dc2626",
                backgroundColor:
                  drawingEntryData.dataModuleAssigned &&
                  drawingEntryData.dataModuleAssigned !== "Not Assigned"
                    ? "#dbeafe"
                    : "#fee2e2",
                padding: "2px 8px",
                borderRadius: "4px",
              }}
            >
              {drawingEntryData.dataModuleAssigned ||
                filterData?.dataModule ||
                "Not Assigned"}
            </span>
          </div>
          <div className="configItem">
            <span className="configLabel">UOM:</span>
            <span className="configValue">{displayUom}</span>
          </div>
          <div className="configItem">
            <span className="configLabel">PARENT LINE ID:</span>
            <span className="configValue">
              {parentLineId ?? "Not Found"}
            </span>
          </div>
          {hasUnsavedImportedData && (
            <div
              className="configItem"
              style={{
                backgroundColor: "#fff3cd",
                border: "1px solid #ffeaa7",
                borderRadius: "4px",
                padding: "4px 8px",
              }}
            >
              <span
                className="configLabel"
                style={{ color: "#856404", fontWeight: "bold" }}
              >
                STATUS:
              </span>
              <span
                className="configValue"
                style={{ color: "#856404", fontWeight: "bold" }}
              >
                📋 Imported Data (Click Save to Store)
              </span>
            </div>
          )}
        </div>
        <button
          className="backToDrawingEntryButton"
          onClick={onBackToSearch}
        >
          <FaArrowLeft className="backToDrawingEntryIcon" />
          {isEditMode ? "Back to Search" : "Back to Wrapper"}
        </button>
      </div>

      <div className="squareLionMeteration">
        <div className="squareTigerMeteration">
          <h3>
            {isEditMode
              ? "Edit Square Meter Entry"
              : "New Square Meter Entry"}
          </h3>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <button
            className="squareGiraffeMeteration squareSaveBtnMeteration"
            onClick={() => setShowImportModal(true)}
          >
            <CiImport className="squareRefreshIconMeteration" />
            <span>Import</span>
          </button>

          <button
            className="squareGiraffeMeteration squareSaveBtnMeteration"
            onClick={() => setShowAttachmentModal(true)}
          >
            <FaPaperclip className="squareRefreshIconMeteration" />
            <span>Attach</span>
          </button>

          {selectedFile && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                padding: "8px 14px",
                backgroundColor: "#d4edda",
                border: "1px solid #c3e6cb",
                borderRadius: "8px",
                fontSize: "14px",
                color: "#155724",
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              }}
            >
              <FaPaperclip size={16} />
              <span style={{ fontWeight: "500" }}>{selectedFile.name}</span>
              <button
                type="button"
                onClick={() => {
                  setSelectedFile(null);
                  setDrawingEntryData((prev) => ({
                    ...prev,
                    attachedFileName: "",
                    attachedFileDate: "",
                  }));
                  toast.info(`File "${selectedFile.name}" removed`);
                }}
                style={{
                  marginLeft: "10px",
                  background: "transparent",
                  border: "none",
                  color: "#dc3545",
                  fontSize: "18px",
                  fontWeight: "bold",
                  cursor: "pointer",
                  width: "24px",
                  height: "24px",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
                title="Remove attached file"
              >
                ×
              </button>
            </div>
          )}

          <button
            className="squareGiraffeMeteration squareSaveBtnMeteration"
            onClick={handleExport}
          >
            <BiExport className="squareRefreshIconMeteration" />
            <span>Export</span>
          </button>

          <button
            className={`squareGiraffeMeteration squareSaveBtnMeteration ${
              hasUnsavedImportedData ? "pulse-animation" : ""
            }`}
            onClick={handleSaveAll}
            disabled={loading}
            style={{
              backgroundColor: hasUnsavedImportedData ? "#28a745" : "",
              boxShadow: hasUnsavedImportedData
                ? "0 0 15px rgba(40, 167, 69, 0.6)"
                : "",
              border: hasUnsavedImportedData ? "2px solid #28a745" : "",
            }}
          >
            {loading ? (
              <>
                <AiOutlineLoading3Quarters className="squareSpinIconMeteration" />
                <span>{isEditMode ? "Updating..." : "Saving..."}</span>
              </>
            ) : (
              <>
                <MdSave className="squareRefreshIconMeteration" />
                <span>Save</span>
              </>
            )}
          </button>

          <button
            className="squareGiraffeMeteration squareSaveBtnMeteration"
            onClick={() => setShowRefMarkNoModal(true)}
            disabled={loading}
          >
            <span>Ref Mark No</span>
          </button>
        </div>
      </div>

      <div className="squareZebraMeteration">
        <div className="squareHippoMeteration">
          <div className="squareRhinoMeteration">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                width: "100%",
              }}
            >
              <h4
                style={{
                  margin: 0,
                  fontSize: "18px",
                  fontWeight: "600",
                  color: "black",
                }}
              >
                DRAWING ENTRY
              </h4>
            </div>
          </div>
        </div>
      </div>

      <div className="squareLeopardMeteration">
        {loading && (
          <div className="squarePantherMeteration">
            <div className="squareJaguarMeteration">
              <AiOutlineLoading3Quarters />
            </div>
            <div className="squareCougarMeteration">
              {isEditMode ? "Updating data..." : "Saving data..."}
            </div>
          </div>
        )}
        <div className="squareTableWrapperMeteration">
          <table className="squareLynxMeteration">
            <thead>
              <tr>
                <th>Building Name</th>
                <th>Drawing No</th>
                <th>Drawing Received Date</th>
                <th>Target Date</th>
                <th>Mark No</th>
                <th>Each Mark Area</th>
                <th>Mark Qty</th>
                <th>Total Mark Area</th>
              </tr>
            </thead>
            <tbody>
              <tr className="squareBearMeteration">
                <td>
                  <input
                    ref={(el) =>
                      (drawingInputRefs.current["buildingName"] = el)
                    }
                    type="text"
                    name="buildingName"
                    value={drawingEntryData.buildingName}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (/^[A-Za-z0-9\s]*$/.test(val)) {
                        handleDrawingEntryInputChange(e);
                      }
                    }}
                    onKeyDown={(e) =>
                      handleDrawingKeyDown(e, "buildingName")
                    }
                    className="squareFoxMeteration"
                    placeholder="Building Name"
                  />
                </td>
                <td>
                  <input
                    ref={(el) =>
                      (drawingInputRefs.current["drawingNo"] = el)
                    }
                    type="text"
                    name="drawingNo"
                    value={drawingEntryData.drawingNo}
                    onChange={handleDrawingEntryInputChange}
                    onKeyDown={(e) => handleDrawingKeyDown(e, "drawingNo")}
                    className="squareFoxMeteration"
                    placeholder="Drawing No"
                    required
                  />
                </td>
                <td>
                  <input
                    ref={(el) =>
                      (drawingInputRefs.current["drawingReceivedDate"] = el)
                    }
                    type="date"
                    name="drawingReceivedDate"
                    value={drawingEntryData.drawingReceivedDate}
                    onChange={handleDrawingEntryInputChange}
                    onKeyDown={(e) =>
                      handleDrawingKeyDown(e, "drawingReceivedDate")
                    }
                    className="squareFoxMeteration"
                  />
                </td>
                <td>
                  <input
                    ref={(el) =>
                      (drawingInputRefs.current["targetDate"] = el)
                    }
                    type="date"
                    name="targetDate"
                    value={drawingEntryData.targetDate}
                    onChange={handleDrawingEntryInputChange}
                    onKeyDown={(e) =>
                      handleDrawingKeyDown(e, "targetDate")
                    }
                    className="squareFoxMeteration"
                  />
                </td>
                <td>
                  <input
                    ref={(el) => (drawingInputRefs.current["markNo"] = el)}
                    type="text"
                    name="markNo"
                    value={drawingEntryData.markNo}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (/^[a-zA-Z0-9\-\/._\s]*$/.test(val)) {
                        setDrawingEntryData((prev) => ({
                          ...prev,
                          markNo: val.toUpperCase(),
                        }));
                      }
                    }}
                    onKeyDown={(e) => handleDrawingKeyDown(e, "markNo")}
                    className="squareFoxMeteration"
                    placeholder="Mark No"
                    required
                  />
                </td>
                <td>
                  <input
                    type="number"
                    step="0.001"
                    name="eachMarkLength"
                    value={drawingEntryData.eachMarkLength || ""}
                    className="squareFoxMeteration readonly"
                    placeholder="Each Mark Area"
                    readOnly
                  />
                </td>
                <td>
                  <input
                    ref={(el) =>
                      (drawingInputRefs.current["markQty"] = el)
                    }
                    type="number"
                    name="markQty"
                    value={drawingEntryData.markQty}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === "" || /^[0-9]+$/.test(val)) {
                        handleDrawingEntryInputChange(e);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (["e", "E", "-", "+"].includes(e.key))
                        e.preventDefault();
                      handleDrawingKeyDown(e, "markQty");
                    }}
                    className="squareFoxMeteration"
                    placeholder="Mark Qty"
                    min="1"
                    max="1000"
                    required
                  />
                </td>
                <td>
                  <input
                    type="number"
                    step="0.001"
                    name="totalMarkLength"
                    value={drawingEntryData.totalMarkLength || ""}
                    className="squareFoxMeteration readonly"
                    placeholder="Total Mark Area"
                    readOnly
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div className="squareZebraMeteration squareServiceSectionMeteration">
        <div className="squareHippoMeteration">
          <div className="squareRhinoMeteration">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                width: "100%",
              }}
            >
              <h4
                style={{
                  margin: 0,
                  fontSize: "18px",
                  fontWeight: "600",
                  color: "black",
                }}
              >
                BOM ENTRY
              </h4>
            </div>
          </div>
        </div>
      </div>

      <div className="squareLeopardMeteration">
        <div className="squareTableWrapperMeteration">
          <table className="squareLynxMeteration squareServiceTableMeteration">
            <thead>
              <tr>
                <th>Item No</th>
                <th>Section Code</th>
                <th>Section</th>
                <th>Length(mm)</th>
                <th>Width(mm)</th>
                <th>Item QTY</th>
                <th>Total Area (M²)</th>
                <th>Remarks</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bomEntryRows.map((formData) => (
                <tr key={formData.id} className="squareBearMeteration">
                  <td>
                    <input
                      ref={(el) =>
                        (inputRefs.current[`${formData.id}_itemNo`] = el)
                      }
                      type="text"
                      name="itemNo"
                      value={formData.itemNo}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (/^\d*\.?\d*$/.test(val)) {
                          handleBomInputChange(formData.id, e);
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "-") e.preventDefault();
                        handleKeyDown(e, formData.id, "itemNo");
                      }}
                      className="squareFoxMeteration squareServiceInputMeteration"
                      placeholder="Item No"
                    />
                  </td>
                  <td>
                    <ServiceCodeSelector
                      value={formData.sectionCode}
                      onSelect={(code, name) =>
                        handleSectionCodeSelect(formData.id, code, name)
                      }
                      placeholder="Select Code"
                    />
                  </td>
                  <td>
                    <input
                      ref={(el) =>
                        (inputRefs.current[`${formData.id}_section`] = el)
                      }
                      type="text"
                      name="section"
                      value={formData.section}
                      readOnly
                      className="squareFoxMeteration squareServiceInputMeteration"
                      placeholder="Section"
                    />
                  </td>
                  <td>
                    <input
                      ref={(el) =>
                        (inputRefs.current[`${formData.id}_lengthMm`] = el)
                      }
                      type="number"
                      step="0.01"
                      name="lengthMm"
                      value={formData.lengthMm}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === "" || Number(val) >= 0) {
                          handleBomInputChange(formData.id, e);
                        }
                      }}
                      onKeyDown={(e) => {
                        if (["e", "E", "-", "+"].includes(e.key))
                          e.preventDefault();
                        handleKeyDown(e, formData.id, "lengthMm");
                      }}
                      className="squareFoxMeteration squareServiceInputMeteration"
                      placeholder="Length(mm)"
                      min="0"
                    />
                  </td>
                  <td>
                    <input
                      ref={(el) =>
                        (inputRefs.current[`${formData.id}_widthMm`] = el)
                      }
                      type="number"
                      step="0.01"
                      name="widthMm"
                      value={formData.widthMm}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === "" || Number(val) >= 0) {
                          handleBomInputChange(formData.id, e);
                        }
                      }}
                      onKeyDown={(e) => {
                        if (["e", "E", "-", "+"].includes(e.key))
                          e.preventDefault();
                        handleKeyDown(e, formData.id, "widthMm");
                      }}
                      className="squareFoxMeteration squareServiceInputMeteration"
                      placeholder="Width(mm)"
                      min="0"
                    />
                  </td>
                  <td>
                    <input
                      ref={(el) =>
                        (inputRefs.current[`${formData.id}_itemQty`] = el)
                      }
                      type="number"
                      name="itemQty"
                      value={formData.itemQty}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val === "" || Number(val) >= 0) {
                          handleBomInputChange(formData.id, e);
                        }
                      }}
                      onKeyDown={(e) => {
                        if (["e", "E", "-", "+"].includes(e.key))
                          e.preventDefault();
                        handleKeyDown(e, formData.id, "itemQty");
                      }}
                      className="squareFoxMeteration squareServiceInputMeteration"
                      placeholder="Item Qty"
                      min="1"
                      max="1000"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      step="0.001"
                      name="totalArea"
                      value={formData.totalArea}
                      className="squareFoxMeteration squareServiceInputMeteration readonly"
                      placeholder="Total Area (M²)"
                      readOnly
                    />
                  </td>
                  <td>
                    <input
                      ref={(el) =>
                        (inputRefs.current[`${formData.id}_remarks`] = el)
                      }
                      type="text"
                      name="remarks"
                      value={formData.remarks}
                      onChange={(e) => handleBomInputChange(formData.id, e)}
                      onKeyDown={(e) =>
                        handleKeyDown(e, formData.id, "remarks")
                      }
                      className="squareFoxMeteration squareServiceInputMeteration"
                      placeholder="Remarks"
                    />
                  </td>
                  <td>
                    <div className="squareActionsMeteration">
                      <button
                        onClick={() => handleRemoveBomRow(formData.id)}
                        className="squareActionButtonMeteration squareDeleteButtonMeteration"
                        title="Delete"
                        disabled={loading}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              <tr className="squareTotalRowMeteration">
                <td colSpan="6" className="squareTotalLabelMeteration">
                  <strong>Total Area Sum (M²)</strong>
                </td>
                <td className="squareTotalValueMeteration">
                  <strong>{totalBomArea.toFixed(3)}</strong>
                </td>
                <td colSpan="2"></td>
              </tr>
              {bomEntryRows.length === 0 && (
                <tr className="squareYakMeteration">
                  <td colSpan="9">
                    <div className="squareCamelMeteration">
                      <div className="squareLlamaMeteration">
                        No BOM records found.
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showDuplicateMarkNoPopup && duplicateMarkNoData && (
        <DuplicateMarkNo
          isOpen={showDuplicateMarkNoPopup}
          onCancel={handleDuplicateCancel}
          onConfirm={handleDuplicateConfirm}
          markNo={drawingEntryData.markNo}
          existingData={duplicateMarkNoData}
        />
      )}

      {showImportModal && (
        <ImportExcel
          isOpen={showImportModal}
          onClose={() => setShowImportModal(false)}
          onImport={handleImportData}
          mode="sqm"
        />
      )}

      {showAttachmentModal && (
        <Attachmentdrawingfileimport
          isOpen={showAttachmentModal}
          onClose={() => setShowAttachmentModal(false)}
          onAttach={handleAttachFile}
        />
      )}

      {showRefMarkNoModal && (
        <SqmRefMarkNo
          isOpen={showRefMarkNoModal}
          onClose={() => setShowRefMarkNoModal(false)}
          onConfirm={handleRefMarkNoConfirm}
        />
      )}

      <ToastContainer />
    </div>
  );
};

export default SquareMeterDrawingEntry;