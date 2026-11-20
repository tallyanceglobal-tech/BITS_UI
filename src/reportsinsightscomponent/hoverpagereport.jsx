import React, { useState, useEffect } from "react";
import axios from "axios";
import "../reportsinsightscomponent/hoverreportdesign.css";
import API_NATURAL from "../config/api";

const ReportParameterPage = ({ reportName, onBack }) => {
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({});
  const [orderIdMap, setOrderIdMap] = useState({});

  useEffect(() => {
    const fetchFields = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
          `${API_NATURAL.MAIN_API}/api/parameters/report/${reportName}`
        );
        console.log("Initial response:", JSON.stringify(response.data, null, 2));
        setFields(response.data);
      } catch (err) {
        setError("Error fetching fields: " + err.message);
        console.error("Fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchFields();
  }, [reportName]);

  const fetchFieldsWithOrderId = async (orderId) => {
    try {
      const response = await axios.get(
        `${API_NATURAL.MAIN_API}/api/parameters/report/${reportName}?parameterName=BUILDING_NAME&orderId=${orderId}`
      );
      console.log("Dynamic response for BUILDING_NAME:", JSON.stringify(response.data, null, 2));
      return response.data;
    } catch (err) {
      console.error("Error fetching fields with order_id:", err);
      return [];
    }
  };

  const handleChange = async (paramName, value) => {
    console.log("handleChange triggered:", paramName, value);
    setFormData((prev) => ({ ...prev, [paramName]: value }));

    if (paramName === "WORK_ORDER") {
      const workOrderField = fields.find(
        (field) => field.parameterSetup.parameterName === "WORK_ORDER"
      );
      const selectedOrder = workOrderField?.queryResults.find(
        (result) => result.work_order === value
      );

      const orderId = selectedOrder ? selectedOrder.order_id.toString() : null;
      console.log("Selected order_id:", orderId);
      setOrderIdMap((prev) => ({ ...prev, [value]: orderId }));

      if (orderId) {
        try {
          setLoading(true);
          const updatedFields = await fetchFieldsWithOrderId(orderId);

          const workOrderIndex = updatedFields.findIndex(
            (field) => field.parameterSetup.parameterName === "WORK_ORDER"
          );
          if (workOrderIndex !== -1 && workOrderField) {
            updatedFields[workOrderIndex].queryResults = workOrderField.queryResults;
          }

          const buildingIndex = updatedFields.findIndex(
            (field) => field.parameterSetup.parameterName === "BUILDING_NAME"
          );
          if (buildingIndex !== -1) {
            updatedFields[buildingIndex].queryResults =
              updatedFields[buildingIndex].queryResults || [];
            console.log("Updated BUILDING_NAME queryResults:", updatedFields[buildingIndex].queryResults);
          }

          const projectIndex = updatedFields.findIndex(
            (field) => field.parameterSetup.parameterName === "PROJECT_NAME"
          );
          if (projectIndex !== -1) {
            updatedFields[projectIndex].queryResults =
              updatedFields[projectIndex].queryResults || [];
          }

          setFields(updatedFields);
          setFormData((prev) => ({
            ...prev,
            BUILDING_NAME: "",
            PROJECT_NAME: "",
          }));
        } catch (err) {
          setError("Error fetching dependent fields: " + err.message);
          console.error("Dynamic fetch error:", err);
        } finally {
          setLoading(false);
        }
      } else {
        console.warn("No order_id found for work_order:", value);
      }
    }
  };

  const getDropdownOptions = (field) => {
    const queryResults = field.queryResults || [];
    const lovKey = field.parameterSetup.lovKey || "order_id";
    const lovValue = field.parameterSetup.lovValue || "work_order";

    if (queryResults.length === 0 && field.parameterSetup.parameterName === "BUILDING_NAME") {
      return [{ value: "", label: "No data available" }];
    }

    return queryResults.map((result) => ({
      value: result[lovValue] || result[lovKey] || "",
      label: result[lovValue] || result[lovKey] || "",
    }));
  };

  const handleRun = async () => {
    const bindParams = {
      order_id: orderIdMap[formData.WORK_ORDER] || "",
      attribute2_v: formData.BUILDING_NAME || "",
      department: formData.PROJECT_NAME || "",
    };

    try {
      const response = await axios.get(
        `${API_NATURAL.MAIN_API}/api/reports/run`,
        {
          params: {
            reportName,
            ...bindParams,
          },
        }
      );
      console.log("Report executed successfully:", response.data);
    } catch (err) {
      setError("Error running report: " + err.message);
      console.error("Run error:", err);
    }
  };

  const handleReset = () => {
    setFormData({});
    setOrderIdMap({});
    const fetchFields = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
         `${API_NATURAL.MAIN_API}/api/parameters/report/${reportName}`
        );
        console.log("Reset response:", JSON.stringify(response.data, null, 2));
        setFields(response.data);
      } catch (err) {
        setError("Error fetching fields: " + err.message);
        console.error("Reset error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchFields();
  };

  return (
    <div className="parameter-inline-container">
      <div className="parameter-box smooth-appear">
        <div className="parameter-header">
          <h2>{reportName}</h2>
          <div className="header-buttons">
            <button className="run-btn" onClick={handleRun}>
              Run
            </button>
            <button className="reset-btn" onClick={handleReset}>
              Reset
            </button>
          </div>
        </div>

        {loading && <div className="loading">Loading parameters...</div>}
        {error && <div className="error">{error}</div>}

        {!loading && !error && (
          <div className="parameter-grid">
            {fields.map((field, index) => {
              const paramSetup = field.parameterSetup;
              const paramName = paramSetup.parameterName;
              const paramType = (paramSetup.parameterType || "TEXT").toUpperCase();
              const displayName = paramSetup.displayName || paramName;

              return (
                <div key={index} className="parameter-field">
                  <label>{displayName}</label>
                  {paramType === "DROPDOWN" && (
                    <select
                      value={formData[paramName] || ""}
                      onChange={(e) => handleChange(paramName, e.target.value)}
                    >
                      <option value="">Please Select</option>
                      {getDropdownOptions(field).map((option, idx) => (
                        <option key={idx} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  )}
                  {paramType === "DATE" && (
                    <input
                      type="date"
                      value={formData[paramName] || ""}
                      onChange={(e) => handleChange(paramName, e.target.value)}
                    />
                  )}
                  {paramType === "TEXT" && (
                    <input
                      type="text"
                      value={formData[paramName] || ""}
                      onChange={(e) => handleChange(paramName, e.target.value)}
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="parameter-footer">
          <button className="back-btn" onClick={onBack}>
            Back
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReportParameterPage;