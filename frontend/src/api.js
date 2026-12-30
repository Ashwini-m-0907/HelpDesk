const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export async function request(path, options = {}) {
  const token = localStorage.getItem("helpdesk_token");
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      "X-Workspace-Id": localStorage.getItem("helpdesk_workspace") || "support",
      ...options.headers,
    },
  });

  if (response.status === 204) return null;
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem("helpdesk_token");
      localStorage.removeItem("helpdesk_user");
      if (token) window.dispatchEvent(new Event("helpdesk:logout"));
    }
    throw new Error(data.message || `Request failed (${response.status}).`);
  }
  return data;
}
