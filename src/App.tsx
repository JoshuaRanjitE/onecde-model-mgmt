import { useEffect, useRef } from "react";
import { Avatar, Checkbox } from "@stratakit/bricks";
import mainHtml from "./legacy/main.html?raw";
import extraHtml from "./legacy/extra.html?raw";
import CommentMode from "./CommentMode.tsx";
import { startWireframe } from "./legacy/engine.js";

// Strip the BOM/whitespace so stray text nodes do not become implicit grid items in .app.
const clean = (s: string) => s.replace(/^\uFEFF/, "").trim();

function TopBar() {
  return (
    <header className="top">
      <div className="logo">
        <div className="xbox" />
        <strong style={{ fontSize: 15, whiteSpace: "nowrap" }}>OneCDE Model Mgmt</strong>
      </div>
      <div className="ctx">
        <div><span className="ph" /><span className="ph w60" style={{ height: 7 }} /></div>
        <div><span className="ph" /><span className="ph w60" style={{ height: 7 }} /></div>
      </div>
      <div className="sp" />
      <a href={`${import.meta.env.BASE_URL}project-data/`} style={{ fontSize: 12, color: "var(--stratakit-color-text-accent-base)", whiteSpace: "nowrap" }}>Project data (MicroStation) →</a>
      <label className="relctl" title="Small tags on the features show which release they belong to">
        <Checkbox id="relOn" />
        <span>Release markers</span>
        <i className="rl a">LA 1</i>
        <i className="rl b">LA 2</i>
        <i className="rl b" title="AI features follow the project-level AI setting">AI</i>
        <i className="rl c">TBD</i>
      </label>
      <label className="relctl dbg" title="Debug: simulate the project-level AI setting to demo with and without AI">
        <Checkbox id="aiDbg" />
        <span>Debug: project AI</span>
      </label>
      <span className="avatar-host"><Avatar initials="JR" alt="Joshua Ranjit" size="small" /></span>
    </header>
  );
}

export default function App() {
  const started = useRef(false);
  useEffect(() => {
    // The wireframe engine binds to the DOM by id and must run exactly once, after mount.
    if (started.current) return;
    started.current = true;
    startWireframe();
  }, []);

  return (
    <>
      <div className="app">
        <TopBar />
        <div dangerouslySetInnerHTML={{ __html: clean(mainHtml) }} style={{ display: "contents" }} />
      </div>
      <div dangerouslySetInnerHTML={{ __html: clean(extraHtml) }} style={{ display: "contents" }} />
      <CommentMode />
    </>
  );
}


