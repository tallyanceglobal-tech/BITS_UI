import { useState } from "react";
import RawMaterialEntryWrapper from "../RawMeterialEntry Component/Rawmaterielentrywrapper";
import "../RawMeterialEntry Component/tabwrapper.css";

const TabWrapper = () => {
  const [selectedReceiptOption, setSelectedReceiptOption] = useState(null);

  const handleTabClick = (option) => {
    setSelectedReceiptOption(option);
  };

  return (
    <div className="tab_wrapper_container">
      <div className="tab_buttons_container">
        <button
          className={`tab_button ${selectedReceiptOption === "receipt" ? "active" : ""}`}
          onClick={() => handleTabClick("receipt")}
        >
          Receipt
        </button>
        <button
          className={`tab_button ${selectedReceiptOption === "transfer" ? "active" : ""}`}
          onClick={() => handleTabClick("transfer")}
        >
          Transfer
        </button>
      </div>

      {/* Render RawMaterialEntryWrapper with key to force remount */}
      {selectedReceiptOption && (
        <RawMaterialEntryWrapper
          key={selectedReceiptOption}
          selectedReceiptOption={selectedReceiptOption}
        />
      )}
    </div>
  );
};

export default TabWrapper;