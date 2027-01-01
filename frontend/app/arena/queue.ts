// Decides which match is on screen. No React or Motion in here, so it can be tested.

/** The shortest time a result stays up before the next match starts. */
export const RESULT_HOLD_MS = 1200;

export type FightPlayer<T> = {
  /** Puts a match on screen. Returns true if it is already at its result. */
  show(match: T): boolean;
  /** Jumps the match on screen to its result. */
  cut(): void;
};

/** Only the newest match waits for a fight; older ones are reported unplayed. */
export function createMatchQueue<T>(
  fight: FightPlayer<T>,
  onResult: (match: T) => void,
) {
  let waiting: T | undefined;
  // The match whose result has not been reported yet
  let pending: T | undefined;
  let holding: ReturnType<typeof setTimeout> | undefined;

  function finish() {
    if (pending === undefined) return;
    const match = pending;
    pending = undefined;
    onResult(match);
    holding = setTimeout(() => {
      holding = undefined;
      next();
    }, RESULT_HOLD_MS);
  }

  function next() {
    if (waiting === undefined) return;
    const match = waiting;
    waiting = undefined;
    pending = match;
    if (fight.show(match)) finish();
  }

  function cut() {
    if (pending === undefined) return;
    fight.cut();
    finish();
  }

  return {
    arrive(match: T) {
      // Overtaken before its turn. Anything on screen was reported already.
      if (waiting !== undefined) onResult(waiting);
      waiting = match;
      if (pending !== undefined) cut();
      else if (holding === undefined) next();
    },
    cut,
    /** Call when the fight reaches its result; repeat calls are ignored. */
    finish,
    dispose: () => clearTimeout(holding),
  };
}
