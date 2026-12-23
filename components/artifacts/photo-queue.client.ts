"use client"
// @local — the photos of a living checklist that wait for the network, in the device's own database (step 8, part 2): a photo taken by the phone's
// picker is often nowhere else, so a screen closed in a shop with no signal must not lose it. Bytes, not blobs — an older WebKit loses those.
// A device that keeps nothing (a private window) answers false, and the screen then asks not to close it.

export type Waiting = { id: string; artifact: string; part: string; line: string; type: string; bytes: ArrayBuffer; at: number }
const STORE = "waits"

async function run<T>(mode: IDBTransactionMode, work: (s: IDBObjectStore) => IDBRequest<T>): Promise<{ value: T } | null> {
  try {
    const db = await new Promise<IDBDatabase>((ok, no) => {
      const r = indexedDB.open("fractera-photos", 1)
      r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: "id" })
      r.onsuccess = () => ok(r.result)
      r.onerror = () => no(r.error)
    })
    try {
      return await new Promise((ok, no) => {
        const t = db.transaction(STORE, mode)
        const q = work(t.objectStore(STORE))
        t.oncomplete = () => ok({ value: q.result })
        t.onerror = () => no(t.error)
        t.onabort = () => no(t.error)
      })
    } finally { db.close() }
  } catch { return null }
}

export const keepWaiting = async (row: Waiting) => (await run("readwrite", (s) => s.put(row))) !== null
export const forgetWaiting = (id: string) => run("readwrite", (s) => s.delete(id))
export const waitingOf = async (artifact: string): Promise<Waiting[]> =>
  ((await run<Waiting[]>("readonly", (s) => s.getAll()))?.value ?? []).filter((r) => r.artifact === artifact).sort((a, b) => a.at - b.at)
