import { supabase, isSupabaseConfigured } from "./supabase";

export const TABLE_MAP = {
  Leads: "leads",
  "Passport Service": "passport_services",
  "Visa Management": "visa_applications",
  "Air Tickets": "air_tickets",
  "Holiday Packages": "holiday_packages",
  "Accounts & Payments": "accounts_payments",
  Vendors: "vendors",
  "Staff & HR": "staff_hr",
};

export const ID_PREFIX_MAP = {
  Leads: "LD",
  "Passport Service": "PASS",
  "Visa Management": "VISA",
  "Air Tickets": "TKT",
  "Holiday Packages": "PKG",
  "Accounts & Payments": "INV",
  Vendors: "VEN",
  "Staff & HR": "EMP",
};

export const EMPTY_DATA = {
  Leads: [],
  "Passport Service": [],
  "Visa Management": [],
  "Air Tickets": [],
  "Holiday Packages": [],
  "Accounts & Payments": [],
  Vendors: [],
  "Staff & HR": [],
};

function fromDbRow(tab, row) {
  if (!row || tab !== "Passport Service") return row;
  const { passport_type, application_date, ...rest } = row;
  return {
    ...rest,
    passportType: passport_type ?? row.passportType ?? "",
    applicationDate: application_date ?? row.applicationDate ?? "",
  };
}

function toDbPayload(tab, record) {
  const payload = { ...record };
  if (tab === "Passport Service") {
    if ("passportType" in payload) {
      payload.passport_type = payload.passportType;
      delete payload.passportType;
    }
    if ("applicationDate" in payload) {
      payload.application_date = payload.applicationDate;
      delete payload.applicationDate;
    }
  }
  return payload;
}

function ensureClient() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error("Supabase environment variables are not configured.");
  }
  return supabase;
}

export async function fetchWorkspaceData(tabsToLoad, roleKey) {
  const client = ensureClient();
  const data = { ...EMPTY_DATA };

  const tableEntries = Object.entries(TABLE_MAP).filter(([tab]) =>
    tabsToLoad.includes(tab)
  );

  const missingTables = [];
  const results = await Promise.all(
    tableEntries.map(async ([tab, table]) => {
      const { data: rows, error } = await client
        .from(table)
        .select("*")
        .order("created_at", { ascending: false });
      if (error) {
        if (error.code === "PGRST205" || error.message?.includes("Could not find the table")) {
          missingTables.push(table);
          return [tab, []];
        }
        throw error;
      }
      return [tab, rows || []];
    })
  );

  for (const [tab, rows] of results) {
    data[tab] = rows.map((r) => fromDbRow(tab, r));
  }

  if (missingTables.length > 0 && missingTables.length === tableEntries.length) {
    const err = new Error("Workspace tables are not set up yet. Please run the setup SQL script first.");
    err.code = "PGRST205";
    throw err;
  }

  const [{ data: companyRow, error: companyErr }, { data: profileRow, error: profileErr }] =
    await Promise.all([
      client.from("company_settings").select("*").eq("id", "default").maybeSingle(),
      client.from("user_profiles").select("*").eq("role_key", roleKey).maybeSingle(),
    ]);

  if (companyErr) throw companyErr;
  if (profileErr) throw profileErr;

  return {
    data,
    company: companyRow || {
      id: "default",
      name: "Govind Tours",
      city: "Ahmedabad",
      phone: "+91 79 4000 0000",
      email: "info@govindtours.com",
    },
    profile: profileRow || null,
  };
}

export async function createCrmRecord(tab, record) {
  const client = ensureClient();
  const table = TABLE_MAP[tab];
  if (!table) throw new Error(`Unknown module: ${tab}`);

  const prefix = ID_PREFIX_MAP[tab] || "REC";
  const id = record.id?.trim() || `${prefix}-${Date.now().toString().slice(-4)}`;
  const payload = toDbPayload(tab, { ...record, id });
  delete payload.created_at;

  const { data, error } = await client.from(table).insert(payload).select().single();
  if (error) throw error;
  return fromDbRow(tab, data);
}

export async function updateCrmRecord(tab, record) {
  const client = ensureClient();
  const table = TABLE_MAP[tab];
  if (!table) throw new Error(`Unknown module: ${tab}`);

  const payload = toDbPayload(tab, record);
  const id = payload.id;
  delete payload.id;
  delete payload.created_at;

  const { data, error } = await client
    .from(table)
    .update(payload)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return fromDbRow(tab, data);
}

export async function updateCrmStatus(tab, id, status) {
  const client = ensureClient();
  const table = TABLE_MAP[tab];
  if (!table) throw new Error(`Unknown module: ${tab}`);

  const { data, error } = await client
    .from(table)
    .update({ status })
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return fromDbRow(tab, data);
}

export async function deleteCrmRecord(tab, id) {
  const client = ensureClient();
  const table = TABLE_MAP[tab];
  if (!table) throw new Error(`Unknown module: ${tab}`);

  const { error } = await client.from(table).delete().eq("id", id);
  if (error) throw error;
}

const LEAD_SERVICE_TAB_MAP = {
  "Visa Service": "Visa Management",
  "Air Service": "Air Tickets",
  "Holiday Package Service": "Holiday Packages",
  "Passport Service": "Passport Service",
};

function resolveLeadServiceTab(service) {
  if (!service) return null;
  if (LEAD_SERVICE_TAB_MAP[service]) return LEAD_SERVICE_TAB_MAP[service];
  const s = String(service).toLowerCase();
  if (s.includes("passport")) return "Passport Service";
  if (s.includes("visa")) return "Visa Management";
  if (s.includes("air") || s.includes("ticket") || s.includes("flight")) return "Air Tickets";
  if (s.includes("holiday") || s.includes("package") || s.includes("tour")) return "Holiday Packages";
  return null;
}

function buildSyncedServicePayload(targetTab, lead, existing = null) {
  const prefix = ID_PREFIX_MAP[targetTab] || "REC";
  const linkedId = `${prefix}-${lead.id}`;
  const base = existing ? { ...existing } : {};

  if (targetTab === "Passport Service") {
    return {
      ...base,
      id: linkedId,
      name: lead.name,
      contact: lead.contact || base.contact || "",
      service: "Passport Service",
      passportType: base.passportType || "Fresh",
      applicationDate: lead.date || base.applicationDate || "",
      status: base.status || "Documents Pending",
      notes: lead.notes ?? base.notes ?? "",
    };
  }

  if (targetTab === "Visa Management") {
    return {
      ...base,
      id: linkedId,
      name: lead.name,
      service: "Visa Service",
      country: base.country || "",
      travel: lead.date || base.travel || "",
      owner: lead.owner || base.owner || "",
      status: base.status || "Documents Pending",
      notes: lead.notes ?? base.notes ?? "",
    };
  }

  if (targetTab === "Air Tickets") {
    return {
      ...base,
      id: linkedId,
      name: lead.name,
      route: base.route || "",
      airline: base.airline || "",
      travel: lead.date || base.travel || "",
      pnr: base.pnr || "",
      amount: base.amount || "",
      status: base.status || "On Hold",
      notes: lead.notes ?? base.notes ?? "",
    };
  }

  if (targetTab === "Holiday Packages") {
    return {
      ...base,
      id: linkedId,
      name: lead.name,
      destination: base.destination || "",
      duration: base.duration || "",
      price: base.price || "",
      bookings: base.bookings || "1",
      status: base.status || "Draft",
      notes: lead.notes ?? base.notes ?? "",
    };
  }

  return null;
}

export async function syncLeadToService(lead, previousService = null) {
  const targetTab = resolveLeadServiceTab(lead?.service);
  const prevTab = resolveLeadServiceTab(previousService);
  const result = { targetTab: targetTab || null, syncedRecord: null, removedTab: null, removedId: null };

  const client = ensureClient();

  if (prevTab && prevTab !== targetTab) {
    const prevTable = TABLE_MAP[prevTab];
    const prevLinkedId = `${ID_PREFIX_MAP[prevTab]}-${lead.id}`;
    await client.from(prevTable).delete().eq("id", prevLinkedId);
    result.removedTab = prevTab;
    result.removedId = prevLinkedId;
  }

  if (!targetTab) return result;

  const targetTable = TABLE_MAP[targetTab];
  const linkedId = `${ID_PREFIX_MAP[targetTab]}-${lead.id}`;

  const { data: existingRow } = await client
    .from(targetTable)
    .select("*")
    .eq("id", linkedId)
    .maybeSingle();

  const existing = existingRow ? fromDbRow(targetTab, existingRow) : null;
  const uiPayload = buildSyncedServicePayload(targetTab, lead, existing);
  const dbPayload = toDbPayload(targetTab, uiPayload);
  delete dbPayload.created_at;

  const { data, error } = await client
    .from(targetTable)
    .upsert(dbPayload, { onConflict: "id" })
    .select()
    .single();

  if (error) throw error;
  result.syncedRecord = fromDbRow(targetTab, data);
  return result;
}

export async function deleteSyncedLeadService(lead) {
  const targetTab = resolveLeadServiceTab(lead?.service);
  if (!targetTab) return null;
  const client = ensureClient();
  const targetTable = TABLE_MAP[targetTab];
  const linkedId = `${ID_PREFIX_MAP[targetTab]}-${lead.id}`;
  await client.from(targetTable).delete().eq("id", linkedId);
  return { tab: targetTab, id: linkedId };
}

export async function saveCompanySettings(company) {
  const client = ensureClient();
  const payload = {
    id: "default",
    name: company.name,
    city: company.city,
    phone: company.phone,
    email: company.email,
    updated_at: new Date().toISOString(),
  };
  const { data, error } = await client
    .from("company_settings")
    .upsert(payload, { onConflict: "id" })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function saveUserProfile(profile) {
  const client = ensureClient();
  const payload = {
    role_key: profile.roleKey,
    display_name: profile.displayName,
    role: profile.role,
    department: profile.department,
    email: profile.email,
    avatar_initials: profile.avatarInitials,
    updated_at: new Date().toISOString(),
  };
  const { data, error } = await client
    .from("user_profiles")
    .upsert(payload, { onConflict: "role_key" })
    .select()
    .single();
  if (error) throw error;
  return data;
}
