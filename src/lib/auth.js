export const ROLES = {
  ADMIN: "Admin",
  VISA: "Visa Executive",
  AIR: "Air Executive",
  PACKAGES: "Packages Executive",
  GENERAL: "General",
};

export const HARDCODED_ROLES = [
  {
    roleKey: "admin",
    displayName: "Admin",
    role: ROLES.ADMIN,
    department: "Management",
    email: "admin@govindtours.com",
    avatarInitials: "AD",
    passwordHash: "3d10f5efed179792df93b54318f5d6fb9163ea7851e9d269bad4595ab7445c56",
  },
  {
    roleKey: "visa",
    displayName: "Visa Executive",
    role: ROLES.VISA,
    department: "Visa",
    email: "visa@govindtours.com",
    avatarInitials: "VE",
    passwordHash: "9bb5d45143d284bb733c21c7f7f35e724309310d73ca9a4c624b970308ed5ff0",
  },
  {
    roleKey: "air",
    displayName: "Air Executive",
    role: ROLES.AIR,
    department: "Ticketing",
    email: "air@govindtours.com",
    avatarInitials: "AE",
    passwordHash: "bf9de39005c74064cc3421b0b6194b7ee1b3a8a20057e0f74bfb6ee61fad47dc",
  },
  {
    roleKey: "packages",
    displayName: "Packages Executive",
    role: ROLES.PACKAGES,
    department: "Holidays",
    email: "packages@govindtours.com",
    avatarInitials: "PE",
    passwordHash: "958566b4294aa3accdab48878955fd837b7c92fcca24a5e22149d9ccb26bfee1",
  },
  {
    roleKey: "general",
    displayName: "General",
    role: ROLES.GENERAL,
    department: "Operations",
    email: "operations@govindtours.com",
    avatarInitials: "GN",
    passwordHash: "cfaf84ad3ec2f114d210c7202a741beaf08af9d2ea51c2b44bbda4771e9df23a",
  },
];

export const ROLE_PERMISSIONS = {
  [ROLES.ADMIN]: {
    allowedTabs: [
      "Dashboard",
      "Leads",
      "Customers",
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
  [ROLES.VISA]: {
    allowedTabs: ["Dashboard", "Leads", "Customers", "Visa Management", "Settings"],
    canEditCompanySettings: false,
    canDeleteRecords: true,
    scopeLabel: "Visa Desk & Leads",
  },
  [ROLES.AIR]: {
    allowedTabs: ["Dashboard", "Leads", "Customers", "Air Tickets", "Settings"],
    canEditCompanySettings: false,
    canDeleteRecords: true,
    scopeLabel: "Air Ticketing & Leads",
  },
  [ROLES.PACKAGES]: {
    allowedTabs: ["Dashboard", "Leads", "Customers", "Holiday Packages", "Settings"],
    canEditCompanySettings: false,
    canDeleteRecords: true,
    scopeLabel: "Holiday Packages & Leads",
  },
  [ROLES.GENERAL]: {
    allowedTabs: [
      "Dashboard",
      "Leads",
      "Customers",
      "Visa Management",
      "Air Tickets",
      "Holiday Packages",
      "Vendors",
      "Integrations",
      "Settings",
    ],
    canEditCompanySettings: false,
    canDeleteRecords: false,
    scopeLabel: "Operations (Non-Critical)",
  },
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
  const cleanKey = String(roleInput || "").trim().toLowerCase();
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
  return ROLE_PERMISSIONS[role] || ROLE_PERMISSIONS[ROLES.GENERAL];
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
