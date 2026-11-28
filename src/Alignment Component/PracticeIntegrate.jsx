import React, { useState, useEffect } from "react";
import axios from "axios";
import API_NATURAL from "../config/api"

const API_BASE_URL = `${API_NATURAL.MAIN_API}/api/V2.0`;

const NameForm = () => {
  const [name, setName] = useState("");
  const [names, setNames] = useState([]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name) return;
    try {
      const res = await axios.post(`${API_BASE_URL}/save-name`, { name });
      setNames(res.data); // Updated name list from server
      setName("");
    } catch (err) {
      console.error("Error:", err);
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Enter your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button type="submit">Submit</button>
      </form>

      <ul>
        {names.map((n, index) => (
          <li key={index}>{n.name}</li>
        ))}
      </ul>
    </div>
  );
};

export default NameForm;
