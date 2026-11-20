import { Filter } from "lucide-react";
import "../ReportsNewComponent/designbillingreport.css";

const ActiveFilters = ({ getActiveFilters }) => {
  return (
    <div className="billing_lotus_wolverine_terran">
      <div className="billing_lotus_eagle_terran_filters">
        <Filter size={16} />
        <span>Active Filters</span>
      </div>
      <div className="billing_lotus_hawk_terran_filters">
        {getActiveFilters().map((filter, index) => (
          <div key={index} className="billing_lotus_lynx_terran">
            <span className="billing_lotus_cheetah_terran_filter">{filter.label}:</span>
            <span className="billing_lotus_jaguar_terran_filter">{filter.value}</span>
          </div>
        ))}
        <div className="billing_lotus_lynx_terran">
          <span className="billing_lotus_jaguar_terran_filter">UOM :  MT</span>
        </div>
      </div>
    </div>
  );
};

export default ActiveFilters;





