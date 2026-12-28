const isDev = import.meta.env.DEV;
// Local `npm run dev` goes through the Vite proxy (vite.config.js).
// A built site calls the backend directly: VITE_API_BASE at build time
// (for example https://apiuatdefault.tallyanceglobal.com), else this machine.
const BASE  = isDev ? '' : (import.meta.env.VITE_API_BASE || 'http://localhost:5511').replace(/\/+$/, '');
const API   = `${BASE}/api`;
const V2    = `${API}/V2.0`;

 
export const API_NATURAL = {
  MAIN_API : BASE,
    BUSINESS_UNITS:  API,
  // ─── Auth / Root / BASE api's ───────────────────────────────────────
  API_LOGIN:                BASE,
  API_URL:                  API,
  API_BASE_URL:             API,
  API_BASE_LEDGER_WORK_ORDER_out_UPDATE : API,
  API_BASE_LEDGER_WORK_ORDER_OUT_MAIN    :  API,

  // ─── V2.0 group api's ─────────────────────
  API_POENTRY_URL:                          V2,
  API_FAB_URL:                              V2,
  API_FAB_WRAPPER:                          V2,
  API_FABRICATION_DATABASESEARCH:           V2,

  API_DRAWING_ENTRY_URL:                    V2,
  API_DRAWING_ENTRY_URL2:                   BASE,      

  API_DRAWING_ENTRY_DATABASE_SEARCH_URL:    V2,
  API_DRAWING_ENTRY_DATABASE_SEARCH_URL2:   BASE,

  API_DRAWING_ENTRY_WRAPPER_URL:            V2,
  API_DRAWING_ENTRY_WRAPPER_URL2:           BASE,

  API_MAIN_DRAWING_ENTRY__URL:              V2,
  API_MAIN_DRAWING_ENTRY_URL2:              BASE,

  API_METER_DRAWING_ENTRY__URL:             V2,

  API_INCH_DRAWING_ENTRY__URL:              V2,

  API_REF_NO_DRAWING_ENTRY__URL:            V2,

  API_METER_FABRICATION_MODULE__URL:        V2,
  API_METER_ERECTION_MODULE__URL:           V2,
  API_METER_ALIGNMENT:                      V2,

  API_INCH_METER_FABRICATION_MODULE__URL:   V2,
  API_INCH_METER_ERECTION_MODULE__URL:      V2,

  API_CUBIC_METER_DRAWING_ENTRY:            V2,
  API_SQUARE_METER_DRAWING_ENTRY:           V2,

  API_CUBIC_METER_PRE_FABRIACTED_DRAWING_ENTRY:  V2,
  API_INCH_METER_PRE_FABRIACTED_DRAWING_ENTRY:   V2,
  API_METER_PRE_FABRIACTED_DRAWING_ENTRY:        V2,
  API_SQUARE_METER_PRE_FABRIACTED_DRAWING_ENTRY: V2,

  API_CUBIC_METER_FABRIACTION_DATABASESEARCH:    V2,
  API_SQUARE_METER_FABRIACTION_DATABASESEARCH:   V2,

  API_CUBIC_METER_PRE_FABRICATED_PRODUCTION:     V2,
  API_INCH_METER_PRE_FABRICATED_PRODUCTION:      V2,
  API_METER_PRE_FABRICATED_PRODUCTION:           V2,
  API_SQUARE_METER_PRE_FABRICATED_PRODUCTION:    V2,

  API_CUBIC_METER_ALIGNMENT:                V2,
  API_INCH_METER_ALIGNMENT:                 V2,
  API_SQUARE_METER_ALIGNMENT:               V2,

  API_USE_PRODUCTION_DATA:                  V2,
  API_WORK_ORDER_OUT_RESULTS:               V2,
  API_WORK_ORDER_out_UPDATE:                V2,

  API_BASE_WORK_ORDER_OUT_MAIN:             V2,
  API_BASE_WORK_ORDER_OUT_DATABASE_TABLE:   V2,
  

  API_BASE_REPORT_FABRICATION_MEASUREMENT_URL_ALL:  V2,
  API_BASE_REPORT_ERECTION_MEASUREMENT_URL_ALL:     V2,

  // ─── vendor & ledger api's────────────────
  API_VENDOR_PROFILE_URL:      `${API}/vendor-profile`,
  API_LEDGER_CREATION_URL:     `${API}/ledgers`,
 
};

export default API_NATURAL;


