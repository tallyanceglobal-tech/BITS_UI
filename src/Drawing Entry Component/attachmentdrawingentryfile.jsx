import { useState, useRef } from "react";
import { FaPlus, FaTimes, FaFile, FaTrash } from "react-icons/fa";
import { toast } from "react-toastify";
import "../Drawingentrydesign/importexcelfiledesign.css";

const Attachmentdrawingfileimport = ({ isOpen, onClose, onAttach }) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef(null);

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
    const maxSize = 50 * 1024 * 1024; // 50MB
    if (file.size > maxSize) {
      toast.error("File size exceeds 50MB limit");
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

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error("Please select a file first");
      return;
    }

    setIsProcessing(true);
    try {
      // Simulate upload or pass file to parent
      onAttach(selectedFile);
      toast.success(`File "${selectedFile.name}" attached successfully!`);
      onClose();
    } catch (error) {
      toast.error("Failed to attach file");
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="import-excel-overlay">
      <div className="import-excel-modal">
        <div className="import-excel-header">
          <h3>Attach Drawing File</h3>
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
              <p className="file-size-limit">Max file size: 50MB (PDF, Word, Image, etc.)</p>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="*/*"
            onChange={handleFileInputChange}
            style={{ display: "none" }}
          />

          {selectedFile && (
            <div className="import-excel-file-preview">
              <div className="file-info">
                <FaFile className="file-icon" />
                <div className="file-details">
                  <span className="file-name">{selectedFile.name}</span>
                  <span className="file-size">{formatFileSize(selectedFile.size)}</span>
                </div>
              </div>
              <div className="file-actions">
                <button className="action-btn delete-btn" onClick={handleRemoveFile} title="Remove">
                  <FaTrash />
                </button>
              </div>
            </div>
          )}

          {selectedFile && (
            <div className="import-excel-actions">
              <button
                className="import-excel-save-btn"
                onClick={handleUpload}
                disabled={isProcessing}
              >
                {isProcessing ? "Attaching..." : "Attach File"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Attachmentdrawingfileimport;