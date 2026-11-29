// GM Table reference: creatures, NPCs, rules, conditions, items, abilities and quest scripts, for staff only.
// The data (reference.json) is generated from the design docs by presentation/tools/gm/build_gm_reference.py
// and ships inside this function, so quest secrets and monster stats never sit in public site files.
import { admin, caller, fail, json, serve } from "../_shared/ctx.ts";
import reference from "./reference.json" with { type: "json" };

serve(async (req) => {
  const db = admin();
  const who = await caller(req, db);
  if (!who.isStaff) fail(403, "The GM reference is for Guild staff.");
  return json(reference);
});
