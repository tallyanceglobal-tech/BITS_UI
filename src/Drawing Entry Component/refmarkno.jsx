import { useState, useEffect, useRef } from "react";
import { FaSearch, FaChevronDown, FaChevronUp, FaTimes } from "react-icons/fa";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { toast } from "react-toastify";
import "../Drawingentrydesign/refmarkno.css";
import API_NATURAL from "../config/api";
import api from "../config/apiinstance";

const RefMarkNo = ({ isOpen, onClose, onConfirm }) => {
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
      console.log("🔄 Fetching unique mark numbers from bits_drawing_entry...");

      try {
  const response = await api.get(
    `${API_NATURAL.API_REF_NO_DRAWING_ENTRY__URL}/searchBitsDrawingEntries/details?page=0&size=10000&sortBy=creationDate&sortDir=desc`
  );
  if (response) {
    const result = response.data;
    const allEntries = result.content || result || [];

    // ✅ Only Fabrication entries — exclude all other module flags
    const EXCLUDE_FLAGS = ["MTR-Y", "INM-Y", "SQM-Y", "CUM-Y", "NOS-Y", "EACH-Y"];
    const fabricationEntries = allEntries.filter(entry =>
      !entry.drawingentryFlag || !EXCLUDE_FLAGS.includes(entry.drawingentryFlag)
    );

    const uniqueMarkNumbers = [
      ...new Set(
        fabricationEntries.map(entry => entry.markNo).filter(markNo => markNo && markNo.trim() !== "")
      ),
    ].sort();

    setMarkNumbers(uniqueMarkNumbers);
    setFilteredMarkNumbers(uniqueMarkNumbers);
    if (uniqueMarkNumbers.length === 0) {
      toast.warning("No Fabrication mark numbers found in database");
    }
    return;
  }
} catch (error) {
  console.log("Search endpoint failed, trying getAllBitsDrawingEntries...");
}

      try {
        console.log("🔄 Trying search endpoint to get all entries...");
        const searchResponse = await api.get(
          `${API_NATURAL.API_REF_NO_DRAWING_ENTRY__URL}/searchBitsDrawingEntries/details?page=0&size=10000&sortBy=creationDate&sortDir=desc`
        );
        if (searchResponse) {
          const searchResult = searchResponse.data;
          const allEntries = searchResult.content || searchResult || [];
          console.log("✅ Retrieved entries from search:", allEntries.length);
          const uniqueMarkNumbers = [
            ...new Set(allEntries.map((entry) => entry.markNo).filter((markNo) => markNo && markNo.trim() !== "")),
          ].sort();
          console.log("✅ Extracted unique mark numbers:", uniqueMarkNumbers);
          setMarkNumbers(uniqueMarkNumbers);
          setFilteredMarkNumbers(uniqueMarkNumbers);
          if (uniqueMarkNumbers.length === 0) {
            toast.warning("No mark numbers found in database");
          }
          return;
        }
      } catch (error) {
        console.log("Search endpoint failed, trying getAllBitsDrawingEntries...");
      }

      try {
  const getAllResponse = await api.get(
    `${API_NATURAL.API_REF_NO_DRAWING_ENTRY__URL}/getAllBitsDrawingEntries/details`
  );
  if (getAllResponse) {
    const allData = getAllResponse.data;
    const entries = allData.content || allData || [];

    // ✅ Only Fabrication entries
    const EXCLUDE_FLAGS = ["MTR-Y", "INM-Y", "SQM-Y", "CUM-Y", "NOS-Y", "EACH-Y"];
    const fabricationEntries = entries.filter(entry =>
      !entry.drawingentryFlag || !EXCLUDE_FLAGS.includes(entry.drawingentryFlag)
    );

    const uniqueMarkNumbers = [
      ...new Set(
        fabricationEntries.map(entry => entry.markNo).filter(markNo => markNo && markNo.trim() !== "")
      ),
    ].sort();

    setMarkNumbers(uniqueMarkNumbers);
    setFilteredMarkNumbers(uniqueMarkNumbers);
    if (uniqueMarkNumbers.length === 0) {
      toast.warning("No Fabrication mark numbers found in database");
    }
    return;
  }
} catch (error) {
  console.log("getAllBitsDrawingEntries endpoint failed...");
}

      console.error("❌ All methods failed to search mark numbers");
      toast.error("Unable to search mark numbers. Please check if there are entries in the database.");
      setMarkNumbers([]);
      setFilteredMarkNumbers([]);
    } catch (error) {
      console.error("❌ Error fetching mark numbers:", error);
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
      console.log(`🔄 Fetching entries for Mark No: ${selectedMarkNo}`);

      const fetchResponse = await api.get(
        `${API_NATURAL.API_REF_NO_DRAWING_ENTRY__URL}/searchBitsDrawingEntries/details?markNo=${encodeURIComponent(selectedMarkNo)}&page=0&size=1000&sortBy=creationDate&sortDir=desc`
      );

      if (!fetchResponse) {
        throw new Error(`Failed to search entries: ${fetchResponse.status}`);
      }

      const fetchResult = fetchResponse.data;
      const allFetched = fetchResult.content || fetchResult || [];

     const EXCLUDE_FLAGS = ["MTR-Y", "INM-Y", "SQM-Y", "CUM-Y", "NOS-Y", "EACH-Y"];
const existingEntries = allFetched.filter(entry =>
  !entry.drawingentryFlag || !EXCLUDE_FLAGS.includes(entry.drawingentryFlag)
);

if (existingEntries.length === 0) {
  toast.warning(`No Fabrication entries found for Mark No: ${selectedMarkNo}`);
  return;
}
      console.log(`✅ Found ${existingEntries.length} entries for Mark No: ${selectedMarkNo}`);
      const drawingEntryData = {
        workOrder: existingEntries[0].attribute1V || "",
        orderId: existingEntries[0].orderId || null,
        plantLocation: existingEntries[0].attribute2V || "",
        department: existingEntries[0].attribute3V || "",
        workLocation: existingEntries[0].attribute4V || "",
        lineNumber: existingEntries[0].poLineReferenceId ? String(existingEntries[0].poLineReferenceId) : "",
        lineNumberDisplay: existingEntries[0].attribute5V || "",
        drawingNo: existingEntries[0].drawingNo || "",
        markNo: "", // Keep Mark No empty
        markWeight: existingEntries[0].markWeight ? existingEntries[0].markWeight.toFixed(3) : "",
        markQty: existingEntries[0].markedQty ? String(existingEntries[0].markedQty) : "",
        totalMarkWeight: existingEntries[0].totalMarkedWgt ? existingEntries[0].totalMarkedWgt.toFixed(3) : "",
        drawingReceivedDate: existingEntries[0].drawingReceivedDate || "",
        targetDate: existingEntries[0].targetDate || "",
      };

      const bomEntries = existingEntries.map((entry) => ({
        id: `row_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        itemNo: entry.attribute1N ? String(entry.attribute1N) : "",
        sectionCode: entry.sessionCode || "",
        sectionName: entry.sessionName || "",
        secWeight: entry.sessionWeight ? entry.sessionWeight.toFixed(3) : "",
        width: entry.width ? entry.width.toFixed(2) : "",
        length: entry.length ? entry.length.toFixed(2) : "",
        itemQty: entry.itemQty ? String(entry.itemQty) : "",
        itemWeight: entry.itemWeight ? entry.itemWeight.toFixed(3) : "",
        totalItemWeight: entry.totalItemWeight ? entry.totalItemWeight.toFixed(3) : "",
      }));

      // Pass data to parent component
      onConfirm({ drawingEntryData, bomEntries });

      toast.success(`Successfully loaded ${existingEntries.length} entries for Mark No: ${selectedMarkNo}`);
      handleClose();
    } catch (error) {
      console.error("❌ Error fetching entries:", error);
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
          <h3>Copy Mark</h3>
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
                value={selectedMarkNo || "Select Mark No"}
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
                    placeholder="Search mark numbers..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="refMarkNoSearchInput"
                  />
                </div>
                <div className="refMarkNoDropdownOptions">
                  {loading ? (
                    <div className="refMarkNoDropdownLoading">
                      <AiOutlineLoading3Quarters className="refMarkNoLoadingSpinner" />
                      <span>Loading mark numbers...</span>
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
                      {searchTerm ? "No mark numbers found matching your search" : "No mark numbers available"}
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

export default RefMarkNo;