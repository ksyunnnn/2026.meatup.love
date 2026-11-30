import { readFileSync } from 'node:fs'
import {
  initializeTestEnvironment,
  assertSucceeds,
  assertFails,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing'
import {
  doc,
  getDoc,
  getDocs,
  collection,
  setDoc,
  updateDoc,
  deleteDoc,
  type Firestore,
} from 'firebase/firestore'
import { beforeAll, afterAll, beforeEach, describe, it } from 'vitest'

// FROZEN 2026-11-30 (issue #19): from the app nobody — guest or admin — may
// create, update or delete. Reads are unchanged from the pre-freeze rules.

let testEnv: RulesTestEnvironment

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: 'demo-meatup',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  })
})
afterAll(async () => {
  await testEnv.cleanup()
})

// One seeded doc per collection, written with rules disabled.
const SEED: Record<string, Record<string, unknown>> = {
  'admins/admin1': {},
  'attendees/u1': { edition: '2026', status: 'approved', name: 'A', ticketNo: 'X' },
  'invites/tok1': { edition: '2026', issuedBy: 'admin1' },
  'shares/u1': { name: 'A', ticketNo: 'X', edition: '2026' },
  'stats/2026': { total: 1 },
  'connections/u1__u2': { a: 'u1', b: 'u2', by: 'u1', edition: '2026' },
  'specials/u1': { bonusPoints: 3, public: true },
  'control/2026': { game: 'closed' },
  'results/2026': { ranking: [] },
  'staff/2026': { uids: ['u1'] },
}
const COLLECTIONS = Object.keys(SEED).map((p) => p.split('/')[0])

beforeEach(async () => {
  await testEnv.clearFirestore()
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    for (const [path, data] of Object.entries(SEED)) {
      await setDoc(doc(ctx.firestore(), path), data)
    }
  })
})

const guest = () => testEnv.authenticatedContext('u1').firestore()
const admin = () => testEnv.authenticatedContext('admin1').firestore()
const anon = () => testEnv.unauthenticatedContext().firestore()

async function assertNoWrites(db: Firestore) {
  for (const path of Object.keys(SEED)) {
    const [col] = path.split('/')
    await assertFails(setDoc(doc(db, `${col}/new_doc`), { x: 1 }))
    await assertFails(updateDoc(doc(db, path), { x: 1 }))
    await assertFails(deleteDoc(doc(db, path)))
  }
}

describe('writes are frozen', () => {
  it('a guest cannot create, update or delete anything', async () => {
    await assertNoWrites(guest())
  })
  it('an admin cannot create, update or delete anything', async () => {
    await assertNoWrites(admin())
  })
  it('an unauthenticated user cannot create, update or delete anything', async () => {
    await assertNoWrites(anon())
  })
})

describe('reads are unchanged', () => {
  it('attendees: owner and admin may read; others may not', async () => {
    await assertSucceeds(getDoc(doc(guest(), 'attendees/u1')))
    await assertSucceeds(getDoc(doc(admin(), 'attendees/u1')))
    const other = testEnv.authenticatedContext('other').firestore()
    await assertFails(getDoc(doc(other, 'attendees/u1')))
    await assertFails(getDoc(doc(anon(), 'attendees/u1')))
  })

  it('an admin may list all attendees; a guest may not', async () => {
    await assertSucceeds(getDocs(collection(admin(), 'attendees')))
    await assertFails(getDocs(collection(guest(), 'attendees')))
  })

  it('invites: signed-in users may read; anonymous may not', async () => {
    await assertSucceeds(getDoc(doc(guest(), 'invites/tok1')))
    await assertFails(getDoc(doc(anon(), 'invites/tok1')))
  })

  it('specials: signed-in users may get and list; anonymous may not', async () => {
    await assertSucceeds(getDoc(doc(guest(), 'specials/u1')))
    await assertSucceeds(getDocs(collection(guest(), 'specials')))
    await assertFails(getDoc(doc(anon(), 'specials/u1')))
  })

  it('public collections are world-readable', async () => {
    for (const path of ['shares/u1', 'stats/2026', 'connections/u1__u2', 'control/2026', 'results/2026', 'staff/2026']) {
      await assertSucceeds(getDoc(doc(anon(), path)))
    }
    await assertSucceeds(getDocs(collection(anon(), 'connections')))
  })

  it('admins: any signed-in user may get; only an admin may list', async () => {
    await assertSucceeds(getDoc(doc(guest(), 'admins/admin1')))
    await assertFails(getDoc(doc(anon(), 'admins/admin1')))
    await assertFails(getDocs(collection(guest(), 'admins')))
    await assertSucceeds(getDocs(collection(admin(), 'admins')))
  })

  it('covers every collection in the rules', () => {
    if (new Set(COLLECTIONS).size !== 10) throw new Error('seed does not cover all collections')
  })
})
