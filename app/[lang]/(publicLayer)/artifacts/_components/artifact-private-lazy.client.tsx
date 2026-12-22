"use client"
// @local — the owner's page of a private artifact is fetched only when it is drawn (step 8): the living checklist, its microphone and its door
// never ride with the page everybody reads. A dynamic import on the client side is a chunk of its own (core step 995-2).
import dynamic from "next/dynamic"

export const ArtifactPrivateLazy = dynamic(() => import("./artifact-private.client").then((m) => m.ArtifactPrivate))
