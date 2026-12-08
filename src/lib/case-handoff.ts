let active = false;

/** The case cover should appear in place, not play its own wipe. */
export function beginCaseHandoff() {
  active = true;
}

export function caseHandoffActive() {
  return active;
}

export function endCaseHandoff() {
  active = false;
}
