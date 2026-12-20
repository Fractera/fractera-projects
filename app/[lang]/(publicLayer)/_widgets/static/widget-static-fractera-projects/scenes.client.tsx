"use client"
// @local — the four steps of the landing and its morning review: the tool `phone-film` scenes, taken as they are; this file only feeds them
// this page's words (ru or en) and pictures (served from /public/film/). A scene starts when it comes before the eyes and takes its narrow
// layout by itself.
import { useMemo } from "react"
import FilmAnatomy, { type AnatomyScenario } from "@/_tools/phone-film/client/anatomy.client"
import FilmFork from "@/_tools/phone-film/client/fork.client"
import FilmPlan, { type PlanScenario } from "@/_tools/phone-film/client/plan.client"
import FilmReview, { type ReviewScenario } from "@/_tools/phone-film/client/review.client"
import FilmRouting, { type RoutingScenario } from "@/_tools/phone-film/client/routing.client"
import anatomyEn from "@/_tools/phone-film/scenarios/fractera-anatomy/anatomy.en.json"
import anatomyRu from "@/_tools/phone-film/scenarios/fractera-anatomy/anatomy.json"
import planEn from "@/_tools/phone-film/scenarios/fractera-plan/plan.en.json"
import planRu from "@/_tools/phone-film/scenarios/fractera-plan/plan.json"
import reviewEn from "@/_tools/phone-film/scenarios/fractera-review/review.en.json"
import reviewRu from "@/_tools/phone-film/scenarios/fractera-review/review.json"
import routingEn from "@/_tools/phone-film/scenarios/fractera-routing/routing.en.json"
import routingRu from "@/_tools/phone-film/scenarios/fractera-routing/routing.json"

/** A scenario names its pictures by file; here they are served from /public/film/<folder>/. */
function withPictures<T>(scenario: unknown, folder: string): T {
  return JSON.parse(JSON.stringify(scenario), (key, value) => ((key === "picture" || key === "backdrop") && typeof value === "string" && !value.startsWith("/") ? `/film/${folder}/${value}` : value)) as T
}

export function RoutingScene({ lang }: { lang: string }) {
  const scenario = useMemo(() => withPictures<RoutingScenario>(lang === "ru" ? routingRu : routingEn, "fractera-routing"), [lang])
  return <FilmRouting scenario={scenario} />
}

export function ForkScene({ lang }: { lang: string }) {
  const scenario = useMemo(() => withPictures<RoutingScenario>(lang === "ru" ? routingRu : routingEn, "fractera-routing"), [lang])
  return <FilmFork scenario={scenario} />
}

export function PlanScene({ lang }: { lang: string }) {
  return <FilmPlan scenario={(lang === "ru" ? planRu : planEn) as unknown as PlanScenario} />
}

export function AnatomyScene({ lang }: { lang: string }) {
  const scenario = useMemo(() => withPictures<AnatomyScenario>(lang === "ru" ? anatomyRu : anatomyEn, "fractera-anatomy"), [lang])
  return <FilmAnatomy scenario={scenario} />
}

export function ReviewScene({ lang }: { lang: string }) {
  return <FilmReview scenario={(lang === "ru" ? reviewRu : reviewEn) as unknown as ReviewScenario} />
}
