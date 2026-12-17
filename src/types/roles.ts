export const ROLES = ["customer", "manager", "admin"] as const;
export type Role = (typeof ROLES)[number];

export const ACCOUNT_STATUSES = ["active", "inactive"] as const;
export type AccountStatus = (typeof ACCOUNT_STATUSES)[number];

export const dashboardPathFor = (role: string | null | undefined) =>
  `/dashboard/${role === "admin" || role === "manager" ? role : "customer"}`;
