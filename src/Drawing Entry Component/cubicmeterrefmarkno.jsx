import { useState, useEffect, useRef } from "react";
import { FaSearch, FaChevronDown, FaChevronUp, FaTimes } from "react-icons/fa";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { toast } from "react-toastify";
import "../Drawingentrydesign/refmarkno.css";
import API_NATURAL from "../config/api";
import api from "../config/apiinstance";

const API_BASE_URL = `${API_NATURAL.MAIN_API}/api/V2.0`;

const CumRefMarkNo = ({ isOpen, onClose, onConfirm }) => {
  const [markNumbers, setMarkNumbers] = useState([]);
  const [filteredMarkNumbers, setFilteredMarkNumbers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMarkNo, setSelectedMarkNo] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);

  const dropdownRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    if (isOpen) fetchMarkNumbers();
  }, [isOpen]);

  useEffect(() => {
    if (searchTerm) {
      setFilteredMarkNumbers(
        markNumbers.filter((m) => m.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    } else {
      setFilteredMarkNumbers(markNumbers);
    }
  }, [searchTerm, markNumbers]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target))
        setShowDropdown(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (showDropdown && searchInputRef.current)
      setTimeout(() => searchInputRef.current.focus(), 100);
  }, [showDropdown]);

  const fetchMarkNumbers = async () => {
    setLoading(true);
    try {
      let entries = [];
      try {
        const res = await api.get(
          `${API_BASE_URL}/searchBitsDrawingEntries/details?page=0&size=10000&sortBy=creationDate&sortDir=desc`
        );
        const data = res.data;
        entries = data.content || data || [];
      } catch {
        const res2 = await api.get(`${API_BASE_URL}/getAllBitsDrawingEntries/details`);
        const data2 = res2.data;
        entries = data2.content || data2 || [];
      }

      const cumEntries = entries.filter((e) => e.drawingentryFlag === "CUM-Y");
      const unique = [
        ...new Set(cumEntries.map((e) => e.markNo).filter((m) => m && m.trim() !== "")),
      ].sort();

      setMarkNumbers(unique);
      setFilteredMarkNumbers(unique);
      if (unique.length === 0) toast.warning("No CUM mark numbers found");
    } catch (err) {
      toast.error(`Error fetching mark numbers: ${err.message}`);
      setMarkNumbers([]);
      setFilteredMarkNumbers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyClick = async () => {
    if (!selectedMarkNo) {
      toast.warning("Please select a Mark No first");
      return;
    }
    setLoading(true);
    try {
      const res = await api.get(
        `${API_BASE_URL}/searchBitsDrawingEntriesByMarkNo/details?markNo=${encodeURIComponent(selectedMarkNo)}`
      );
      const all = Array.isArray(res.data) ? res.data : res.data?.content || [];
      const cumEntries = all.filter((e) => e.drawingentryFlag === "CUM-Y");

      if (cumEntries.length === 0) {
        toast.warning(`No CUM entries found for Mark No: ${selectedMarkNo}`);
        return;
      }

      const first = cumEntries[0];

      const drawingEntryData = {
        buildingName: first.attribute2V || "",
        drawingNo: first.drawingNo || "",
        drawingReceivedDate: first.drawingReceivedDate || "",
        targetDate: first.targetDate || "",
        markNo: "",
        markQty: first.markedQty ? String(first.markedQty) : "",
        eachMarkLength: first.markWeight ? String(first.markWeight) : "",
        totalMarkLength: first.totalMarkedWgt ? String(first.totalMarkedWgt) : "",
      };

      const bomEntries = cumEntries.map((entry) => {
        const lengthMm = parseFloat(entry.lengthMm) || 0;
        const widthMm = parseFloat(entry.widthMm) || 0;
        const heightMm = parseFloat(entry.heightMm) || 0;
        const itemQty = parseFloat(entry.itemQtyNew) || 0;
        const totalVolume = ((lengthMm / 1000) * (widthMm / 1000) * (heightMm / 1000) * itemQty).toFixed(3);
        return {
          id: `ref_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          itemNo: entry.attribute1N ? String(entry.attribute1N) : "",
          sectionCode: entry.sessionCode || "",
          section: entry.sessionName || "",
          lengthMm: entry.lengthMm ? String(entry.lengthMm) : "",
          widthMm: entry.widthMm ? String(entry.widthMm) : "",
          heightMm: entry.heightMm ? String(entry.heightMm) : "",
          itemQty: entry.itemQtyNew ? String(entry.itemQtyNew) : "",
          totalVolume: entry.totalLengthMtr ? entry.totalLengthMtr.toFixed(3) : totalVolume,
          remarks: entry.remarks || "",
        };
      });

      onConfirm({ drawingEntryData, bomEntries });
      toast.success(`Loaded ${cumEntries.length} CUM entries for Mark No: ${selectedMarkNo}`);
      handleClose();
    } catch (err) {
      toast.error(`Error loading entries: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSelectedMarkNo("");
    setSearchTerm("");
    setShowDropdown(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="refMarkNoOverlay">
      <div className="refMarkNoModal">
        <div className="refMarkNoHeader">
          <h3>Copy CUM Mark</h3>
          <button className="refMarkNoCloseBtn" onClick={handleClose}>
            <FaTimes />
          </button>
        </div>
        <div className="refMarkNoContent">
          <div className="refMarkNoLabel">Mark No.</div>
          <div className="refMarkNoDropdownContainer" ref={dropdownRef}>
            <div
              className="refMarkNoDropdownField"
              onClick={() => {
                setShowDropdown(!showDropdown);
                if (showDropdown) setSearchTerm("");
              }}
            >
              <input
                type="text"
                value={selectedMarkNo || "Select CUM Mark No"}
                readOnly
                className="refMarkNoDropdownInput"
              />
              <button type="button" className="refMarkNoDropdownArrow">
                {showDropdown ? <FaChevronUp size={12} /> : <FaChevronDown size={12} />}
              </button>
            </div>
            {showDropdown && (
              <div className="refMarkNoDropdownPanel">
                <div className="refMarkNoDropdownSearch">
                  <FaSearch className="refMarkNoSearchIcon" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    placeholder="Search CUM mark numbers..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="refMarkNoSearchInput"
                  />
                </div>
                <div className="refMarkNoDropdownOptions">
                  {loading ? (
                    <div className="refMarkNoDropdownLoading">
                      <AiOutlineLoading3Quarters className="refMarkNoLoadingSpinner" />
                      <span>Loading CUM mark numbers...</span>
                    </div>
                  ) : filteredMarkNumbers.length > 0 ? (
                    filteredMarkNumbers.map((markNo, i) => (
                      <div
                        key={`${markNo}_${i}`}
                        className="refMarkNoDropdownOption"
                        onClick={() => {
                          setSelectedMarkNo(markNo);
                          setShowDropdown(false);
                          setSearchTerm("");
                        }}
                      >
                        {markNo}
                      </div>
                    ))
                  ) : (
                    <div className="refMarkNoDropdownEmpty">
                      {searchTerm
                        ? "No CUM mark numbers match your search"
                        : "No CUM mark numbers available"}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="refMarkNoFooter">
          <button className="refMarkNoCancelBtn" onClick={handleClose} disabled={loading}>
            Cancel
          </button>
          <button
            className="refMarkNoConfirmBtn"
            onClick={handleCopyClick}
            disabled={!selectedMarkNo || loading}
          >
            {loading ? (
              <>
                <AiOutlineLoading3Quarters className="refMarkNoLoadingSpinner" />
                <span>Loading...</span>
              </>
            ) : (
              "Copy"
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CumRefMarkNo;