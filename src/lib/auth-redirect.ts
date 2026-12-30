export function getPostAuthPath(role?: string | null) {
  if (role === "admin") {
    return "/admin/dashboard";
  }
  if (role === "vendor") {
    return "/vendor/dashboard";
  }
  return "/";
}

export function getRoleDestination(role?: string | null) {
  if (role === "admin") return "/admin/dashboard";
  if (role === "vendor") return "/vendor/dashboard";
  if (role === "customer") return "/";
  return "/signin";
}
