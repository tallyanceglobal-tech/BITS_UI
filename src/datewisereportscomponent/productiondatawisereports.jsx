import { useState, useEffect } from "react";
import { FiChevronDown, FiSearch } from "react-icons/fi";
import { IoSearch, IoClose } from "react-icons/io5";
import { MdRefresh } from "react-icons/md";
import "../designdatawisereportscomponent/designdatawisereport.css";
import api from "../config/apiinstance";
import API_NATURAL from "../config/api";

const API_BASE = `${API_NATURAL.MAIN_API}/api/V2.0`;

const SearchableMultiSelect = ({ label, options, selected, onChange, placeholder }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const filteredOptions = options.filter(opt =>
    String(opt ?? "").toLowerCase().includes(String(searchTerm ?? "").toLowerCase())
  );

  const toggleOption = (value) => {
    if (selected.includes(value)) {
      onChange(selected.filter(v => v !== value));
    } else {
      onChange([...selected, value]);
    }
    setIsOpen(false);
  };

  const toggleAll = () => {
    if (selected.length === options.length && options.length > 0) {
      onChange([]);
    } else {
      onChange([...options]);
    }
    setIsOpen(false);
  };

  const isAllSelected = options.length > 0 && selected.length === options.length;

  return (
    <div className="data-wise-report-orchid-field">
      <label>{label}</label>
      <div className="custom-multi-select-container">
        <div
          className="custom-multi-select-trigger"
          onClick={() => setIsOpen(!isOpen)}
        >
          <div className="selected-items">
            {selected.length > 0 ? (
              selected.map(item => (
                <span key={item} className="selected-tag">
                  {item}
                  <IoClose
                    className="tag-remove"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleOption(item);
                    }}
                  />
                </span>
              ))
            ) : (
              <span className="placeholder-text">{placeholder}</span>
            )}
          </div>
          <FiChevronDown className="chevron-icon" />
        </div>

        {isOpen && (
          <div className="custom-multi-select-dropdown">
            <div className="search-input-wrapper">
              <FiSearch className="search-icon" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search..."
                className="dropdown-search-input"
                onClick={(e) => e.stopPropagation()}
              />
            </div>

            <div className="options-list">
              {options.length > 0 && (
                <div
                  className={`option-item ${isAllSelected ? "selected" : ""}`}
                  onClick={toggleAll}
                >
                  <input
                    type="checkbox"
                    checked={isAllSelected}
                    readOnly
                    className="option-checkbox"
                  />
                  <span>Select All</span>
                </div>
              )}

              {filteredOptions.length > 0 ? (
                filteredOptions.map(opt => (
                  <div
                    key={opt ?? Math.random().toString(36).slice(2)}
                    className={`option-item ${selected.includes(opt) ? "selected" : ""}`}
                    onClick={() => toggleOption(opt)}
                  >
                    <input
                      type="checkbox"
                      checked={selected.includes(opt)}
                      readOnly
                      className="option-checkbox"
                    />
                    <span>{opt ?? "(empty)"}</span>
                  </div>
                ))
              ) : (
                <div className="no-results">No options found</div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const ProductionReport = ({ selectedService }) => {
  const isErection = selectedService?.toLowerCase() === "erection";
  const isAlignment = selectedService?.toLowerCase() === "alignment";
  const isPainting = selectedService?.toLowerCase() === "painting";
  const isSpecial = isErection || isAlignment || isPainting;

  const [plantOptions, setPlantOptions] = useState([]);
  const [workOrderOptions, setWorkOrderOptions] = useState([]);
  const [serviceOptions, setServiceOptions] = useState([]);

  const [filters, setFilters] = useState({
    clients: [],
    workOrders: [],
    services: selectedService ? [selectedService] : [],
    fromDate: "",
    toDate: "",
  });

  const [data, setData] = useState([]);
  const [showTable, setShowTable] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;

  useEffect(() => {
    api.get(`${API_BASE}/plantlocations`)
      .then(res => setPlantOptions(res.data || []))
      .catch(err => console.error("Plant locations fetch failed:", err));
  }, []);

  useEffect(() => {
    if (filters.clients.length === 0) {
      setWorkOrderOptions([]);
      setFilters(prev => ({ ...prev, workOrders: [], services: selectedService ? [selectedService] : [] }));
      return;
    }

    api.get(`${API_BASE}/workorders`, {
      params: { plantLocations: filters.clients },
      paramsSerializer: (params) => {
        const parts = [];
        Object.entries(params).forEach(([key, value]) => {
          if (Array.isArray(value)) {
            value.forEach(v => parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(v)}`));
          } else if (value != null) {
            parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(value)}`);
          }
        });
        return parts.join('&');
      }
    })
      .then(res => setWorkOrderOptions(res.data || []))
      .catch(err => console.error("Work orders fetch failed:", err));
  }, [filters.clients]);

  useEffect(() => {
    if (filters.workOrders.length === 0) {
      setServiceOptions([]);
      setFilters(prev => ({ ...prev, services: selectedService ? [selectedService] : [] }));
      return;
    }

    api.get(`${API_BASE}/servicedescriptions`, {
      params: { workOrders: filters.workOrders },
      paramsSerializer: (params) => {
        const parts = [];
        Object.entries(params).forEach(([key, value]) => {
          if (Array.isArray(value)) {
            value.forEach(v => parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(v)}`));
          } else if (value != null) {
            parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(value)}`);
          }
        });
        return parts.join('&');
      }
    })
      .then(res => {
        const services = res.data || [];
        setServiceOptions(services);
        setFilters(prev => ({ ...prev, services: services.filter(s => s === selectedService || !selectedService) }));
      })
      .catch(err => console.error("Service descriptions fetch failed:", err));
  }, [filters.workOrders, selectedService]);

  const handleSearch = () => {
    if (
      filters.clients.length === 0 ||
      filters.workOrders.length === 0 ||
      filters.services.length === 0 ||
      !filters.fromDate ||
      !filters.toDate
    ) {
      alert("Please fill all required fields!");
      return;
    }

    let endpoint = "/datewisereport";
    if (isErection) endpoint = "/erectiondatewisereport";
    if (isAlignment) endpoint = "/alignmentdatewisereport";
    if (isPainting) endpoint = "/paintingdatewisereport";

    api.get(`${API_BASE}${endpoint}`, {
      params: {
        plantLocations: filters.clients,
        workOrders: filters.workOrders,
        serviceDescs: filters.services,
        fromDate: filters.fromDate,
        toDate: filters.toDate,
      },
      paramsSerializer: (params) => {
        const parts = [];
        Object.entries(params).forEach(([key, value]) => {
          if (Array.isArray(value)) {
            value.forEach(v => parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(v)}`));
          } else if (value != null) {
            parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(value)}`);
          }
        });
        return parts.join('&');
      },
    })
      .then(res => {
        setData(res.data || []);
        setShowTable(true);
        setCurrentPage(1);
      })
      .catch(err => {
        console.error("Report fetch failed:", err);
        alert("Failed to load report. Check console.");
      });
  };

  const handleReset = () => {
    setFilters({
      clients: [],
      workOrders: [],
      services: selectedService ? [selectedService] : [],
      fromDate: "",
      toDate: "",
    });
    setData([]);
    setShowTable(false);
    setCurrentPage(1);
  };

  const totalPages = Math.ceil(data.length / rowsPerPage);
  const paginatedData = data.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const totals = data.reduce(
    (acc, row) => ({
      markWeight: acc.markWeight + (Number(isSpecial ? row.markWeight : row.totalItemWeight) || 0),
      markQty: acc.markQty + (Number(isSpecial ? row.markQty : row.markedQty) || 0),
      totalMarkWeight: acc.totalMarkWeight + (Number(isSpecial ? row.totalMarkWeight : row.totalMarkedWgt) || 0),
    }),
    { markWeight: 0, markQty: 0, totalMarkWeight: 0 }
  );

  return (
    <div className="data-wise-report-sunflower-filters">
      {selectedService && (
        <h3 
          style={{ 
            fontSize: '1.2em', 
            textAlign: 'center', 
            marginBottom: '1rem', 
            color: '#333', 
            fontWeight: '500' 
          }}
        >
          {selectedService} Date wise report
        </h3>
      )}
      <div className="data-wise-report-sunflower-filters-grid">
        <SearchableMultiSelect
          label="Client Name"
          options={plantOptions}
          selected={filters.clients}
          onChange={vals => setFilters(prev => ({ ...prev, clients: vals }))}
          placeholder="Select Clients..."
        />

        <SearchableMultiSelect
          label="Work Order"
          options={workOrderOptions}
          selected={filters.workOrders}
          onChange={vals => setFilters(prev => ({ ...prev, workOrders: vals }))}
          placeholder="Select Work Orders..."
        />

        <SearchableMultiSelect
          label="Service Description"
          options={serviceOptions}
          selected={filters.services}
          onChange={vals => setFilters(prev => ({ ...prev, services: vals }))}
          placeholder="Select Services..."
        />

        <div className="data-wise-report-orchid-field">
          <label>From Date</label>
          <input
            type="date"
            value={filters.fromDate}
            onChange={e => setFilters(prev => ({ ...prev, fromDate: e.target.value }))}
            className="data-wise-report-lily-search"
            style={{ width: "100%", padding: "8px", cursor: "pointer" }}
          />
        </div>

        <div className="data-wise-report-orchid-field">
          <label>To Date</label>
          <input
            type="date"
            value={filters.toDate}
            onChange={e => setFilters(prev => ({ ...prev, toDate: e.target.value }))}
            className="data-wise-report-lily-search"
            style={{ width: "100%", padding: "8px", cursor: "pointer" }}
          />
        </div>
      </div>

      <div className="data-wise-report-peony-buttons">
        <button className="data-wise-report-peony-btn-search" onClick={handleSearch}>
          <IoSearch size={18} /> Search
        </button>
        <button className="data-wise-report-peony-btn-reset" onClick={handleReset}>
          <MdRefresh size={18} /> Reset
        </button>
      </div>

      {showTable && (
        <div className="table-fade-in" style={{ marginTop: "1.5rem" }}>
          <div className="data-wise-report-carnation-table-wrapper">
            <table className="data-wise-report-carnation-table" style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ backgroundColor: "#f0f4f8" }}>
                  <th style={{ padding: "12px", textAlign: "left" }}>S.No</th>
                  <th style={{ padding: "12px", textAlign: "left" }}>Drawing No</th>
                  <th style={{ padding: "12px", textAlign: "left" }}>Mark No</th>
                  <th style={{ padding: "12px", textAlign: "right" }}>Mark Weight (kg)</th>
                  <th style={{ padding: "12px", textAlign: "right" }}>Mark Qty</th>
                  <th style={{ padding: "12px", textAlign: "right" }}>Total Mark Weight (kg)</th>
                  <th style={{ padding: "12px", textAlign: "left" }}>RA No</th>
                  <th style={{ padding: "12px", textAlign: "left" }}>Creation Date</th>
                </tr>
              </thead>
              <tbody>
                {paginatedData.map((row, idx) => (
                  <tr key={idx} style={{ borderBottom: "1px solid #eee" }}>
                    <td style={{ padding: "12px" }}>{(currentPage - 1) * rowsPerPage + idx + 1}</td>
                    <td style={{ padding: "12px" }}>{row.drawingNo || '-'}</td>
                    <td style={{ padding: "12px" }}>{row.markNo || '-'}</td>
                    <td style={{ padding: "12px", textAlign: "right" }}>{Number(isSpecial ? row.markWeight : row.totalItemWeight)?.toFixed(2) || '-'}</td>
                    <td style={{ padding: "12px", textAlign: "right" }}>{isSpecial ? (row.markQty || 0) : (row.markedQty || 0)}</td>
                    <td style={{ padding: "12px", textAlign: "right" }}>{Number(isSpecial ? row.totalMarkWeight : row.totalMarkedWgt)?.toFixed(2) || '-'}</td>
                    <td style={{ padding: "12px" }}>{row.raNo || '-'}</td>
                    <td style={{ padding: "12px" }}>{row.creationDate || '-'}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{ backgroundColor: "#e8f4ff", fontWeight: "600", color: "#1a3c5e" }}>
                  <td style={{ padding: "12px" }} colSpan="3"><strong>Total</strong></td>
                  <td style={{ padding: "12px", textAlign: "right" }}><strong>{totals.markWeight.toFixed(2)}</strong></td>
                  <td style={{ padding: "12px", textAlign: "right" }}><strong>{totals.markQty}</strong></td>
                  <td style={{ padding: "12px", textAlign: "right" }}><strong>{totals.totalMarkWeight.toFixed(2)}</strong></td>
                  <td style={{ padding: "12px" }} colSpan="2"></td>
                </tr>
              </tfoot>
            </table>
          </div>

          {data.length > rowsPerPage && (
            <div className="pagination-container" style={{ marginTop: "1rem", textAlign: "center" }}>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  className={`pagination-btn ${currentPage === page ? "active" : ""}`}
                  onClick={() => setCurrentPage(page)}
                  style={{
                    margin: "0 4px",
                    padding: "8px 12px",
                    border: "1px solid #ccc",
                    borderRadius: "4px",
                    background: currentPage === page ? "#4a90e2" : "#fff",
                    color: currentPage === page ? "#fff" : "#333",
                    cursor: "pointer"
                  }}
                >
                  {page}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ProductionReport;