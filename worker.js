// Nuclear Family Backend Worker
// Version: v6.2-step1
//
// Cloudflare bindings expected:
// - DB: D1 database
// - STEWARD_TOKEN: Worker secret

const SERVICE_NAME = "nuclear-family-backend";

const POINTS_BY_POSITION = {
  1: 25,
  2: 18,
  3: 15,
  4: 12,
  5: 10,
  6: 8,
  7: 6,
  8: 4,
  9: 2,
  10: 1
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return corsResponse(null, 204);
    }

    if (request.method === "GET" && url.pathname === "/health") {
      return jsonResponse({
        ok: true,
        service: SERVICE_NAME,
        version: "v6.2-step2-christmas"
      });
    }

    if (request.method === "POST" && url.pathname === "/ingest-race") {
      return handleIngestRace(request, env);
    }

    if (url.pathname === "/christmas-2026/races" && request.method === "GET") {
      return handleChristmasRacesGet(env);
    }
    if (url.pathname === "/christmas-2026/races" && request.method === "POST") {
      return handleChristmasRacePost(request, env);
    }
    if (request.method === "GET" && url.pathname === "/standings") {
      return handleStandings(env);
    }

    return jsonResponse({ ok: false, error: "Not found" }, 404);
  }
};


/* Isolated Christmas dataset. Reads are public; writes use STEWARD_TOKEN. */
async function handleChristmasRacesGet(env) {
  try {
    const raceRows = await env.DB.prepare(
      `SELECT race_id, url, track, laps, captured_at, winner, fastest_lap
       FROM christmas_2026_races ORDER BY captured_at ASC, race_id ASC`
    ).all();
    const resultRows = await env.DB.prepare(
      `SELECT race_id, driver_id, driver_name, position, total_time, best_lap, racing_skill
       FROM christmas_2026_results ORDER BY race_id ASC, position ASC`
    ).all();
    const grouped = new Map();
    for (const row of resultRows.results || []) {
      if (!grouped.has(row.race_id)) grouped.set(row.race_id, []);
      grouped.get(row.race_id).push({
        id: row.driver_id ? Number(row.driver_id) || 0 : 0,
        name: row.driver_name,
        position: Number(row.position),
        totalTime: Number(row.total_time),
        bestLap: Number(row.best_lap),
        racing_skill: row.racing_skill === null ? null : Number(row.racing_skill)
      });
    }
    const races = (raceRows.results || []).map((row) => ({
      race_id: row.race_id, url: row.url || "", class_key: "combined",
      class_name: "Christmas 2026 Tournament", track: row.track || "",
      laps: Number(row.laps) || 0, captured_at: row.captured_at,
      winner: row.winner || "", fastest_lap: Number(row.fastest_lap),
      results: grouped.get(row.race_id) || []
    }));
    return jsonResponse({ ok: true, races, count: races.length });
  } catch (error) {
    return jsonResponse({ ok: false, error: "Christmas tournament read failed",
      detail: String(error && error.message ? error.message : error) }, 500);
  }
}

async function handleChristmasRacePost(request, env) {
  const authError = validateAuthorization(request, env);
  if (authError) return authError;
  let payload;
  try { payload = await request.json(); }
  catch (error) { return jsonResponse({ ok: false, error: "Invalid JSON body" }, 400); }
  const validationError = validateChristmasRacePayload(payload);
  if (validationError) return validationError;

  const raceId = String(payload.race_id);
  const incoming = payload.results.map((result) => ({
    driverKey: result.id ? "id:" + String(result.id) : "name:" + String(result.name).trim().toLocaleLowerCase(),
    driverId: result.id ? String(result.id) : null,
    name: String(result.name).trim(), position: Number(result.position),
    totalTime: Number(result.totalTime), bestLap: Number(result.bestLap),
    skill: result.racing_skill === null || result.racing_skill === undefined || result.racing_skill === ""
      ? null : Number(result.racing_skill)
  }));

  try {
    const existing = await env.DB.prepare(
      "SELECT race_id, track, laps, winner, fastest_lap FROM christmas_2026_races WHERE race_id = ?"
    ).bind(raceId).first();

    if (existing) {
      const oldRows = await env.DB.prepare(
        "SELECT driver_id, driver_name, position, total_time, best_lap FROM christmas_2026_results WHERE race_id = ?"
      ).bind(raceId).all();
      const oldByKey = new Map((oldRows.results || []).map((row) => [
        row.driver_id ? "id:" + String(row.driver_id) : "name:" + String(row.driver_name).trim().toLocaleLowerCase(), row
      ]));
      const sameRace = String(existing.track || "") === String(payload.track || "") &&
        Number(existing.laps) === Number(payload.laps) &&
        String(existing.winner || "") === String(payload.winner || "") &&
        Math.abs(Number(existing.fastest_lap) - Number(payload.fastest_lap)) < 0.0005 &&
        oldByKey.size === incoming.length &&
        incoming.every((row) => {
          const old = oldByKey.get(row.driverKey);
          return old && Number(old.position) === row.position &&
            Math.abs(Number(old.total_time) - row.totalTime) < 0.0005 &&
            Math.abs(Number(old.best_lap) - row.bestLap) < 0.0005;
        });
      if (!sameRace) return jsonResponse({
        ok: false, duplicate: true,
        error: "Race ID already exists with different classified results; existing record was left unchanged.",
        race_id: raceId
      }, 409);

      const updates = incoming.filter((row) => row.skill !== null).map((row) =>
        env.DB.prepare(
          "UPDATE christmas_2026_results SET racing_skill = ? WHERE race_id = ? AND ((driver_id IS NOT NULL AND driver_id = ?) OR (driver_id IS NULL AND lower(driver_name) = ?))"
        ).bind(row.skill, raceId, row.driverId, row.name.toLocaleLowerCase())
      );
      if (updates.length) await env.DB.batch(updates);
      return jsonResponse({ ok: true, race_id: raceId, results: incoming.length, duplicate: true, updated: true });
    }

    const capturedAt = new Date(String(payload.captured_at)).toISOString();
    const statements = [env.DB.prepare(
      "INSERT INTO christmas_2026_races (race_id, url, track, laps, captured_at, winner, fastest_lap, received_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
    ).bind(raceId, String(payload.url || ""), String(payload.track || ""), Number(payload.laps),
      capturedAt, String(payload.winner || ""), Number(payload.fastest_lap), new Date().toISOString())];
    for (const row of incoming) statements.push(env.DB.prepare(
      "INSERT INTO christmas_2026_results (race_id, driver_id, driver_name, position, total_time, best_lap, racing_skill) VALUES (?, ?, ?, ?, ?, ?, ?)"
    ).bind(raceId, row.driverId, row.name, row.position, row.totalTime, row.bestLap, row.skill));
    await env.DB.batch(statements);
    return jsonResponse({ ok: true, race_id: raceId, results: incoming.length, created: true });
  } catch (error) {
    return jsonResponse({ ok: false, error: "Christmas tournament write failed",
      detail: String(error && error.message ? error.message : error) }, 500);
  }
}

function validateChristmasRacePayload(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload))
    return jsonResponse({ ok: false, error: "Payload must be an object" }, 400);
  if (!/^\d{1,20}$/.test(String(payload.race_id || "")))
    return jsonResponse({ ok: false, error: "race_id must be numeric" }, 400);
  if (!Array.isArray(payload.results) || payload.results.length < 1 || payload.results.length > 100)
    return jsonResponse({ ok: false, error: "results must contain 1 to 100 drivers" }, 400);
  if (!payload.captured_at || !Number.isFinite(Date.parse(payload.captured_at)))
    return jsonResponse({ ok: false, error: "captured_at must be a valid date" }, 400);
  if (!Number.isInteger(Number(payload.laps)) || Number(payload.laps) < 1 || Number(payload.laps) > 100)
    return jsonResponse({ ok: false, error: "laps must be between 1 and 100" }, 400);
  if (typeof payload.track !== "string" || payload.track.length > 100)
    return jsonResponse({ ok: false, error: "track must be a string of at most 100 characters" }, 400);
  if (!Number.isFinite(Number(payload.fastest_lap)) || Number(payload.fastest_lap) <= 0)
    return jsonResponse({ ok: false, error: "fastest_lap must be positive" }, 400);
  const positions = new Set(), drivers = new Set();
  for (const row of payload.results) {
    const id = String(row && row.id || ""), name = String(row && row.name || "").trim();
    const position = Number(row && row.position), totalTime = Number(row && row.totalTime), bestLap = Number(row && row.bestLap);
    const skill = row && row.racing_skill;
    if (!name || name.length > 80) return jsonResponse({ ok: false, error: "Every driver needs a name of at most 80 characters" }, 400);
    if (id && !/^\d{1,20}$/.test(id)) return jsonResponse({ ok: false, error: "Driver IDs must be numeric" }, 400);
    if (!Number.isInteger(position) || position < 1 || position > 100 || positions.has(position))
      return jsonResponse({ ok: false, error: "Driver positions must be unique integers from 1 to 100" }, 400);
    if (!Number.isFinite(totalTime) || totalTime <= 0 || !Number.isFinite(bestLap) || bestLap <= 0 || bestLap > totalTime)
      return jsonResponse({ ok: false, error: "Invalid driver race or lap time" }, 400);
    if (skill !== null && skill !== undefined && skill !== "" && (!Number.isFinite(Number(skill)) || Number(skill) < 0))
      return jsonResponse({ ok: false, error: "Invalid racing skill value" }, 400);
    const key = id ? "id:" + id : "name:" + name.toLocaleLowerCase();
    if (drivers.has(key)) return jsonResponse({ ok: false, error: "Duplicate driver in race results" }, 400);
    drivers.add(key); positions.add(position);
  }
  return null;
}

async function handleIngestRace(request, env) {
  const authError = validateAuthorization(request, env);
  if (authError) return authError;

  let payload;
  try {
    payload = await request.json();
  } catch (error) {
    return jsonResponse({ ok: false, error: "Invalid JSON body" }, 400);
  }

  const validationError = validateRacePayload(payload);
  if (validationError) return validationError;

  const raceId = String(payload.race_id).trim();

  const existing = await env.DB
    .prepare("SELECT race_id FROM races WHERE race_id = ?")
    .bind(raceId)
    .first();

  if (existing) {
    return jsonResponse({
      ok: false,
      error: "Duplicate race_id",
      race_id: raceId
    }, 409);
  }

  const receivedAt = new Date().toISOString();

  await env.DB
    .prepare("INSERT INTO races (race_id, scraped_at, received_at) VALUES (?, ?, ?)")
    .bind(raceId, payload.scraped_at, receivedAt)
    .run();

  for (const result of payload.results) {
    const position = normalizePosition(result.position);
    const points = POINTS_BY_POSITION[position] || 0;

    await env.DB
      .prepare(
        "INSERT INTO race_results (race_id, position, driver_name, race_time, points) VALUES (?, ?, ?, ?, ?)"
      )
      .bind(
        raceId,
        position,
        String(result.name || "").trim(),
        result.time ? String(result.time).trim() : null,
        points
      )
      .run();
  }

  return jsonResponse({
    ok: true,
    message: "Race ingested",
    race_id: raceId,
    results: payload.results.length
  });
}

async function handleStandings(env) {
  const rows = await env.DB
    .prepare(
      `
      SELECT
        driver_name,
        SUM(points) AS points,
        COUNT(*) AS races,
        SUM(CASE WHEN position = 1 THEN 1 ELSE 0 END) AS wins,
        SUM(CASE WHEN position <= 3 THEN 1 ELSE 0 END) AS podiums
      FROM race_results
      GROUP BY driver_name
      ORDER BY points DESC, wins DESC, podiums DESC, driver_name ASC
      `
    )
    .all();

  return jsonResponse({
    ok: true,
    standings: rows.results || []
  });
}

function validateAuthorization(request, env) {
  if (!env.STEWARD_TOKEN) {
    return jsonResponse({
      ok: false,
      error: "Server missing STEWARD_TOKEN secret"
    }, 500);
  }

  const authHeader = request.headers.get("Authorization") || "";
  const expected = "Bearer " + env.STEWARD_TOKEN;

  if (authHeader !== expected) {
    return jsonResponse({ ok: false, error: "Unauthorized" }, 401);
  }

  return null;
}

function validateRacePayload(payload) {
  if (!payload || typeof payload !== "object") {
    return jsonResponse({ ok: false, error: "Payload must be an object" }, 400);
  }

  if (!payload.race_id) {
    return jsonResponse({ ok: false, error: "Missing race_id" }, 400);
  }

  if (!payload.scraped_at) {
    return jsonResponse({ ok: false, error: "Missing scraped_at" }, 400);
  }

  if (!Array.isArray(payload.results)) {
    return jsonResponse({ ok: false, error: "results must be an array" }, 400);
  }

  if (payload.results.length === 0) {
    return jsonResponse({ ok: false, error: "results cannot be empty" }, 400);
  }

  for (const result of payload.results) {
    const position = normalizePosition(result.position);

    if (!position || position < 1) {
      return jsonResponse({ ok: false, error: "Invalid result position" }, 400);
    }

    if (!result.name || !String(result.name).trim()) {
      return jsonResponse({ ok: false, error: "Missing driver name" }, 400);
    }
  }

  return null;
}

function normalizePosition(value) {
  if (typeof value === "number") return value;

  const text = String(value || "").trim();
  const match = text.match(/\d+/);

  if (!match) return 0;

  return Number(match[0]);
}

function jsonResponse(data, status = 200) {
  return corsResponse(JSON.stringify(data, null, 2), status, {
    "Content-Type": "application/json"
  });
}

function corsResponse(body, status = 200, extraHeaders = {}) {
  return new Response(body, {
    status,
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      ...extraHeaders
    }
  });
}
