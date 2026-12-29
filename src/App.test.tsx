import { it, expect, afterEach, vi } from "vite-plus/test";
import { render, screen, fireEvent, cleanup, act } from "@testing-library/react";
import App from "./App";
import { RecordsProvider } from "./context/RecordsContext";
import { loadRecords, storageKey } from "./lib/storage";
function open(hash: string) {
  window.history.replaceState(null, "", "#" + hash);
  window.scrollTo = vi.fn();
  render(
    <RecordsProvider>
      <App />
    </RecordsProvider>,
  );
}
afterEach(() => {
  vi.restoreAllMocks();
  cleanup();
  localStorage.clear();
});
it("renders the five navigation links and an undated passport", () => {
  // Keep the rotating historical fact deterministic for the full-page copy check.
  vi.spyOn(Math, "random").mockReturnValue(0);
  open("home");
  expect(screen.getByRole("navigation").querySelectorAll("a")).toHaveLength(5);
  expect(document.body.textContent).not.toMatch(
    /2027|month|deadline|next adventure|park happenings|ranger 2/i,
  );
});
it("saves mixed feelings in one entry, with no automatic award", async () => {
  open("record/adv-catoctin");
  for (const name of ["Happy", "Disliked it", "Save entry"])
    fireEvent.click(screen.getByRole("button", { name }));
  expect(await screen.findByRole("heading", { name: "Journal" })).toBeVisible();
  const b = loadRecords().book;
  expect(b.visits).toHaveLength(1);
  expect(b.visits[0]).toMatchObject({
    feelings: ["happy", "disliked"],
    awards: [],
  });
  cleanup();
  open("record/" + b.visits[0].id);
  expect(screen.getByRole("button", { name: "Happy" })).toHaveAttribute("aria-pressed", "true");
});
it("filters bonus trips and searches by park", () => {
  open("adventures");
  fireEvent.click(screen.getByRole("button", { name: "Bonus" }));
  fireEvent.change(screen.getByRole("searchbox"), { target: { value: "Monocacy" } });
  expect(screen.getAllByRole("article")).toHaveLength(1);
});
it("describes all three Oxon Cove awards and shows where to get a stamp offline", () => {
  open("adventure/adv-oxhi");
  expect(screen.getByText(/earn a badge, a patch and a certificate/)).toBeVisible();
  for (const type of ["badge", "patch", "certificate"])
    expect(screen.getByText("Junior Ranger " + type)).toBeVisible();
  cleanup();
  open("adventure/adv-co-canal");
  expect(screen.getByText(/Try the visitor centers at Brunswick, Williamsport/)).toBeVisible();
});
it("never clobbers unreadable data through an ordinary save", () => {
  localStorage.setItem(storageKey, "broken");
  open("record/adv-catoctin");
  fireEvent.click(screen.getByRole("button", { name: "Save entry" }));
  expect(localStorage.getItem(storageKey)).toBe("broken");
});
it("keeps a badge recorded before the quest out of new progress after a repeat", async () => {
  open("collection");
  fireEvent.click(screen.getByRole("button", { name: "Earlier awards" }));
  fireEvent.change(screen.getByLabelText("Earlier award destination"), {
    target: { value: "adv-catoctin" },
  });
  fireEvent.click(screen.getByLabelText("Junior Ranger badge"));
  cleanup();
  open("record/adv-catoctin");
  fireEvent.click(screen.getByLabelText(/Junior Ranger badge · already recorded/));
  fireEvent.click(screen.getByRole("button", { name: "Save entry" }));
  expect(await screen.findByRole("heading", { name: "Journal" })).toBeVisible();
  cleanup();
  open("collection/official");
  expect(screen.getByText(/toward the quest · 0 of/)).toBeVisible();
  expect(screen.getByText(/Junior Ranger badge · earlier/)).toBeVisible();
});

it("finds both award options and remembers the chosen type on a repeat visit", async () => {
  open("adventures");
  for (const value of ["Junior Ranger patch", "Junior Ranger badge"]) {
    fireEvent.change(screen.getByRole("searchbox"), { target: { value } });
    expect(screen.getByRole("heading", { name: "Wolf Trap" })).toBeVisible();
  }
  cleanup();
  open("record/adv-wolf-trap");
  fireEvent.change(screen.getByLabelText("Junior Ranger award"), { target: { value: "patch" } });
  fireEvent.click(screen.getByRole("button", { name: "Save entry" }));
  expect(await screen.findByRole("heading", { name: "Journal" })).toBeVisible();
  cleanup();
  open("record/adv-wolf-trap");
  fireEvent.click(screen.getByLabelText("Junior Ranger patch · already recorded"));
  fireEvent.click(screen.getByRole("button", { name: "Save entry" }));
  expect(await screen.findByRole("heading", { name: "Journal" })).toBeVisible();
  expect(loadRecords().book.visits).toHaveLength(2);
  cleanup();
  open("collection/official");
  expect(screen.getByText(/toward the quest · 1 of/)).toBeVisible();
});
it("only restores the last backup selected, even when an earlier read finishes later", async () => {
  open("settings");
  fireEvent.click(screen.getByText("Restore a backup"));
  const original = loadRecords().book;
  let resolveFirst!: (value: string) => void;
  const first = new Promise<string>((resolve) => {
    resolveFirst = resolve;
  });
  const select = (name: string, text: Promise<string>) =>
    fireEvent.change(screen.getByLabelText("Choose JSON backup"), {
      target: { files: [{ name, text: () => text }] },
    });
  select("slow.json", first);
  select("chosen.json", Promise.resolve(JSON.stringify({ ...original, saved: ["adv-catoctin"] })));
  expect(await screen.findByText("chosen.json")).toBeVisible();
  await act(async () => {
    resolveFirst(JSON.stringify(original));
    await first;
  });
  expect(loadRecords().book.saved).toEqual([]);
  fireEvent.click(screen.getByRole("button", { name: "Replace passport" }));
  expect(loadRecords().book.saved).toEqual(["adv-catoctin"]);
});
it("opens without profile or mileage setup and keeps browsing filters temporary", () => {
  open("settings");
  expect(screen.queryByLabelText(/Ranger name/i)).toBeNull();
  expect(screen.queryByText("Junior Ranger")).toBeNull();
  expect(screen.queryByText("Distance from home")).toBeNull();
  cleanup();
  open("adventures");
  fireEvent.click(screen.getByRole("button", { name: "Hiking" }));
  expect(screen.getByRole("button", { name: "Hiking" })).toHaveAttribute("aria-pressed", "true");
  expect(localStorage.getItem(storageKey)).toBeNull();
  cleanup();
  open("adventures");
  expect(screen.getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "true");
  cleanup();
  open("record/adv-antietam");
  expect(screen.queryByLabelText("Active ranger")).toBeNull();
  expect(screen.getByLabelText("Family and friends")).toBeVisible();
});
