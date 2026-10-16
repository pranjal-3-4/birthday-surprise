import { getStore } from "@netlify/blobs";

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
});

export default async (request) => {
  if (request.method !== "GET") return json({ error: "Use GET to open a birthday link." }, 405);
  const id = new URL(request.url).searchParams.get("id") || "";
  if (!/^[0-9a-f-]{36}$/i.test(id)) return json({ error: "This birthday link is incomplete." }, 400);

  try {
    const saved = await getStore("birthday-surprises").get(id);
    if (!saved) return json({ error: "This birthday surprise could not be found. Ask the sender for a fresh link." }, 404);
    return json(JSON.parse(saved));
  } catch {
    return json({ error: "The birthday surprise could not be loaded. Please try again." }, 500);
  }
};
