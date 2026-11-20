import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import { FaSearch, FaChevronDown, FaChevronUp, FaCheck } from "react-icons/fa";
import api from "../config/apiinstance";
import API_NATURAL from "../config/api";
import "../Drawingentrydesign/servicecodehandlerdesign.css";

const API_BASE_URL = `${API_NATURAL.MAIN_API}/api/V2.0`;

const getPortalRoot = () => {
  let el = document.getElementById("scs-portal-root");
  if (!el) {
    el = document.createElement("div");
    el.id = "scs-portal-root";
    document.body.appendChild(el);
  }
  return el;
};

const ServiceCodeSelector = ({ value, onSelect, placeholder = "Select Code" }) => {
  const [allOptions, setAllOptions]     = useState([]);
  const [query, setQuery]               = useState("");
  const [open, setOpen]                 = useState(false);
  const [hlIdx, setHlIdx]               = useState(0);
  const [panelPos, setPanelPos]         = useState({ top: 0, left: 0, width: 0 });
  const [fetching, setFetching]         = useState(false);

  const triggerRef = useRef(null);
  const searchRef  = useRef(null);
  const listRef    = useRef(null);
  const rowRefs    = useRef([]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setFetching(true);
      try {
        const res = await api.get(`${API_BASE_URL}/service_code_entry/codes`);
        if (cancelled) return;
        const raw = Array.isArray(res?.data) ? res.data : [];
        setAllOptions(
          raw.map((item) =>
            typeof item === "string"
              ? { code: item, name: item }
              : {
                  code: item.code ?? item.value ?? item.sectionCode ?? "",
                  name: item.name ?? item.label  ?? item.sectionName ?? "",
                }
          )
        );
      } catch {
        if (!cancelled) setAllOptions([]);
      } finally {
        if (!cancelled) setFetching(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allOptions;

    const exact      = [];
    const startsWith = [];
    const contains   = [];

    allOptions.forEach((o) => {
      const c = o.code.toLowerCase();
      const n = o.name.toLowerCase();
      if (c === q || n === q)                          exact.push(o);
      else if (c.startsWith(q) || n.startsWith(q))    startsWith.push(o);
      else if (c.includes(q)   || n.includes(q))      contains.push(o);
    });

    return [...exact, ...startsWith, ...contains];
  }, [allOptions, query]);

  useEffect(() => {
    setHlIdx(0);
    if (listRef.current) listRef.current.scrollTop = 0;
  }, [filtered]);

  const reposition = useCallback(() => {
    if (!triggerRef.current) return;
    const r = triggerRef.current.getBoundingClientRect();
    setPanelPos({
      top:   r.bottom + window.scrollY + 4,
      left:  r.left   + window.scrollX,
      width: Math.max(r.width, 300),
    });
  }, []);

  const openDropdown = () => {
    reposition();
    setQuery("");
    setHlIdx(0);
    setOpen(true);
  };

  const closeDropdown = useCallback(() => {
    setOpen(false);
    setQuery("");
    setHlIdx(0);
  }, []);

  useEffect(() => {
    if (open) {
      const t = setTimeout(() => searchRef.current?.focus(), 50);
      return () => clearTimeout(t);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onMouse = (e) => {
      const portal = document.getElementById("scs-portal-root");
      if (
        !triggerRef.current?.contains(e.target) &&
        !portal?.contains(e.target)
      ) closeDropdown();
    };
    document.addEventListener("mousedown", onMouse);
    return () => document.removeEventListener("mousedown", onMouse);
  }, [open, closeDropdown]);

  useEffect(() => {
    if (!open) return;
    window.addEventListener("scroll", reposition, true);
    window.addEventListener("resize", reposition);
    return () => {
      window.removeEventListener("scroll", reposition, true);
      window.removeEventListener("resize", reposition);
    };
  }, [open, reposition]);

  const selectOpt = useCallback(({ code, name }) => {
    onSelect(code, name);
    closeDropdown();
  }, [onSelect, closeDropdown]);

  const onKeyDown = (e) => {
    if (!open) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHlIdx((p) => {
        const n = Math.min(p + 1, filtered.length - 1);
        rowRefs.current[n]?.scrollIntoView({ block: "nearest" });
        return n;
      });
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHlIdx((p) => {
        const n = Math.max(p - 1, 0);
        rowRefs.current[n]?.scrollIntoView({ block: "nearest" });
        return n;
      });
    } else if (e.key === "Enter") {
      e.preventDefault();
      const opt = filtered[hlIdx] ?? (filtered.length === 1 ? filtered[0] : null);
      if (opt) selectOpt(opt);
    } else if (e.key === "Escape") {
      closeDropdown();
    }
  };

  const displayLabel = useMemo(() => {
    if (!value) return "";
    const m = allOptions.find((o) => o.code === value);
    return m?.name && m.name !== value ? `${value} – ${m.name}` : value;
  }, [value, allOptions]);

  const q = query.trim().toLowerCase();
  const getBadge = (opt) => {
    if (!q) return null;
    const c = opt.code.toLowerCase();
    const n = opt.name.toLowerCase();
    if (c === q || n === q)                       return "exact";
    if (c.startsWith(q) || n.startsWith(q))       return "start";
    return null;
  };

  return (
    <>
      <div
        ref={triggerRef}
        className={`scs-trigger${open ? " scs-trigger--open" : ""}`}
        onClick={() => (open ? closeDropdown() : openDropdown())}
      >
        <span className={`scs-trigger-label${!value ? " scs-placeholder" : ""}`}>
          {value ? displayLabel : placeholder}
        </span>
        {open
          ? <FaChevronUp  className="scs-chevron scs-chevron--open" />
          : <FaChevronDown className="scs-chevron" />
        }
      </div>

      {open && createPortal(
        <div
          className="scs-panel"
          style={{ top: panelPos.top, left: panelPos.left, width: panelPos.width }}
          onKeyDown={onKeyDown}
        >
          <div className="scs-search-bar">
            <FaSearch className="scs-search-icon" />
            <input
              ref={searchRef}
              type="text"
              className="scs-search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Type to filter…"
              autoComplete="off"
              spellCheck={false}
            />
            {query && (
              <button
                type="button"
                className="scs-clear-btn"
                onMouseDown={(e) => {
                  e.preventDefault();
                  setQuery("");
                  searchRef.current?.focus();
                }}
              >×</button>
            )}
          </div>

          {query.trim() && (
            <div className={`scs-match-bar${filtered.length === 0 ? " scs-match-bar--none" : ""}`}>
              {filtered.length > 0
                ? `${filtered.length} match${filtered.length !== 1 ? "es" : ""} — filtered`
                : `No match for "${query}"`}
            </div>
          )}

          <div className="scs-list" ref={listRef}>
            {fetching && <div className="scs-state-msg">Loading…</div>}

            {!fetching && allOptions.length === 0 && (
              <div className="scs-state-msg">No section codes available.</div>
            )}

            {!fetching && query.trim() && filtered.length === 0 && (
              <div className="scs-state-msg">No results for "{query}"</div>
            )}

            {!fetching && filtered.map((opt, idx) => {
              const isSel = opt.code === value;
              const isHl  = idx === hlIdx;
              const badge = getBadge(opt);
              return (
                <div
                  key={`${opt.code}-${idx}`}
                  ref={(el) => (rowRefs.current[idx] = el)}
                  className={[
                    "scs-option",
                    isHl  ? "scs-option--hl"  : "",
                    isSel ? "scs-option--sel" : "",
                  ].filter(Boolean).join(" ")}
                  onMouseDown={() => selectOpt(opt)}
                  onMouseEnter={() => setHlIdx(idx)}
                >
                  <span className="scs-option-inner">
                    <span className="scs-option-code">{opt.code}</span>
                    {opt.name && opt.name !== opt.code && (
                      <span className="scs-option-name">{opt.name}</span>
                    )}
                  </span>
                  <span className="scs-option-right">
                    {badge === "exact" && <span className="scs-badge scs-badge--exact"></span>}
                    {badge === "start" && <span className="scs-badge scs-badge--start"></span>}
                    {isSel && <FaCheck className="scs-check" />}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="scs-footer">
            {filtered.length} / {allOptions.length}
            {query ? ` · "${query}"` : " codes"}
          </div>
        </div>,
        getPortalRoot()
      )}
    </>
  );
};

export default ServiceCodeSelector;