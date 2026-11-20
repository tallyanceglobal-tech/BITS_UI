import { useState, useRef } from "react";
import { FaPlus, FaTimes, FaFileExcel, FaTrash } from "react-icons/fa";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";
import "../Drawing Entry Component/importexcelfilepopup";
import api from "../config/apiinstance";
import API_NATURAL from "../config/api";

const ServiceImport = ({ isOpen, onClose }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef(null);

  const API_URL = `${API_NATURAL.MAIN_API}/api/V2.0/service_code_entry`;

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
    if (files.length > 0) handleFileSelection(files[0]);
  };

  const handleFileSelection = (file) => {
    const allowedTypes = [
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-excel",
    ];

    if (!allowedTypes.includes(file.type)) {
      toast.error("Only Excel files (.xlsx, .xls) are allowed!");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error("File too large! Max 10MB");
      return;
    }

    setSelectedFile(file);
    toast.success("File ready for import!");
  };

  const handleBrowseClick = () => fileInputRef.current?.click();

  const handleFileInputChange = (e) => {
    const file = e.target.files[0];
    if (file) handleFileSelection(file);
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const parseExcel = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: "array" });
          const sheet = workbook.Sheets[workbook.SheetNames[0]];
          const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });

          if (rows.length < 2) {
            return reject("Excel must have at least 1 data row");
          }

          const headers = rows[0].map(h => (h ? h.toString().trim() : ""));
          const expected = ["Code", "Name", "WGT", "Area"];
          const match = expected.every((h, i) => headers[i] === h);
          if (!match) {
            return reject("Wrong template! Use the Export Template button first.");
          }

          const dataRows = rows.slice(1).filter(row =>
            row.some(cell => cell !== undefined && cell !== null && cell !== "")
          );

          if (dataRows.length === 0) {
            return reject("No data found in Excel");
          }

          const serviceCodes = dataRows.map((row, idx) => {
            if (row.length < 4) {
              throw new Error(`Row ${idx + 2}: Missing columns`);
            }
            return {
              code: (row[0] || "").toString().trim(),
              name: (row[1] || "").toString().trim(),
              wgt: parseFloat(row[2]) || 0,
              area: parseFloat(row[3]) || 0,
            };
          });

          serviceCodes.forEach((item, idx) => {
            if (!item.code) throw new Error(`Row ${idx + 2}: Code is required`);
            if (!item.name) throw new Error(`Row ${idx + 2}: Name is required`);
          });

          resolve(serviceCodes);
        } catch (err) {
          reject(err.message || "Failed to read Excel");
        }
      };
      reader.onerror = () => reject("File reading error");
      reader.readAsArrayBuffer(file);
    });
  };

  const handleImport = async () => {
    if (!selectedFile) return;

    setIsProcessing(true);
    try {
      const data = await parseExcel(selectedFile);

      const results = await Promise.all(
        data.map(async (item) => {
          const res = await api.post(API_URL, item);
          return res.data;
        })
      );

      toast.success(`Successfully imported ${results.length} service codes!`, {
        autoClose: 5000,
      });

      handleRemoveFile();
      onClose();
      window.location.reload();
    } catch (error) {
      toast.error("Import failed: " + error, { autoClose: 8000 });
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="import-excel-overlay">
      <div className="import-excel-modal">
        <div className="import-excel-header">
          <h3>Import Service Codes</h3>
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
              <p>Drag & drop or <span className="browse-link">browse file</span></p>
              <p className="file-size-limit">Only .xlsx files • Max 10MB</p>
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
              <button className="action-btn delete-btn" onClick={handleRemoveFile}>
                <FaTrash />
              </button>
            </div>
          )}

          {selectedFile && (
            <div className="import-excel-actions">
              <button
                className="import-excel-save-btn"
                onClick={handleImport}
                disabled={isProcessing}
              >
                {isProcessing ? "Importing..." : "Import to Database"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ServiceImport;