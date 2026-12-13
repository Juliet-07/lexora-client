// Clicking a cross-reference number ("1.2") in a contract jumps to the clause
// it points to. One listener on the document covers every contract view.
export function installRefJump(doc: Document = document): () => void {
  const onClick = (e: MouseEvent) => {
    const ref = (e.target as Element | null)?.closest?.("[data-lx-ref]");
    const id = ref?.getAttribute("data-lx-ref");
    if (!ref || !id) return;
    const sel = `[data-lx-id="${id.replace(/["\\]/g, "")}"]`;
    let scope: Element | null = ref.parentElement;
    let target: HTMLElement | null = null;
    while (scope && !target) {
      target = scope.querySelector<HTMLElement>(sel);
      scope = scope.parentElement;
    }
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ block: "start", behavior: "smooth" });
    if (typeof target.animate === "function") {
      target.animate(
        [
          { backgroundColor: "rgba(255, 214, 10, 0.45)" },
          { backgroundColor: "rgba(255, 214, 10, 0)" },
        ],
        { duration: 1600, easing: "ease-out" },
      );
    }
  };
  doc.addEventListener("click", onClick);
  return () => doc.removeEventListener("click", onClick);
}
