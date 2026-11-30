import { describe, it, expect } from 'vitest'
import { FirebaseError } from 'firebase/app'
import { FirestoreError } from 'firebase/firestore'
import { isFrozenError } from '../../src/lib/frozen'

describe('isFrozenError', () => {
  it('is true for a Firestore permission-denied error', () => {
    expect(isFrozenError(new FirestoreError('permission-denied', 'denied'))).toBe(true)
  })
  it('is false for other Firestore errors', () => {
    expect(isFrozenError(new FirestoreError('unavailable', 'offline'))).toBe(false)
  })
  it('is false for non-Firebase errors', () => {
    expect(isFrozenError(new Error('x'))).toBe(false)
    expect(isFrozenError(new FirebaseError('auth/network-request-failed', 'x'))).toBe(false)
  })
})
