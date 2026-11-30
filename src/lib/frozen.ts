// Data freeze (issue #19): since PR #20, firestore.rules deny every write from
// the app, so a save fails with `permission-denied`. These helpers turn that
// one case into a plain on-screen message; other errors keep their handling.
import { FirebaseError } from 'firebase/app'

export const FROZEN_MESSAGE = 'データは凍結されているため、保存できません。'

export function isFrozenError(err: unknown): boolean {
  return err instanceof FirebaseError && err.code === 'permission-denied'
}

// For handlers that otherwise only log the error.
export function alertIfFrozen(err: unknown): void {
  if (isFrozenError(err)) window.alert(FROZEN_MESSAGE)
}
