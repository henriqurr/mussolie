export type Role = "admin" | "editor";

const rank: Record<Role, number> = { editor: 1, admin: 2 };

/** Admins can do everything editors can; unknown roles get no access. */
export function hasRole(userRole: string | null | undefined, required: Role) {
  const current = rank[(userRole ?? "") as Role] ?? 0;
  return current >= rank[required];
}
