export type Presentation = "inline" | "bottom-sheet" | "popover" | "responsive";
export function surface(host: HTMLElement) {
  let dialog: HTMLDialogElement | undefined,
    trigger: HTMLButtonElement | undefined,
    dispose = () => {};
  function close() {
    dispose();
    dialog?.close();
    trigger?.setAttribute("aria-expanded", "false");
  }
  function present(
    panel: HTMLElement,
    kind: Presentation,
    text: string,
    cancel: () => void,
    chosen?: string,
  ) {
    if (kind === "inline") {
      close();
      dialog = trigger = undefined;
      host.replaceChildren(panel);
      return;
    }
    const box = (dialog ??= document.createElement("dialog"));
    const opener = (trigger ??= document.createElement("button"));
    opener.type = "button";
    opener.className = "sdw-trigger";
    opener.textContent = chosen ?? text;
    opener.title = chosen ? text : "";
    opener.disabled = panel.inert;
    opener.lang = panel.lang;
    opener.dir = panel.dir;
    opener.style.background = panel.style.getPropertyValue("--sdw-primary");
    opener.style.color = panel.style.getPropertyValue("--sdw-contrast");
    opener.setAttribute("aria-haspopup", "dialog");
    opener.setAttribute("aria-expanded", String(box.open));
    box.className = "sdw-dialog";
    box.setAttribute("aria-label", panel.getAttribute("aria-label")!);
    box.replaceChildren(panel);
    if (!host.contains(box)) host.replaceChildren(opener, box);
    function place() {
      const sheet =
        kind === "bottom-sheet" || (kind === "responsive" && innerWidth < 640);
      box.dataset.sheet = String(sheet);
      if (sheet) {
        box.style.left = box.style.top = "";
        return;
      }
      const a = opener.getBoundingClientRect();
      const { width, height } = box.getBoundingClientRect();
      const top =
        a.bottom + height + 14 > innerHeight
          ? a.top - height - 8
          : a.bottom + 8;
      const left = panel.dir === "rtl" ? a.right - width : a.left;
      box.style.left =
        Math.max(8, Math.min(left, innerWidth - width - 8)) + "px";
      box.style.top =
        Math.max(8, Math.min(top, innerHeight - height - 8)) + "px";
    }
    opener.onclick = () => {
      // The opening animation starts from the kind of surface.
      place();
      box.showModal();
      opener.setAttribute("aria-expanded", "true");
      // The observer also places it for the first time, before the first frame.
      const observer = new ResizeObserver(place);
      observer.observe(box);
      window.addEventListener("resize", place);
      window.addEventListener("scroll", place, true);
      dispose = () => {
        observer.disconnect();
        window.removeEventListener("resize", place);
        window.removeEventListener("scroll", place, true);
      };
    };
    if (box.open) place();
    box.oncancel = cancel;
    // A drag that ends on the backdrop, such as selecting text, isn't a click on it.
    let outside: boolean;
    box.onpointerdown = (e) => {
      outside = e.target === box;
    };
    box.onclick = (e) => {
      if (outside && e.target === box) cancel();
    };
  }
  return { present, close };
}
