import React, { useEffect, useState } from "react";
import axios from "axios";
import "../reportsinsightscomponent/drawingdesignstatus.css"; // Optional styling
import API_NATURAL from "../config/api"

const DrawingStatus = () => {
  const [workOrders, setWorkOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const fetchWorkOrders = async () => {
      try {
        const response = await axios.get(
          `${API_NATURAL.MAIN_API}/api/parameters/report/WORK_ORDER/tenant/200`
        );
        console.log("✅ API Response:", response.data);
        setWorkOrders(response.data);
      } catch (error) {
        console.error("❌ Error fetching work orders:", error);
        setErrorMsg("Failed to fetch work orders. Please check backend API.");
      } finally {
        setLoading(false);
      }
    };

    fetchWorkOrders();
  }, []);

  return (
    <div className="drawing-status-container">
      <h2 className="title">Drawing Status</h2>

      {loading ? (
        <p>Loading work orders...</p>
      ) : errorMsg ? (
        <p className="error">{errorMsg}</p>
      ) : workOrders.length === 0 ? (
        <p>No work orders found.</p>
      ) : (
        <table className="workorder-table">
          <thead>
            <tr>
              <th>Parameter ID</th>
              <th>Report Name</th>
              <th>Parameter Name</th>
              <th>Parameter Display Name</th>
              <th>Parameter Type</th>
            </tr>
          </thead>
          <tbody>
            {workOrders.map((item) => (
              <tr key={item.parameterSetupId}>
                <td>{item.parameterSetupId}</td>
                <td>{item.reportName}</td>
                <td>{item.parameterName}</td>
                <td>{item.parameterDisplayName}</td>
                <td>{item.parameterType}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default DrawingStatus;
