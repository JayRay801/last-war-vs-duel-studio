import { getStore } from "@netlify/blobs";
import { timingSafeEqual } from "node:crypto";

const STORE_NAME = "last-war-vs-playbook";
const BLOB_KEY = "active-playbook";

const BASE_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store",
};

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: BASE_HEADERS,
  });
}

function getEditorPin() {
  const fromNetlify =
    typeof globalThis.Netlify?.env?.get === "function"
      ? globalThis.Netlify.env.get("EDITOR_PIN")
      : undefined;
  return String(fromNetlify ?? process.env.EDITOR_PIN ?? "").trim();
}

function verifyPin(provided, expected) {
  const a = Buffer.from(String(provided ?? ""), "utf8");
  const b = Buffer.from(String(expected ?? ""), "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}

export default async (req) => {
  const editorPin = getEditorPin();
  const pinRequired = Boolean(editorPin);

  let store;
  try {
    store = getStore({ name: STORE_NAME, consistency: "strong" });
  } catch (err) {
    console.error("Failed to initialize Netlify Blobs store:", err);
    return jsonResponse(
      { ok: false, error: "Storage service unavailable." },
      500,
    );
  }

  if (req.method === "GET") {
    try {
      const saved = await store.get(BLOB_KEY, { type: "json" });
      return jsonResponse({
        ok: true,
        pinRequired,
        data: saved ?? null,
      });
    } catch (err) {
      console.error("Failed to read playbook from Netlify Blobs:", err);
      return jsonResponse(
        { ok: false, error: "Failed to load saved playbook." },
        500,
      );
    }
  }

  if (req.method === "POST") {
    if (pinRequired) {
      const providedPin = req.headers.get("x-editor-pin") ?? "";
      if (!verifyPin(providedPin, editorPin)) {
        return jsonResponse(
          {
            ok: false,
            error: "Invalid or missing editor PIN.",
            pinRequired: true,
          },
          401,
        );
      }
    }

    let payload;
    try {
      payload = await req.json();
    } catch {
      return jsonResponse(
        { ok: false, error: "Invalid JSON request body." },
        400,
      );
    }

    if (
      !payload ||
      typeof payload !== "object" ||
      !payload.days ||
      typeof payload.days !== "object" ||
      !payload.days.day1 ||
      typeof payload.days.day1 !== "object"
    ) {
      return jsonResponse(
        {
          ok: false,
          error: "Invalid playbook payload: days.day1 is required.",
        },
        400,
      );
    }

    const updatedAt = new Date().toISOString();
    const record = {
      allianceTag:
        typeof payload.allianceTag === "string" && payload.allianceTag.trim()
          ? payload.allianceTag.trim()
          : "[ALLY]",
      seriesLabel:
        typeof payload.seriesLabel === "string" && payload.seriesLabel.trim()
          ? payload.seriesLabel.trim()
          : "VS ALLIANCE DUEL",
      aspectRatio: ["4:5", "1:1", "16:9"].includes(payload.aspectRatio)
        ? payload.aspectRatio
        : "4:5",
      days: payload.days,
      updatedAt,
    };

    try {
      await store.setJSON(BLOB_KEY, record);
      return jsonResponse({ ok: true, updatedAt });
    } catch (err) {
      console.error("Failed to save playbook to Netlify Blobs:", err);
      return jsonResponse(
        { ok: false, error: "Failed to persist playbook." },
        500,
      );
    }
  }

  return jsonResponse({ ok: false, error: "Method not allowed." }, 405);
};
