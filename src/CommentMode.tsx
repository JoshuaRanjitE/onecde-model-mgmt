import { useEffect, useRef, useState } from "react";

const REPO = "JoshuaRanjitE/onecde-model-mgmt";
const PAGES = [
  ["wfpage", "Model Builder"],
  ["adminpage", "Administration settings"],
  ["mypage", "My models"],
  ["vpage", "Manage Versions"],
  ["ivpage", "iModel viewer (placeholder)"],
] as const;

const isShown = (el: Element | null) => !!el && !(el as HTMLElement).hidden && (el as HTMLElement).offsetParent !== null;

function selectorOf(el: Element): string {
  const parts: string[] = [];
  let cur: Element | null = el;
  while (cur && cur !== document.body && parts.length < 6) {
    if (cur.id) {
      parts.unshift(`#${CSS.escape(cur.id)}`);
      break;
    }
    let part = cur.tagName.toLowerCase();
    const cls = [...cur.classList].filter((c) => !/^(on|off|open|hover)$/.test(c)).slice(0, 2);
    if (cls.length) part += "." + cls.map((c) => CSS.escape(c)).join(".");
    const parent: Element | null = cur.parentElement;
    if (parent) {
      const same = [...parent.children].filter((c) => c.tagName === cur!.tagName);
      if (same.length > 1) part += `:nth-of-type(${same.indexOf(cur) + 1})`;
    }
    parts.unshift(part);
    cur = parent;
  }
  return parts.join(" > ");
}

function currentScreen(): string {
  const page = PAGES.find(([id]) => isShown(document.getElementById(id)));
  const out: string[] = [];
  if (page) {
    out.push(page[1]);
    if (page[0] === "adminpage" && isShown(document.getElementById("admModel"))) out.push("Model configuration");
  } else {
    const tab = document.querySelector(".tabs [role=tab].on")?.textContent?.trim() ?? "Models";
    const state = (document.getElementById("stateSel") as HTMLSelectElement | null)?.value;
    out.push(`${tab}${state ? ` (${state})` : ""}`);
    if (isShown(document.getElementById("details"))) {
      out.push(`Details panel: ${document.querySelector("#details .d-tabs .on")?.textContent?.trim() ?? ""}`);
    }
    if (isShown(document.getElementById("timeline"))) out.push("Timeline open");
    if (isShown(document.getElementById("fpanel"))) out.push("Filter panel open");
  }
  const dlg = [...document.querySelectorAll(".dlg")].find(isShown);
  if (dlg) out.push(`Dialog: ${dlg.querySelector("h2, .cf-hd")?.textContent?.trim() ?? "open"}`);
  return out.join(" › ");
}

function buildIssueUrl(el: Element, e: MouseEvent): string {
  const text = (el.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 120);
  const label = el.getAttribute("aria-label") || el.getAttribute("title") || "";
  const screen = currentScreen();
  const target = text || label || el.tagName.toLowerCase();
  const body = [
    "## Feedback",
    "<!-- Describe what should change or what is unclear -->",
    "",
    "",
    "## Context (auto-captured)",
    `- **Screen:** ${screen}`,
    `- **Element text:** ${text || "(none)"}${label ? ` (label: ${label})` : ""}`,
    `- **Selector:** \`${selectorOf(el)}\``,
    `- **Click position:** x=${Math.round(e.clientX)}, y=${Math.round(e.clientY)}`,
    `- **Viewport:** ${window.innerWidth}x${window.innerHeight}`,
    `- **Prototype:** ${location.href}`,
  ].join("\n");
  const params = new URLSearchParams({
    title: `[Feedback] ${screen.split(" › ")[0]}: ${target.slice(0, 60)}`,
    body,
    labels: "prototype-feedback",
  });
  return `https://github.com/${REPO}/issues/new?${params.toString()}`;
}

export default function CommentMode() {
  const [on, setOn] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!on) return;
    document.body.classList.add("cm-on");
    const ignored = (t: EventTarget | null) => !(t instanceof Element) || !!t.closest("[data-cm-ignore]");
    const move = (e: MouseEvent) => {
      const b = box.current;
      if (!b) return;
      const t = e.target;
      if (ignored(t)) {
        b.style.display = "none";
        return;
      }
      const r = (t as Element).getBoundingClientRect();
      Object.assign(b.style, { display: "block", left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    };
    const swallow = (e: Event) => {
      if (ignored(e.target)) return;
      e.preventDefault();
      e.stopPropagation();
    };
    const click = (e: MouseEvent) => {
      if (ignored(e.target)) return;
      e.preventDefault();
      e.stopPropagation();
      window.open(buildIssueUrl(e.target as Element, e), "_blank", "noopener");
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOn(false);
      }
    };
    document.addEventListener("mousemove", move, true);
    document.addEventListener("click", click, true);
    for (const t of ["mousedown", "mouseup", "pointerdown", "pointerup", "dblclick", "contextmenu"]) document.addEventListener(t, swallow, true);
    document.addEventListener("keydown", key, true);
    return () => {
      document.body.classList.remove("cm-on");
      document.removeEventListener("mousemove", move, true);
      document.removeEventListener("click", click, true);
      for (const t of ["mousedown", "mouseup", "pointerdown", "pointerup", "dblclick", "contextmenu"]) document.removeEventListener(t, swallow, true);
      document.removeEventListener("keydown", key, true);
    };
  }, [on]);

  return (
    <>
      <button
        type="button"
        id="cmToggle"
        data-cm-ignore
        className={`cm-toggle${on ? " on" : ""}`}
        aria-pressed={on}
        title={on ? "Click an element to open a GitHub issue (Esc to exit)" : "Leave feedback on this prototype"}
        onClick={() => setOn((v) => !v)}
      >
        {on ? "Commenting… (Esc)" : "Comment"}
      </button>
      {on && <div ref={box} data-cm-ignore className="cm-hl" />}
    </>
  );
}
