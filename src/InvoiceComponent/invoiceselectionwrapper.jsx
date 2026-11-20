import { useState } from "react";
import Invoice from "../InvoiceComponent/Invoice";
import { InstructionsSection } from "../InvoiceComponent/invoiceinstruction";
import InvoiceAbstract from "../invoiceabstractcomponent/invoiceabstract";
import InvoiceClientFormat from "../invoiceclientformatcomponent/invoiceclientformat";
import "../RawMeterialEntry Component/tabwrapper.css";
import RestrictedRoles from "../restrictedrolescomponent/restrictedrolescode";

const InvoiceSelectionWrapper = () => {
  const [currentView, setCurrentView] = useState("selection");

  if (currentView === "selection") {
    return (
       <RestrictedRoles>
      <div className="tab_wrapper_container">
        <div className="tab_buttons_container">
          <button
            className="tab_button active"
            onClick={() => setCurrentView("invoice")}
          >
            Invoice
          </button>

          <button
            className="tab_button"
            onClick={() => setCurrentView("invoiceAbstract")}
          >
            Invoice Abstract
          </button>

          <button
            className="tab_button"
            onClick={() => setCurrentView("clientFormat")}
          >
            Client Format
          </button>
        </div>

        <InstructionsSection />
      </div>
      </RestrictedRoles>
    );
  }

  if (currentView === "invoice") {
    return <Invoice onBack={() => setCurrentView("selection")} />;
  }

  if (currentView === "invoiceAbstract") {
    return <InvoiceAbstract onBack={() => setCurrentView("selection")} />;
  }

  if (currentView === "clientFormat") {
    return <InvoiceClientFormat onBack={() => setCurrentView("selection")} />;
  }

  return null;
  
};

export default InvoiceSelectionWrapper;
