import { useState, useEffect, useRef } from "react";
import { ChevronDown } from "lucide-react";
import "../ReportsNewComponent/designbillingreport.css";

const MultiSelectDropdown = ({ label, id, options, selected, setSelected, searchInput, setSearchInput, openDropdown, setOpenDropdown, dropdownType, dropdownRef, getOptionsForDropdown, handleMultiSelectChange }) => {
  return (
    <div className="billing_lotus_giraffe_terran" ref={dropdownRef}>
      <label htmlFor={id}>{label}</label>
      <div className="billing_lotus_monkey_terran">
        <div
          className="billing_lotus_cheetah_terran"
          onClick={(e) => {
            e.stopPropagation();
            setOpenDropdown(openDropdown === dropdownType ? null : dropdownType);
          }}
        >
          {selected.length === 0 ? `Choose ${dropdownType}...` : `${selected.length} selected`}
          <ChevronDown className="billing_lotus_snake_terran" />
        </div>
        {openDropdown === dropdownType && (
          <div className="billing_lotus_leopard_terran">
            <div className="billing_lotus_hawk_terran">
              <input
                type="text"
                placeholder={`Search ${dropdownType}s...`}
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onClick={(e) => e.stopPropagation()}
                className="billing_lotus_eagle_terran"
              />
            </div>
            <label className="billing_lotus_jaguar_terran" onClick={(e) => e.stopPropagation()}>
              <input
                type="checkbox"
                checked={selected.length === getOptionsForDropdown(dropdownType).length}
                onChange={(e) => {
                  e.stopPropagation();
                  handleMultiSelectChange("select-all", selected, setSelected, dropdownType);
                }}
              />
              <span>Select All</span>
            </label>
            {getOptionsForDropdown(dropdownType).map((option) => (
              <label
                key={option.value}
                className="billing_lotus_jaguar_terran"
                onClick={(e) => e.stopPropagation()}
              >
                <input
                  type="checkbox"
                  checked={selected.includes(option.value)}
                  onChange={(e) => {
                    e.stopPropagation();
                    handleMultiSelectChange(option.value, selected, setSelected, dropdownType);
                  }}
                />
                <span>{option.label}</span>
              </label>
            ))}
            {getOptionsForDropdown(dropdownType).length === 0 && (
              <div className="billing_lotus_owl_terran">No {dropdownType}s found</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MultiSelectDropdown;








