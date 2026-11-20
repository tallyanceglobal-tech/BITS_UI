import React,{useState,useEffect} from "react";
import { FaFilePdf, FaDownload } from "react-icons/fa";
import API_NATURAL from "../config/api";
import { CiFileOff } from "react-icons/ci";
import api from "../config/apiinstance";

const AttachedFilesProduction = ({ drawingNos = [], markNos = [] }) => {
  const [filesMetadata, setFilesMetadata] = useState([]);
  const [loadingFiles, setLoadingFiles] = useState(false);

  useEffect(() => {
    const fetchFiles = async () => {
      // Reset if no selection
      if (drawingNos.length === 0 || markNos.length === 0) {
        setFilesMetadata([]);
        return;
      }

      setLoadingFiles(true);
      const validFiles = [];

      try {
        for (const drawingNo of drawingNos) {
          for (const markNo of markNos) {
            try {
              const response = await api.get(
                `${API_NATURAL.API_FABRICATION_DATABASESEARCH.replace("/fabricationDatabasesearch", "")}/getFileMetadata/byDrawingAndMark?drawingNo=${encodeURIComponent(drawingNo)}&markNo=${encodeURIComponent(markNo)}`
              );

              if (response) {
                const metadata =response.data;

                // STRICT CHECK: Only add if backend actually returns a valid file link
                const hasValidUrl = metadata.fileUrl || metadata.downloadUrl;

                if (hasValidUrl && metadata.fileName && metadata.fileName.trim() !== "") {
                  validFiles.push({
                    drawingNo,
                    markNo,
                    fileName: metadata.fileName.trim(),
                    downloadUrl: metadata.downloadUrl || metadata.fileUrl,
                  });
                }
                // If no valid fileName or url → skip completely
              }
            } catch (err) {
              // Silent skip
            }
          }
        }

        setFilesMetadata(validFiles);
      } catch (e) {
        console.error("Error fetching file metadata:", e);
        setFilesMetadata([]);
      } finally {
        setLoadingFiles(false);
      }
    };

    fetchFiles();
  }, [drawingNos, markNos]);

  const handleDownload = (downloadUrl, fileName) => {
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`Downloading: ${fileName}`);
  };

  if (loadingFiles) {
    return (
      <div style={{ padding: "12px", color: "#666", fontStyle: "italic" }}>
        Loading attached files...
      </div>
    );
  }

  // NO FILES CASE — Show bold message with icon
  if (filesMetadata.length === 0) {
    return (
      <div
        style={{
          padding: "10px",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          color: "#dc2626",
          fontWeight: "bold",
          fontSize: "12px",
          backgroundColor: "#fee2e2",
          border: "1px solid #fecaca",
          borderRadius: "8px",
          width:'180px',
        }}
      >
        <CiFileOff size={32} />
        <span>NO FILE ATTACHED</span>
      </div>
    );
  }

   
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", padding: "8px 0" }}>
      {filesMetadata.map((file, idx) => (
        <button
          key={idx}
          onClick={() => handleDownload(file.downloadUrl, file.fileName)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "10px 14px",
            backgroundColor: "#1e3a8a",
            color: "white",
            border: "none",
            borderRadius: "6px",
            fontSize: "13px",
            cursor: "pointer",
            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            width:'200px',
          }}
          title={`Download ${file.fileName}`}
          onMouseDown={(e) => (e.currentTarget.style.backgroundColor = "#86efac")}
          onMouseUp={(e) => (e.currentTarget.style.backgroundColor = "#1e3a8a")}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#1e3a8a")}
        >
          <FaFilePdf size={18} />
          <span
            style={{
              maxWidth: "180px",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {file.fileName}
          </span>
          <FaDownload size={14} />
        </button>
      ))}
    </div>
  );
};

export default AttachedFilesProduction;