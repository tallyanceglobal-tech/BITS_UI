import { useState, useRef } from "react";
import { FaPlus, FaTimes, FaFileExcel, FaTrash } from "react-icons/fa";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";
import "../Drawingentrydesign/importexcelfiledesign.css";

const ImportExcel = ({ isOpen, onClose, onImport, mode }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef(null);

  const expectedHeaders = mode === "meter" ? [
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
    "Item Qty",
    "Total Length",
    "Remarks"
  ] : mode === "inchmeter" ? [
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
    "Dia mm",
    "Item Qty",
    "Total Length",
    "Remarks"
  ] : mode === "sqm" ? [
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
    "Remarks"
  ] : mode === "cum" ? [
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
    "Height mm",
    "Item Qty",
    "Total Length",
    "Remarks"
  ] : mode === "noseach" ? [
    "Building Name",
    "Drawing No",
    "Mark No",
    "Each Mark Qty",
    "Mark Qty",
    "Total Mark Qty",
    "Item No",
    "Section Code",
    "Section Name",
    "Item Qty",
    "Qty",
    "Total Qty",
    "Remarks"
  ] : [
    "Building Name",
    "Drawing No",
    "Drawing Received Date",
    "Target Date",
    "Mark No",
    "Mark Wgt",
    "Mark Qty",
    "Total Mark Weight",
    "Item No",
    "Section Code",
    "Section Name",
    "Width (Default: 1000)",
    "Length",
    "Section Weight",
    "Item Weight",
    "Item Qty",
    "Total Item Weight",
  ];

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelection(files[0]);
    }
  };

  const handleFileSelection = (file) => {
    const allowedTypes = [
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-excel",
    ];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Please select a valid Excel file (.xlsx or .xls)");
      return;
    }

    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      toast.error("File size exceeds 10MB limit");
      return;
    }

    setSelectedFile(file);
    toast.success("File selected successfully!");
  };

  const handleBrowseClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileInputChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      handleFileSelection(file);
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const formatExcelDate = (excelDate) => {
    if (typeof excelDate === "number") {
      const date = new Date((excelDate - 25569) * 86400 * 1000);
      return date.toISOString().split("T")[0];
    } else if (typeof excelDate === "string") {
      const date = new Date(excelDate);
      if (!isNaN(date.getTime())) {
        return date.toISOString().split("T")[0];
      }
    }
    return excelDate || "";
  };

  const parseExcelData = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: "array" });
          const sheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[sheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

          if (jsonData.length < 2) {
            reject(new Error("Excel file must contain at least a header row and one data row"));
            return;
          }

          const headers = jsonData[0].map((h) => (h ? h.toString().trim() : ""));
          const headersMatch = expectedHeaders.every((header, index) => headers[index] === header);
          if (!headersMatch) {
            reject(new Error("Excel file headers do not match the expected format"));
            return;
          }

          const dataRows = jsonData.slice(1).filter((row) => row.some((cell) => cell !== undefined && cell !== ""));
          if (dataRows.length === 0) {
            reject(new Error("No data rows found in Excel file"));
            return;
          }

          const processedData = {
            drawingEntry: null,
            bomEntries: [],
          };

          if (mode === "meter" || mode === "inchmeter" || mode === "sqm" || mode === "cum" || mode === "noseach") {
            const firstRow = dataRows[0];
            processedData.drawingEntry = {
              buildingName: firstRow[0] || "",
              drawingNo: firstRow[1] || "",
              markNo: firstRow[2] || "",
              eachMarkLength: firstRow[3] ? Number(firstRow[3]).toFixed(3) : "",
              markQty: firstRow[4] ? String(firstRow[4]) : "",
              totalMarkLength: firstRow[5] ? Number(firstRow[5]).toFixed(3) : "",
            };

            dataRows.forEach((row) => {
              const bomEntry = {
                itemNo: row[6] ? String(row[6]) : "",
                sectionCode: row[7] || "",
                sectionName: row[8] || "",
                lengthMm: mode !== "noseach" ? (row[9] ? String(row[9]) : "") : "",
                widthMm: (mode === "sqm" || mode === "cum") ? (row[10] ? String(row[10]) : "") : "",
                heightMm: mode === "cum" ? (row[11] ? String(row[11]) : "") : "",
                itemQty: mode === "noseach" ? (row[9] ? String(row[9]) : "") : (row[10] ? String(row[10]) : ""),
                qty: mode === "noseach" ? (row[10] ? String(row[10]) : "") : "",
                totalLength: mode === "noseach" ? (row[11] ? Number(row[11]).toFixed(3) : "") : (row[12] ? Number(row[12]).toFixed(3) : ""),
                remarks: mode === "noseach" ? (row[12] || "") : (row[13] || ""),
              };

              if (Object.values(bomEntry).some((value) => value !== "")) {
                processedData.bomEntries.push(bomEntry);
              }
            });
          } else {
            // default / fallback mode (weight-based)
            const firstRow = dataRows[0];
            processedData.drawingEntry = {
              plantLocation: firstRow[0] || "",
              drawingNo: firstRow[1] || "",
              drawingReceivedDate: firstRow[2] ? formatExcelDate(firstRow[2]) : "",
              targetDate: firstRow[3] ? formatExcelDate(firstRow[3]) : "",
              markNo: firstRow[4] || "",
              markWeight: firstRow[5] ? Number(firstRow[5]).toFixed(3) : "",
              markQty: firstRow[6] ? String(firstRow[6]) : "",
              totalMarkWeight: firstRow[7] ? Number(firstRow[7]).toFixed(3) : "",
            };

            dataRows.forEach((row) => {
              const bomEntry = {
                itemNo: row[8] ? String(row[8]) : "",
                sectionCode: row[9] || "",
                sectionName: row[10] || "",
                width: row[11] ? String(row[11]) : "1000",
                length: row[12] ? Number(row[12]).toFixed(2) : "",
                secWeight: row[13] ? Number(row[13]).toFixed(3) : "",
                itemWeight: row[14] ? Number(row[14]).toFixed(3) : "",
                itemQty: row[15] ? String(row[15]) : "",
                totalItemWeight: row[16] ? Number(row[16]).toFixed(3) : "",
              };

              if (Object.values(bomEntry).some((value) => value !== "")) {
                processedData.bomEntries.push(bomEntry);
              }
            });
          }

          resolve(processedData);
        } catch (error) {
          reject(new Error("Failed to parse Excel file: " + error.message));
        }
      };

      reader.onerror = () => {
        reject(new Error("Failed to read file"));
      };

      reader.readAsArrayBuffer(file);
    });
  };

  const handleSave = async () => {
    if (!selectedFile) {
      toast.error("Please select a file first");
      return;
    }

    setIsProcessing(true);
    try {
      const parsedData = await parseExcelData(selectedFile);
      if (!parsedData.drawingEntry || parsedData.bomEntries.length === 0) {
        toast.error("No valid data found in Excel file");
        return;
      }

      onImport(parsedData);

      toast.success(`Successfully imported data: 1 Drawing Entry and ${parsedData.bomEntries.length} BOM Entries`);
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      onClose();
    } catch (error) {
      console.error("Import error:", error);
      toast.error(error.message || "Failed to import Excel file");
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="import-excel-overlay">
      <div className="import-excel-modal">
        <div className="import-excel-header">
          <h3>Upload Files</h3>
          <button className="import-excel-close" onClick={onClose}>
            <FaTimes />
          </button>
        </div>

        <div className="import-excel-content">
          <div
            className={`import-excel-dropzone ${isDragOver ? "drag-over" : ""}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={handleBrowseClick}
          >
            <div className="import-excel-dropzone-content">
              <FaPlus className="import-excel-plus-icon" />
              <p>
                Drag & drop or <span className="browse-link">browse file</span>
              </p>
              <p className="file-size-limit">Max file size: 10MB</p>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls"
            onChange={handleFileInputChange}
            style={{ display: "none" }}
          />

          {selectedFile && (
            <div className="import-excel-file-preview">
              <div className="file-info">
                <FaFileExcel className="file-icon" />
                <div className="file-details">
                  <span className="file-name">{selectedFile.name}</span>
                  <span className="file-size">{formatFileSize(selectedFile.size)}</span>
                </div>
              </div>
              <div className="file-actions">
                <button className="action-btn delete-btn" onClick={handleRemoveFile} title="Delete">
                  <FaTrash />
                </button>
              </div>
            </div>
          )}

          {selectedFile && (
            <div className="import-excel-actions">
              <button className="import-excel-save-btn" onClick={handleSave} disabled={isProcessing}>
                {isProcessing ? "Processing..." : "Upload"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImportExcel;