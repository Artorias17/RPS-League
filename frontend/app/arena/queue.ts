// Decides which match is on screen. A fight is never dropped halfway: when a new
// match arrives, the current one jumps to its result and holds it for a moment.
import { RESULT_HOLD_MS } from "~/constants/arena";

export type Screen<T> = {
  /** Returns true if the match is shown already at its result */
  show(match: T): boolean;
  skipToResult(): void;
  /** The hold is over and no match is waiting */
  rest(): void;
};

export function createMatchQueue<T>(
  screen: Screen<T>,
  onResult: (match: T) => void,
) {
  /** On screen, result not shown yet */
  let fighting: T | undefined;
  let upNext: T | undefined;
  let holdTimer: ReturnType<typeof setTimeout> | undefined;

  function startNext() {
    if (upNext === undefined) return;
    fighting = upNext;
    upNext = undefined;
    if (screen.show(fighting)) resultShown();
  }

  /** Safe to call on every frame: only the first call per fight counts */
  function resultShown() {
    if (fighting === undefined) return;
    onResult(fighting);
    fighting = undefined;
    holdTimer = setTimeout(() => {
      holdTimer = undefined;
      if (upNext === undefined) screen.rest();
      else startNext();
    }, RESULT_HOLD_MS);
  }

  function skipToResult() {
    if (fighting === undefined) return;
    screen.skipToResult();
    resultShown();
  }

  function add(match: T) {
    // Only the newest waits. The one it replaces is reported without a fight
    if (upNext !== undefined) onResult(upNext);
    upNext = match;

    if (fighting !== undefined) skipToResult();
    else if (holdTimer === undefined) startNext();
  }

  const stop = () => clearTimeout(holdTimer);

  return { add, resultShown, skipToResult, stop };
}
