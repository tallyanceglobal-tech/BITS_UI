import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import RegisterPage from "./UserCredentials/Register_page";
import LoginPage from "./UserCredentials/Login_page";
import MainDashboard from "./Main Mech Component/Dashboard";
import ProtectedRoute from "./UserCredentials/ProtectedRoute";
import PoEntry from "./POEntry Component/PoEntry";
import PoentrydatabseseTable from "./POEntry Component/POentryDatabaseTable";
import VendorProfile from "./VendorComponent/VendorProfile";
import UserTabs from "./VendorComponent/UserTabs";
import LedgerCreation from "./VendorComponent/LedgerCreation";
import Kaaa from "./VendorComponent/KKK";
import Invoice from "./InvoiceComponent/Invoice";
import InspectionReport from "./InspectionReportComponent/InspectionReport";
import LetterHead from "./InvoiceComponent/LetterHead";
import NameForm from "./Alignment Component/PracticeIntegrate";
import Prac from "./Integration/practiceintegration";
import MainDrawingEntryApp from "./Drawing Entry Component/MainDrawingentrycomponent";
import DrawingEntryWrapper from "./Drawing Entry Component/DrawingEntryWrapper";
import CubicMeterFabrication from "./FabricationNewComponent/CubicFabricationdatabasesearch";
import ServiceEntry from "./servicecodeentrycomponent/servicecodenentry";
import MainDragComponent from "./Dragresultscomponent/Maindragwrapper";
import ReportTemplateThreeNefty from "./ReportsNewComponent/Nefty";
import ImportButton from "./Alignment Component/importbill";
import LedgerCreationWrapper from "./VendorComponent/Ledgerwrapper";
import PageNotFound from "./pagenotfoundcomponent/pagenotfounderrorpage";
import VendorProfileWrapper from "./VendorComponent/vendoerprofilewrapper";
import BillingReports from "./ReportsNewComponent/BillingReports";
import UpdatePoentryTable from "./POEntry Component/UpdatePoentryTable";
import AnalyticsDashboard from "./Main Mech Component/Analyticsoverview";
import ReportTemplateOrderStatusReport from "./ReportsNewComponent/ReportTemplateOrderStatus";
import DrawingsStatusReport from "./ReportsNewComponent/ReportTemplateDrawingEntrystatus";
import ReportTemplateMaterialRequirementReport from "./ReportsNewComponent/ReportTemplateMaterialRequirement";
import MaterialReconciliation from "./ReportsNewComponent/MaterialReconciliation";
import ReportProductionResult from "./ReportsNewComponent/ProductionReportresults";
import DataWiseReportSelection from "./datewisereportscomponent/datewisereportswrapper";

import AuthenticatorPage from "./UserCredentials/AuthenticatorPage";
import NewUserRegister from "./UserCredentials/NewUserRegister";

function App() {
  return (
    <>
      <Router>
        <Routes>
          {/* ─── Public routes (no token required) ─────────────────────── */}
          <Route path="/" element={<LoginPage />} />
          <Route path="/software/bellarybillingapplication/user/dashboard/details/" element={<LoginPage />} />
          <Route path="/authenticator" element={<AuthenticatorPage />} />
          <Route path="/newuserregister" element={<NewUserRegister />} />

          {/* ─── Protected routes (require a valid authToken) ───────────── */}
          <Route
            path="/software/bellarybillingapplication/user/dashboard/details/:token/:menu?/:submenu?"
            element={
              <ProtectedRoute>
                <MainDashboard />
              </ProtectedRoute>
            }
          />

          <Route path="/poentry-table" element={<ProtectedRoute><PoentrydatabseseTable /></ProtectedRoute>} />
          <Route path="/analytics" element={<ProtectedRoute><AnalyticsDashboard /></ProtectedRoute>} />
          <Route path="/Poentry" element={<ProtectedRoute><PoEntry /></ProtectedRoute>} />
          <Route path="/poentryyyyy" element={<ProtectedRoute><PoentrydatabseseTable /></ProtectedRoute>} />
          <Route path="/usertabs/puser/rofile/details" element={<ProtectedRoute><UserTabs /></ProtectedRoute>} />
          <Route path="/vendor/user/profile/details" element={<ProtectedRoute><VendorProfileWrapper /></ProtectedRoute>} />
          <Route path="/customer/puser/rofile/details" element={<ProtectedRoute><LedgerCreationWrapper /></ProtectedRoute>} />
          <Route path="/Kaaa" element={<ProtectedRoute><Kaaa /></ProtectedRoute>} />
          <Route path="/invoice/management/bellaryinfotech/billing/software" element={<ProtectedRoute><Invoice /></ProtectedRoute>} />
          <Route path="/inspection/report/bellaryinfotech/billing/software" element={<ProtectedRoute><InspectionReport /></ProtectedRoute>} />
          <Route path="/l" element={<ProtectedRoute><LetterHead /></ProtectedRoute>} />
          <Route path="/practice/integration" element={<ProtectedRoute><NameForm /></ProtectedRoute>} />
          <Route path="/integration" element={<ProtectedRoute><Prac /></ProtectedRoute>} />
          <Route path="/drawingentry/new" element={<ProtectedRoute><MainDrawingEntryApp /></ProtectedRoute>} />
          <Route path="/client/management" element={<ProtectedRoute><LedgerCreationWrapper /></ProtectedRoute>} />
          <Route path="/workorder/management" element={<ProtectedRoute><PoentrydatabseseTable /></ProtectedRoute>} />
          <Route path="/drawignentry/management" element={<ProtectedRoute><MainDrawingEntryApp /></ProtectedRoute>} />
          <Route path="/cubicmeter" element={<ProtectedRoute><CubicMeterFabrication /></ProtectedRoute>} />
          <Route path="/service/entrycodes" element={<ProtectedRoute><ServiceEntry /></ProtectedRoute>} />
          <Route path="/dragdrop/results" element={<ProtectedRoute><MainDragComponent /></ProtectedRoute>} />
          <Route path="/fab/results" element={<ProtectedRoute><ReportTemplateThreeNefty /></ProtectedRoute>} />
          <Route path="/importbutton" element={<ProtectedRoute><ImportButton /></ProtectedRoute>} />
          <Route path="/billingreports" element={<ProtectedRoute><BillingReports /></ProtectedRoute>} />
          <Route path="/orderstatusreport" element={<ProtectedRoute><ReportTemplateOrderStatusReport /></ProtectedRoute>} />
          <Route path="/drawingstatusreport" element={<ProtectedRoute><DrawingsStatusReport /></ProtectedRoute>} />
          <Route path="/materialrequirementreport" element={<ProtectedRoute><ReportTemplateMaterialRequirementReport /></ProtectedRoute>} />
          <Route path="/materialreconciliation" element={<ProtectedRoute><MaterialReconciliation /></ProtectedRoute>} />
          <Route path="/reportproductionresult" element={<ProtectedRoute><ReportProductionResult /></ProtectedRoute>} />
          <Route path="/datewisereportselection" element={<ProtectedRoute><DataWiseReportSelection /></ProtectedRoute>} />
          <Route
            path="/software/bellarybillingapplication/user/update-po"
            element={
              <ProtectedRoute>
                <UpdatePoentryTable />
              </ProtectedRoute>
            }
          />

          {/* ─── Catch-all ───────────────────────────────────────────────── */}
          <Route path="*" element={<PageNotFound />} />
        </Routes>
      </Router>
    </>
  )
}

export default App;


//ipaddress
//195.35.45.56