import { it, expect, afterEach, vi } from "vite-plus/test";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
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
  cleanup();
  localStorage.clear();
});
it("renders the five navigation links and an undated passport", () => {
  open("home");
  expect(screen.getByRole("navigation").querySelectorAll("a")).toHaveLength(5);
  expect(document.body.textContent).not.toMatch(/2027|month|deadline/i);
});
it("saves mixed feelings in one shared entry, with no automatic award", async () => {
  open("record/adv-catoctin");
  for (const name of ["Ranger 2", "Happy", "Disliked it", "Save entry"])
    fireEvent.click(screen.getByRole("button", { name }));
  expect(await screen.findByRole("heading", { name: "Journal" })).toBeVisible();
  const b = loadRecords().book;
  expect(b.visits).toHaveLength(1);
  expect(b.visits[0]).toMatchObject({
    children: ["one", "two"],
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
