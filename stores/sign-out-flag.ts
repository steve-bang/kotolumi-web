let expected = false;

/** Marks that the app itself is about to sign the user out (logout, account deletion). */
export function expectSignOut(value = true) {
  expected = value;
}

/** True once per expected sign-out, so the auth watcher can tell it from a session expiry. */
export function consumeExpectedSignOut(): boolean {
  const was = expected;
  expected = false;
  return was;
}
