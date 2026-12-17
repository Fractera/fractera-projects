"use client"
// @local — the live timeline of the tool `phone-film` (FilmPlan), taken as it is: the balls, the needle, the reminder that surfaces by itself.
import FilmPlan, { type PlanScenario } from "@/_tools/phone-film/client/plan.client"
import planRu from "@/_tools/phone-film/scenarios/fractera-plan/plan.json"

export function GeochronPlan() {
  return <FilmPlan scenario={planRu as unknown as PlanScenario} />
}
