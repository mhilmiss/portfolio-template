let held = false;

/** True while the contact modal is open, so the home marquees stop in place. */
export function setMarqueesHeld(next: boolean) {
  held = next;
}

export function marqueesHeld() {
  return held;
}
