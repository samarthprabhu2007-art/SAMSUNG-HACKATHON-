export const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:3000";

export function memberApi(token) {
  const request = (path, options = {}) => fetch(API_BASE + path, {
    ...options,
    headers: { ...options.headers, Authorization: `Bearer ${token}` },
  });

  async function notify(path, body) {
    try {
      const response = await request(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body ?? {}),
      });
      if (!response.ok) throw new Error(`Telegram returned ${response.status}`);
    } catch (error) {
      console.error("Telegram error:", error);
    }
  }
  return { guest: false, request, notify };
}
