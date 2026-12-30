function parseUA(ua) {
  const u = ua || "";
  let device = /iPad|Tablet/i.test(u) ? "Tablet" : /Mobi|Android|iPhone/i.test(u) ? "Mobile" : "Desktop";
  if (/bot|crawl|spider|slurp|facebookexternalhit|preview/i.test(u)) device = "Bot";
  const os = /Windows/i.test(u) ? "Windows" : /iPhone|iPad|iOS/i.test(u) ? "iOS" : /Android/i.test(u) ? "Android" :
    /Mac OS X|Macintosh/i.test(u) ? "macOS" : /Linux/i.test(u) ? "Linux" : "Other";
  const browser = /Instagram/i.test(u) ? "Instagram in-app" : /FBAN|FBAV/i.test(u) ? "Facebook in-app" :
    /Edg\//i.test(u) ? "Edge" : /OPR\/|Opera/i.test(u) ? "Opera" : /SamsungBrowser/i.test(u) ? "Samsung Internet" :
    /Chrome|CriOS/i.test(u) ? "Chrome" : /Firefox|FxiOS/i.test(u) ? "Firefox" : /Safari/i.test(u) ? "Safari" : "Other";
  return { device, os, browser };
}

function json(obj, status) {
  return new Response(JSON.stringify(obj), { status, headers: { "Content-Type": "application/json" } });
}

function sendToSheet(env, data) {
  return fetch(env.SHEET_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });
}

async function handleCollab(request, env) {
  let body;
  try { body = await request.json(); } catch { return json({ error: "Invalid request" }, 400); }

  if (body.website) return json({ ok: true }, 200);

  const clip = (v, n) => String(v || "").trim().slice(0, n);
  const data = {
    type: "collab",
    key: env.SHEET_KEY,
    time: new Date().toISOString(),
    ip: request.headers.get("CF-Connecting-IP") || "",
    name: clip(body.name, 80),
    email: clip(body.email, 120),
    phone: clip(body.phone, 20),
    brand: clip(body.brand, 100),
    collabType: clip(body.collabType, 50),
    social: clip(body.social, 200),
    message: clip(body.message, 1000)
  };

  if (!data.name || !data.email || !data.collabType || !data.message ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return json({ error: "Missing or invalid fields" }, 400);
  }
  if (!env.SHEET_URL) return json({ error: "Not configured" }, 500);

  try {
    await sendToSheet(env, data);
    return json({ ok: true }, 200);
  } catch {
    return json({ error: "Could not save" }, 502);
  }
}

function logVisit(request, env, ctx) {
  const cf = request.cf || {};
  const h = request.headers;
  const url = new URL(request.url);
  const ua = h.get("User-Agent") || "";
  const info = parseUA(ua);
  const ip = h.get("CF-Connecting-IP") || "";
  const data = {
    type: "visit",
    key: env.SHEET_KEY,
    time: new Date().toISOString(),
    ip,
    ipVersion: ip.includes(":") ? "IPv6" : "IPv4",
    country: cf.country || "",
    region: cf.region || "",
    city: cf.city || "",
    postalCode: cf.postalCode || "",
    latitude: cf.latitude || "",
    longitude: cf.longitude || "",
    timezone: cf.timezone || "",
    continent: cf.continent || "",
    isp: cf.asOrganization || "",
    asn: cf.asn || "",
    cfDataCenter: cf.colo || "",
    page: url.pathname,
    query: url.search,
    referrer: h.get("Referer") || "Direct",
    language: (h.get("Accept-Language") || "").split(",")[0],
    device: info.device,
    os: info.os,
    browser: info.browser,
    userAgent: ua,
    protocol: cf.httpProtocol || "",
    tls: cf.tlsVersion || ""
  };
  ctx.waitUntil(sendToSheet(env, data).catch(() => {}));
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === "/api/collab") {
      if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);
      return handleCollab(request, env);
    }

    const response = await env.ASSETS.fetch(request);
    const type = response.headers.get("content-type") || "";
    if (request.method === "GET" && type.includes("text/html") && env.SHEET_URL) {
      logVisit(request, env, ctx);
    }
    return response;
  }
};
