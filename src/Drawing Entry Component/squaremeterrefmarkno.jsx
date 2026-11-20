import { useState, useEffect, useRef } from "react";
import { FaSearch, FaChevronDown, FaChevronUp, FaTimes } from "react-icons/fa";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { toast } from "react-toastify";
import API_NATURAL from "../config/api";
import api from "../config/apiinstance";

const API_BASE_URL = `${API_NATURAL.MAIN_API}/api/V2.0`;

const SqmRefMarkNo = ({ isOpen, onClose, onConfirm }) => {
  const [markNumbers, setMarkNumbers] = useState([]);
  const [filteredMarkNumbers, setFilteredMarkNumbers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMarkNo, setSelectedMarkNo] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);

  const dropdownRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      fetchMarkNumbers();
    }
  }, [isOpen]);

  useEffect(() => {
    if (searchTerm) {
      const filtered = markNumbers.filter((markNo) =>
        markNo.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredMarkNumbers(filtered);
    } else {
      setFilteredMarkNumbers(markNumbers);
    }
  }, [searchTerm, markNumbers]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (showDropdown && searchInputRef.current) {
      setTimeout(() => searchInputRef.current.focus(), 100);
    }
  }, [showDropdown]);

  const fetchMarkNumbers = async () => {
    try {
      setLoading(true);

      try {
        const response = await api.get(
          `${API_BASE_URL}/searchBitsDrawingEntries/details?page=0&size=10000&sortBy=creationDate&sortDir=desc`
        );
        if (response) {
          const result = response.data;
          const allEntries = result.content || result || [];

          const sqmEntries = allEntries.filter(
            (entry) => entry.drawingentryFlag === "SQM-Y"
          );

          const uniqueMarkNumbers = [
            ...new Set(
              sqmEntries
                .map((entry) => entry.markNo)
                .filter((markNo) => markNo && markNo.trim() !== "")
            ),
          ].sort();

          setMarkNumbers(uniqueMarkNumbers);
          setFilteredMarkNumbers(uniqueMarkNumbers);

          if (uniqueMarkNumbers.length === 0) {
            toast.warning("No SQM mark numbers found in database");
          }
          return;
        }
      } catch (error) {
        console.log("Search endpoint failed, trying getAllBitsDrawingEntries...");
      }

      try {
        const getAllResponse = await api.get(
          `${API_BASE_URL}/getAllBitsDrawingEntries/details`
        );
        if (getAllResponse) {
          const allData = getAllResponse.data;
          const entries = allData.content || allData || [];

          const sqmEntries = entries.filter(
            (entry) => entry.drawingentryFlag === "SQM-Y"
          );

          const uniqueMarkNumbers = [
            ...new Set(
              sqmEntries
                .map((entry) => entry.markNo)
                .filter((markNo) => markNo && markNo.trim() !== "")
            ),
          ].sort();

          setMarkNumbers(uniqueMarkNumbers);
          setFilteredMarkNumbers(uniqueMarkNumbers);

          if (uniqueMarkNumbers.length === 0) {
            toast.warning("No SQM mark numbers found in database");
          }
          return;
        }
      } catch (error) {
        console.log("getAllBitsDrawingEntries endpoint failed...");
      }

      toast.error("Unable to fetch SQM mark numbers. Please check the database.");
      setMarkNumbers([]);
      setFilteredMarkNumbers([]);
    } catch (error) {
      toast.error(`Error fetching mark numbers: ${error.message}`);
      setMarkNumbers([]);
      setFilteredMarkNumbers([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDropdownToggle = () => {
    setShowDropdown(!showDropdown);
    if (!showDropdown) {
      setSearchTerm("");
    }
  };

  const handleMarkNoSelect = (markNo) => {
    setSelectedMarkNo(markNo);
    setShowDropdown(false);
    setSearchTerm("");
  };

  const handleCopyClick = async () => {
    if (!selectedMarkNo) {
      toast.warning("Please select a Mark No first");
      return;
    }

    try {
      setLoading(true);

      const fetchResponse = await api.get(
        `${API_BASE_URL}/searchBitsDrawingEntriesByMarkNo/details?markNo=${encodeURIComponent(selectedMarkNo)}`
      );

      if (!fetchResponse) {
        throw new Error("Failed to fetch entries");
      }

      const fetchResult = fetchResponse.data;
      const allEntries = Array.isArray(fetchResult)
        ? fetchResult
        : fetchResult.content || [];

      const sqmEntries = allEntries.filter(
        (entry) => entry.drawingentryFlag === "SQM-Y"
      );

      if (sqmEntries.length === 0) {
        toast.warning(`No SQM entries found for Mark No: ${selectedMarkNo}`);
        return;
      }

      const firstEntry = sqmEntries[0];

      const drawingEntryData = {
        workOrder: firstEntry.attribute1V || "",
        orderId: firstEntry.orderId || null,
        buildingName: firstEntry.attribute2V || "",
        department: firstEntry.attribute3V || "",
        workLocation: firstEntry.attribute4V || "",
        drawingNo: firstEntry.drawingNo || "",
        markNo: "",
        markQty: firstEntry.markedQty ? String(firstEntry.markedQty) : "",
        drawingReceivedDate: firstEntry.drawingReceivedDate || "",
        targetDate: firstEntry.targetDate || "",
        eachMarkLength: firstEntry.markWeight ? String(firstEntry.markWeight) : "",
        totalMarkLength: firstEntry.totalMarkedWgt ? String(firstEntry.totalMarkedWgt) : "",
        serviceDescription: firstEntry.serviceDescAssigned || "",
        dataModuleAssigned: firstEntry.dataModuleAssigned || "",
        uom: firstEntry.uom || "SQM",
      };

      const bomEntries = sqmEntries.map((entry) => {
        const lengthMm = parseFloat(entry.lengthMm) || 0;
        const widthMm = parseFloat(entry.widthMm) || 0;
        const itemQty = parseFloat(entry.itemQtyNew) || 0;
        const totalArea = ((lengthMm / 1000) * (widthMm / 1000) * itemQty).toFixed(3);

        return {
          id: `ref_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          itemNo: entry.attribute1N ? String(entry.attribute1N) : "",
          sectionCode: entry.sessionCode || "",
          section: entry.sessionName || "",
          lengthMm: entry.lengthMm ? String(entry.lengthMm) : "",
          widthMm: entry.widthMm ? String(entry.widthMm) : "",
          itemQty: entry.itemQtyNew ? String(entry.itemQtyNew) : "",
          totalArea: entry.totalLengthMtr ? entry.totalLengthMtr.toFixed(3) : totalArea,
          remarks: entry.remarks || "",
        };
      });

      onConfirm({ drawingEntryData, bomEntries });

      toast.success(
        `Successfully loaded ${sqmEntries.length} SQM entries for Mark No: ${selectedMarkNo}`
      );
      handleClose();
    } catch (error) {
      toast.error(`Error loading entries: ${error.message}`);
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
          <h3>Copy SQM Mark</h3>
          <button className="refMarkNoCloseBtn" onClick={handleClose}>
            <FaTimes />
          </button>
        </div>
        <div className="refMarkNoContent">
          <div className="refMarkNoLabel">Mark No.</div>
          <div className="refMarkNoDropdownContainer" ref={dropdownRef}>
            <div className="refMarkNoDropdownField" onClick={handleDropdownToggle}>
              <input
                type="text"
                value={selectedMarkNo || "Select SQM Mark No"}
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
                    placeholder="Search SQM mark numbers..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="refMarkNoSearchInput"
                  />
                </div>
                <div className="refMarkNoDropdownOptions">
                  {loading ? (
                    <div className="refMarkNoDropdownLoading">
                      <AiOutlineLoading3Quarters className="refMarkNoLoadingSpinner" />
                      <span>Loading SQM mark numbers...</span>
                    </div>
                  ) : filteredMarkNumbers.length > 0 ? (
                    filteredMarkNumbers.map((markNo, index) => (
                      <div
                        key={`${markNo}_${index}`}
                        className="refMarkNoDropdownOption"
                        onClick={() => handleMarkNoSelect(markNo)}
                      >
                        {markNo}
                      </div>
                    ))
                  ) : (
                    <div className="refMarkNoDropdownEmpty">
                      {searchTerm
                        ? "No SQM mark numbers found matching your search"
                        : "No SQM mark numbers available"}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
        <div className="refMarkNoFooter">
          <button
            className="refMarkNoCancelBtn"
            onClick={handleClose}
            disabled={loading}
          >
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

export default SqmRefMarkNo;