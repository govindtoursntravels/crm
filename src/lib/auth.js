export const ROLES = {
  ADMIN: "Admin",
  DESK1: "Desk 1",
  DESK2: "Desk 2",
  DESK3: "Desk 3",
  DESK4: "Desk 4",
};

export const HARDCODED_ROLES = [
  {
    roleKey: "admin",
    displayName: "Admin",
    role: ROLES.ADMIN,
    department: "Management",
    email: "admin@govindtours.com",
    avatarInitials: "AD",
    passwordHash: "66ab346da6079b50cb6434b5598e79614953efbc4a4af24924dc5e9755d05ed9",
  },
  {
    roleKey: "desk1",
    displayName: "Desk 1",
    role: ROLES.DESK1,
    department: "Operations",
    email: "desk1@govindtours.com",
    avatarInitials: "D1",
    passwordHash: "7499046b1b45a89eadbbece29b214c8b6e9869ea6d69924412771f4dbe3bd887",
  },
  {
    roleKey: "desk2",
    displayName: "Desk 2",
    role: ROLES.DESK2,
    department: "Operations",
    email: "desk2@govindtours.com",
    avatarInitials: "D2",
    passwordHash: "08795c15d8c4e5348ebe33aa41d2acc3c15b378a61947ec0b4ffbd29e8502000",
  },
  {
    roleKey: "desk3",
    displayName: "Desk 3",
    role: ROLES.DESK3,
    department: "Operations",
    email: "desk3@govindtours.com",
    avatarInitials: "D3",
    passwordHash: "68dc521291874cd6fe5dc3374a252d64e84d042df942056957dffc217d51a6ac",
  },
  {
    roleKey: "desk4",
    displayName: "Desk 4",
    role: ROLES.DESK4,
    department: "Operations",
    email: "desk4@govindtours.com",
    avatarInitials: "D4",
    passwordHash: "7f83449b7446d95aa0168ee45f2cb09c0776fdc6daf64b0745a15e2a7da0fa19",
  },
];

const DESK_PERMISSIONS = {
  allowedTabs: [
    "Dashboard",
    "Leads",
    "Passport Service",
    "Visa Management",
    "Air Tickets",
    "Holiday Packages",
    "Vendors",
    "Integrations",
    "Settings",
  ],
  canEditCompanySettings: false,
  canDeleteRecords: false,
  scopeLabel: "Desk Operations",
};

export const ROLE_PERMISSIONS = {
  [ROLES.ADMIN]: {
    allowedTabs: [
      "Dashboard",
      "Leads",
      "Passport Service",
      "Visa Management",
      "Air Tickets",
      "Holiday Packages",
      "Accounts & Payments",
      "Vendors",
      "Staff & HR",
      "Reports & Analytics",
      "Integrations",
      "Settings",
    ],
    canEditCompanySettings: true,
    canDeleteRecords: true,
    scopeLabel: "Full CRM & Financials",
  },
  [ROLES.DESK1]: DESK_PERMISSIONS,
  [ROLES.DESK2]: DESK_PERMISSIONS,
  [ROLES.DESK3]: DESK_PERMISSIONS,
  [ROLES.DESK4]: DESK_PERMISSIONS,
};

const SESSION_KEY = "gt_crm_session_v2";

async function sha256Hex(input) {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function authenticateRole(roleInput, password) {
  const cleanKey = String(roleInput || "").trim().toLowerCase().replace(/\s+/g, "");
  const matched = HARDCODED_ROLES.find((u) => u.roleKey === cleanKey);
  if (!matched) {
    return null;
  }
  const computed = await sha256Hex(`${cleanKey}:${password || ""}`);
  if (computed !== matched.passwordHash) {
    return null;
  }
  const { passwordHash: _omit, ...safeRole } = matched;
  return safeRole;
}

export function getPermissions(role) {
  return ROLE_PERMISSIONS[role] || ROLE_PERMISSIONS[ROLES.DESK1];
}

export function getStoredSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const valid = HARDCODED_ROLES.find((u) => u.roleKey === parsed?.roleKey);
    if (!valid) return null;
    return {
      roleKey: valid.roleKey,
      displayName: parsed.displayName || valid.displayName,
      role: valid.role,
      department: parsed.department || valid.department,
      email: parsed.email || valid.email,
      avatarInitials: parsed.avatarInitials || valid.avatarInitials,
    };
  } catch {
    return null;
  }
}

export function saveSession(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}
