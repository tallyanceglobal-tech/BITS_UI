import { useState, useRef, useEffect, useCallback } from "react";
import { X, Plus, ChevronLeft, ChevronRight, Search, Trash2 } from "lucide-react";
import bitsAuthService from "../config/bitsAuthService";
import "../Design Component/rolesandpermissions.css";

const EMPTY_PERM = { perName:"", perDescription:"", readOnly:true, view:false, del:false };
const PAGE_SIZE = 10;

const ManagePermissions = () => {
  const [permissions, setPermissions] = useState([]);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages]   = useState(1);
  const [page, setPage]               = useState(0);
  const [search, setSearch]           = useState("");
  const [searched, setSearched]       = useState(false);
  const [loading, setLoading]         = useState(false);
  const [showPopup, setShowPopup]     = useState(false);
  const [form, setForm]               = useState(EMPTY_PERM);
  const [formErrors, setFormErrors]   = useState({});
  const [showDeletePerm, setShowDeletePerm] = useState(null);
  const [apiError, setApiError]       = useState("");
  const [saveLoading, setSaveLoading] = useState(false);

  const loadPermissions = useCallback(async (pageNum = 0) => {
    setLoading(true); setApiError("");
    try {
      const data = await bitsAuthService.getAllPermissions();
      const all = Array.isArray(data) ? data : data.content || [];
      const start = pageNum * PAGE_SIZE;
      setPermissions(all.slice(start, start + PAGE_SIZE));
      setTotalElements(all.length);
      setTotalPages(Math.max(1, Math.ceil(all.length / PAGE_SIZE)));
      setPage(pageNum);
      setSearched(true);
    } catch (e) {
      setApiError(e.response?.data?.error || "Failed to load permissions");
    } finally { setLoading(false); }
  }, []);

  const fc = (f, v) => { setForm(p=>({...p,[f]:v})); setFormErrors(p=>({...p,[f]:undefined})); };

  const validate = () => {
    const e = {};
    if (!form.perName.trim())        e.perName        = "Required";
    if (!form.perDescription.trim()) e.perDescription = "Required";
    return e;
  };

  const handleSave = async () => {
    const errs = validate();
    if (Object.keys(errs).length) { setFormErrors(errs); return; }
    setSaveLoading(true); setApiError("");
    try {
      await bitsAuthService.createPermission({
        perName: form.perName, perDescription: form.perDescription, readOnly: "N",
      });
      setShowPopup(false); setForm(EMPTY_PERM); setFormErrors({});
      loadPermissions(0);
    } catch (e) {
      setApiError(e.response?.data?.error || "Failed to save permission");
    } finally { setSaveLoading(false); }
  };

  const handleDelete = async () => {
    try {
      await bitsAuthService.deletePermission(showDeletePerm.perId || showDeletePerm.id);
      setShowDeletePerm(null); loadPermissions(page);
    } catch { setShowDeletePerm(null); }
  };

  const filtered = permissions.filter(p =>
    `${p.perName} ${p.perDescription}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="bitsperm-wrap">
      <div className="bitsperm-topbar">
        <div/>
        <div className="bitsperm-topbar-actions">
          <button className="bitsperm-btn bitsperm-btn--dark" onClick={() => { setForm(EMPTY_PERM); setFormErrors({}); setApiError(""); setShowPopup(true); }}>
            <Plus size={14}/> Add Permission
          </button>
          <button className="bitsperm-btn bitsperm-btn--excel"><span className="bitsperm-xls-ico">E</span> Excel</button>
          <button className="bitsperm-btn bitsperm-btn--csv"><span className="bitsperm-csv-ico">C</span> CSV</button>
        </div>
      </div>

      <div className="bitsperm-search-section">
        <p className="bitsperm-search-label">Search Permissions</p>
        <div className="bitsperm-search-row">
          <input className="bitsperm-search-input" placeholder="Search by Permission Name" value={search}
            onChange={e=>setSearch(e.target.value)} onKeyDown={e=>e.key==="Enter"&&loadPermissions(0)}/>
          <button className="bitsperm-search-btn" onClick={()=>loadPermissions(0)}><Search size={15}/></button>
        </div>
      </div>

      {apiError && <div className="bitsperm-api-error"><span>{apiError}</span></div>}

      <div className="bitsperm-table-scroll">
        <table className="bitsperm-table">
          <thead>
            <tr><th>Actions</th><th>Permission Name</th><th>Description</th><th>Read Only</th></tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={4} className="bitsperm-empty"><div className="bitsperm-empty-state"><p>Loading...</p></div></td></tr>
            ) : !searched ? (
              <tr><td colSpan={4} className="bitsperm-empty"><div className="bitsperm-empty-state"><Search size={28} strokeWidth={1.2}/><p>Click search to load permissions.</p></div></td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={4} className="bitsperm-empty"><div className="bitsperm-empty-state"><p>No permissions found.</p></div></td></tr>
            ) : filtered.map((p, i) => (
              <tr key={i}>
                <td><button className="bitsperm-del-btn" onClick={()=>setShowDeletePerm(p)} title="Delete"><Trash2 size={14}/></button></td>
                <td>{p.perName}</td><td>{p.perDescription}</td><td>{p.readOnly}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {searched && totalPages > 1 && (
        <div className="bitsperm-pagination">
          <span className="bitsperm-page-info">Showing {page*PAGE_SIZE+1}–{Math.min((page+1)*PAGE_SIZE,totalElements)} of {totalElements}</span>
          <div className="bitsperm-page-controls">
            <button className="bitsperm-page-btn" onClick={()=>loadPermissions(0)} disabled={page===0}>«</button>
            <button className="bitsperm-page-btn" onClick={()=>loadPermissions(page-1)} disabled={page===0}><ChevronLeft size={13}/></button>
            {Array.from({length:totalPages},(_,i)=>i).map(n=>(
              <button key={n} className={`bitsperm-page-btn ${page===n?"bitsperm-page-btn--active":""}`} onClick={()=>loadPermissions(n)}>{n+1}</button>
            ))}
            <button className="bitsperm-page-btn" onClick={()=>loadPermissions(page+1)} disabled={page===totalPages-1}><ChevronRight size={13}/></button>
            <button className="bitsperm-page-btn" onClick={()=>loadPermissions(totalPages-1)} disabled={page===totalPages-1}>»</button>
          </div>
        </div>
      )}

      {showDeletePerm && (
        <div className="bitsperm-overlay">
          <div className="bitsperm-del-popup">
            <div className="bitsperm-del-head"><span>🗑️</span><h4>Delete Permission</h4></div>
            <p className="bitsperm-del-msg">Delete <strong>{showDeletePerm.perName}</strong>? This cannot be undone.</p>
            <div className="bitsperm-del-actions">
              <button className="bitsperm-btn-cancel" onClick={()=>setShowDeletePerm(null)}>Cancel</button>
              <button className="bitsperm-btn-delete" onClick={handleDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {showPopup && (
        <div className="bitsperm-overlay">
          <div className="bitsperm-popup">
            <div className="bitsperm-popup-header">
              <span className="bitsperm-popup-title">Add Permission</span>
              <button className="bitsperm-popup-close" onClick={()=>{setShowPopup(false);setForm(EMPTY_PERM);setFormErrors({});setApiError("");}}><X size={16}/></button>
            </div>
            <div className="bitsperm-popup-body">
              {[{label:"Permission Name",key:"perName",ph:"e.g. createOrder"},{label:"Permission Desc",key:"perDescription",ph:"e.g. User able to create order"}].map(f=>(
                <div key={f.key} className={`bitsperm-field bitsperm-field--req ${formErrors[f.key]?"bitsperm-field--err":""}`}>
                  <label>{f.label}<span className="bitsperm-req">*</span></label>
                  <div className="bitsperm-field-wrap">
                    <input type="text" placeholder={f.ph} value={form[f.key]} onChange={e=>fc(f.key,e.target.value)}/>
                    {formErrors[f.key]&&<span className="bitsperm-err-msg">{formErrors[f.key]}</span>}
                  </div>
                </div>
              ))}
              <div className="bitsperm-field">
                <label>Access Type</label>
                <div style={{ display:"flex", alignItems:"center", gap:"20px", paddingTop:"6px" }}>
                  {[{label:"Read Only",k:"readOnly"},{label:"View",k:"view"},{label:"Delete",k:"del"}].map(cb=>(
                    <label key={cb.k} style={{ display:"flex", alignItems:"center", gap:"6px", fontSize:"12.5px", color:"#444", cursor:"pointer" }}>
                      <input type="checkbox" style={{ width:"14px", height:"14px", accentColor:"#6366f1", cursor:"pointer" }}
                        checked={!!form[cb.k]} onChange={e=>fc(cb.k,e.target.checked)}/>{cb.label}
                    </label>
                  ))}
                </div>
              </div>
              {apiError&&<div className="bitsperm-api-error" style={{ marginTop:"8px" }}><span>{apiError}</span></div>}
            </div>
            <div className="bitsperm-popup-footer">
              <button className="bitsperm-btn-cancel" onClick={()=>{setShowPopup(false);setForm(EMPTY_PERM);setFormErrors({});setApiError("");}}>Cancel</button>
              <button className="bitsperm-btn-save" onClick={handleSave} disabled={saveLoading}>{saveLoading?"Saving...":"Save"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManagePermissions;
