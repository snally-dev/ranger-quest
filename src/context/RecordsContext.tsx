import { createContext, useContext, useState, type ReactNode } from "react";
import { loadRecords, saveRecords, type Book } from "../lib/storage";
import { progress } from "../lib/progress";
function usePassport() {
  const [state, set] = useState(loadRecords);
  const [error, setError] = useState("");
  const [celebration, celebrate] = useState<string[]>([]);
  const { book, blocked } = state;
  const stats = progress(book);
  function commit(next: Book, restore = false) {
    if (blocked && !restore) {
      setError("Saving paused. Restore a valid backup in Settings.");
      return false;
    }
    try {
      const result = saveRecords(next, state.raw);
      if (!restore && next.active === book.active) {
        const unlocked = progress(next).achievements.filter(
          (a) => a.earned && !stats.achievements.some((b) => b.id === a.id && b.earned),
        );
        if (unlocked.length) celebrate(unlocked.map((a) => a.id));
      }
      set(result);
      setError("");
      return true;
    } catch (e) {
      setError(
        e instanceof Error && e.message.startsWith("Another")
          ? e.message
          : "Could not save. Check available storage, permissions and award selections.",
      );
      return false;
    }
  }
  return { book, blocked, stats, commit, error, setError, celebration, celebrate, raw: state.raw };
}
const RecordsContext = createContext<ReturnType<typeof usePassport> | null>(null);
export function RecordsProvider({ children }: { children: ReactNode }) {
  return <RecordsContext.Provider value={usePassport()}>{children}</RecordsContext.Provider>;
}
export function useRecords() {
  const value = useContext(RecordsContext);
  if (!value) throw Error("Missing RecordsProvider");
  return value;
}
