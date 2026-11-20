import { useState, useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import api from "../config/apiinstance";
import API_NATURAL from "../config/api";
const REFER_NO_PDF = `${API_NATURAL.MAIN_API}`;

export default function SearchRefWorkOrder({ onBack }) {
  const [quotations, setQuotations] = useState([]);
  const [selectedRef, setSelectedRef] = useState("");
  const [pdfUrl, setPdfUrl] = useState(null);
  const [pdfBlob, setPdfBlob] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchQuotations = async () => {
      try {
        setLoading(true);
        const res = await api.get(`${REFER_NO_PDF}/api/v2.0/getallquatationsdata`);
        const data = res.data;
        setQuotations(data || []);
      } catch (err) {
        setError("Couldn't load quotations list");
      } finally {
        setLoading(false);
      }
    };
    fetchQuotations();
  }, []);

  const handleViewPdf = async () => {
    if (!selectedRef) {
      setError("Please select a reference");
      return;
    }

    const item = quotations.find((q) => q.refWorkOrderNo === selectedRef);
    if (!item?.safeRefWorkOrderNo) {
      setError("Invalid reference selected");
      return;
    }

    setLoading(true);
    setError(null);
    setPdfUrl(null);
    setPdfBlob(null);

    try {
      const res = await api.get(`${REFER_NO_PDF}/api/v2.0/pdf/${item.safeRefWorkOrderNo}`, {
        responseType: "blob",
      });

      const blob = res.data;
      const url = URL.createObjectURL(blob);
      setPdfUrl(url + "#toolbar=0&navpanes=0&scrollbar=1&view=FitH");
      setPdfBlob(blob);
    } catch (err) {
      setError("Failed to load PDF");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!pdfBlob) return;
    const link = document.createElement("a");
    link.href = URL.createObjectURL(pdfBlob);
    link.download = `Quotation_${selectedRef.replace(/\//g, "-")}.pdf`;
    link.click();
  };

  return (
    <div
      style={{
        padding: "1rem 1.5rem",
        maxWidth: "1100px",
        margin: "0 auto",
        background: "#f8fafc",
        minHeight: "100vh",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "1rem",
          marginBottom: "1.2rem",
        }}
      >
        <button
          onClick={onBack}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            color: "#2563eb",
            fontSize: "1rem",
            fontWeight: "600",
          }}
        >
          <ArrowLeft size={20} />
          Back
        </button>

        <h1
          style={{
            fontSize: "1.6rem",
            color: "#1d4ed8",
            margin: 0,
            fontWeight: 700,
          }}
        >
          Search Reference Number
        </h1>
      </div>

      {error && (
        <div
          style={{
            background: "#fee2e2",
            color: "#991b1b",
            padding: "0.7rem",
            borderRadius: "8px",
            marginBottom: "1rem",
            textAlign: "center",
            fontSize: "0.9rem",
          }}
        >
          {error}
        </div>
      )}

      <div
        style={{
          background: "white",
          borderRadius: "10px",
          padding: "1rem",
          boxShadow: "0 3px 12px rgba(0,0,0,0.08)",
          marginBottom: "1.2rem",
        }}
      >
        <select
          value={selectedRef}
          onChange={(e) => {
            setSelectedRef(e.target.value);
            setPdfUrl(null);
            setPdfBlob(null);
            setError(null);
          }}
          style={{
            width: "100%",
            padding: "9px",
            border: "1px solid #cbd5e1",
            borderRadius: "8px",
            fontSize: "0.92rem",
            marginBottom: "0.8rem",
          }}
        >
          <option value="">Select Reference Number</option>
          {quotations.map((q, i) => (
            <option key={i} value={q.refWorkOrderNo}>
              {q.refWorkOrderNo}
            </option>
          ))}
        </select>

        <button
          onClick={handleViewPdf}
          disabled={loading || !selectedRef}
          style={{
            width: "100%",
            padding: "9px",
            background: selectedRef && !loading ? "#2563eb" : "#94a3b8",
            color: "white",
            border: "none",
            borderRadius: "8px",
            fontSize: "0.93rem",
            fontWeight: 600,
            cursor: selectedRef && !loading ? "pointer" : "not-allowed",
          }}
        >
          {loading ? "Loading..." : "View PDF"}
        </button>
      </div>

      {pdfUrl && (
        <div
          style={{
            borderRadius: "10px",
            overflow: "hidden",
            boxShadow: "0 4px 16px rgba(0,0,0,0.1)",
            background: "white",
          }}
        >
          <div
            style={{
              padding: "0.6rem 1rem",
              background: "#f1f5f9",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "0.6rem",
            }}
          >
            <div style={{ fontWeight: 600, color: "#1d4ed8", fontSize: "0.95rem" }}>
              {selectedRef}
            </div>
            <button
              onClick={handleDownload}
              style={{
                padding: "6px 14px",
                background: "#16a34a",
                color: "white",
                border: "none",
                borderRadius: "6px",
                fontSize: "0.85rem",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Download PDF
            </button>
          </div>

          <iframe
            src={pdfUrl}
            title="PDF Preview"
            width="100%"
            height="620px"
            style={{ border: "none" }}
          />
        </div>
      )}

      {!loading && quotations.length === 0 && !error && (
        <div style={{ textAlign: "center", color: "#64748b", padding: "3rem 1rem" }}>
          No quotations found in database
        </div>
      )}
    </div>
  );
}