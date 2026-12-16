"use client"
// @local — the two islands of the landing's first screen (step 3): the film inside the phone and the swarm of notices behind the hero.
// Both are the core's tool `phone-film` taken as it is (never edited); this file only feeds it this page's pictures and places.
// Decorative and aria-hidden: the static page above them is finished without them.
import { useEffect, useMemo, useState } from "react"
import PhoneFilm, { FilmSwarm, type FilmScenario, type SwarmService, type SwarmSlot } from "@/_tools/phone-film/client/phone-film.client"
import { HERO_SLOTS } from "@/_tools/phone-film/types/swarm"
import hero from "@/_tools/phone-film/scenarios/fractera-hero/hero.json"
import services from "@/_tools/phone-film/scenarios/fractera-hero/services.json"
import heroEn from "@/_tools/phone-film/scenarios/fractera-hero/hero.en.json"
import servicesEn from "@/_tools/phone-film/scenarios/fractera-hero/services.en.json"

const PICTURES = "/film/fractera-hero/"

/** The scenario's pictures are file names beside it; on this page they are served from /public/film/fractera-hero/. */
function withPictures(scenario: unknown): FilmScenario {
  return JSON.parse(JSON.stringify(scenario), (key, value) => (key === "picture" && typeof value === "string" && !value.startsWith("/") ? PICTURES + value : value)) as FilmScenario
}

// The wide hero's places: the tool's own (HERO_SLOTS), but the near cards to the left of the phone stand to the right of the hero's text
// column — its buttons end near 48.6 % of the width from 1240 px up (Roma, Telegram 1904: nothing lies on the buttons). The far, blurred
// ones keep their places behind the words.
const COLUMN_RIGHT = 51.5
const WIDE_SLOTS: SwarmSlot[] = HERO_SLOTS.map((s) => {
  if (s.zone !== "R") return s
  return s.x < 60 ? { ...s, x: s.x + (COLUMN_RIGHT - 44.4) } : { ...s, x: s.x + 3.5 }
})

// A phone-width hero: fewer notices, faint, only behind the phone (Roma, Telegram 1751; the brief of step 3).
const PHONE_SLOTS: SwarmSlot[] = [
  { x: -6, y: 4, scale: 0.62, zone: "L" }, { x: 46, y: 16, scale: 0.6, zone: "L" }, { x: -10, y: 40, scale: 0.7, zone: "L" },
  { x: 44, y: 58, scale: 0.62, zone: "L" }, { x: 0, y: 76, scale: 0.66, zone: "L" },
]

export function HeroPhoneFilm({ lang }: { lang: string }) {
  const scenario = useMemo(() => withPictures(lang === "en" ? heroEn : hero), [lang])
  return <PhoneFilm scenario={scenario} frame={false} />
}

export function HeroSwarm({ lang }: { lang: string }) {
  // Nothing is drawn until the page is on the screen of a visitor who accepts motion: the static hero stands alone otherwise.
  const [slots, setSlots] = useState<SwarmSlot[] | null>(null)
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    const narrow = window.matchMedia("(max-width: 68rem)")
    const pick = () => setSlots(reduce.matches ? null : narrow.matches ? PHONE_SLOTS : WIDE_SLOTS)
    pick()
    reduce.addEventListener("change", pick)
    narrow.addEventListener("change", pick)
    return () => {
      reduce.removeEventListener("change", pick)
      narrow.removeEventListener("change", pick)
    }
  }, [])
  if (!slots) return null
  return <FilmSwarm services={(lang === "en" ? servicesEn : services) as unknown as SwarmService[]} slots={slots} />
}
