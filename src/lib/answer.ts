import { toothByFdi, type Tooth } from "./teeth";
import { jobsFor } from "../data/prices";

/** Draws the teeth. The page around it says which one is picked. */
export type Teeth = {
  pick(fdi: number | null): void;
  /** The answer panel moved: bring the picked tooth after it. */
  follow(): void;
};
export type TeethEvents = { onPick(tooth: Tooth): void; onHover(tooth: Tooth | null): void };

/**
 * Tooth in, prices out: the part every drawing of the teeth shares. `load` starts
 * when the section comes near; if it fails, the list of names does the same job.
 */
export function wireAnswer(root: HTMLElement, load: (events: TeethEvents, slot: HTMLElement) => Promise<Teeth>) {
  const $ = <T extends HTMLElement>(name: string) => root.querySelector<T>(`[data-${name}]`)!;
  const ask = $("ask"), answer = $("answer"), select = $<HTMLSelectElement>("select"), tip = $("tip");
  const name = $("name"), prices = $("prices"), slot = $("slot"), book = $<HTMLAnchorElement>("book");
  let teeth: Teeth | undefined;
  let current: Tooth | undefined;

  function show(tooth: Tooth | undefined, focus = false) {
    const had = current;
    current = tooth;
    ask.hidden = !!tooth;
    answer.hidden = !tooth;
    root.classList.toggle("has-tooth", !!tooth);
    select.value = tooth ? String(tooth.fdi) : "";
    // The picked tooth lives after the #, so it is never sent to the server.
    const booking = tooth ? `/bejelentkezes#fog-${tooth.fdi}` : "/bejelentkezes";
    for (const a of [book, document.querySelector<HTMLAnchorElement>("[data-dock-book]")]) a?.setAttribute("href", booking);
    history.replaceState(null, "", tooth ? `#fog-${tooth.fdi}` : location.pathname + location.search);
    if (tooth) {
      name.textContent = tooth.name;
      const line = (tag: string, { name, amount }: { name: string; amount: string }) => {
        const row = document.createElement(tag), what = document.createElement("span"), cost = document.createElement("strong");
        what.textContent = name;
        cost.textContent = amount;
        row.append(what, " ", cost);
        return row;
      };
      prices.replaceChildren(
        ...jobsFor(tooth).map((job) => {
          if (!job.parts) return line("li", job);
          const item = document.createElement("li"), more = document.createElement("details"), steps = document.createElement("ul");
          more.name = "reszletek";
          more.addEventListener("toggle", () => teeth?.follow());
          steps.append(...job.parts.map((part) => line("li", part)));
          more.append(line("summary", job), steps);
          item.append(more);
          return item;
        }),
      );
      if (focus || !select.offsetParent) name.focus({ preventScroll: true });
    } else if (had && focus) select.focus({ preventScroll: true });
    teeth?.pick(tooth?.fdi ?? null);
  }

  select.addEventListener("change", () => show(toothByFdi(+select.value)));
  $("back").addEventListener("click", () => show(undefined, true));
  root.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && current) show(undefined, true);
  });
  root.addEventListener("pointermove", (e) => {
    const box = root.getBoundingClientRect();
    tip.style.translate = `${e.clientX - box.left}px ${e.clientY - box.top}px`;
  });
  const linked = toothByFdi(+(location.hash.match(/^#fog-(\d\d)$/)?.[1] ?? 0));
  if (linked) {
    show(linked);
    root.scrollIntoView({ behavior: "instant" });
  }

  const start = async () => {
    try {
      teeth = await load(
        {
          onPick: (tooth) => show(tooth, true),
          onHover: (tooth) => {
            tip.textContent = tooth?.name ?? "";
            tip.classList.toggle("on", !!tooth);
          },
        },
        slot,
      );
      if (current) teeth.pick(current.fdi);
    } catch (error) {
      console.warn("3D is off:", error);
      root.classList.add("flat");
    }
  };
  new IntersectionObserver(([entry], seen) => {
    if (!entry.isIntersecting) return;
    seen.disconnect();
    if ("requestIdleCallback" in window) requestIdleCallback(start, { timeout: 600 });
    else setTimeout(start, 150);
  }, { rootMargin: "60%" }).observe(root);
}
