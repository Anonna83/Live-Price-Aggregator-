const ADMIN_KEY = process.env.NEXT_PUBLIC_ADMIN_KEY || "";

export function login(key: string): boolean {
  if (key !== ADMIN_KEY) return false;
  localStorage.setItem("admin_authenticated", "true");
  document.cookie = "admin_authenticated=true; path=/; max-age=86400";
  return true;
}

export function logout(): void {
  localStorage.removeItem("admin_authenticated");
  document.cookie = "admin_authenticated=; path=/; max-age=0";
}

export function isAuthenticated(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem("admin_authenticated") === "true";
}

export function getAdminHeaders(): Record<string, string> {
  return {
    "Content-Type": "application/json",
    "X-Admin-Key": ADMIN_KEY,
  };
}