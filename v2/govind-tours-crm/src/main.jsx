import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutDashboard, Users, Contact, FileCheck2, Plane, Palmtree, Wallet,
  Handshake, BriefcaseBusiness, ChartNoAxesCombined, Plug, Settings,
  Search, Bell, Plus, ChevronDown, Menu, X, Eye, Pencil, Trash2,
  Download, Filter, CalendarDays, ArrowUpRight, TrendingUp, Clock3,
  CircleDollarSign, PlaneTakeoff, MoreHorizontal, Check, SlidersHorizontal
} from "lucide-react";
import "./styles.css";

const navigation = [
  { label: "Dashboard", icon: LayoutDashboard },
  { label: "Leads", icon: Users },
  { label: "Passport Service", icon: Contact },
  { label: "Visa Management", icon: FileCheck2 },
  { label: "Air Tickets", icon: Plane },
  { label: "Holiday Packages", icon: Palmtree },
  { label: "Accounts & Payments", icon: Wallet },
  { label: "Vendors", icon: Handshake },
  { label: "Staff & HR", icon: BriefcaseBusiness },
  { label: "Reports & Analytics", icon: ChartNoAxesCombined },
  { label: "Integrations", icon: Plug },
  { label: "Settings", icon: Settings }
];

const initialData = {
  Leads: [
    { id:"LD-1024", name:"Aarav Shah", contact:"+91 98790 12345", service:"Dubai Holiday", source:"Website", owner:"Riya", status:"New", date:"10 Dec 2026" },
    { id:"LD-1023", name:"Mira Patel", contact:"+91 98250 45678", service:"Schengen Visa", source:"WhatsApp", owner:"Karan", status:"Follow-up", date:"09 Dec 2026" },
    { id:"LD-1022", name:"Dev Mehta", contact:"+91 99090 23456", service:"Air Ticket", source:"Referral", owner:"Riya", status:"Qualified", date:"08 Dec 2026" },
    { id:"LD-1021", name:"Anaya Desai", contact:"+91 98980 34567", service:"Bali Package", source:"Walk-in", owner:"Neha", status:"Converted", date:"07 Dec 2026" }
  ],
  "Passport Service": [
    { id:"PASS-301", name:"Anaya Desai", contact:"+91 98980 34567", service:"New Passport", passportType:"Fresh", applicationDate:"10 Dec 2026", status:"Documents Pending", notes:"" },
    { id:"PASS-302", name:"Rohan Shah", contact:"+91 98791 11122", service:"Passport Renewal", passportType:"Re-issue", applicationDate:"09 Dec 2026", status:"Under Process", notes:"" },
    { id:"PASS-303", name:"Mira Patel", contact:"+91 98250 45678", service:"Tatkaal Passport", passportType:"Tatkaal", applicationDate:"08 Dec 2026", status:"Approved", notes:"" }
  ],
  "Visa Management": [
    { id:"VISA-208", name:"Mira Patel", service:"Schengen Tourist", country:"France", travel:"22 Dec 2026", status:"Documents Pending", owner:"Karan" },
    { id:"VISA-207", name:"Rohan Shah", service:"UAE Visit Visa", country:"UAE", travel:"18 Dec 2026", status:"Under Process", owner:"Neha" },
    { id:"VISA-206", name:"Ishita Rao", service:"UK Visitor", country:"United Kingdom", travel:"05 Jan 2027", status:"Approved", owner:"Karan" }
  ],
  "Air Tickets": [
    { id:"TKT-340", name:"Aarav Shah", route:"AMD → DXB", airline:"IndiGo", travel:"18 Dec 2026", pnr:"K8P2QX", amount:"₹24,500", status:"Confirmed" },
    { id:"TKT-339", name:"Mira Patel", route:"AMD → CDG", airline:"Air India", travel:"22 Dec 2026", pnr:"P4LM2A", amount:"₹48,200", status:"On Hold" },
    { id:"TKT-338", name:"Dev Mehta", route:"AMD → DEL", airline:"Akasa Air", travel:"15 Dec 2026", pnr:"A7N5BD", amount:"₹8,750", status:"Confirmed" }
  ],
  "Holiday Packages": [
    { id:"PKG-091", name:"Dubai City Escape", destination:"Dubai, UAE", duration:"5 Nights / 6 Days", price:"₹68,000", bookings:"12", status:"Active" },
    { id:"PKG-090", name:"Bali Tropical Retreat", destination:"Bali, Indonesia", duration:"6 Nights / 7 Days", price:"₹82,500", bookings:"8", status:"Active" },
    { id:"PKG-089", name:"European Highlights", destination:"France · Switzerland · Italy", duration:"9 Nights / 10 Days", price:"₹1,85,000", bookings:"5", status:"Draft" }
  ],
  "Accounts & Payments": [
    { id:"INV-720", name:"Aarav Shah", type:"Customer Receipt", date:"10 Dec 2026", amount:"₹24,500", method:"UPI", status:"Received" },
    { id:"INV-719", name:"Skyline Hotels", type:"Vendor Payment", date:"09 Dec 2026", amount:"₹38,000", method:"Bank Transfer", status:"Pending" },
    { id:"INV-718", name:"Anaya Desai", type:"Package Balance", date:"08 Dec 2026", amount:"₹15,000", method:"Cash", status:"Overdue" }
  ],
  Vendors: [
    { id:"VEN-041", name:"Skyline Hotels", category:"Hotel Supplier", contact:"+91 79 4000 2200", city:"Ahmedabad", status:"Active" },
    { id:"VEN-042", name:"Global Visa Services", category:"Visa Partner", contact:"+91 22 4100 3300", city:"Mumbai", status:"Active" },
    { id:"VEN-043", name:"AeroLink Consolidators", category:"Airline Consolidator", contact:"+91 11 4500 1100", city:"Delhi", status:"On Hold" }
  ],
  "Staff & HR": [
    { id:"EMP-014", name:"Riya Sharma", role:"Sales Executive", department:"Sales", phone:"+91 98790 11111", status:"Active" },
    { id:"EMP-015", name:"Karan Mehta", role:"Visa Executive", department:"Visa", phone:"+91 98250 22222", status:"Active" },
    { id:"EMP-016", name:"Neha Joshi", role:"Ticketing Executive", department:"Ticketing", phone:"+91 99090 33333", status:"On Leave" }
  ]
};

const config = {
  Leads: { subtitle:"Track enquiries, assign owners and convert prospects into customers.", columns:["Lead ID","Name","Contact","Interested Service","Source","Assigned To","Status","Created"], keys:["id","name","contact","service","source","owner","status","date"], statuses:["New","Follow-up","Qualified","Converted","Lost"], add:"Add Lead" },
  "Passport Service": { subtitle:"Manage fresh passport applications, renewals and passport service requests.", columns:["Application ID","Applicant","Contact","Service","Passport Type","Application Date","Status"], keys:["id","name","contact","service","passportType","applicationDate","status"], statuses:["Documents Pending","Under Process","Submitted","Approved","Rejected"], add:"New Passport Application" },
  "Visa Management": { subtitle:"Manage visa applications, document progress and travel dates.", columns:["File ID","Applicant","Visa Type","Country","Travel Date","Assigned To","Status"], keys:["id","name","service","country","travel","owner","status"], statuses:["Documents Pending","Under Process","Submitted","Approved","Rejected"], add:"New Visa File" },
  "Air Tickets": { subtitle:"Manage flight bookings, PNRs, travel dates and ticket collections.", columns:["Booking ID","Passenger","Route","Airline","Travel Date","PNR","Amount","Status"], keys:["id","name","route","airline","travel","pnr","amount","status"], statuses:["On Hold","Confirmed","Ticketed","Cancelled"], add:"New Ticket" },
  "Holiday Packages": { subtitle:"Manage tour products, itineraries, pricing and package availability.", columns:["Package ID","Package","Destination","Duration","Starting Price","Bookings","Status"], keys:["id","name","destination","duration","price","bookings","status"], statuses:["Active","Draft","Archived"], add:"Add Package" },
  "Accounts & Payments": { subtitle:"Monitor receipts, vendor payments, balances and collection status.", columns:["Reference","Party","Transaction","Date","Amount","Method","Status"], keys:["id","name","type","date","amount","method","status"], statuses:["Received","Pending","Overdue","Paid"], add:"Record Transaction" },
  Vendors: { subtitle:"Keep supplier contacts, categories and business status organised.", columns:["Vendor ID","Vendor","Category","Contact","City","Status"], keys:["id","name","category","contact","city","status"], statuses:["Active","On Hold","Inactive"], add:"Add Vendor" },
  "Staff & HR": { subtitle:"Manage your team, departments, roles and employee records.", columns:["Employee ID","Employee","Role","Department","Phone","Status"], keys:["id","name","role","department","phone","status"], statuses:["Active","On Leave","Inactive"], add:"Add Employee" }
};

const fieldNames = {
  id:"Reference ID", name:"Name", contact:"Contact Number", email:"Email Address", city:"City",
  bookings:"Bookings", status:"Status", service:"Service / Type", source:"Lead Source", owner:"Assigned To",
  date:"Date", country:"Country", travel:"Travel Date", route:"Flight Route", airline:"Airline",
  pnr:"PNR", amount:"Amount", destination:"Destination", duration:"Duration", price:"Starting Price",
  type:"Transaction Type", method:"Payment Method", category:"Category", role:"Role", department:"Department", passportType:"Passport Type", applicationDate:"Application Date", notes:"Notes"
};

function Badge({ children }) {
  const s = String(children || "").toLowerCase();
  let cls = "neutral";
  if (["active","approved","confirmed","ticketed","received","paid","converted"].includes(s)) cls = "success";
  if (["pending","follow-up","under process","on hold","documents pending","draft","on leave"].includes(s)) cls = "warning";
  if (["rejected","lost","overdue","cancelled","inactive"].includes(s)) cls = "danger";
  return <span className={`badge ${cls}`}>{children || "—"}</span>;
}

function App() {
  const [active, setActive] = useState("Dashboard");
  const [data, setData] = useState(initialData);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Statuses");
  const [leadFilterField, setLeadFilterField] = useState("id");
  const [leadFilterValue, setLeadFilterValue] = useState("");
  const [modal, setModal] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notice, setNotice] = useState("");

  const currentConfig = config[active];
  const rows = data[active] || [];
  const filtered = useMemo(() => rows.filter(row => {
    const q = query.toLowerCase();
    const matches = !q || Object.values(row).some(v => String(v).toLowerCase().includes(q));
    const leadMatch = active !== "Leads" || !leadFilterValue.trim() || String(row[leadFilterField] ?? "").toLowerCase().includes(leadFilterValue.trim().toLowerCase());
    return matches && leadMatch && (statusFilter === "All Statuses" || row.status === statusFilter);
  }), [rows, query, statusFilter, active, leadFilterField, leadFilterValue]);

  const showNotice = (message) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2600);
  };

  function saveRecord(record) {
    const list = data[active] || [];
    if (modal?.mode === "edit") {
      setData({ ...data, [active]: list.map(item => item.id === record.id ? record : item) });
      showNotice("Record updated in this demo session.");
    } else {
      const newRecord = { ...record, id: record.id || `${active.slice(0,3).toUpperCase()}-${Date.now().toString().slice(-4)}` };
      setData({ ...data, [active]: [newRecord, ...list] });
      showNotice("Record added in this demo session.");
    }
    setModal(null);
  }

  function changeStatus(row, status) {
    setData({ ...data, [active]: rows.map(item => item.id === row.id ? { ...item, status } : item) });
    showNotice("Status updated in this demo session.");
  }

  const totalLeads = data.Leads.length;
  const activeVisa = data["Visa Management"].filter(x => !["Approved","Rejected"].includes(x.status)).length;
  const pendingCollections = data["Accounts & Payments"].filter(x => ["Pending","Overdue"].includes(x.status)).length;

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="brand">
          <button className="mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X size={19}/></button>
          <img src="/govind-tours-logo.webp" alt="Govind Tours — Visa, Air Tickets, Holidays" />
          <div className="brand-caption">CRM <span>·</span> Ahmedabad</div>
        </div>
        <nav className="nav-list">
          {navigation.map(item => {
            const Icon = item.icon;
            return <button key={item.label} className={`nav-item ${active === item.label ? "active" : ""}`} onClick={() => { setActive(item.label); setQuery(""); setStatusFilter("All Statuses"); setLeadFilterValue(""); setMobileOpen(false); }}>
              <Icon size={18}/><span>{item.label}</span>
            </button>;
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="avatar">GT</div>
          <div><strong>Govind Tours</strong><small>Demo workspace</small></div>
          <MoreHorizontal size={18}/>
        </div>
      </aside>

      {mobileOpen && <button className="scrim" onClick={() => setMobileOpen(false)} aria-label="Close navigation"/>}

      <main className="main-area">
        <header className="topbar">
          <button className="menu-toggle" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu/></button>
          <div className="crumb">GOVIND TOURS <span>/</span> {active.toUpperCase()}</div>
          <div className="top-actions">
            <div className="global-search"><Search size={16}/><input placeholder="Search workspace..." value={query} onChange={e => setQuery(e.target.value)}/><kbd>⌘ K</kbd></div>
            <button className="icon-button" aria-label="Notifications" onClick={() => showNotice("You're all caught up.")}><Bell size={19}/><i/></button>
            <div className="user-chip"><div className="avatar small">GT</div><span>Team member</span><ChevronDown size={15}/></div>
          </div>
        </header>

        <section className="page-content">
          {active === "Dashboard" ? (
            <Dashboard totalLeads={totalLeads} activeVisa={activeVisa} pendingCollections={pendingCollections} data={data} onNavigate={setActive}/>
          ) : currentConfig ? (
            <DataPage title={active} cfg={currentConfig} rows={filtered} query={query} setQuery={setQuery} statusFilter={statusFilter} setStatusFilter={setStatusFilter} leadFilterField={leadFilterField} setLeadFilterField={setLeadFilterField} leadFilterValue={leadFilterValue} setLeadFilterValue={setLeadFilterValue}
              onAdd={() => setModal({ mode:"add", record:{} })} onEdit={row => setModal({ mode:"edit", record:row })} onView={row => setModal({ mode:"view", record:row })} onStatus={changeStatus} />
          ) : active === "Reports & Analytics" ? (
            <Reports data={data}/>
          ) : active === "Integrations" ? (
            <Integrations/>
          ) : (
            <SettingsPage showNotice={showNotice}/>
          )}
        </section>
      </main>

      {modal && <RecordModal title={currentConfig?.add || active} mode={modal.mode} record={modal.record} cfg={currentConfig} onClose={() => setModal(null)} onSave={saveRecord}/>}
      {notice && <div className="toast"><Check size={16}/>{notice}</div>}
    </div>
  );
}

function PageHeading({ eyebrow, title, subtitle, action }) {
  return <div className="page-heading">
    <div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{subtitle}</p></div>
    {action}
  </div>;
}

function Dashboard({ totalLeads, activeVisa, pendingCollections, data, onNavigate }) {
  const metrics = [
    { label:"Total Leads", value:totalLeads, change:"+12.8%", icon:Users, tone:"blue" },
    { label:"Active Visa Files", value:activeVisa, change:"Needs attention", icon:FileCheck2, tone:"purple" },
    { label:"Upcoming Departures", value:"08", change:"Next 30 days", icon:PlaneTakeoff, tone:"orange" },
    { label:"Pending Collections", value:pendingCollections, change:"Follow-up required", icon:CircleDollarSign, tone:"green" }
  ];
  return <>
    <PageHeading eyebrow="OVERVIEW / DASHBOARD" title="Good day!" subtitle="Here is your business snapshot." action={<div className="date-pill"><CalendarDays size={16}/> 10 December 2026</div>}/>
    <div className="metric-grid">
      {metrics.map(m => { const Icon=m.icon; return <div className="metric-card" key={m.label}><div className="metric-top"><span>{m.label}</span><span className={`metric-icon ${m.tone}`}><Icon size={18}/></span></div><div className="metric-value">{m.value}</div><div className="metric-foot"><span className="trend"><TrendingUp size={13}/>{m.change}</span></div></div>; })}
    </div>
    <div className="dashboard-grid">
      <section className="panel wide-panel">
        <div className="panel-heading"><div><h2>Recent Leads</h2><p>Your latest customer enquiries</p></div><button className="text-action" onClick={() => onNavigate("Leads")}>View all <ArrowUpRight size={15}/></button></div>
        <div className="mini-list">{data.Leads.slice(0,4).map(l => <div className="mini-row" key={l.id}><div className="person-dot">{l.name.split(" ").map(n=>n[0]).join("")}</div><div className="mini-main"><strong>{l.name}</strong><small>{l.service} · {l.date}</small></div><Badge>{l.status}</Badge></div>)}</div>
      </section>
      <section className="panel">
        <div className="panel-heading"><div><h2>Quick Actions</h2><p>Common tasks</p></div></div>
        <div className="quick-actions">
          <button onClick={() => onNavigate("Leads")}><span className="qa-icon blue"><Plus size={17}/></span><span><strong>New lead</strong><small>Capture an enquiry</small></span><ArrowUpRight size={15}/></button>
          <button onClick={() => onNavigate("Visa Management")}><span className="qa-icon purple"><FileCheck2 size={17}/></span><span><strong>Visa application</strong><small>Open visa files</small></span><ArrowUpRight size={15}/></button>
          <button onClick={() => onNavigate("Air Tickets")}><span className="qa-icon orange"><Plane size={17}/></span><span><strong>New ticket</strong><small>Manage bookings</small></span><ArrowUpRight size={15}/></button>
        </div>
      </section>
      <section className="panel wide-panel">
        <div className="panel-heading"><div><h2>Upcoming Work</h2><p>Items that may need attention</p></div><span className="soft-label">Demo data</span></div>
        <div className="work-list">
          <div><span className="work-mark purple"><FileCheck2 size={16}/></span><span><strong>Visa documents pending</strong><small>Mira Patel · Schengen Tourist</small></span><Badge>Documents Pending</Badge></div>
          <div><span className="work-mark orange"><Plane size={16}/></span><span><strong>Departure coming up</strong><small>Aarav Shah · AMD → DXB</small></span><Badge>Confirmed</Badge></div>
          <div><span className="work-mark green"><Wallet size={16}/></span><span><strong>Collection follow-up</strong><small>Skyline Hotels · ₹38,000</small></span><Badge>Pending</Badge></div>
        </div>
      </section>
      <section className="panel">
        <div className="panel-heading"><div><h2>Workspace pulse</h2><p>Demo activity overview</p></div></div>
        <div className="pulse-number">84<span>/100</span></div><div className="progress"><i/></div><p className="pulse-note">Your sample workspace is ready for configuration.</p>
      </section>
    </div>
    <div className="demo-note"><span className="demo-dot"/> Demo workspace · All displayed records are sample data and stay in this browser session only.</div>
  </>;
}

function DataPage({ title, cfg, rows, query, setQuery, statusFilter, setStatusFilter, leadFilterField, setLeadFilterField, leadFilterValue, setLeadFilterValue, onAdd, onEdit, onView, onStatus }) {
  return <>
    <PageHeading eyebrow={`WORKSPACE / ${title.toUpperCase()}`} title={title} subtitle={cfg.subtitle} action={<button className="primary-button" onClick={onAdd}><Plus size={17}/>{cfg.add}</button>}/>
    <div className="summary-strip"><div><span>Showing records</span><strong>{rows.length}</strong></div><div><span>Workspace</span><strong>Ahmedabad</strong></div><div><span>Data mode</span><strong className="sample-mode">Sample data</strong></div></div>
    <section className="panel table-panel">
      <div className="table-toolbar">
        <div className="table-search"><Search size={16}/><input placeholder={`Search ${title.toLowerCase()}...`} value={query} onChange={e=>setQuery(e.target.value)}/></div>
        <div className="toolbar-right">
          {title === "Leads" && <>
            <label className="select-wrap"><Filter size={15}/><select value={leadFilterField} onChange={e=>setLeadFilterField(e.target.value)}><option value="id">Lead ID</option><option value="name">Name</option><option value="contact">Contact</option><option value="service">Interested Service</option><option value="source">Source</option><option value="owner">Assigned To</option><option value="status">Status</option><option value="date">Created</option></select><ChevronDown size={14}/></label>
            <input className="lead-filter-input" aria-label="Lead filter value" placeholder={`Filter by ${({id:"Lead ID",name:"Name",contact:"Contact",service:"Service",source:"Source",owner:"Assigned To",status:"Status",date:"Created Date"})[leadFilterField]}`} value={leadFilterValue} onChange={e=>setLeadFilterValue(e.target.value)}/>
          </>}
          <label className="select-wrap"><Filter size={15}/><select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}><option>All Statuses</option>{cfg.statuses.map(s=><option key={s}>{s}</option>)}</select><ChevronDown size={14}/></label>
          <button className="secondary-button" onClick={()=>{setQuery("");setStatusFilter("All Statuses");setLeadFilterValue("");setLeadFilterField("id");}}><SlidersHorizontal size={15}/>Reset</button>
          <button className="secondary-button export-button" onClick={()=>downloadCsv(title, rows, cfg)}><Download size={15}/>Export</button>
        </div>
      </div>
      <div className="table-scroll"><table><thead><tr>{cfg.columns.map(c=><th key={c}>{c}</th>)}<th className="action-head">Actions</th></tr></thead>
        <tbody>{rows.length ? rows.map(row=><tr key={row.id}>{cfg.keys.map((k,i)=><td key={k}>{k==="status"?<Badge>{row[k]}</Badge>:<span className={i===0?"ref-cell":""}>{row[k] || "—"}</span>}</td>)}<td><div className="row-actions"><button title="View" onClick={()=>onView(row)}><Eye size={16}/></button><button title="Edit" onClick={()=>onEdit(row)}><Pencil size={15}/></button><select aria-label="Update status" value={row.status} onChange={e=>onStatus(row,e.target.value)}>{cfg.statuses.map(s=><option key={s}>{s}</option>)}</select></div></td></tr>):<tr><td colSpan={cfg.columns.length+1} className="empty-cell">No matching records. Try another search or add a new record.</td></tr>}</tbody>
      </table></div>
      <div className="table-footer"><span>Demo records · {rows.length} shown</span><span>Changes are not saved to a server</span></div>
    </section>
  </>;
}

function downloadCsv(title, rows, cfg) {
  const csv = [cfg.columns.join(","), ...rows.map(row=>cfg.keys.map(k=>`"${String(row[k] ?? "").replaceAll('"','""')}"`).join(","))].join("\n");
  const blob = new Blob([csv], {type:"text/csv;charset=utf-8;"});
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href=url; a.download=`${title.toLowerCase().replaceAll(/[^a-z0-9]+/g,"-")}-demo.csv`; a.click(); URL.revokeObjectURL(url);
}

function RecordModal({ title, mode, record, cfg, onClose, onSave }) {
  const keys = cfg?.keys || ["name","contact","status"];
  const selectOptions = { service:["Visa Service","Air Service","Holiday Package Service","Passport Service"], source:["Social Media","WhatsApp","Reference","Others"], owner:["Admin","Visa Executive","Air Executive","Packages Executive","General"] };
  const notesEnabled = ["Leads","Visa Management","Air Tickets","Holiday Packages"].includes(title);
  const [form, setForm] = useState({...record});
  const readOnly = mode === "view";
  const submit = e => { e.preventDefault(); onSave(form); };
  return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}>
    <form className="modal" onSubmit={submit}>
      <div className="modal-head"><div><div className="eyebrow">{mode==="view"?"RECORD DETAILS":"RECORD MANAGEMENT"}</div><h2>{mode==="add" ? title : mode==="edit" ? `Edit ${title}` : "View record"}</h2></div><button type="button" className="icon-button" onClick={onClose}><X size={19}/></button></div>
      <div className="form-grid">{keys.map(k=><label key={k} className={k==="name"?"full-field":""}><span>{fieldNames[k] || k}</span>
        {k==="status" ? <select disabled={readOnly} value={form[k] || cfg?.statuses?.[0] || "Active"} onChange={e=>setForm({...form,[k]:e.target.value})}>{(cfg?.statuses || ["Active","Pending","Inactive"]).map(s=><option key={s}>{s}</option>)}</select> :
        selectOptions[k] ? <select disabled={readOnly} value={form[k] || selectOptions[k][0]} onChange={e=>setForm({...form,[k]:e.target.value})}>{selectOptions[k].map(s=><option key={s}>{s}</option>)}</select> :
        <input disabled={readOnly || k==="id"} required={k==="name"} value={form[k] || ""} placeholder={`Enter ${fieldNames[k] || k}`} onChange={e=>setForm({...form,[k]:e.target.value})}/>}
      </label>)}
      {notesEnabled && <label className="full-field"><span>Notes</span><textarea disabled={readOnly} rows="4" value={form.notes || ""} placeholder="Add any additional notes or important details..." onChange={e=>setForm({...form,notes:e.target.value})}/></label>}
      </div>
      <div className="modal-foot"><button type="button" className="secondary-button" onClick={onClose}>{readOnly?"Close":"Cancel"}</button>{!readOnly && <button className="primary-button" type="submit"><Check size={16}/>{mode==="edit"?"Save changes":"Add record"}</button>}</div>
      <p className="modal-disclaimer">Demo only: changes are held in browser memory and are not stored in Supabase.</p>
    </form>
  </div>;
}

function Reports({ data }) {
  const bars = [{name:"Leads",value:78},{name:"Visa",value:55},{name:"Tickets",value:68},{name:"Packages",value:42},{name:"Collections",value:60}];
  return <>
    <PageHeading eyebrow="INSIGHTS / REPORTS" title="Reports & Analytics" subtitle="A quick view of sales activity and operational performance." action={<button className="secondary-button" onClick={()=>window.print()}><Download size={16}/>Print report</button>}/>
    <div className="metric-grid three"><div className="metric-card"><span className="muted">Total enquiries</span><div className="metric-value">{data.Leads.length}</div><div className="metric-foot">Sample lead records</div></div><div className="metric-card"><span className="muted">Passport applications</span><div className="metric-value">{data["Passport Service"].length}</div><div className="metric-foot">Sample passport applications</div></div><div className="metric-card"><span className="muted">Visa files in progress</span><div className="metric-value">{data["Visa Management"].filter(x=>!["Approved","Rejected"].includes(x.status)).length}</div><div className="metric-foot">Requires operational follow-up</div></div></div>
    <section className="panel chart-panel"><div className="panel-heading"><div><h2>Activity overview</h2><p>Illustrative index — not actual revenue or business performance</p></div><span className="soft-label">Illustrative</span></div><div className="bar-chart">{bars.map(b=><div className="bar-group" key={b.name}><div className="bar-value">{b.value}</div><div className="bar-track"><i style={{height:`${b.value}%`}}/></div><span>{b.name}</span></div>)}</div></section>
    <div className="demo-note"><span className="demo-dot"/> Reports are illustrative until live business data is connected.</div>
  </>;
}

function Integrations() {
  const items = [
    {name:"WhatsApp Business",desc:"Customer conversations and enquiry capture",icon:"WA",state:"Not connected"},
    {name:"Email",desc:"Email communication and notifications",icon:"@ ",state:"Not connected"},
    {name:"Google Calendar",desc:"Travel dates and follow-up reminders",icon:"GC",state:"Not connected"},
    {name:"Airline / GDS",desc:"Flight availability and booking workflows",icon:"✈",state:"Not connected"}
  ];
  return <>
    <PageHeading eyebrow="WORKSPACE / CONNECTIONS" title="Integrations" subtitle="Manage the services that can connect to your CRM."/>
    <div className="integration-grid">{items.map(x=><div className="panel integration-card" key={x.name}><div className="integration-top"><div className="integration-logo">{x.icon}</div><Badge>{x.state}</Badge></div><h3>{x.name}</h3><p>{x.desc}</p><button className="secondary-button" onClick={()=>alert(`${x.name}: integration setup will be enabled in a later phase.`)}>View setup</button></div>)}</div>
    <div className="demo-note"><span className="demo-dot"/> Integrations are display-only placeholders; no external service is connected.</div>
  </>;
}

function SettingsPage({ showNotice }) {
  const [company,setCompany] = useState({name:"Govind Tours",city:"Ahmedabad",phone:"+91 79 4000 0000",email:"info@govindtours.com"});
  const [profile,setProfile] = useState({name:"Team member",role:"Administrator"});
  return <>
    <PageHeading eyebrow="WORKSPACE / PREFERENCES" title="Settings" subtitle="Manage your company profile and workspace preferences."/>
    <div className="settings-grid">
      <section className="panel settings-panel"><div className="panel-heading"><div><h2>Company profile</h2><p>Business details shown across the workspace</p></div></div>
        {Object.entries(company).map(([k,v])=><label className="settings-field" key={k}><span>{({name:"Company name",city:"City",phone:"Phone",email:"Email"})[k]}</span><input value={v} onChange={e=>setCompany({...company,[k]:e.target.value})}/></label>)}
        <button className="primary-button" onClick={()=>showNotice("Company profile updated in this demo session.")}>Save changes</button>
      </section>
      <section className="panel settings-panel"><div className="panel-heading"><div><h2>My profile</h2><p>Your workspace identity</p></div></div>
        <label className="settings-field"><span>Display name</span><input value={profile.name} onChange={e=>setProfile({...profile,name:e.target.value})}/></label>
        <label className="settings-field"><span>Role</span><select value={profile.role} onChange={e=>setProfile({...profile,role:e.target.value})}><option>Administrator</option><option>Manager</option><option>Sales Executive</option><option>Visa Executive</option><option>Accounts</option></select></label>
        <div className="permission-note"><Settings size={17}/><span>Role-based access controls will be configured when authentication is connected.</span></div>
        <button className="secondary-button" onClick={()=>showNotice("Profile updated in this demo session.")}>Save profile</button>
      </section>
    </div>
    <div className="demo-note"><span className="demo-dot"/> Settings changes are temporary demo values.</div>
  </>;
}

createRoot(document.getElementById("root")).render(<App />);
