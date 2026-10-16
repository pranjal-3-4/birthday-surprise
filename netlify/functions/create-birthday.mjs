import { getStore } from "@netlify/blobs";

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
});

export default async (request) => {
  if (request.method !== "POST") return json({ error: "Use POST to create a birthday link." }, 405);

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 800_000) return json({ error: "That photo is too large. Please choose another." }, 413);

  try {
    const { sender, name, photo } = await request.json();
    if (typeof sender !== "string" || !sender.trim() || sender.length > 48) {
      return json({ error: "Please enter your name (48 characters or fewer)." }, 400);
    }
    if (typeof name !== "string" || !name.trim() || name.length > 48) {
      return json({ error: "Please enter their name (48 characters or fewer)." }, 400);
    }
    if (typeof photo !== "string" || !/^data:image\/(jpeg|png|webp);base64,/i.test(photo) || photo.length > 700_000) {
      return json({ error: "Please choose a valid photo under 500 KB after compression." }, 400);
    }

    const id = crypto.randomUUID();
    const surprise = { sender: sender.trim(), name: name.trim(), photo, createdAt: new Date().toISOString() };
    await getStore("birthday-surprises").set(id, JSON.stringify(surprise));
    return json({ id });
  } catch {
    return json({ error: "The surprise could not be saved. Please try again." }, 500);
  }
};
