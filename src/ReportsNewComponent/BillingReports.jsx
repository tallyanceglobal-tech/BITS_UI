import { useState, useEffect, useRef } from "react";
import { ArrowLeft, Search, X, Eye } from "lucide-react";
import "../ReportsNewComponent/designbillingreport.css";
import { FaRupeeSign } from "react-icons/fa";
import "react-toastify/dist/ReactToastify.css";
import { ToastContainer, toast } from "react-toastify";
import MultiSelectDropdown from "../ReportsNewComponent/multiselectdropdown";
import BillingTable from "../ReportsNewComponent/billingtable";
import PreviewModal from "../ReportsNewComponent/previewmodel";
import ActiveFilters from "../ReportsNewComponent/activefilters";
import ApiHandler from "../ReportsNewComponent/billingreportapihandler";
import BillingReportDocument from "../ReportsNewComponent/Billingreportdocumenttype";

const BillingReports = ({ selectedReportId, onBack }) => {
  const [loading, setLoading] = useState(false);
  const [showTable, setShowTable] = useState(false);
  const [tableLoading, setTableLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);

  const workOrderDropdownRef = useRef(null);
  const projectDropdownRef = useRef(null);
  const raNoDropdownRef = useRef(null);
  const serviceDescDropdownRef = useRef(null);
  const clientDropdownRef = useRef(null);

  const [workOrderSearchInput, setWorkOrderSearchInput] = useState("");
  const [projectSearchInput, setProjectSearchInput] = useState("");
  const [raNoSearchInput, setRaNoSearchInput] = useState("");
  const [serviceDescSearchInput, setServiceDescSearchInput] = useState("");
  const [clientSearchInput, setClientSearchInput] = useState("");

  const [selectedWorkOrder, setSelectedWorkOrder] = useState([]);
  const [selectedProjectName, setSelectedProjectName] = useState([]);
  const [selectedRANo, setSelectedRANo] = useState([]);
  const [selectedServiceDesc, setSelectedServiceDesc] = useState([]);
  const [selectedClientName, setSelectedClientName] = useState([]);

  const [workOrderOptions, setWorkOrderOptions] = useState([]);
  const [projectNameOptions, setProjectNameOptions] = useState([]);
  const [raNoOptions, setRaNoOptions] = useState([]);
  const [serviceDescOptions, setServiceDescOptions] = useState([]);
  const [clientNameOptions, setClientNameOptions] = useState([]);

  const [erectionRawData, setErectionRawData] = useState([]);
  const [alignmentRawData, setAlignmentRawData] = useState([]);

  const [billingData, setBillingData] = useState([]);
  const [billingTotals, setBillingTotals] = useState({
    fabricationUptoPreviousQty: 0,
    fabricationUptoPreviousWeight: 0,
    fabricationPresentQty: 0,
    fabricationPresentWeight: 0,
    fabricationCumulativeQty: 0,
    fabricationCumulativeWeight: 0,
    erectionUptoPreviousQty: 0,
    erectionUptoPreviousWeight: 0,
    erectionPresentQty: 0,
    erectionPresentWeight: 0,
    erectionCumulativeQty: 0,
    erectionCumulativeWeight: 0,
    alignmentUptoPreviousQty: 0,
    alignmentUptoPreviousWeight: 0,
    alignmentPresentQty: 0,
    alignmentPresentWeight: 0,
    alignmentCumulativeQty: 0,
    alignmentCumulativeWeight: 0,
    paintingUptoPreviousQty: 0,
    paintingUptoPreviousWeight: 0,
    paintingPresentQty: 0,
    paintingPresentWeight: 0,
    paintingCumulativeQty: 0,
    paintingCumulativeWeight: 0,
    prefabUptoPreviousQty: 0,
    prefabUptoPreviousWeight: 0,
    prefabPresentQty: 0,
    prefabPresentWeight: 0,
    prefabCumulativeQty: 0,
    prefabCumulativeWeight: 0,
  });

  const [serviceDescDataModuleMap, setServiceDescDataModuleMap] = useState({});
  const [processTrigger, setProcessTrigger] = useState(false);

  const displayValue = (value) => {
    if (value === null || value === undefined || value === "") return "";
    const num = parseFloat(value);
    return isNaN(num) || num === 0 ? "" : value;
  };

  const getFabricationValuesForDesc = (row, desc, field) => {
    if (row.fabPerDesc && row.fabPerDesc[desc]) {
      return row.fabPerDesc[desc][field] || "";
    }
    return "";
  };

  const getFabricationRaNoForDesc = (row, desc) => {
    if (row.fabPerDesc && row.fabPerDesc[desc]) {
      return row.fabPerDesc[desc].fabRaNo || "-";
    }
    return "-";
  };

  const getErectionValuesForDesc = (row, desc, field) => {
    if (row.erecPerDesc && row.erecPerDesc[desc]) {
      return row.erecPerDesc[desc][field] || "";
    }
    return "";
  };

  const getErectionRaNoForDesc = (row, desc) => {
    if (row.erecPerDesc && row.erecPerDesc[desc]) {
      return row.erecPerDesc[desc].erecRaNo || "-";
    }
    return "-";
  };

  const getAlignmentValuesForDesc = (row, desc, field) => {
    if (row.alignPerDesc && row.alignPerDesc[desc]) {
      return row.alignPerDesc[desc][field] || "";
    }
    return "";
  };

  const getAlignmentRaNoForDesc = (row, desc) => {
    if (row.alignPerDesc && row.alignPerDesc[desc]) {
      return row.alignPerDesc[desc].alignRaNo || "-";
    }
    return "-";
  };

  const getPaintingValuesForDesc = (row, desc, field) => {
    if (row.paintPerDesc && row.paintPerDesc[desc]) {
      return row.paintPerDesc[desc][field] || "";
    }
    return "";
  };

  const getPaintingRaNoForDesc = (row, desc) => {
    if (row.paintPerDesc && row.paintPerDesc[desc]) {
      return row.paintPerDesc[desc].paintRaNo || "-";
    }
    return "-";
  };

  const reportBoxes = [
    {
      id: "billing-reports",
      title: "Billing Reports",
      icon: <FaRupeeSign />,
      color: "red",
    },
  ];

  const resetAllStates = () => {
    setSelectedClientName([]);
    setSelectedWorkOrder([]);
    setSelectedProjectName([]);
    setSelectedRANo([]);
    setSelectedServiceDesc([]);
    setBillingData([]);
    setErectionRawData([]);
    setAlignmentRawData([]);
    setBillingTotals({
      fabricationUptoPreviousQty: 0,
      fabricationUptoPreviousWeight: 0,
      fabricationPresentQty: 0,
      fabricationPresentWeight: 0,
      fabricationCumulativeQty: 0,
      fabricationCumulativeWeight: 0,
      erectionUptoPreviousQty: 0,
      erectionUptoPreviousWeight: 0,
      erectionPresentQty: 0,
      erectionPresentWeight: 0,
      erectionCumulativeQty: 0,
      erectionCumulativeWeight: 0,
      alignmentUptoPreviousQty: 0,
      alignmentUptoPreviousWeight: 0,
      alignmentPresentQty: 0,
      alignmentPresentWeight: 0,
      alignmentCumulativeQty: 0,
      alignmentCumulativeWeight: 0,
      paintingUptoPreviousQty: 0,
      paintingUptoPreviousWeight: 0,
      paintingPresentQty: 0,
      paintingPresentWeight: 0,
      paintingCumulativeQty: 0,
      paintingCumulativeWeight: 0,
      prefabUptoPreviousQty: 0,
      prefabUptoPreviousWeight: 0,
      prefabPresentQty: 0,
      prefabPresentWeight: 0,
      prefabCumulativeQty: 0,
      prefabCumulativeWeight: 0,
    });
    setWorkOrderSearchInput("");
    setProjectSearchInput("");
    setRaNoSearchInput("");
    setServiceDescSearchInput("");
    setClientSearchInput("");
    setOpenDropdown(null);
    setShowPreview(false);
  };

 const handleMultiSelectChange = (value, currentValues, setter, type) => {
    const options = getOptionsForDropdown(type);
    if (value === "select-all") {
      if (currentValues.length === options.length) {
        setter([]);
      } else {
        setter(options.map((opt) => opt.value));
      }
      setOpenDropdown(null);
    } else {
      const newValues = currentValues.includes(value)
        ? currentValues.filter((v) => v !== value)
        : [...currentValues, value];
      setter(newValues);
      setOpenDropdown(null);
    }
  };

  const getOptionsForDropdown = (type) => {
    switch (type) {
      case "client":
        return clientNameOptions.filter((option) =>
          option.label.toLowerCase().includes(clientSearchInput.toLowerCase())
        );
      case "workOrder":
        return workOrderOptions.filter((option) =>
          option.label.toLowerCase().includes(workOrderSearchInput.toLowerCase())
        );
      case "project":
        return projectNameOptions.filter((option) =>
          option.label.toLowerCase().includes(projectSearchInput.toLowerCase())
        );
      case "ra":
        return raNoOptions.filter((option) =>
          option.label.toLowerCase().includes(raNoSearchInput.toLowerCase())
        );
      case "serviceDesc":
        return serviceDescOptions.filter((option) =>
          option.label.toLowerCase().includes(serviceDescSearchInput.toLowerCase())
        );
      default:
        return [];
    }
  };

  const handleShowTable = () => {
    if (
      selectedClientName.length === 0 ||
      selectedWorkOrder.length === 0 ||
      selectedProjectName.length === 0 ||
      selectedRANo.length === 0 ||
      selectedServiceDesc.length === 0
    ) {
      toast.error(
        "Please select at least one Client Name, Work Order, Project Name, RA Number, and Service Description"
      );
      return;
    }
    setShowTable(true);
    setProcessTrigger(true);
  };

  const handleClearSearch = () => {
    setShowTable(false);
    resetAllStates();
    setTableLoading(false);
  };

  const canShowSearchButton = () => {
    return (
      selectedClientName.length > 0 &&
      selectedWorkOrder.length > 0 &&
      selectedProjectName.length > 0 &&
      selectedRANo.length > 0 &&
      selectedServiceDesc.length > 0
    );
  };

  const getActiveFilters = () => {
    const filters = [];
    if (selectedClientName.length > 0)
      filters.push({ label: "Client Name", value: selectedClientName.join(", ") });
    if (selectedWorkOrder.length > 0)
      filters.push({ label: "Work Order", value: selectedWorkOrder.join(", ") });
    if (selectedProjectName.length > 0)
      filters.push({ label: "Project Name", value: selectedProjectName.join(", ") });
    if (selectedRANo.length > 0)
      filters.push({ label: "RA No", value: selectedRANo.join(", ") });
    if (selectedServiceDesc.length > 0)
      filters.push({
        label: "Service Description",
        value: selectedServiceDesc.join(", "),
      });
    return filters;
  };

  const handleDownload = () => {
    const htmlContent = generateReportHTML();
    const blob = new Blob([htmlContent], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Billing-Report-${new Date().toISOString().split("T")[0]}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getServiceDescriptionsByModule = () => {
    const fabricationDescs = [];
    const erectionDescs = [];
    const alignmentDescs = [];
    const paintingDescs = [];
    const prefabDescs = [];

    selectedServiceDesc.forEach((desc) => {
      const module = (serviceDescDataModuleMap[desc] || "").toLowerCase();
      if (module === "fabrication") fabricationDescs.push(desc);
      else if (module === "erection") erectionDescs.push(desc);
      else if (module === "alignment") alignmentDescs.push(desc);
      else if (module === "painting") paintingDescs.push(desc);
      else if (module === "prefabricatederection") prefabDescs.push(desc);
    });

    return {
      fabricationDescs,
      erectionDescs,
      alignmentDescs,
      paintingDescs,
      prefabDescs,
    };
  };

  const generateReportHTML = () => {
    return BillingReportDocument({
      getActiveFilters,
      billingData,
      billingTotals,
      getServiceDescriptionsByModule,
      getFabricationValuesForDesc,
      getFabricationRaNoForDesc,
      getErectionValuesForDesc,
      getErectionRaNoForDesc,
      getAlignmentValuesForDesc,
      getAlignmentRaNoForDesc,
      getPaintingValuesForDesc,
      getPaintingRaNoForDesc,
      displayValue,
    });
  };

  return (
    <div className="billing_lotus_tiger_terran">
      <ApiHandler
        selectedClientName={selectedClientName}
        selectedWorkOrder={selectedWorkOrder}
        selectedReportId={selectedReportId}
        selectedRANo={selectedRANo}
        selectedServiceDesc={selectedServiceDesc}
        setClientNameOptions={setClientNameOptions}
        setWorkOrderOptions={setWorkOrderOptions}
        setSelectedWorkOrder={setSelectedWorkOrder}
        setProjectNameOptions={setProjectNameOptions}
        setSelectedProjectName={setSelectedProjectName}
        setServiceDescOptions={setServiceDescOptions}
        setSelectedServiceDesc={setSelectedServiceDesc}
        setServiceDescDataModuleMap={setServiceDescDataModuleMap}
        setRaNoOptions={setRaNoOptions}
        setSelectedRANo={setSelectedRANo}
        setErectionRawData={setErectionRawData}
        setAlignmentRawData={setAlignmentRawData}
        setBillingData={setBillingData}
        setBillingTotals={setBillingTotals}
        setLoading={setLoading}
        setTableLoading={setTableLoading}
        processTrigger={processTrigger}
        setProcessTrigger={setProcessTrigger}
        serviceDescDataModuleMap={serviceDescDataModuleMap}
      />
      <div className="billing_lotus_deer_terran">
        <div className="billing_lotus_panther_terran">
          <button className="billing_lotus_fox_terran" onClick={onBack}>
            <ArrowLeft size={20} style={{ color: "#000000" }} />
            <span style={{ color: "#000000" }}>Back to Reports</span>
          </button>
          <div className="billing_lotus_bear_terran">
            <div className={`billing_lotus_wolf_terran ${reportBoxes[0]?.color}`}>
              {reportBoxes[0]?.icon}
            </div>
            <h2>{reportBoxes[0]?.title}</h2>
          </div>
        </div>

        <div className="billing_lotus_lion_terran">
          <div className="billing_lotus_zebra_terran">
            <MultiSelectDropdown
              label="Select Client Name"
              id="clientName"
              options={clientNameOptions}
              selected={selectedClientName}
              setSelected={setSelectedClientName}
              searchInput={clientSearchInput}
              setSearchInput={setClientSearchInput}
              openDropdown={openDropdown}
              setOpenDropdown={setOpenDropdown}
              dropdownType="client"
              dropdownRef={clientDropdownRef}
              getOptionsForDropdown={getOptionsForDropdown}
              handleMultiSelectChange={handleMultiSelectChange}
            />
            <MultiSelectDropdown
              label="Select Work Order"
              id="workOrder"
              options={workOrderOptions}
              selected={selectedWorkOrder}
              setSelected={setSelectedWorkOrder}
              searchInput={workOrderSearchInput}
              setSearchInput={setWorkOrderSearchInput}
              openDropdown={openDropdown}
              setOpenDropdown={setOpenDropdown}
              dropdownType="workOrder"
              dropdownRef={workOrderDropdownRef}
              getOptionsForDropdown={getOptionsForDropdown}
              handleMultiSelectChange={handleMultiSelectChange}
            />
            <MultiSelectDropdown
              label="Select Project Name"
              id="projectName"
              options={projectNameOptions}
              selected={selectedProjectName}
              setSelected={setSelectedProjectName}
              searchInput={projectSearchInput}
              setSearchInput={setProjectSearchInput}
              openDropdown={openDropdown}
              setOpenDropdown={setOpenDropdown}
              dropdownType="project"
              dropdownRef={projectDropdownRef}
              getOptionsForDropdown={getOptionsForDropdown}
              handleMultiSelectChange={handleMultiSelectChange}
            />
            <MultiSelectDropdown
              label="Select Service Description"
              id="serviceDesc"
              options={serviceDescOptions}
              selected={selectedServiceDesc}
              setSelected={setSelectedServiceDesc}
              searchInput={serviceDescSearchInput}
              setSearchInput={setServiceDescSearchInput}
              openDropdown={openDropdown}
              setOpenDropdown={setOpenDropdown}
              dropdownType="serviceDesc"
              dropdownRef={serviceDescDropdownRef}
              getOptionsForDropdown={getOptionsForDropdown}
              handleMultiSelectChange={handleMultiSelectChange}
            />
            <MultiSelectDropdown
              label="Select RA No"
              id="raNo"
              options={raNoOptions}
              selected={selectedRANo}
              setSelected={setSelectedRANo}
              searchInput={raNoSearchInput}
              setSearchInput={setRaNoSearchInput}
              openDropdown={openDropdown}
              setOpenDropdown={setOpenDropdown}
              dropdownType="ra"
              dropdownRef={raNoDropdownRef}
              getOptionsForDropdown={getOptionsForDropdown}
              handleMultiSelectChange={handleMultiSelectChange}
            />
            <div className="billing_lotus_crocodile_terran">
              {canShowSearchButton() && (
                <button className="billing_lotus_rhino_terran" onClick={handleShowTable}>
                  <Search size={14} />
                  Search
                </button>
              )}
              {showTable && (
                <>
                  <button className="billing_lotus_hippo_terran" onClick={handleClearSearch}>
                    <X size={14} />
                    Clear
                  </button>
                  {billingData.length > 0 && (
                    <button
                      className="billing_lotus_kangaroo_terran"
                      onClick={() => setShowPreview(true)}
                    >
                      <Eye size={14} />
                      Preview
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          {showTable && getActiveFilters().length > 0 && (
            <ActiveFilters getActiveFilters={getActiveFilters} />
          )}

          {showTable && (
            <BillingTable
              showTable={showTable}
              tableLoading={tableLoading}
              billingData={billingData}
              getServiceDescriptionsByModule={getServiceDescriptionsByModule}
              billingTotals={billingTotals}
              displayValue={displayValue}
              getFabricationValuesForDesc={getFabricationValuesForDesc}
              getFabricationRaNoForDesc={getFabricationRaNoForDesc}
              getErectionValuesForDesc={getErectionValuesForDesc}
              getErectionRaNoForDesc={getErectionRaNoForDesc}
              getAlignmentValuesForDesc={getAlignmentValuesForDesc}
              getAlignmentRaNoForDesc={getAlignmentRaNoForDesc}
              getPaintingValuesForDesc={getPaintingValuesForDesc}
              getPaintingRaNoForDesc={getPaintingRaNoForDesc}
            />
          )}
        </div>
      </div>

      {showPreview && (
        <PreviewModal
          showPreview={showPreview}
          setShowPreview={setShowPreview}
          handleDownload={handleDownload}
          getActiveFilters={getActiveFilters}
          billingData={billingData}
          getServiceDescriptionsByModule={getServiceDescriptionsByModule}
          billingTotals={billingTotals}
          displayValue={displayValue}
          getFabricationValuesForDesc={getFabricationValuesForDesc}
          getFabricationRaNoForDesc={getFabricationRaNoForDesc}
          getErectionValuesForDesc={getErectionValuesForDesc}
          getErectionRaNoForDesc={getErectionRaNoForDesc}
          getAlignmentValuesForDesc={getAlignmentValuesForDesc}
          getAlignmentRaNoForDesc={getAlignmentRaNoForDesc}
          getPaintingValuesForDesc={getPaintingValuesForDesc}
          getPaintingRaNoForDesc={getPaintingRaNoForDesc}
        />
      )}
      <ToastContainer />
    </div>
  );
};

export default BillingReports;








