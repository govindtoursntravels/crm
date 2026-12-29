import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutDashboard, Users, Contact, FileCheck2, Plane, Palmtree, Wallet,
  Handshake, BriefcaseBusiness, ChartNoAxesCombined, Plug, Settings,
  Search, Bell, Plus, ChevronDown, Menu, X, Eye, EyeOff, Pencil, Trash2,
  Download, Filter, CalendarDays, ArrowUpRight, TrendingUp,
  CircleDollarSign, PlaneTakeoff, Check, SlidersHorizontal,
  LogOut, Lock, User, ShieldCheck, AlertCircle, RefreshCw
} from "lucide-react";
import "./styles.css";
import {
  ROLES,
  authenticateRole,
  clearSession,
  getPermissions,
  getStoredSession,
  saveSession,
} from "./lib/auth";
import {
  EMPTY_DATA,
  createCrmRecord,
  deleteCrmRecord,
  deleteSyncedLeadService,
  fetchWorkspaceData,
  saveCompanySettings,
  saveUserProfile,
  syncLeadToService,
  updateCrmRecord,
  updateCrmStatus,
} from "./lib/crmService";
import { isSupabaseConfigured } from "./lib/supabase";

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
  { label: "Settings", icon: Settings },
];

const config = {
  Leads: {
    subtitle: "Track enquiries, assign owners and convert prospects into customers.",
    columns: ["Lead ID", "Name", "Contact", "Interested Service", "Source", "Assigned To", "Status", "Created"],
    keys: ["id", "name", "contact", "service", "source", "owner", "status", "date"],
    statuses: ["New", "Follow-up", "Qualified", "Converted", "Lost"],
    add: "Add Lead",
  },
  "Passport Service": {
    subtitle: "Manage fresh passport applications, renewals and passport service requests.",
    columns: ["Application ID", "Applicant", "Contact", "Service", "Passport Type", "Application Date", "Status"],
    keys: ["id", "name", "contact", "service", "passportType", "applicationDate", "status"],
    statuses: ["Documents Pending", "Under Process", "Submitted", "Approved", "Rejected"],
    add: "New Passport Application",
  },
  "Visa Management": {
    subtitle: "Manage visa applications, document progress and travel dates.",
    columns: ["File ID", "Applicant", "Visa Type", "Country", "Travel Date", "Assigned To", "Status"],
    keys: ["id", "name", "service", "country", "travel", "owner", "status"],
    statuses: ["Documents Pending", "Under Process", "Submitted", "Approved", "Rejected"],
    add: "New Visa File",
  },
  "Air Tickets": {
    subtitle: "Manage flight bookings, PNRs, travel dates and ticket collections.",
    columns: ["Booking ID", "Passenger", "Route", "Airline", "Travel Date", "PNR", "Amount", "Status"],
    keys: ["id", "name", "route", "airline", "travel", "pnr", "amount", "status"],
    statuses: ["On Hold", "Confirmed", "Ticketed", "Cancelled"],
    add: "New Ticket",
  },
  "Holiday Packages": {
    subtitle: "Manage tour products, itineraries, pricing and package availability.",
    columns: ["Package ID", "Package", "Destination", "Duration", "Starting Price", "Bookings", "Status"],
    keys: ["id", "name", "destination", "duration", "price", "bookings", "status"],
    statuses: ["Active", "Draft", "Archived"],
    add: "Add Package",
  },
  "Accounts & Payments": {
    subtitle: "Monitor receipts, vendor payments, balances and collection status.",
    columns: ["Reference", "Party", "Transaction", "Date", "Amount", "Method", "Status"],
    keys: ["id", "name", "type", "date", "amount", "method", "status"],
    statuses: ["Received", "Pending", "Overdue", "Paid"],
    add: "Record Transaction",
  },
  Vendors: {
    subtitle: "Keep supplier contacts, categories and business status organised.",
    columns: ["Vendor ID", "Vendor", "Category", "Contact", "City", "Status"],
    keys: ["id", "name", "category", "contact", "city", "status"],
    statuses: ["Active", "On Hold", "Inactive"],
    add: "Add Vendor",
  },
  "Staff & HR": {
    subtitle: "Manage your team, departments, roles and employee records.",
    columns: ["Employee ID", "Employee", "Role", "Department", "Phone", "Status"],
    keys: ["id", "name", "role", "department", "phone", "status"],
    statuses: ["Active", "On Leave", "Inactive"],
    add: "Add Employee",
  },
};

const fieldNames = {
  id: "Reference ID",
  name: "Name",
  contact: "Contact Number",
  email: "Email Address",
  city: "City",
  bookings: "Bookings",
  status: "Status",
  service: "Service / Type",
  source: "Lead Source",
  owner: "Assigned To",
  date: "Date",
  country: "Country",
  travel: "Travel Date",
  route: "Flight Route",
  airline: "Airline",
  pnr: "PNR",
  amount: "Amount",
  destination: "Destination",
  duration: "Duration",
  price: "Starting Price",
  type: "Transaction Type",
  method: "Payment Method",
  category: "Category",
  role: "Role",
  department: "Department",
  phone: "Phone Number",
  passportType: "Passport Type",
  applicationDate: "Application Date",
  notes: "Remarks / Notes",
};

function Badge({ children }) {
  const s = String(children || "").toLowerCase();
  let cls = "neutral";
  if (["active", "approved", "confirmed", "ticketed", "received", "paid", "converted"].includes(s)) cls = "success";
  if (["pending", "follow-up", "under process", "on hold", "documents pending", "draft", "on leave"].includes(s)) cls = "warning";
  if (["rejected", "lost", "overdue", "cancelled", "inactive"].includes(s)) cls = "danger";
  return <span className={`badge ${cls}`}>{children || "—"}</span>;
}

function LoginPage({ onLogin }) {
  const [roleInput, setRoleInput] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const user = await authenticateRole(roleInput, password);
      if (!user) {
        setError("Invalid role or password. Please check your credentials.");
        return;
      }
      saveSession(user);
      onLogin(user);
    } catch {
      setError("Unable to verify credentials in this browser context.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login-shell">
      <div className="login-card">
        <div className="login-brand">
          <img src="/govind-tours-logo.webp" alt="Govind Tours — Visa, Air Tickets, Holidays" />
          <h1>Sign in to CRM</h1>
          <p>Govind Tours · Ahmedabad</p>
        </div>

        <form onSubmit={handleSubmit}>
          {error && (
            <div className="login-error" role="alert">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <label className="login-field">
            <span>Role</span>
            <div className="login-input-wrap">
              <User size={16} />
              <input
                type="text"
                autoComplete="username"
                placeholder="e.g. admin, desk1, desk2, desk3, desk4"
                value={roleInput}
                onChange={(e) => setRoleInput(e.target.value)}
                required
              />
            </div>
          </label>

          <label className="login-field">
            <span>Password</span>
            <div className="login-input-wrap">
              <Lock size={16} />
              <input
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="eye-toggle"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </label>

          <button className="primary-button login-submit" type="submit" disabled={submitting}>
            <ShieldCheck size={16} />
            {submitting ? "Verifying..." : "Sign in"}
          </button>
        </form>

        <div className="login-roles-note">
          <strong>Workspace Sign-In</strong>
          Enter your assigned role and password to open your Govind Tours workspace.
        </div>
      </div>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(() => getStoredSession());
  const [active, setActive] = useState("Dashboard");
  const [data, setData] = useState(EMPTY_DATA);
  const [company, setCompany] = useState({
    name: "Govind Tours",
    city: "Ahmedabad",
    phone: "+91 79 4000 0000",
    email: "info@govindtours.com",
  });
  const [loading, setLoading] = useState(false);
  const [dbError, setDbError] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Statuses");
  const [leadFilterField, setLeadFilterField] = useState("id");
  const [leadFilterValue, setLeadFilterValue] = useState("");
  const [modal, setModal] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const searchInputRef = useRef(null);

  const perms = useMemo(() => getPermissions(user?.role), [user?.role]);
  const allowedNavigation = useMemo(
    () => navigation.filter((item) => perms.allowedTabs.includes(item.label)),
    [perms]
  );

  const showNotice = useCallback((message) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2800);
  }, []);

  const loadWorkspace = useCallback(async () => {
    if (!user) return;
    if (!isSupabaseConfigured) {
      setDbError("Connection is not configured. Please check your environment settings.");
      return;
    }
    setLoading(true);
    setDbError("");
    try {
      const result = await fetchWorkspaceData(perms.allowedTabs, user.roleKey);
      setData(result.data);
      if (result.company) setCompany(result.company);
      if (result.profile) {
        const mergedUser = {
          ...user,
          displayName: result.profile.display_name || user.displayName,
          department: result.profile.department || user.department,
          email: result.profile.email || user.email,
          avatarInitials: result.profile.avatar_initials || user.avatarInitials,
        };
        setUser(mergedUser);
        saveSession(mergedUser);
      }
    } catch (err) {
      setDbError(
        err?.message?.includes("Could not find the table") || err?.code === "PGRST205"
          ? "Workspace tables are not set up yet. Please run the setup SQL script first."
          : err?.message || "Unable to load workspace data. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [user?.roleKey, perms.allowedTabs]);

  useEffect(() => {
    if (user) {
      loadWorkspace();
    }
  }, [user?.roleKey, loadWorkspace]);

  useEffect(() => {
    if (user && !perms.allowedTabs.includes(active)) {
      setActive("Dashboard");
    }
  }, [user, perms, active]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function handleLogout() {
    clearSession();
    setUser(null);
    setData(EMPTY_DATA);
    setActive("Dashboard");
    setUserMenuOpen(false);
    setQuery("");
    setStatusFilter("All Statuses");
    setLeadFilterValue("");
    setLeadFilterField("id");
  }

  if (!user) {
    return <LoginPage onLogin={(loggedInUser) => setUser(loggedInUser)} />;
  }

  const currentConfig = config[active];
  const rows = data[active] || [];
  const filtered = rows.filter((row) => {
    const q = query.toLowerCase();
    const matches = !q || Object.values(row).some((v) => String(v).toLowerCase().includes(q));
    const leadMatch =
      active !== "Leads" ||
      !leadFilterValue.trim() ||
      String(row[leadFilterField] ?? "")
        .toLowerCase()
        .includes(leadFilterValue.trim().toLowerCase());
    return matches && leadMatch && (statusFilter === "All Statuses" || row.status === statusFilter);
  });

  function applyLeadSyncToState(baseData, sync) {
    if (!sync) return baseData;
    const next = { ...baseData };
    if (sync.removedTab && sync.removedId) {
      next[sync.removedTab] = (next[sync.removedTab] || []).filter(
        (item) => item.id !== sync.removedId
      );
    }
    if (sync.targetTab && sync.syncedRecord) {
      const targetList = next[sync.targetTab] || [];
      const exists = targetList.some((item) => item.id === sync.syncedRecord.id);
      next[sync.targetTab] = exists
        ? targetList.map((item) =>
            item.id === sync.syncedRecord.id ? sync.syncedRecord : item
          )
        : [sync.syncedRecord, ...targetList];
    }
    return next;
  }

  async function saveRecord(record) {
    const list = data[active] || [];
    try {
      if (modal?.mode === "edit") {
        const previous = list.find((item) => item.id === record.id);
        const updated = await updateCrmRecord(active, record);
        let nextData = {
          ...data,
          [active]: list.map((item) => (item.id === updated.id ? updated : item)),
        };
        if (active === "Leads") {
          const sync = await syncLeadToService(updated, previous?.service);
          nextData = applyLeadSyncToState(nextData, sync);
        }
        setData(nextData);
        showNotice("Record updated.");
      } else {
        const created = await createCrmRecord(active, record);
        let nextData = { ...data, [active]: [created, ...list] };
        if (active === "Leads") {
          const sync = await syncLeadToService(created, null);
          nextData = applyLeadSyncToState(nextData, sync);
        }
        setData(nextData);
        showNotice("Record added.");
      }
      setModal(null);
    } catch (err) {
      showNotice(err?.message || "Could not save record.");
    }
  }

  async function changeStatus(row, status) {
    try {
      const updated = await updateCrmStatus(active, row.id, status);
      setData({ ...data, [active]: rows.map((item) => (item.id === row.id ? updated : item)) });
      showNotice("Status updated.");
    } catch (err) {
      showNotice(err?.message || "Could not update status.");
    }
  }

  async function removeRecord(row) {
    if (!perms.canDeleteRecords) return;
    if (!window.confirm(`Delete ${row.name || row.id}? This cannot be undone.`)) return;
    try {
      await deleteCrmRecord(active, row.id);
      let nextData = { ...data, [active]: rows.filter((item) => item.id !== row.id) };
      if (active === "Leads") {
        const removed = await deleteSyncedLeadService(row);
        if (removed) {
          nextData[removed.tab] = (nextData[removed.tab] || []).filter(
            (item) => item.id !== removed.id
          );
        }
      }
      setData(nextData);
      showNotice("Record deleted.");
    } catch (err) {
      showNotice(err?.message || "Could not delete record.");
    }
  }

  async function handleSaveCompany(nextCompany) {
    try {
      const saved = await saveCompanySettings(nextCompany);
      setCompany(saved);
      showNotice("Company profile updated.");
    } catch (err) {
      showNotice(err?.message || "Could not save company profile.");
    }
  }

  async function handleSaveProfile(nextProfile) {
    try {
      const initials = (nextProfile.displayName || user.displayName)
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0].toUpperCase())
        .join("") || user.avatarInitials;
      const updated = {
        ...user,
        ...nextProfile,
        avatarInitials: initials,
      };
      await saveUserProfile(updated);
      setUser(updated);
      saveSession(updated);
      showNotice("Profile updated.");
    } catch (err) {
      showNotice(err?.message || "Could not save profile.");
    }
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="brand">
          <button className="mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close menu">
            <X size={19} />
          </button>
          <img src="/govind-tours-logo.webp" alt="Govind Tours — Visa, Air Tickets, Holidays" />
          <div className="brand-caption">
            CRM <span>·</span> {company.city || "Ahmedabad"}
          </div>
        </div>
        <nav className="nav-list">
          {allowedNavigation.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.label}
                className={`nav-item ${active === item.label ? "active" : ""}`}
                onClick={() => {
                  setActive(item.label);
                  setQuery("");
                  setStatusFilter("All Statuses");
                  setLeadFilterValue("");
                  setMobileOpen(false);
                }}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="avatar">{user.avatarInitials}</div>
          <div>
            <strong>{user.displayName}</strong>
            <small>{user.role}</small>
          </div>
          <button className="sidebar-logout" onClick={handleLogout} title="Log out" aria-label="Log out">
            <LogOut size={17} />
          </button>
        </div>
      </aside>

      {mobileOpen && <button className="scrim" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}

      <main className="main-area">
        <header className="topbar">
          <button className="menu-toggle" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <Menu />
          </button>
          <div className="crumb">
            {company.name.toUpperCase()} <span>/</span> {active.toUpperCase()}
          </div>
          <div className="top-actions">
            <div className="global-search">
              <Search size={16} />
              <input
                ref={searchInputRef}
                placeholder="Search workspace..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <kbd>Ctrl K</kbd>
            </div>
            <button className="icon-button" aria-label="Refresh data" onClick={loadWorkspace} title="Refresh data">
              <RefreshCw size={17} />
            </button>
            <button className="icon-button" aria-label="Notifications" onClick={() => showNotice("You're all caught up.")}>
              <Bell size={19} />
              <i />
            </button>
            <div className="user-menu-wrap">
              <button className="user-chip" onClick={() => setUserMenuOpen((v) => !v)}>
                <div className="avatar small">{user.avatarInitials}</div>
                <span>{user.displayName}</span>
                <span className="role-pill">{user.role}</span>
                <ChevronDown size={15} />
              </button>
              {userMenuOpen && (
                <div className="user-dropdown">
                  <div className="user-dropdown-head">
                    <strong>{user.displayName}</strong>
                    <small>{perms.scopeLabel}</small>
                  </div>
                  <button
                    className="dropdown-item"
                    onClick={() => {
                      setActive("Settings");
                      setUserMenuOpen(false);
                    }}
                  >
                    <Settings size={15} /> My Profile & Settings
                  </button>
                  <button className="dropdown-item danger" onClick={handleLogout}>
                    <LogOut size={15} /> Log out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <section className="page-content">
          {dbError && (
            <div className="db-banner error">
              <span>{dbError}</span>
              <button className="secondary-button" onClick={loadWorkspace}>Retry</button>
            </div>
          )}

          {active === "Dashboard" ? (
            <Dashboard
              user={user}
              perms={perms}
              data={data}
              loading={loading}
              onNavigate={setActive}
            />
          ) : currentConfig ? (
            <DataPage
              title={active}
              cfg={currentConfig}
              rows={filtered}
              city={company.city}
              loading={loading}
              canDelete={perms.canDeleteRecords}
              query={query}
              setQuery={setQuery}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              leadFilterField={leadFilterField}
              setLeadFilterField={setLeadFilterField}
              leadFilterValue={leadFilterValue}
              setLeadFilterValue={setLeadFilterValue}
              onAdd={() => setModal({ mode: "add", record: {} })}
              onEdit={(row) => setModal({ mode: "edit", record: row })}
              onView={(row) => setModal({ mode: "view", record: row })}
              onDelete={removeRecord}
              onStatus={changeStatus}
            />
          ) : active === "Reports & Analytics" ? (
            <Reports data={data} />
          ) : active === "Integrations" ? (
            <Integrations />
          ) : (
            <SettingsPage
              user={user}
              company={company}
              canEditCompany={perms.canEditCompanySettings}
              onSaveCompany={handleSaveCompany}
              onSaveProfile={handleSaveProfile}
            />
          )}
        </section>
      </main>

      {modal && (
        <RecordModal
          title={currentConfig?.add || active}
          moduleName={active}
          mode={modal.mode}
          record={modal.record}
          cfg={currentConfig}
          onClose={() => setModal(null)}
          onSave={saveRecord}
        />
      )}
      {notice && (
        <div className="toast">
          <Check size={16} />
          {notice}
        </div>
      )}
    </div>
  );
}

function PageHeading({ eyebrow, title, subtitle, action }) {
  return (
    <div className="page-heading">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      {action}
    </div>
  );
}

function Dashboard({ user, perms, data, loading, onNavigate }) {
  const totalLeads = data.Leads.length;
  const activeVisa = data["Visa Management"].filter((x) => !["Approved", "Rejected"].includes(x.status)).length;
  const confirmedTickets = data["Air Tickets"].filter((x) => ["Confirmed", "Ticketed"].includes(x.status)).length;
  const activePackages = data["Holiday Packages"].filter((x) => x.status === "Active").length;
  const pendingCollections = data["Accounts & Payments"].filter((x) => ["Pending", "Overdue"].includes(x.status)).length;

  const metrics = [
    { label: "Total Leads", value: totalLeads, change: "All active enquiries", icon: Users, tone: "blue", show: true },
    { label: "Active Visa Files", value: activeVisa, change: "In progress", icon: FileCheck2, tone: "purple", show: perms.allowedTabs.includes("Visa Management") },
    { label: "Confirmed Tickets", value: confirmedTickets, change: `${data["Air Tickets"].length} total bookings`, icon: PlaneTakeoff, tone: "orange", show: perms.allowedTabs.includes("Air Tickets") },
    { label: "Active Packages", value: activePackages, change: `${data["Holiday Packages"].length} total packages`, icon: Palmtree, tone: "green", show: perms.allowedTabs.includes("Holiday Packages") && user.role !== ROLES.ADMIN },
    { label: "Pending Collections", value: pendingCollections, change: "Follow-up required", icon: CircleDollarSign, tone: "green", show: user.role === ROLES.ADMIN },
  ].filter((m) => m.show);

  const quickActions = [
    { tab: "Leads", title: "New lead", sub: "Capture an enquiry", icon: Plus, tone: "blue" },
    { tab: "Visa Management", title: "Visa application", sub: "Open visa files", icon: FileCheck2, tone: "purple" },
    { tab: "Air Tickets", title: "New ticket", sub: "Manage bookings", icon: Plane, tone: "orange" },
    { tab: "Holiday Packages", title: "Holiday packages", sub: "Manage itineraries", icon: Palmtree, tone: "green" },
  ].filter((q) => perms.allowedTabs.includes(q.tab));

  return (
    <>
      <PageHeading
        eyebrow={`OVERVIEW / ${user.role.toUpperCase()}`}
        title={`Welcome, ${user.displayName}`}
        subtitle={`Signed in as ${user.role} · ${perms.scopeLabel}`}
        action={
          <div className="date-pill">
            <CalendarDays size={16} /> {new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
          </div>
        }
      />
      <div className={`metric-grid ${metrics.length === 2 ? "" : ""}`}>
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <div className="metric-card" key={m.label}>
              <div className="metric-top">
                <span>{m.label}</span>
                <span className={`metric-icon ${m.tone}`}>
                  <Icon size={18} />
                </span>
              </div>
              <div className="metric-value">{loading ? "…" : m.value}</div>
              <div className="metric-foot">
                <span className="trend">
                  <TrendingUp size={13} />
                  {m.change}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="dashboard-grid">
        <section className="panel wide-panel">
          <div className="panel-heading">
            <div>
              <h2>Recent Leads</h2>
              <p>Latest customer enquiries</p>
            </div>
            <button className="text-action" onClick={() => onNavigate("Leads")}>
              View all <ArrowUpRight size={15} />
            </button>
          </div>
          <div className="mini-list">
            {data.Leads.length ? (
              data.Leads.slice(0, 4).map((l) => (
                <div className="mini-row" key={l.id}>
                  <div className="person-dot">
                    {(l.name || "GT")
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .slice(0, 2)}
                  </div>
                  <div className="mini-main">
                    <strong>{l.name}</strong>
                    <small>
                      {l.service} · {l.date}
                    </small>
                  </div>
                  <Badge>{l.status}</Badge>
                </div>
              ))
            ) : (
              <div className="empty-cell">No leads yet.</div>
            )}
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>Quick Actions</h2>
              <p>Available for your role</p>
            </div>
          </div>
          <div className="quick-actions">
            {quickActions.map((qa) => {
              const Icon = qa.icon;
              return (
                <button key={qa.tab} onClick={() => onNavigate(qa.tab)}>
                  <span className={`qa-icon ${qa.tone}`}>
                    <Icon size={17} />
                  </span>
                  <span>
                    <strong>{qa.title}</strong>
                    <small>{qa.sub}</small>
                  </span>
                  <ArrowUpRight size={15} />
                </button>
              );
            })}
          </div>
        </section>

        <section className="panel wide-panel">
          <div className="panel-heading">
            <div>
              <h2>Upcoming Work</h2>
              <p>Items that may need attention</p>
            </div>
            <span className="soft-label">Active queue</span>
          </div>
          <div className="work-list">
            {perms.allowedTabs.includes("Visa Management") && data["Visa Management"][0] && (
              <div>
                <span className="work-mark purple">
                  <FileCheck2 size={16} />
                </span>
                <span>
                  <strong>Visa file · {data["Visa Management"][0].country}</strong>
                  <small>
                    {data["Visa Management"][0].name} · {data["Visa Management"][0].service}
                  </small>
                </span>
                <Badge>{data["Visa Management"][0].status}</Badge>
              </div>
            )}
            {perms.allowedTabs.includes("Air Tickets") && data["Air Tickets"][0] && (
              <div>
                <span className="work-mark orange">
                  <Plane size={16} />
                </span>
                <span>
                  <strong>Flight · {data["Air Tickets"][0].route}</strong>
                  <small>
                    {data["Air Tickets"][0].name} · {data["Air Tickets"][0].airline}
                  </small>
                </span>
                <Badge>{data["Air Tickets"][0].status}</Badge>
              </div>
            )}
            {perms.allowedTabs.includes("Accounts & Payments") && data["Accounts & Payments"][0] && (
              <div>
                <span className="work-mark green">
                  <Wallet size={16} />
                </span>
                <span>
                  <strong>Accounts · {data["Accounts & Payments"][0].type}</strong>
                  <small>
                    {data["Accounts & Payments"][0].name} · {data["Accounts & Payments"][0].amount}
                  </small>
                </span>
                <Badge>{data["Accounts & Payments"][0].status}</Badge>
              </div>
            )}
            {perms.allowedTabs.includes("Holiday Packages") && user.role !== ROLES.ADMIN && data["Holiday Packages"][0] && (
              <div>
                <span className="work-mark green">
                  <Palmtree size={16} />
                </span>
                <span>
                  <strong>Package · {data["Holiday Packages"][0].name}</strong>
                  <small>
                    {data["Holiday Packages"][0].destination} · {data["Holiday Packages"][0].duration}
                  </small>
                </span>
                <Badge>{data["Holiday Packages"][0].status}</Badge>
              </div>
            )}
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>Workspace Access</h2>
              <p>Available sections</p>
            </div>
          </div>
          <div className="pulse-number">
            {perms.allowedTabs.length}
            <span>/{navigation.length} tabs</span>
          </div>
          <div className="progress">
            <i style={{ width: `${Math.round((perms.allowedTabs.length / navigation.length) * 100)}%` }} />
          </div>
          <p className="pulse-note">
            Signed in as <strong>{user.role}</strong>.
          </p>
        </section>
      </div>
    </>
  );
}

function DataPage({
  title,
  cfg,
  rows,
  city,
  loading,
  canDelete,
  query,
  setQuery,
  statusFilter,
  setStatusFilter,
  leadFilterField,
  setLeadFilterField,
  leadFilterValue,
  setLeadFilterValue,
  onAdd,
  onEdit,
  onView,
  onDelete,
  onStatus,
}) {
  return (
    <>
      <PageHeading
        eyebrow={`WORKSPACE / ${title.toUpperCase()}`}
        title={title}
        subtitle={cfg.subtitle}
        action={
          <button className="primary-button" onClick={onAdd}>
            <Plus size={17} />
            {cfg.add}
          </button>
        }
      />
      <div className="summary-strip">
        <div>
          <span>Showing records</span>
          <strong>{rows.length}</strong>
        </div>
        <div>
          <span>Workspace</span>
          <strong>{city || "Ahmedabad"}</strong>
        </div>
        <div>
          <span>Status</span>
          <strong className="live-mode">{loading ? "Updating..." : "Up to date"}</strong>
        </div>
      </div>
      <section className="panel table-panel">
        <div className="table-toolbar">
          <div className="table-search">
            <Search size={16} />
            <input
              placeholder={`Search ${title.toLowerCase()}...`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="toolbar-right">
            {title === "Leads" && (
              <>
                <label className="select-wrap">
                  <Filter size={15} />
                  <select value={leadFilterField} onChange={(e) => setLeadFilterField(e.target.value)}>
                    <option value="id">Lead ID</option>
                    <option value="name">Name</option>
                    <option value="contact">Contact</option>
                    <option value="service">Interested Service</option>
                    <option value="source">Source</option>
                    <option value="owner">Assigned To</option>
                    <option value="status">Status</option>
                    <option value="date">Created</option>
                  </select>
                  <ChevronDown size={14} />
                </label>
                <input
                  className="lead-filter-input"
                  aria-label="Lead filter value"
                  placeholder={`Filter by ${{
                    id: "Lead ID",
                    name: "Name",
                    contact: "Contact",
                    service: "Service",
                    source: "Source",
                    owner: "Assigned To",
                    status: "Status",
                    date: "Created Date",
                  }[leadFilterField]}`}
                  value={leadFilterValue}
                  onChange={(e) => setLeadFilterValue(e.target.value)}
                />
              </>
            )}
            <label className="select-wrap">
              <Filter size={15} />
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                <option>All Statuses</option>
                {cfg.statuses.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              <ChevronDown size={14} />
            </label>
            <button
              className="secondary-button"
              onClick={() => {
                setQuery("");
                setStatusFilter("All Statuses");
                setLeadFilterValue("");
                setLeadFilterField("id");
              }}
            >
              <SlidersHorizontal size={15} />
              Reset
            </button>
            <button className="secondary-button export-button" onClick={() => downloadCsv(title, rows, cfg)}>
              <Download size={15} />
              Export
            </button>
          </div>
        </div>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                {cfg.columns.map((c) => (
                  <th key={c}>{c}</th>
                ))}
                <th className="action-head">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.length ? (
                rows.map((row) => (
                  <tr key={row.id}>
                    {cfg.keys.map((k, i) => (
                      <td key={k}>
                        {k === "status" ? (
                          <Badge>{row[k]}</Badge>
                        ) : (
                          <span className={i === 0 ? "ref-cell" : ""}>{row[k] || "—"}</span>
                        )}
                      </td>
                    ))}
                    <td>
                      <div className="row-actions">
                        <button title="View" onClick={() => onView(row)}>
                          <Eye size={16} />
                        </button>
                        <button title="Edit" onClick={() => onEdit(row)}>
                          <Pencil size={15} />
                        </button>
                        {canDelete && (
                          <button className="delete-btn" title="Delete" onClick={() => onDelete(row)}>
                            <Trash2 size={15} />
                          </button>
                        )}
                        <select
                          aria-label="Update status"
                          value={row.status}
                          onChange={(e) => onStatus(row, e.target.value)}
                        >
                          {cfg.statuses.map((s) => (
                            <option key={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={cfg.columns.length + 1} className="empty-cell">
                    {loading ? "Loading records..." : "No matching records. Try another search or add a new record."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="table-footer">
          <span>Showing {rows.length} {rows.length === 1 ? "record" : "records"}</span>
          <span>All changes saved</span>
        </div>
      </section>
    </>
  );
}

function downloadCsv(title, rows, cfg) {
  const csv = [
    cfg.columns.join(","),
    ...rows.map((row) => cfg.keys.map((k) => `"${String(row[k] ?? "").replaceAll('"', '""')}"`).join(",")),
  ].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${title.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-")}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

const DATE_KEYS = new Set(["date", "travel", "applicationDate"]);

function toDateInputValue(val) {
  if (!val) return "";
  const s = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const parsed = new Date(s);
  if (Number.isNaN(parsed.getTime())) return "";
  const y = parsed.getFullYear();
  const m = String(parsed.getMonth() + 1).padStart(2, "0");
  const d = String(parsed.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function RecordModal({ title, moduleName, mode, record, cfg, onClose, onSave }) {
  const keys = cfg?.keys || ["name", "contact", "status"];
  const defaultStatus = cfg?.statuses?.[0] || "Active";
  const selectOptions = {
    service: ["Visa Service", "Air Service", "Holiday Package Service", "Passport Service"],
    source: ["Social Media", "WhatsApp", "Reference", "Others"],
    owner: ["Admin", "Desk 1", "Desk 2", "Desk 3", "Desk 4"],
  };
  const notesEnabled = Boolean(cfg);
  const [form, setForm] = useState(() => {
    const initial = { status: defaultStatus, ...record };
    for (const k of keys) {
      if (selectOptions[k] && !initial[k]) {
        initial[k] = selectOptions[k][0];
      }
    }
    return initial;
  });
  const readOnly = mode === "view";

  const submit = (e) => {
    e.preventDefault();
    onSave(form);
  };

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form className="modal" onSubmit={submit}>
        <div className="modal-head">
          <div>
            <div className="eyebrow">{mode === "view" ? "RECORD DETAILS" : "RECORD MANAGEMENT"}</div>
            <h2>{mode === "add" ? title : mode === "edit" ? `Edit ${title}` : "View record"}</h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose}>
            <X size={19} />
          </button>
        </div>
        <div className="form-grid">
          {keys.map((k) => (
            <label key={k} className={k === "name" ? "full-field" : ""}>
              <span>{fieldNames[k] || k}</span>
              {k === "status" ? (
                <select
                  disabled={readOnly}
                  value={form[k] || defaultStatus}
                  onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                >
                  {(cfg?.statuses || ["Active", "Pending", "Inactive"]).map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              ) : selectOptions[k] ? (
                <select
                  disabled={readOnly}
                  value={form[k] || selectOptions[k][0]}
                  onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                >
                  {form[k] && !selectOptions[k].includes(form[k]) && <option key={form[k]}>{form[k]}</option>}
                  {selectOptions[k].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              ) : DATE_KEYS.has(k) ? (
                <input
                  type="date"
                  disabled={readOnly}
                  value={toDateInputValue(form[k])}
                  onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                />
              ) : (
                <input
                  disabled={readOnly || k === "id"}
                  required={k === "name"}
                  value={form[k] || ""}
                  placeholder={k === "id" ? "Auto-generated" : `Enter ${fieldNames[k] || k}`}
                  onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                />
              )}
            </label>
          ))}
          {notesEnabled && (
            <label className="full-field">
              <span>Remarks / Notes</span>
              <textarea
                disabled={readOnly}
                rows="4"
                value={form.notes || ""}
                placeholder="Add any remarks, notes, or additional requests..."
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </label>
          )}
        </div>
        <div className="modal-foot">
          <button type="button" className="secondary-button" onClick={onClose}>
            {readOnly ? "Close" : "Cancel"}
          </button>
          {!readOnly && (
            <button className="primary-button" type="submit">
              <Check size={16} />
              {mode === "edit" ? "Save changes" : "Add record"}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

function Reports({ data }) {
  const counts = [
    { name: "Leads", count: data.Leads.length },
    { name: "Visa", count: data["Visa Management"].length },
    { name: "Tickets", count: data["Air Tickets"].length },
    { name: "Packages", count: data["Holiday Packages"].length },
    { name: "Accounts", count: data["Accounts & Payments"].length },
  ];
  const maxCount = Math.max(1, ...counts.map((c) => c.count));

  return (
    <>
      <PageHeading
        eyebrow="INSIGHTS / REPORTS"
        title="Reports & Analytics"
        subtitle="Live operational overview across all CRM modules."
        action={
          <button className="secondary-button" onClick={() => window.print()}>
            <Download size={16} />
            Print report
          </button>
        }
      />
      <div className="metric-grid three">
        <div className="metric-card">
          <span className="muted">Total enquiries</span>
          <div className="metric-value">{data.Leads.length}</div>
          <div className="metric-foot">Live lead records</div>
        </div>
        <div className="metric-card">
          <span className="muted">Passport applications</span>
          <div className="metric-value">{data["Passport Service"].length}</div>
          <div className="metric-foot">Active passport requests</div>
        </div>
        <div className="metric-card">
          <span className="muted">Visa files in progress</span>
          <div className="metric-value">
            {data["Visa Management"].filter((x) => !["Approved", "Rejected"].includes(x.status)).length}
          </div>
          <div className="metric-foot">Requires operational follow-up</div>
        </div>
      </div>
      <section className="panel chart-panel">
        <div className="panel-heading">
          <div>
            <h2>Module record volume</h2>
            <p>Current record counts across modules</p>
          </div>
          <span className="soft-label">Overview</span>
        </div>
        <div className="bar-chart">
          {counts.map((b) => (
            <div className="bar-group" key={b.name}>
              <div className="bar-value">{b.count}</div>
              <div className="bar-track">
                <i style={{ height: `${Math.max(12, Math.round((b.count / maxCount) * 100))}%` }} />
              </div>
              <span>{b.name}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function Integrations() {
  const items = [
    { name: "WhatsApp Business", desc: "Customer conversations and enquiry capture", icon: "WA", state: "Not connected" },
    { name: "Email", desc: "Email communication and notifications", icon: "@ ", state: "Not connected" },
    { name: "Google Calendar", desc: "Travel dates and follow-up reminders", icon: "GC", state: "Not connected" },
    { name: "Airline / GDS", desc: "Flight availability and booking workflows", icon: "✈", state: "Not connected" },
  ];
  return (
    <>
      <PageHeading
        eyebrow="WORKSPACE / CONNECTIONS"
        title="Integrations"
        subtitle="Manage the services that can connect to your CRM."
      />
      <div className="integration-grid">
        {items.map((x) => (
          <div className="panel integration-card" key={x.name}>
            <div className="integration-top">
              <div className="integration-logo">{x.icon}</div>
              <Badge>{x.state}</Badge>
            </div>
            <h3>{x.name}</h3>
            <p>{x.desc}</p>
            <button
              className="secondary-button"
              onClick={() => alert(`${x.name}: integration setup will be enabled in a later phase.`)}
            >
              View setup
            </button>
          </div>
        ))}
      </div>
    </>
  );
}

function SettingsPage({ user, company, canEditCompany, onSaveCompany, onSaveProfile }) {
  const [companyForm, setCompanyForm] = useState(company);
  const [profileForm, setProfileForm] = useState({
    displayName: user.displayName,
    department: user.department,
    email: user.email,
  });

  useEffect(() => {
    setCompanyForm(company);
  }, [company]);

  useEffect(() => {
    setProfileForm({
      displayName: user.displayName,
      department: user.department,
      email: user.email,
    });
  }, [user]);

  return (
    <>
      <PageHeading
        eyebrow="WORKSPACE / PREFERENCES"
        title="Settings & Profile"
        subtitle="Manage your workspace identity and company details."
      />
      <div className="settings-grid">
        <section className="panel settings-panel">
          <div className="panel-heading">
            <div>
              <h2>Company profile</h2>
              <p>{canEditCompany ? "Business details shown across the workspace" : "View-only (Admin access required to edit)"}</p>
            </div>
          </div>
          {["name", "city", "phone", "email"].map((k) => (
            <label className="settings-field" key={k}>
              <span>{{ name: "Company name", city: "City", phone: "Phone", email: "Email" }[k]}</span>
              <input
                disabled={!canEditCompany}
                value={companyForm[k] || ""}
                onChange={(e) => setCompanyForm({ ...companyForm, [k]: e.target.value })}
              />
            </label>
          ))}
          {canEditCompany && (
            <button className="primary-button" onClick={() => onSaveCompany(companyForm)}>
              Save company profile
            </button>
          )}
        </section>

        <section className="panel settings-panel">
          <div className="panel-heading">
            <div>
              <h2>My profile</h2>
              <p>Manage your display details and email</p>
            </div>
          </div>
          <label className="settings-field">
            <span>Display name</span>
            <input
              value={profileForm.displayName}
              onChange={(e) => setProfileForm({ ...profileForm, displayName: e.target.value })}
            />
          </label>
          <label className="settings-field">
            <span>Department</span>
            <input
              value={profileForm.department}
              onChange={(e) => setProfileForm({ ...profileForm, department: e.target.value })}
            />
          </label>
          <label className="settings-field">
            <span>Email</span>
            <input
              value={profileForm.email}
              onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
            />
          </label>
          <label className="settings-field">
            <span>Assigned Role</span>
            <input disabled value={user.role} />
          </label>
          <div className="permission-note">
            <ShieldCheck size={17} />
            <span>Your workspace access is managed by your assigned role.</span>
          </div>
          <button className="primary-button" onClick={() => onSaveProfile(profileForm)}>
            Save my profile
          </button>
        </section>
      </div>
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);
