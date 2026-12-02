import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { initialState, transition, type Action, type State } from "./model";
import {
  parseState,
  readState,
  saveState,
  serializeState,
  STORAGE_KEY,
  type StoragePort,
} from "./storage";
function browserStorage(): StoragePort | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
function useStore() {
  const [loaded] = useState(() => readState(browserStorage()));
  const [state, setState] = useState(loaded.state);
  const [issue, setIssue] = useState(loaded.issue);
  const [error, setError] = useState("");
  const blocked = useRef(loaded.blocked);
  const lastSaved = useRef(loaded.savedRaw);
  const latest = useRef(state);
  async function commit(update: () => State, replace = false) {
    function apply(storage: StoragePort | null) {
      let next: State;
      let raw: string;
      try {
        next = update();
        raw = serializeState(next);
      } catch (e) {
        setError(
          e instanceof Error && e.name !== "ZodError"
            ? e.message
            : "Sprawdź poprawność i długość wprowadzonych danych.",
        );
        return false;
      }

      if (!blocked.current || replace) {
        try {
          saveState(storage, raw, lastSaved.current);
          lastSaved.current = raw;
          blocked.current = false;
          setIssue("");
        } catch (e) {
          setIssue((e as Error).message);
        }
      }
      latest.current = next;
      setState(next);
      setError("");
      return true;
    }

    const storage = browserStorage();
    const locks = navigator.locks;
    if (!storage || !locks) return apply(null);
    return locks.request(STORAGE_KEY, () => apply(storage)).catch(() => apply(null));
  }
  useEffect(() => {
    document.documentElement.classList.remove("dark");
  }, []);
  return {
    state,
    issue,
    error,
    original: blocked.current ? loaded.original : null,
    run: (action: Action) => commit(() => transition(latest.current, action)),
    importState: (raw: string) => commit(() => parseState(raw), true),
    clearError: () => setError(""),
    reset: () => commit(initialState, true),
  };
}
type Store = ReturnType<typeof useStore>;
const Context = createContext<Store | null>(null);
export function PrototypeProvider({ children }: { children: ReactNode }) {
  const store = useStore();
  return <Context.Provider value={store}>{children}</Context.Provider>;
}
export function usePrototype() {
  const store = useContext(Context);
  if (!store) throw new Error("PrototypeProvider is required");
  return store;
}
