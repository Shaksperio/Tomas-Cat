interface Env {
  WORLD_DB: D1Database;
  ALLOWED_ORIGIN: string;
}

const WORLD_ID = "tomas-shared-world";
const json = (body: unknown, status = 200, origin = "", allowed = "") =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": origin === allowed ? allowed : "null",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin",
    },
  });

function peacefulGoal(goal: unknown): string {
  const allowed = new Set([
    "socialize", "help_community", "learn_skill", "cultivate_garden",
    "care_for_forest", "trade_fairly", "explore", "create_art",
    "organize_event", "rest", "mediate_disagreement",
  ]);
  return typeof goal === "string" && allowed.has(goal) ? goal : "help_community";
}

async function advanceWorld(db: D1Database): Promise<void> {
  const current = await db.prepare(
    "SELECT tick FROM world_state WHERE world_id = ? AND status = 'running'"
  ).bind(WORLD_ID).first<{tick:number}>();
  if (!current) return;
  const nextTick = current.tick + 1;

  // Atualização previsível e limitada: necessidades e objetivos pacíficos.
  // A IA generativa só será conectada depois que o validador autoritativo
  // e os testes de governança estiverem integrados.
  const residents = await db.prepare(
    "SELECT id, needs_json, current_goal FROM residents WHERE world_id = ? AND status = 'active' ORDER BY id"
  ).bind(WORLD_ID).all<{id:string;needs_json:string;current_goal:string}>();

  const statements: D1PreparedStatement[] = [
    db.prepare("UPDATE world_state SET tick = ?, updated_at = CURRENT_TIMESTAMP WHERE world_id = ?")
      .bind(nextTick, WORLD_ID),
  ];

  for (const resident of residents.results) {
    let needs: Record<string, number> = {};
    try { needs = JSON.parse(resident.needs_json) as Record<string,number>; } catch { needs = {}; }
    const social = Math.max(0, Math.min(100, (needs.social ?? 20) + 1));
    const curiosity = Math.max(0, Math.min(100, (needs.curiosity ?? 40) + 1));
    const morale = Math.max(0, Math.min(100, needs.morale ?? 75));
    const goal = peacefulGoal(resident.current_goal);
    statements.push(
      db.prepare("UPDATE residents SET needs_json = ?, current_goal = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND world_id = ?")
        .bind(JSON.stringify({social, curiosity, morale}), goal, resident.id, WORLD_ID),
    );
  }

  statements.push(
    db.prepare("INSERT INTO world_events(id,world_id,tick,event_type,payload_json) VALUES(?,?,?,?,?)")
      .bind("tick-" + nextTick, WORLD_ID, nextTick, "world_tick", JSON.stringify({residents: residents.results.length})),
    db.prepare("INSERT INTO governance_audit(id,world_id,tick,actor_id,action,decision,reason) VALUES(?,?,?,?,?,?,?)")
      .bind("audit-tick-" + nextTick, WORLD_ID, nextTick, "world-runtime", "advance_tick", "approved", "Tick determinístico; nenhuma ação externa ou violenta permitida."),
  );
  await db.batch(statements);
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get("Origin") ?? "";
    const allowed = env.ALLOWED_ORIGIN;
    if (request.method === "OPTIONS") return new Response(null, {status:204,headers:{
      "Access-Control-Allow-Origin": origin === allowed ? allowed : "null",
      "Access-Control-Allow-Methods":"GET, OPTIONS",
      "Access-Control-Allow-Headers":"Content-Type",
      "Access-Control-Max-Age":"86400",
      "Vary":"Origin",
    }});
    if (origin !== allowed) return json({error:"Origem não autorizada."},403,origin,allowed);
    const url = new URL(request.url);
    if (request.method !== "GET") return json({error:"Método não permitido."},405,origin,allowed);
    if (url.pathname === "/health") return json({ok:true,service:"tomas-world-runtime",mode:"safe-bootstrap"},200,origin,allowed);
    if (url.pathname === "/v1/world/state") {
      const world = await env.WORLD_DB.prepare(
        "SELECT world_id, tick, updated_at, status FROM world_state WHERE world_id = ?"
      ).bind(WORLD_ID).first();
      const residents = await env.WORLD_DB.prepare(
        "SELECT id, display_name, profession, needs_json, current_goal, status FROM residents WHERE world_id = ? ORDER BY id"
      ).bind(WORLD_ID).all();
      const relationships = await env.WORLD_DB.prepare(
        "SELECT from_resident_id, to_resident_id, trust, affinity, interactions FROM relationships WHERE world_id = ?"
      ).bind(WORLD_ID).all();
      return json({world,residents:residents.results,relationships:relationships.results},200,origin,allowed);
    }
    return json({error:"Rota não encontrada."},404,origin,allowed);
  },
  async scheduled(_event: ScheduledController, env: Env, ctx: ExecutionContext) {
    ctx.waitUntil(advanceWorld(env.WORLD_DB));
  },
};
