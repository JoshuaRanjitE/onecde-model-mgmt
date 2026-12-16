import { useMemo, useState } from "react";
import CommentMode from "../CommentMode.tsx";

type Node = { id: string; label: string; icon: string; children?: Node[] };

const TREE: Node[] = [
  { id: "imodels", label: "iModels", icon: "◎", children: [
    { id: "im1", label: "Building Model", icon: "◎" },
    { id: "im2", label: "Highway I95", icon: "◎" },
    { id: "im3", label: "Highway Sample Dataset", icon: "◎" },
    { id: "im4", label: "OpenBuilding 2023 DataSet", icon: "◎" },
  ] },
  { id: "geo", label: "Geospatial connections", icon: "▥", children: [
    { id: "wild", label: "Current wildfires", icon: "▥", children: [
      { id: "g1", label: "Current_Incidents", icon: "▥" },
      { id: "g2", label: "Current_Perimeters", icon: "▥" },
    ] },
    { id: "usa", label: "USA data", icon: "▥", children: [
      { id: "g3", label: "Cities", icon: "▥" },
      { id: "g4", label: "Counties", icon: "▥" },
      { id: "g5", label: "Highways", icon: "▥" },
      { id: "g6", label: "States", icon: "▥" },
    ] },
    { id: "wind", label: "Wind turbines", icon: "▥", children: [
      { id: "g7", label: "TurbineInspections", icon: "▥" },
    ] },
  ] },
  { id: "media", label: "Indexed media", icon: "▷" },
  { id: "reality", label: "Reality data", icon: "▤", children: [
    { id: "r1", label: "Bridge", icon: "▤" },
  ] },
];

const leaves = (n: Node): Node[] => (n.children ? n.children.flatMap(leaves) : [n]);
const allIds = (n: Node): string[] => [n.id, ...(n.children?.flatMap(allIds) ?? [])];

// Keeps leaves that are not yet added and match the query; a matching group keeps its whole remaining subtree.
function filterTree(nodes: Node[], q: string, added: Set<string>, parentMatch = false): Node[] {
  const out: Node[] = [];
  for (const n of nodes) {
    const match = parentMatch || !q || n.label.toLowerCase().includes(q);
    if (n.children) {
      const kids = filterTree(n.children, q, added, match);
      if (kids.length) out.push({ ...n, children: kids });
    } else if (!added.has(n.id) && match) out.push(n);
  }
  return out;
}

function Row({ n, depth, open, toggle, checked, check }: {
  n: Node; depth: number; open: Set<string>; toggle: (id: string) => void; checked: Set<string>; check: (id: string) => void;
}) {
  const isOpen = open.has(n.id);
  return (
    <>
      <div className="pd-row" style={{ paddingLeft: 10 + depth * 21 }} onClick={() => (n.children ? toggle(n.id) : check(n.id))}>
        <span className="pd-chev">{n.children ? (isOpen ? "⌄" : "›") : ""}</span>
        <span className="pd-ico">{n.icon}</span>
        <span className="pd-lbl">{n.label}</span>
        {!n.children && (
          <input type="checkbox" className="pd-cb" checked={checked.has(n.id)} aria-label={n.label}
            onClick={(e) => e.stopPropagation()} onChange={() => check(n.id)} />
        )}
      </div>
      {n.children && isOpen && n.children.map((c) => (
        <Row key={c.id} n={c} depth={depth + 1} open={open} toggle={toggle} checked={checked} check={check} />
      ))}
    </>
  );
}

export default function ProjectData() {
  const [dialog, setDialog] = useState(true);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Set<string>>(new Set(["imodels", "geo", "wild", "usa", "wind", "reality"]));
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [added, setAdded] = useState<Node[]>([]);
  const addedIds = useMemo(() => new Set(added.map((a) => a.id)), [added]);
  const query = q.trim().toLowerCase();
  const visible = useMemo(() => filterTree(TREE, query, addedIds), [query, addedIds]);
  const shownOpen = useMemo(() => (query ? new Set(TREE.flatMap(allIds)) : open), [query, open]);

  const flip = (set: Set<string>, id: string) => { const s = new Set(set); if (s.has(id)) s.delete(id); else s.add(id); return s; };
  const close = () => { setDialog(false); setChecked(new Set()); setQ(""); };
  const add = () => {
    setAdded((a) => [...a, ...TREE.flatMap(leaves).filter((l) => checked.has(l.id))]);
    close();
  };
  const reopen = (e: React.MouseEvent) => { e.preventDefault(); setDialog(true); };

  return (
    <div className="ms">
      <div className="ms-title">
        <span className="ms-logo">M</span><span>Geospatial Context</span>
        <span className="ms-qa">▾ ⬓ ▭ ↶ ↷ ✎</span>
        <span className="ms-name">Bridge Site.dgn [3D - V8 DGN] - MicroStation</span>
        <span className="ms-search">Search Ribbon (F4) ⌕</span>
        <span className="ms-wc">— ▢ ✕</span>
      </div>
      <div className="ms-menu"><span>File</span><b>Home</b><span>View</span><span>Drawing</span><span>Drawing Aids</span><span>Help</span></div>
      <div className="ms-ribbon">
        {["Attributes", "Feature Services", "Raster Services", "Selection", "Item Types", "AI Tools"].map((g, i) => (
          <div key={g} className="ms-grp" style={{ flex: i === 0 ? 2.2 : i === 3 ? 1.4 : 1.7 }}><div className="ms-grpbody"><i /><i /><i /></div><small>{g}</small></div>
        ))}
      </div>

      <div className="ms-work">
        <aside className="dl">
          <div className="dl-hd"><span>Data layers</span><span>✕</span></div>
          <div className="dl-vn">View number <span className="dl-sel">1 ⌄</span></div>
          <div className="dl-sec">Global map layers <span>⌃</span></div>
          <div className="dl-lay"><span>▥ Google 2D</span><span className="dl-dd">Road (light) ⌄</span><span>⋯</span></div>
          <div className="dl-lay on"><span>◍ Google 3D</span><span /><span>⋯</span></div>
          <div className="dl-lay"><span>◔ Cesium World Terrain</span><span className="dl-dd">Satellite ⌄</span><span>⋯</span></div>
          <div className="dl-lay"><span>▥ Cesium OSM Buildings</span><span /><span>⋯</span></div>
          <div className="dl-sec">Project data <span>⌃</span></div>
          <div className="dl-tools">⟳ +</div>
          <div className="dl-find">Search <span>⌕</span></div>
          {added.length === 0 ? (
            <div className="dl-empty">Project data layers will appear here.<br />
              <a href="#" onClick={reopen}>Add project data</a> to get started.</div>
          ) : (
            <div className="dl-added">
              {added.map((a) => <div key={a.id} className="dl-lay"><span>{a.icon} {a.label}</span><span /><span>⋯</span></div>)}
              <a href="#" className="dl-link" onClick={reopen}>Add project data</a>
            </div>
          )}
        </aside>

        <section className="ms-views">
          <div className="v1"><div className="v-hd"><span /><span>— ▢ ✕</span></div><div className="v-tb" /><div className="v-map"><b>Google Maps</b></div></div>
          <div className="v-right">
            <div className="v2"><div className="v-hd"><span>View 2 - Front, 3D Metric Design Model</span><span>— ▢ ✕</span></div><div className="v-tb" /></div>
            <div className="v3"><div className="v-hd"><span>View 3 - Isometric, 3D Metric Design Model</span><span>— ▢ ✕</span></div><div className="v-tb" /></div>
          </div>
        </section>
      </div>

      <div className="ms-tabs"><span>⊙ ▾ ⊙ ▾ ☁ ▾</span><span className="ms-model">⧉ 3D Metric Design Mod ▾</span><span className="ms-views-n"><i>1</i><i>2</i><i>3</i> 4 5 6 7 8</span></div>
      <div className="ms-status"><span>Element Selection &gt; Identify element to add to se</span><span className="ms-def">Default</span></div>

      {dialog && (
        <div className="pd" role="dialog" aria-label="Project data">
          <div className="pd-tb"><span>Project data</span><span className="pd-wc"><i>—</i><i>▢</i><i onClick={close} role="button" aria-label="Close">✕</i></span></div>
          <div className="pd-search"><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" aria-label="Search" /><span>⌕</span></div>
          <div className="pd-tree">
            {visible.length === 0 && <div className="pd-none">No project data found.</div>}
            {visible.map((n) => (
              <Row key={n.id} n={n} depth={0} open={shownOpen} toggle={(id) => setOpen((o) => flip(o, id))} checked={checked} check={(id) => setChecked((c) => flip(c, id))} />
            ))}
          </div>
          <div className="pd-ft"><button className="pd-add" disabled={checked.size === 0} onClick={add}>Add</button><button className="pd-cancel" onClick={close}>Cancel</button></div>
        </div>
      )}
      <CommentMode />
    </div>
  );
}
