// Preview only: remembers which of the looks is being viewed (this tab, never sent anywhere).
(() => {
  const root = document.documentElement;
  const homes = { csalad: "/", fogak: "/fogak", rendelo: "/rendelo", beszelgetes: "/beszelgetes", nyarutca: "/nyar-utca" };
  let look = root.dataset.look;
  try {
    if (look) sessionStorage.setItem("nezet", look);
    else look = sessionStorage.getItem("nezet");
  } catch {}
  if (!Object.hasOwn(homes, look ?? "")) look = "csalad";
  root.dataset.look = look;
  addEventListener("DOMContentLoaded", () => {
    const home = document.querySelector("[data-home]");
    const paint = () => {
      root.dataset.look = look;
      for (const a of document.querySelectorAll("[data-look-link]")) {
        if (a.dataset.lookLink === look) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      }
      for (const a of document.querySelectorAll('a[href="/"], a[href^="/#"], a[data-to-home]')) {
        if (a.dataset.lookLink) continue;
        a.dataset.toHome ??= a.getAttribute("href").slice(1);
        a.setAttribute("href", homes[look] + a.dataset.toHome);
      }
    };
    paint();
    // On inner pages the look changes in place; homepages have their own address.
    if (!home)
      for (const a of document.querySelectorAll("[data-look-link]"))
        a.addEventListener("click", (e) => {
          e.preventDefault();
          look = a.dataset.lookLink;
          try { sessionStorage.setItem("nezet", look); } catch {}
          paint();
          document.getElementById("nezetek").hidePopover();
        });
  });
})();
