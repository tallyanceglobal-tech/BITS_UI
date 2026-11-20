import { useState, useRef, useEffect, useCallback } from "react";
import { X, Plus, ChevronLeft, ChevronRight, Search, Trash2, ArrowUpDown } from "lucide-react";
import bitsAuthService from "../config/bitsAuthService";
import "../Design Component/manageroles-bits.css";
import { MdEditNote,MdDelete } from "react-icons/md";

const EMPTY_ROLE = { roleName:"", dateFrom:"", dateTo:"", readOnly:false, roleInformation1:"", roleInformation2:"", role3Information3:"", comments:"" };
const EMPTY_PERM = { perName:"", perDescription:"", readOnly:true, view:false, del:false };
const PAGE_SIZE = 10;

const ManageRoles = () => {
  const [roles, setRoles]               = useState([]);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages]     = useState(1);
  const [page, setPage]                 = useState(0);
  const [search, setSearch]             = useState("");
  const [searched, setSearched]         = useState(false);
  const [loading, setLoading]           = useState(false);
  const [showPopup, setShowPopup]       = useState(false);
  const [popupTab, setPopupTab]         = useState("Role Information");
  const [form, setForm]                 = useState(EMPTY_ROLE);
  const [formErrors, setFormErrors]     = useState({});
  const [editRole, setEditRole]         = useState(null);
  const [showDeleteRole, setShowDeleteRole] = useState(null);
  const [actionMenu, setActionMenu]     = useState(null);
  const [apiError, setApiError]         = useState("");
  const [saveLoading, setSaveLoading]   = useState(false);

  const [permissions, setPermissions]         = useState([]);
  const [permLoading, setPermLoading]         = useState(false);
  const [permApiError, setPermApiError]       = useState("");
  const [showPermPopup, setShowPermPopup]     = useState(false);
  const [permForm, setPermForm]               = useState(EMPTY_PERM);
  const [permFormErrors, setPermFormErrors]   = useState({});
  const [permSaveLoading, setPermSaveLoading] = useState(false);
  const [showDeletePerm, setShowDeletePerm]   = useState(null);
  const [permPage, setPermPage]               = useState(0);
  const [permTotalPages, setPermTotalPages]   = useState(1);
  const [permTotalElements, setPermTotalElements] = useState(0);

  const actionRef = useRef(null);

  useEffect(() => {
    const fn = (e) => { if (actionRef.current && !actionRef.current.contains(e.target)) setActionMenu(null); };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  const loadRoles = useCallback(async (pageNum = 0) => {
    setLoading(true); setApiError("");
    try {
      const data = await bitsAuthService.getAllRoles();
      const all = Array.isArray(data) ? data : data.content || [];
      const start = pageNum * PAGE_SIZE;
      setRoles(all.slice(start, start + PAGE_SIZE));
      setTotalElements(all.length);
      setTotalPages(Math.max(1, Math.ceil(all.length / PAGE_SIZE)));
      setPage(pageNum);
      setSearched(true);
    } catch (e) {
      setApiError(e.response?.data?.error || "Failed to load roles");
    } finally { setLoading(false); }
  }, []);

  const loadPermissions = useCallback(async (pageNum = 0) => {
    setPermLoading(true); setPermApiError("");
    try {
      const data = await bitsAuthService.getAllPermissions();
      const all = Array.isArray(data) ? data : data.content || [];
      const start = pageNum * PAGE_SIZE;
      setPermissions(all.slice(start, start + PAGE_SIZE));
      setPermTotalElements(all.length);
      setPermTotalPages(Math.max(1, Math.ceil(all.length / PAGE_SIZE)));
      setPermPage(pageNum);
    } catch (e) {
      setPermApiError(e.response?.data?.error || "Failed to load permissions");
    } finally { setPermLoading(false); }
  }, []);

  useEffect(() => {
    if (popupTab === "Permissions" && showPopup) loadPermissions(0);
  }, [popupTab, showPopup, loadPermissions]);

  const fc  = (f, v) => { setForm(p=>({...p,[f]:v})); setFormErrors(p=>({...p,[f]:undefined})); };
  const pfc = (f, v) => { setPermForm(p=>({...p,[f]:v})); setPermFormErrors(p=>({...p,[f]:undefined})); };

  const validateRole = () => {
    const e = {};
    if (!form.roleName.trim()) e.roleName = "Required";
    if (!form.dateFrom.trim()) e.dateFrom = "Required";
    return e;
  };

  const validatePerm = () => {
    const e = {};
    if (!permForm.perName.trim())        e.perName        = "Required";
    if (!permForm.perDescription.trim()) e.perDescription = "Required";
    return e;
  };

  const handleSaveRole = async () => {
    const errs = validateRole();
    if (Object.keys(errs).length) { setFormErrors(errs); return; }
    setSaveLoading(true); setApiError("");
    try {
      const payload = {
        roleName: form.roleName, dateFrom: form.dateFrom,
        dateTo: form.dateTo || null, readOnly: form.readOnly ? "Y" : "N",
        roleInformation1: form.roleInformation1, roleInformation2: form.roleInformation2,
        role3Information3: form.role3Information3, comments: form.comments, tenantId:1,
      };
      if (editRole) {
        await bitsAuthService.updateRole(editRole.roleId, payload);
      } else {
        await bitsAuthService.createRole(payload);
      }
      closePopup(); loadRoles(0);
    } catch (e) {
      setApiError(e.response?.data?.error || "Failed to save role");
    } finally { setSaveLoading(false); }
  };

  const handleSavePerm = async () => {
    const errs = validatePerm();
    if (Object.keys(errs).length) { setPermFormErrors(errs); return; }
    setPermSaveLoading(true); setPermApiError("");
    try {
      await bitsAuthService.createPermission({
        perName: permForm.perName, perDescription: permForm.perDescription, readOnly: "N",
      });
      setShowPermPopup(false); setPermForm(EMPTY_PERM); setPermFormErrors({});
      loadPermissions(0);
    } catch (e) {
      setPermApiError(e.response?.data?.error || "Failed to save permission");
    } finally { setPermSaveLoading(false); }
  };

  const handleDeletePerm = async () => {
    try {
      await bitsAuthService.deletePermission(showDeletePerm.perId || showDeletePerm.id);
      setShowDeletePerm(null); loadPermissions(permPage);
    } catch { setShowDeletePerm(null); }
  };

  const handleDeleteRole = async () => {
    try {
      await bitsAuthService.deleteRole(showDeleteRole.roleId);
      setShowDeleteRole(null); loadRoles(0);
    } catch (e) {
      setApiError(e.response?.data?.error || "Failed to delete");
      setShowDeleteRole(null);
    }
  };

  const openEdit = (r) => {
    setEditRole(r);
    setForm({
      roleName: r.roleName||"", dateFrom: r.dateFrom?.split("T")[0]||"",
      dateTo: r.dateTo?.split("T")[0]||"", readOnly: r.readOnly==="Y",
      roleInformation1: r.roleInformation1||"", roleInformation2: r.roleInformation2||"",
      role3Information3: r.role3Information3||"", comments: r.comments||"",
    });
    setFormErrors({}); setApiError(""); setShowPopup(true);
    setPopupTab("Role Information"); setActionMenu(null);
  };

  const closePopup = () => {
    setShowPopup(false); setForm(EMPTY_ROLE); setFormErrors({}); setApiError("");
    setEditRole(null); setPopupTab("Role Information"); setPermissions([]); setPermPage(0);
  };

  const filtered = roles.filter(r => r.roleName?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="bitsrole-wrap">
      <div className="bitsrole-topbar">
        <div/>
        <div className="bitsrole-topbar-actions">
          <button className="bitsrole-btn bitsrole-btn--dark" onClick={() => { setEditRole(null); setForm(EMPTY_ROLE); setFormErrors({}); setApiError(""); setShowPopup(true); }}>
            <Plus size={14}/> Add Role
          </button>
          <button className="bitsrole-btn bitsrole-btn--excel"><span className="bitsrole-xls-ico">E</span> Excel</button>
          <button className="bitsrole-btn bitsrole-btn--csv"><span className="bitsrole-csv-ico">C</span> CSV</button>
        </div>
      </div>

      <div className="bitsrole-search-section">
        <p className="bitsrole-search-label">Search Roles</p>
        <div className="bitsrole-search-row">
          <input className="bitsrole-search-input" placeholder="Search by Role Name" value={search}
            onChange={e=>setSearch(e.target.value)} onKeyDown={e=>e.key==="Enter"&&loadRoles(0)}/>
          <button className="bitsrole-search-btn" onClick={()=>loadRoles(0)}><Search size={15}/></button>
        </div>
      </div>

      {apiError && <div className="bitsrole-api-error"><span>{apiError}</span></div>}

      <div className="bitsrole-table-scroll">
        <table className="bitsrole-table">
          <thead>
            <tr>
              <th>Role Name <ArrowUpDown size={11}/></th>
              <th>Date From</th><th>Date To</th><th>Read Only</th>
              <th>Role Information</th><th>Comments</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={7} className="bitsrole-empty"><div className="bitsrole-empty-state"><Search size={28} strokeWidth={1.2}/><p>Loading...</p></div></td></tr>
            ) : !searched ? (
              <tr><td colSpan={7} className="bitsrole-empty"><div className="bitsrole-empty-state"><Search size={28} strokeWidth={1.2}/><p>Click the search icon to load roles.</p></div></td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={7} className="bitsrole-empty"><div className="bitsrole-empty-state"><Search size={28} strokeWidth={1.2}/><p>No roles found.</p></div></td></tr>
            ) : filtered.map((r, i) => (
              <tr key={i}>
                <td><a href="#" className="bitsrole-link" onClick={e=>{e.preventDefault();openEdit(r);}}>{r.roleName}</a></td>
                <td>{r.dateFrom?.split("T")[0]||""}</td>
                <td>{r.dateTo?.split("T")[0]||""}</td>
                <td>{r.readOnly}</td>
                <td>{r.roleInformation1}</td>
                <td>{r.comments}</td>
                <td className="bitsrole-action-cell" ref={actionMenu===r.roleId?actionRef:null}>
                  <button className="bitsrole-action-dots" onClick={()=>setActionMenu(actionMenu===r.roleId?null:r.roleId)}>⋮</button>
                  {actionMenu===r.roleId && (
                    <div className="bitsrole-action-menu" ref={actionRef}>
                      <button onClick={()=>openEdit(r)}><MdEditNote/> Edit</button>
                      <button className="bitsrole-action-delete" onClick={()=>{setShowDeleteRole(r);setActionMenu(null);}}><MdDelete/> Delete</button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {searched && totalPages > 1 && (
        <div className="bitsrole-pagination">
          <span className="bitsrole-page-info">Showing {page*PAGE_SIZE+1}–{Math.min((page+1)*PAGE_SIZE,totalElements)} of {totalElements}</span>
          <div className="bitsrole-page-controls">
            <button className="bitsrole-page-btn" onClick={()=>loadRoles(0)} disabled={page===0}>«</button>
            <button className="bitsrole-page-btn" onClick={()=>loadRoles(page-1)} disabled={page===0}><ChevronLeft size={13}/></button>
            {Array.from({length:totalPages},(_,i)=>i).map(n=>(
              <button key={n} className={`bitsrole-page-btn ${page===n?"bitsrole-page-btn--active":""}`} onClick={()=>loadRoles(n)}>{n+1}</button>
            ))}
            <button className="bitsrole-page-btn" onClick={()=>loadRoles(page+1)} disabled={page===totalPages-1}><ChevronRight size={13}/></button>
            <button className="bitsrole-page-btn" onClick={()=>loadRoles(totalPages-1)} disabled={page===totalPages-1}>»</button>
          </div>
        </div>
      )}

      {showDeleteRole && (
        <div className="bitsrole-overlay">
          <div className="bitsrole-del-popup">
            <div className="bitsrole-del-head"><span>🗑️</span><h4>Delete Role</h4></div>
            <p className="bitsrole-del-msg">Delete <strong>{showDeleteRole.roleName}</strong>? This cannot be undone.</p>
            <div className="bitsrole-del-actions">
              <button className="bitsrole-btn-cancel" onClick={()=>setShowDeleteRole(null)}>Cancel</button>
              <button className="bitsrole-btn-delete" onClick={handleDeleteRole}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {showPopup && (
        <div className="bitsrole-overlay">
          <div className="bitsrole-popup">
            <div className="bitsrole-popup-header">
              <span className="bitsrole-popup-title">{editRole?"Edit Role":"Add Role"}</span>
              <button className="bitsrole-popup-close" onClick={closePopup}><X size={16}/></button>
            </div>
            <div className="bitsrole-popup-tabs">
              {["Role Information","Permissions"].map(t=>(
                <button key={t} className={`bitsrole-popup-tab ${popupTab===t?"bitsrole-popup-tab--active":""}`} onClick={()=>setPopupTab(t)}>{t}</button>
              ))}
            </div>
            <div className="bitsrole-popup-body">
              {popupTab === "Role Information" && (
                <div className="bitsrole-form-grid">
                  <div className="bitsrole-form-col">
                    {[
                      {label:"Role Name",key:"roleName",ph:"Role Name",req:true},
                      {label:"Role Information 1",key:"roleInformation1",req:false},
                      {label:"Role Information 2",key:"roleInformation2",req:false},
                    ].map(f=>(
                      <div key={f.key} className={`bitsrole-field ${f.req?"bitsrole-field--req":""} ${formErrors[f.key]?"bitsrole-field--err":""}`}>
                        <label>{f.label}{f.req&&<span className="bitsrole-req">*</span>}</label>
                        <div className="bitsrole-field-wrap">
                          <input type="text" placeholder={f.ph||""} value={form[f.key]} onChange={e=>fc(f.key,e.target.value)}/>
                          {formErrors[f.key]&&<span className="bitsrole-err-msg">{formErrors[f.key]}</span>}
                        </div>
                      </div>
                    ))}
                    <div className={`bitsrole-field bitsrole-field--req ${formErrors.dateFrom?"bitsrole-field--err":""}`}>
                      <label>Date From<span className="bitsrole-req">*</span></label>
                      <div className="bitsrole-field-wrap">
                        <input type="date" value={form.dateFrom} onChange={e=>fc("dateFrom",e.target.value)}/>
                        {formErrors.dateFrom&&<span className="bitsrole-err-msg">{formErrors.dateFrom}</span>}
                      </div>
                    </div>
                    <div className="bitsrole-field">
                      <label>Date To</label>
                      <input type="date" value={form.dateTo} onChange={e=>fc("dateTo",e.target.value)}/>
                    </div>
                    <div className="bitsrole-field bitsrole-field--checkbox">
                      <label>Read Only</label>
                      <input type="checkbox" checked={form.readOnly} onChange={e=>fc("readOnly",e.target.checked)}/>
                    </div>
                  </div>
                  <div className="bitsrole-form-col">
                    <div className="bitsrole-field">
                      <label>Role Information 3</label>
                      <input type="text" value={form.role3Information3} onChange={e=>fc("role3Information3",e.target.value)}/>
                    </div>
                    <div className="bitsrole-field bitsrole-field--textarea">
                      <label>Comments</label>
                      <textarea rows={4} value={form.comments} onChange={e=>fc("comments",e.target.value)}/>
                    </div>
                    {apiError&&<div className="bitsrole-api-error"><span>{apiError}</span></div>}
                  </div>
                </div>
              )}

              {popupTab === "Permissions" && (
                <div className="bitsrole-perm-section">
                  <div className="bitsrole-perm-header">
                    <button className="bitsrole-btn bitsrole-btn--dark" onClick={()=>{ setPermForm(EMPTY_PERM); setPermFormErrors({}); setPermApiError(""); setShowPermPopup(true); }}>
                      <Plus size={13}/> Add Permission
                    </button>
                  </div>
                  {permApiError && !showPermPopup && <div className="bitsrole-api-error"><span>{permApiError}</span></div>}
                  <div className="bitsrole-table-scroll" style={{ maxHeight:"320px" }}>
                    <table className="bitsrole-table">
                      <thead>
                        <tr><th>Actions</th><th>Permission Name</th><th>Description</th><th>Read Only</th></tr>
                      </thead>
                      <tbody>
                        {permLoading ? (
                          <tr><td colSpan={4} className="bitsrole-empty"><div className="bitsrole-empty-state"><p>Loading...</p></div></td></tr>
                        ) : permissions.length === 0 ? (
                          <tr><td colSpan={4} className="bitsrole-empty"><div className="bitsrole-empty-state"><p>No permissions yet. Click <strong>Add Permission</strong>.</p></div></td></tr>
                        ) : permissions.map((p, i) => (
                          <tr key={i}>
                            <td><button className="bitsrole-icon-btn bitsrole-icon-btn--danger" onClick={()=>setShowDeletePerm(p)} title="Delete"><Trash2 size={14}/></button></td>
                            <td>{p.perName}</td><td>{p.perDescription}</td><td>{p.readOnly}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {permTotalPages > 1 && (
                    <div className="bitsrole-pagination" style={{ borderTop:"1px solid #f0f0f0", paddingTop:"8px" }}>
                      <span className="bitsrole-page-info">Showing {permPage*PAGE_SIZE+1}–{Math.min((permPage+1)*PAGE_SIZE,permTotalElements)} of {permTotalElements}</span>
                      <div className="bitsrole-page-controls">
                        <button className="bitsrole-page-btn" onClick={()=>loadPermissions(0)} disabled={permPage===0}>«</button>
                        <button className="bitsrole-page-btn" onClick={()=>loadPermissions(permPage-1)} disabled={permPage===0}><ChevronLeft size={13}/></button>
                        {Array.from({length:permTotalPages},(_,i)=>i).map(n=>(
                          <button key={n} className={`bitsrole-page-btn ${permPage===n?"bitsrole-page-btn--active":""}`} onClick={()=>loadPermissions(n)}>{n+1}</button>
                        ))}
                        <button className="bitsrole-page-btn" onClick={()=>loadPermissions(permPage+1)} disabled={permPage===permTotalPages-1}><ChevronRight size={13}/></button>
                        <button className="bitsrole-page-btn" onClick={()=>loadPermissions(permTotalPages-1)} disabled={permPage===permTotalPages-1}>»</button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
            <div className="bitsrole-popup-footer">
              <button className="bitsrole-btn-cancel" onClick={closePopup}>Cancel</button>
              {popupTab==="Role Information"&&(
                <button className="bitsrole-btn-save" onClick={handleSaveRole} disabled={saveLoading}>
                  {saveLoading?"Saving...":editRole?"Update":"Save"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {showDeletePerm && (
        <div className="bitsrole-overlay bitsrole-overlay--top">
          <div className="bitsrole-del-popup">
            <div className="bitsrole-del-head"><span>🗑️</span><h4>Delete Permission</h4></div>
            <p className="bitsrole-del-msg">Delete <strong>{showDeletePerm.perName}</strong>? This cannot be undone.</p>
            <div className="bitsrole-del-actions">
              <button className="bitsrole-btn-cancel" onClick={()=>setShowDeletePerm(null)}>Cancel</button>
              <button className="bitsrole-btn-delete" onClick={handleDeletePerm}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {showPermPopup && (
        <div className="bitsrole-overlay bitsrole-overlay--top">
          <div className="bitsrole-perm-popup">
            <div className="bitsrole-perm-popup-title">Add Permission</div>
            <div style={{ padding:"14px 16px 16px", display:"flex", flexDirection:"column", gap:"12px" }}>
              {[{label:"Permission Name",key:"perName",ph:"e.g. createOrder"},{label:"Permission Desc",key:"perDescription",ph:"e.g. User able to create order"}].map(f=>(
                <div key={f.key} style={{ display:"grid", gridTemplateColumns:"130px 1fr", alignItems:"start", gap:"8px", borderBottom:"1px solid #f2f2f2", paddingBottom:"10px" }}>
                  <label style={{ fontSize:"12px", color:"#c0005a", textAlign:"right", paddingRight:"6px", paddingTop:"7px", fontFamily:"'Poppins',sans-serif", fontWeight:500 }}>
                    {f.label} <span style={{ color:"#c0005a" }}>*</span>
                  </label>
                  <div style={{ display:"flex", flexDirection:"column", gap:"3px" }}>
                    <input style={{ border:`1px solid ${permFormErrors[f.key]?"#d32f2f":"#d8d8d8"}`, borderLeft:`2px solid ${permFormErrors[f.key]?"#d32f2f":"#c0005a"}`, borderRadius:"3px", padding:"6px 8px", fontSize:"12px", fontFamily:"'Poppins',sans-serif", outline:"none" }}
                      type="text" value={permForm[f.key]} onChange={e=>pfc(f.key,e.target.value)} placeholder={f.ph}/>
                    {permFormErrors[f.key]&&<span style={{ fontSize:"11px", color:"#d32f2f" }}>{permFormErrors[f.key]}</span>}
                  </div>
                </div>
              ))}
              <div style={{ display:"grid", gridTemplateColumns:"130px 1fr", alignItems:"center", gap:"8px", borderBottom:"1px solid #f2f2f2", paddingBottom:"10px" }}>
                <label style={{ fontSize:"12px", color:"#555", textAlign:"right", paddingRight:"6px", fontFamily:"'Poppins',sans-serif" }}>Access Type</label>
                <div style={{ display:"flex", alignItems:"center", gap:"20px" }}>
                  {[{label:"Read Only",k:"readOnly"},{label:"View",k:"view"},{label:"Delete",k:"del"}].map(cb=>(
                    <label key={cb.k} style={{ display:"flex", alignItems:"center", gap:"6px", fontSize:"12.5px", color:"#444", cursor:"pointer" }}>
                      <input type="checkbox" style={{ width:"14px", height:"14px", accentColor:"#6366f1", cursor:"pointer" }}
                        checked={!!permForm[cb.k]} onChange={e=>pfc(cb.k,e.target.checked)}/>{cb.label}
                    </label>
                  ))}
                </div>
              </div>
              {permApiError&&<div className="bitsrole-api-error"><span>{permApiError}</span></div>}
              <div style={{ display:"flex", justifyContent:"flex-end", gap:"8px", paddingTop:"4px" }}>
                <button className="bitsrole-btn-cancel" onClick={()=>{ setShowPermPopup(false); setPermForm(EMPTY_PERM); setPermFormErrors({}); setPermApiError(""); }}>Cancel</button>
                <button className="bitsrole-btn-save" onClick={handleSavePerm} disabled={permSaveLoading}>{permSaveLoading?"Saving...":"Save"}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageRoles;
