import { useState, useRef, useEffect, useCallback } from "react";
import { X, Plus, RotateCcw, Search, ChevronLeft, ChevronRight, Eye, EyeOff } from "lucide-react";
import bitsAuthService from "../config/bitsAuthService";
import "../Design Component/designmanageusers.css";
import { MdEditNote,MdDelete } from "react-icons/md";

const EMPTY_FORM = {
  fullname:"", email:"", userName:"", phoneNumber:"", temporaryPassword:"", roleId:"",
};
const PAGE_SIZE = 10;

const ManageUsers = () => {
  const [activeTab, setActiveTab]       = useState("Active");
  const [search, setSearch]             = useState("");
  const [searched, setSearched]         = useState(false);
  const [users, setUsers]               = useState([]);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages]     = useState(1);
  const [page, setPage]                 = useState(0);
  const [loading, setLoading]           = useState(false);
  const [showPopup, setShowPopup]       = useState(false);
  const [form, setForm]                 = useState(EMPTY_FORM);
  const [formErrors, setFormErrors]     = useState({});
  const [editUser, setEditUser]         = useState(null);
  const [showDeletePopup, setShowDeletePopup] = useState(null);
  const [actionMenu, setActionMenu]     = useState(null);
  const [roles, setRoles]               = useState([]);
  const [apiError, setApiError]         = useState("");
  const [saveLoading, setSaveLoading]   = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const actionRef = useRef(null);

  useEffect(() => {
    const fn = (e) => { if (actionRef.current && !actionRef.current.contains(e.target)) setActionMenu(null); };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  useEffect(() => { loadRoles(); }, []);

  const loadRoles = async () => {
    try {
      const data = await bitsAuthService.getAllRoles();
      setRoles(Array.isArray(data) ? data : data.content || []);
    } catch { setRoles([]); }
  };

  const loadUsers = useCallback(async (pageNum = 0) => {
    setLoading(true); setApiError("");
    try {
      const data = await bitsAuthService.getAllUsers();
      const all = Array.isArray(data) ? data : data.content || [];
      const filtered = all.filter(u => {
        if (activeTab === "Active")   return u.verified === true;
        if (activeTab === "Pending")  return u.verified === false;
        return true;
      });
      const start = pageNum * PAGE_SIZE;
      setUsers(filtered.slice(start, start + PAGE_SIZE));
      setTotalElements(filtered.length);
      setTotalPages(Math.max(1, Math.ceil(filtered.length / PAGE_SIZE)));
      setPage(pageNum);
      setSearched(true);
    } catch (e) {
      setApiError(e.response?.data?.error || "Failed to load users");
    } finally { setLoading(false); }
  }, [activeTab]);

  const handleSearch = () => loadUsers(0);
  const handleSearchKey = (e) => { if (e.key === "Enter") handleSearch(); };

  const fc = (field, value) => {
    setForm(p => ({ ...p, [field]: value }));
    setFormErrors(p => ({ ...p, [field]: undefined }));
    setApiError("");
  };

  const validate = () => {
    const e = {};
    if (!form.fullname.trim()) e.fullname = "Required";
    if (!form.email.trim())    e.email    = "Required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = "Valid email required";
    if (!form.userName.trim()) e.userName = "Required";
    if (!form.phoneNumber.trim()) e.phoneNumber = "Required";
    else if (!/^\d{7,15}$/.test(form.phoneNumber.trim())) e.phoneNumber = "Digits only, 7-15 numbers";
    if (!editUser && !form.temporaryPassword.trim()) e.temporaryPassword = "Required";
    if (!editUser && form.temporaryPassword && form.temporaryPassword.length < 6) e.temporaryPassword = "Min 6 characters";
    if (!form.roleId) e.roleId = "Required";
    return e;
  };

  // Sends exactly what the backend accepts: email, username, fullname,
  // phoneNumber, roleId, password. roleId alone resolves the role on the
  // backend - no separate "role" field needed.
  const handleSave = async () => {
    const errs = validate();
    if (Object.keys(errs).length) { setFormErrors(errs); return; }
    setSaveLoading(true); setApiError("");
    try {
      const payload = {
        email:       form.email,
        username:    form.userName,
        fullname:    form.fullname,
        phoneNumber: Number(form.phoneNumber),
        roleId:      Number(form.roleId),
        ...(form.temporaryPassword ? { password: form.temporaryPassword } : {}),
      };
      if (editUser) {
        await bitsAuthService.updateUser(editUser.id || editUser.userId, payload);
      } else {
        await bitsAuthService.createUser(payload);
      }
      handleClose();
      loadUsers(0);
    } catch (e) {
      setApiError(e.response?.data?.error || "Failed to save user");
    } finally { setSaveLoading(false); }
  };

  const handleDelete = async () => {
    try {
      await bitsAuthService.deleteUser(showDeletePopup.id || showDeletePopup.userId);
      setShowDeletePopup(null);
      loadUsers(0);
    } catch (e) {
      setApiError(e.response?.data?.error || "Failed to delete");
      setShowDeletePopup(null);
    }
  };

  const openEdit = (u) => {
    setEditUser(u);
    setForm({
      fullname:    u.fullname || "",
      email:       u.email    || "",
      userName:    u.username || u.userName || "",
      phoneNumber: u.phoneNumber != null ? String(u.phoneNumber) : "",
      temporaryPassword: "",
      roleId:      u.roleId ? String(u.roleId) : "",
    });
    setFormErrors({}); setApiError(""); setShowPopup(true);
    setActionMenu(null);
  };

  const handleClose = () => {
    setShowPopup(false); setForm(EMPTY_FORM); setFormErrors({});
    setApiError(""); setEditUser(null);
  };

  const filtered = users.filter(u => {
    const txt = `${u.fullname||""} ${u.email||""} ${u.username||u.userName||""}`.toLowerCase();
    return txt.includes(search.toLowerCase());
  });

  return (
    <div className="bitsmng-wrap">
      <div className="bitsmng-topbar">
        <div className="bitsmng-tabs">
          {["Active","Pending","Disabled"].map(t => (
            <button key={t} className={`bitsmng-tab ${activeTab===t?"bitsmng-tab--active":""}`}
              onClick={() => { setActiveTab(t); setSearched(false); }}>{t}</button>
          ))}
        </div>
        <div className="bitsmng-actions">
          <button className="bitsmng-btn bitsmng-btn--dark" onClick={() => { setEditUser(null); setForm(EMPTY_FORM); setFormErrors({}); setApiError(""); setShowPopup(true); }}>
            <Plus size={14} /> Add
          </button>
          <button className="bitsmng-btn bitsmng-btn--dark"><RotateCcw size={13} /> Reset Password</button>
          <button className="bitsmng-btn bitsmng-btn--excel"><span className="bitsmng-xls-ico">E</span> Excel</button>
          <button className="bitsmng-btn bitsmng-btn--csv"><span className="bitsmng-csv-ico">C</span> CSV</button>
        </div>
      </div>

      <div className="bitsmng-search-section">
        <p className="bitsmng-search-label">Search Manage Users</p>
        <div className="bitsmng-search-row">
          <input className="bitsmng-search-input" type="text" placeholder="Full Name" value={search}
            onChange={e => setSearch(e.target.value)} onKeyDown={handleSearchKey} />
          <button className="bitsmng-search-btn" onClick={handleSearch}><Search size={15} /></button>
        </div>
      </div>

      {apiError && (
        <div className="bitsmng-api-error"><span>{apiError}</span></div>
      )}

      <div className="bitsmng-table-outer">
        <div className="bitsmng-table-wrap">
          <table className="bitsmng-table">
            <thead>
              <tr>
                <th>Actions</th><th>User Name</th><th>Full Name</th>
                <th>Email Address</th><th>Phone Number</th><th>Role</th><th>Status</th>
                <th>2FA Setup</th><th>Registered</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={9} className="bitsmng-empty"><div className="bitsmng-empty-state"><Search size={28} strokeWidth={1.2}/><p>Loading...</p></div></td></tr>
              ) : !searched ? (
                <tr><td colSpan={9} className="bitsmng-empty"><div className="bitsmng-empty-state"><Search size={32} strokeWidth={1.2}/><p>Click the search icon to load users.</p></div></td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={9} className="bitsmng-empty"><div className="bitsmng-empty-state"><Search size={28} strokeWidth={1.2}/><p>No users found.</p></div></td></tr>
              ) : filtered.map((u, i) => (
                <tr key={i} className={actionMenu === (u.id||u.userId) ? "bitsmng-row--selected" : ""}>
                  <td className="bitsmng-action-cell" ref={actionMenu===(u.id||u.userId)?actionRef:null}>
                    <button className="bitsmng-action-dots" onClick={() => setActionMenu(actionMenu===(u.id||u.userId)?null:(u.id||u.userId))}>⋮</button>
                    {actionMenu === (u.id||u.userId) && (
                      <div className="bitsmng-action-menu" ref={actionRef}>
                        <button onClick={() => openEdit(u)}><MdEditNote/> Edit</button>
                        <button className="bitsmng-action-delete" onClick={() => { setShowDeletePopup(u); setActionMenu(null); }}><MdDelete/> Delete</button>
                      </div>
                    )}
                  </td>
                  <td><a href="#" className="bitsmng-link" onClick={e => { e.preventDefault(); openEdit(u); }}>{u.username||u.userName}</a></td>
                  <td>{u.fullname}</td>
                  <td>{u.email}</td>
                  <td>{u.phoneNumber ?? "-"}</td>
                  <td>{u.roleName||u.role||"-"}</td>
                  <td><span className={`bitsmng-status ${u.verified?"bitsmng-status--active":"bitsmng-status--inactive"}`}>{u.verified?"ACTIVE":"PENDING"}</span></td>
                  <td>{u.twoFactorVerified?"✅ Done":u.twoFactorEnabled?"⏳ Pending":"❌ Not Set"}</td>
                  <td>{u.registerDate||u.creationDate||"-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {searched && totalPages > 1 && (
        <div className="bitsmng-pagination">
          <span className="bitsmng-page-info">Showing {page*PAGE_SIZE+1}–{Math.min((page+1)*PAGE_SIZE,totalElements)} of {totalElements} users</span>
          <div className="bitsmng-page-controls">
            <button className="bitsmng-page-btn" onClick={() => loadUsers(0)} disabled={page===0}>«</button>
            <button className="bitsmng-page-btn" onClick={() => loadUsers(page-1)} disabled={page===0}><ChevronLeft size={14}/></button>
            {Array.from({length:totalPages},(_,i)=>i).map(n => (
              <button key={n} className={`bitsmng-page-btn ${page===n?"bitsmng-page-btn--active":""}`} onClick={() => loadUsers(n)}>{n+1}</button>
            ))}
            <button className="bitsmng-page-btn" onClick={() => loadUsers(page+1)} disabled={page===totalPages-1}><ChevronRight size={14}/></button>
            <button className="bitsmng-page-btn" onClick={() => loadUsers(totalPages-1)} disabled={page===totalPages-1}>»</button>
          </div>
        </div>
      )}

      {showDeletePopup && (
        <div className="bitsmng-overlay">
          <div className="bitsmng-del-popup">
            <div className="bitsmng-del-head"><span>🗑️</span><h4>Delete User</h4></div>
            <p className="bitsmng-del-msg">Delete <strong>{showDeletePopup.fullname||showDeletePopup.email}</strong>? This cannot be undone.</p>
            <div className="bitsmng-del-actions">
              <button className="bitsmng-btn-cancel" onClick={() => setShowDeletePopup(null)}>Cancel</button>
              <button className="bitsmng-btn-delete" onClick={handleDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {showPopup && (
        <div className="bitsmng-overlay">
          <div className="bitsmng-popup">
            <div className="bitsmng-popup-header">
              <span className="bitsmng-popup-title">{editUser?"Edit User":"Add User"}</span>
              <button className="bitsmng-popup-close" onClick={handleClose}><X size={16}/></button>
            </div>
            <div className="bitsmng-popup-body">
              <div className="bitsmng-form-grid bitsmng-form-grid--single">
                <div className="bitsmng-form-col">
                  <div className={`bitsmng-field bitsmng-field--req ${formErrors.fullname?"bitsmng-field--err":""}`}>
                    <label>Full Name <span className="bitsmng-req">*</span></label>
                    <div className="bitsmng-field-wrap">
                      <input type="text" value={form.fullname} onChange={e=>fc("fullname",e.target.value)}/>
                      {formErrors.fullname&&<span className="bitsmng-err-msg">{formErrors.fullname}</span>}
                    </div>
                  </div>
                  <div className={`bitsmng-field bitsmng-field--req ${formErrors.userName?"bitsmng-field--err":""}`}>
                    <label>User Name <span className="bitsmng-req">*</span></label>
                    <div className="bitsmng-field-wrap">
                      <input type="text" value={form.userName} onChange={e=>fc("userName",e.target.value)}/>
                      {formErrors.userName&&<span className="bitsmng-err-msg">{formErrors.userName}</span>}
                    </div>
                  </div>
                  <div className={`bitsmng-field bitsmng-field--req ${formErrors.email?"bitsmng-field--err":""}`}>
                    <label>Email Address <span className="bitsmng-req">*</span></label>
                    <div className="bitsmng-field-wrap">
                      <input type="email" placeholder="Must be an Email" value={form.email} onChange={e=>fc("email",e.target.value)}/>
                      {formErrors.email&&<span className="bitsmng-err-msg">{formErrors.email}</span>}
                    </div>
                  </div>
                  <div className={`bitsmng-field bitsmng-field--req ${formErrors.phoneNumber?"bitsmng-field--err":""}`}>
                    <label>Phone Number <span className="bitsmng-req">*</span></label>
                    <div className="bitsmng-field-wrap">
                      <input type="tel" placeholder="e.g. 9876543210" value={form.phoneNumber}
                        onChange={e=>fc("phoneNumber", e.target.value.replace(/[^\d]/g,""))}/>
                      {formErrors.phoneNumber&&<span className="bitsmng-err-msg">{formErrors.phoneNumber}</span>}
                    </div>
                  </div>
                  <div className={`bitsmng-field ${!editUser?"bitsmng-field--req":""} ${formErrors.temporaryPassword?"bitsmng-field--err":""}`}>
                    <label>Password {!editUser&&<span className="bitsmng-req">*</span>}</label>
                    <div className="bitsmng-field-wrap bitsmng-pw-wrap">
                      <input type={showPassword?"text":"password"} placeholder={editUser?"Leave blank to keep":"Min 6 characters"} value={form.temporaryPassword} onChange={e=>fc("temporaryPassword",e.target.value)}/>
                      <button type="button" className="bitsmng-pw-eye" onClick={() => setShowPassword(p=>!p)}>
                        {showPassword?<EyeOff size={16}/>:<Eye size={16}/>}
                      </button>
                      {formErrors.temporaryPassword&&<span className="bitsmng-err-msg">{formErrors.temporaryPassword}</span>}
                    </div>
                  </div>
                  <div className={`bitsmng-field bitsmng-field--req ${formErrors.roleId?"bitsmng-field--err":""}`}>
                    <label>Role <span className="bitsmng-req">*</span></label>
                    <div className="bitsmng-field-wrap">
                      <select value={form.roleId} onChange={e=>fc("roleId",e.target.value)}>
                        <option value="">Select Role...</option>
                        {roles.map(r=><option key={r.roleId} value={r.roleId}>{r.roleName}</option>)}
                      </select>
                      {formErrors.roleId&&<span className="bitsmng-err-msg">{formErrors.roleId}</span>}
                    </div>
                  </div>
                  {apiError&&<div className="bitsmng-api-error"><span>{apiError}</span></div>}
                </div>
              </div>
            </div>
            <div className="bitsmng-popup-footer">
              <button className="bitsmng-btn-cancel" onClick={handleClose}>Cancel</button>
              <button className="bitsmng-btn-save" onClick={handleSave} disabled={saveLoading}>
                {saveLoading?"Saving...":editUser?"Update":"Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageUsers;