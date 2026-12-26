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
