export function startWireframe() {
'use strict';
/* ---------- tree (multi-level registry: folders > iModels > models) ---------- */
var FLAG = '<svg class="flag" width="16" height="16" viewBox="0 0 24 24" fill="#d02c2c" stroke="#d02c2c" stroke-width="2" stroke-linejoin="round"><path d="M5 21V3"/><path d="M5 4h13l-3 4.5 3 4.5H5z"/></svg>';
var FLAG_G = FLAG.replace(/#d02c2c/g, '#9a9a9a');
var ICON = {
  folder: '<svg class="ico ic" width="16" height="14" viewBox="0 0 24 20"><path d="M2 3h7l2 2.5h11V18H2z"/></svg>',
  imodel: '<svg class="ico ic" width="16" height="16" viewBox="0 0 24 24"><path d="M12 2l8.5 5v10L12 22l-8.5-5V7z"/><circle cx="12" cy="8.5" r="1" fill="#3a3a3a"/><path d="M12 11.5v5M9.8 14.5l2.2 2.2 2.2-2.2"/></svg>',
  cube: '<svg class="ico ic" width="14" height="14" viewBox="0 0 24 24"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/></svg>'
};
var groups = [ /* iModels */
  { id: 'pa', n: 1, name: 'A - Architecture', tag: 'APEX', orig: 'APEX', names: ['Platform furniture'],
    suit: ['S3'], sync: ['ok'] },
  { id: 'pd', n: 5, name: 'D - Drainage', tag: 'Received (HARR)', orig: 'HARR', names: ['Surface water drainage', 'Foul water drainage', 'Manholes and chambers', 'Attenuation tank', 'Outfalls'],
    suit: ['S1', 'S1', 'S1', 'S1', 'S2'], sync: ['ok', 'ok', 'ok', 'ok', 'ok'] }, /* received iModels never show a sync failure: the other team can't share a model that failed to sync */
  { id: 'ps', n: 5, name: 'S - Structure', tag: 'Received (HARR)', orig: 'HARR', names: ['Platform foundations', 'Platform precast slabs', 'Columns and beams', 'Retaining walls', 'Canopy steelwork'],
    suit: ['S3', 'S3', 'S3', 'S2', 'S3'], sync: ['ok', 'ok', 'ok', 'ok', 'ok'] },
  { id: 'sa', n: 2, name: 'A - Architecture', tag: 'APEX', orig: 'APEX', names: ['Station furniture', 'Wayfinding and signage'],
    suit: ['S3', 'S2'], sync: ['ok', 'fail'] }
];
var registry = [
  { folder: 'st2', name: 'Stage 2', kids: [] },
  { folder: 'st3', name: 'Stage 3', kids: [
    { folder: 'pls', name: 'PLS - Platform', kids: ['pa', 'pd', 'ps'] },
    { folder: 'sta', name: 'STA - Station', kids: ['sa'] }
  ] }
];
var hidden = {}, selected = {}, collapsed = { st2: true };
/* one data set per system-managed state; each state has its own models and suitability codes */
function stRegistry(pls, sta) {
  return [{ folder: 'st2', name: 'Stage 2', kids: [] },
    { folder: 'st3', name: 'Stage 3', kids: [{ folder: 'pls', name: 'PLS - Platform', kids: pls }, { folder: 'sta', name: 'STA - Station', kids: sta }] }];
}
var DATA = {
  Shared: { groups: groups, registry: registry, suits: ['S1', 'S2', 'S3', 'S4'] },
  WIP: {
    suits: ['S0'],
    groups: [
      { id: 'wa', n: 2, name: 'A - Architecture', tag: 'APEX', orig: 'APEX', names: ['Platform furniture', 'Platform finishes'], suit: ['S0', 'S0'], sync: ['ok', 'ok'] },
      { id: 'wb', n: 2, name: 'A - Architecture', tag: 'APEX', orig: 'APEX', names: ['Station furniture', 'Wayfinding and signage'], suit: ['S0', 'S0'], sync: ['ok', 'fail'] }
    ],
    registry: stRegistry(['wa'], ['wb'])
  },
  Accepted: {
    suits: ['A1', 'A2', 'A3'],
    groups: [
      { id: 'ca', n: 1, name: 'A - Architecture', tag: 'APEX', orig: 'APEX', names: ['Platform furniture'], suit: ['A1'], sync: ['ok'] },
      { id: 'cs', n: 2, name: 'S - Structure', tag: 'Received (HARR)', orig: 'HARR', names: ['Platform foundations', 'Platform precast slabs'], suit: ['A1', 'A2'], sync: ['ok', 'ok'] }
    ],
    registry: stRegistry(['ca', 'cs'], [])
  },
  /* user managed: federated iModels the user builds from their own WIP data and received shared data; no organisation-defined stages */
  'My models': {
    suits: ['S0', 'S3'],
    groups: [
      { id: 'ua', n: 4, name: 'Platform coordination', tag: 'My model', orig: 'You', names: ['Platform furniture', 'Platform foundations', 'Platform canopy steelwork', 'Foul water drainage'], origs: ['APEX', 'APEX', 'APEX', 'HARR'], paths: [['Stage 3', 'PLS - Platform', 'A - Architecture'], ['Stage 3', 'PLS - Platform', 'A - Architecture'], ['Stage 3', 'PLS - Platform', 'A - Architecture'], ['Stage 3', 'PLS - Platform', 'D - Drainage']], suit: ['S0', 'S3', 'S3', 'S3'], sync: ['ok', 'ok', 'ok', 'ok'] }
    ],
    registry: ['ua']
  }
};
var curState = 'Shared';
function gById(id) { return groups.filter(function (g) { return g.id === id; })[0]; }
function keysOf(node) {
  if (typeof node === 'string') { var g = gById(node), out = []; for (var i = 0; i < g.n; i++) out.push(g.id + i); return out; }
  return node.kids.reduce(function (a, k) { return a.concat(keysOf(k)); }, []);
}
function folderById(id, list) {
  for (var i = 0; i < list.length; i++) {
    var f = list[i]; if (typeof f === 'string') continue;
    if (f.folder === id) return f;
    var r = folderById(id, f.kids); if (r) return r;
  }
  return null;
}
groups.forEach(function (g) { keysOf(g.id).forEach(function (k) { hidden[k] = true; }); });

/* filters: values inside one filter are OR, different filters combine with AND */
var F = { suit: [], sync: [], orig: [], disc: [], stage: [], sect: [] };
var FKEYS = ['suit', 'sync', 'orig', 'disc', 'stage', 'sect'];
var FOPT = { suit: ['S1', 'S2', 'S3', 'S4'], sync: ['Synced', 'Failed'], orig: ['APEX', 'HARR'],
  disc: ['Architecture', 'Drainage', 'Structure'], stage: ['Stage 2', 'Stage 3'], sect: ['PLS - Platform', 'STA - Station'] };
function anyFilter() { return FKEYS.some(function (k) { return F[k].length > 0; }); }
/* metadata derived from where the iModel sits: Stage > Section > Discipline */
function metaFrom(g, p) { return { disc: g.name.replace(/^\w+ - /, ''), stage: p[0], sect: p[1] }; }
function metaOf(g) { return metaFrom(g, pathOf(g.id)); }
/* a My model mixes data from several Stages, Sections, disciplines and originators, so its metadata is kept per model */
function mMeta(g, i) { if (g.paths) { var p = g.paths[i]; return { disc: p[2].replace(/^\w+ - /, ''), stage: p[0], sect: p[1], orig: g.origs ? g.origs[i] : g.orig }; } var m = metaOf(g); m.orig = g.orig; return m; }
function mOk(g, i, M) { var m = mMeta(g, i); return (!M.orig.length || M.orig.indexOf(m.orig) > -1) && (!M.disc.length || M.disc.indexOf(m.disc) > -1) && (!M.stage.length || M.stage.indexOf(m.stage) > -1) && (!M.sect.length || M.sect.indexOf(m.sect) > -1); }
var FOPT_DEF = null;
function setFopt(name) { if (!FOPT_DEF) FOPT_DEF = { orig: FOPT.orig.slice(), disc: FOPT.disc.slice(), stage: FOPT.stage.slice(), sect: FOPT.sect.slice() }; var o = { orig: [], disc: [], stage: [], sect: [] }; if (name === 'My models') { groups.forEach(function (g) { for (var i = 0; i < g.n; i++) { var m = mMeta(g, i); ['orig', 'disc', 'stage', 'sect'].forEach(function (k) { if (m[k] && o[k].indexOf(m[k]) < 0) o[k].push(m[k]); }); } }); Object.keys(o).forEach(function (k) { FOPT[k] = o[k].sort(); }); } else Object.keys(FOPT_DEF).forEach(function (k) { FOPT[k] = FOPT_DEF[k].slice(); }); }
function pathIn(reg, id) {
  var found = [];
  (function walk(list, trail) { list.forEach(function (f) { if (typeof f === 'string') { if (f === id) found = trail; } else walk(f.kids, trail.concat(f.name)); }); })(reg, []);
  return found;
}
function metaOk(g, m, M) {
  return (!M.orig.length || M.orig.indexOf(g.orig) > -1) && (!M.disc.length || M.disc.indexOf(m.disc) > -1) &&
    (!M.stage.length || M.stage.indexOf(m.stage) > -1) && (!M.sect.length || M.sect.indexOf(m.sect) > -1);
}
/* number of models a metadata rule matches in a given state (null rule = everything) */
function countIn(state, M) {
  var D = DATA[state], n = 0;
  D.groups.forEach(function (g) { if (g.paths) { for (var i = 0; i < g.n; i++) if (!M || mOk(g, i, M)) n++; } else if (!M || metaOk(g, metaFrom(g, pathIn(D.registry, g.id)), M)) n += g.n; });
  return n;
}
function viewMeta(name) { var v = views.filter(function (x) { return x.name === name; })[0]; return v ? v.meta : null; }
function modelMatches(g, i) {
  if (F.suit.length && F.suit.indexOf(g.suit[i]) < 0) return false;
  var m = mMeta(g, i);
  if (F.orig.length && F.orig.indexOf(m.orig) < 0) return false;
  if (F.disc.length && F.disc.indexOf(m.disc) < 0) return false;
  if (F.stage.length && F.stage.indexOf(m.stage) < 0) return false;
  if (F.sect.length && F.sect.indexOf(m.sect) < 0) return false;
  if (F.sync.length && F.sync.indexOf(g.sync[i] === 'fail' ? 'Failed' : 'Synced') < 0) return false;
  return true;
}
/* a parent is only shown when it has something inside: no iModel without a model, no folder without an iModel */
function imodelShown(g) {
  if (!g.n) return false;
  if (!anyFilter()) return true;
  for (var i = 0; i < g.n; i++) if (modelMatches(g, i)) return true;
  return false;
}
function folderShown(f) {
  return f.kids.some(function (k) { return typeof k === 'string' ? imodelShown(gById(k)) : folderShown(k); });
}
function keyMatches(k) { return modelMatches(gById(k.slice(0, -1)), +k.slice(-1)) && !niKey(k); }
/* iModels (shown under the current filters) beneath a folder: selecting a parent group selects all of them */
function descIms(node) {
  if (typeof node === 'string') return imodelShown(gById(node)) ? [node] : [];
  return node.kids.reduce(function (a, k) { return a.concat(descIms(k)); }, []);
}
function toggleFolderSel(id) {
  var node = id === '__root' ? { kids: registry, name: 'this hierarchy' } : folderById(id, registry), ids = descIms(node);
  if (!ids.length) return toast('There are no iModels in ' + node.name + ' to select');
  var all = ids.every(function (i) { return selected[i]; });
  ids.forEach(function (i) {
    selected[i] = !all;
    if (all) for (var j = 0; j < gById(i).n; j++) selected[i + j] = false;
  });
}
function keysOfVisible(node) { return keysOf(node).filter(keyMatches); }
/* a model whose sync failed is listed but cannot be selected, so it never reaches the Details pane */
function failKey(k) { for (var a = 0; a < groups.length; a++) { var g = groups[a]; for (var j = 0; j < (g.n || 0); j++) if (g.id + j === k) return g.sync[j] === 'fail'; } return false; }
var showSync = false; /* sync status markers are off by default; toggled in the More menu */
var ALERT = '<span class="alert sm" title="Sync failed"></span>';

function lines(a, b) { return '<span class="lines"><span class="ph" style="width:' + a + '%"></span><span class="ph" style="width:' + b + '%"></span></span>'; }
var W = [[55,80],[70,85],[40,75],[50,80],[65,85]];
function eyeBtn(attr, id, keys) {
  var nOff = keys.filter(function (k) { return hidden[k]; }).length;
  var off = keys.length ? nOff === keys.length : true;
  var part = !off && nOff > 0;
  return '<button class="eye' + (off ? ' off' : part ? ' part' : '') + '" data-' + attr + '="' + id + '" aria-label="Toggle visibility"' + (part ? ' title="Some items inside are hidden (' + (keys.length - nOff) + ' of ' + keys.length + ' shown)"' : '') + '><i></i></button>';
}
var PFK = {}; /* model keys under each folder inside a My model, for the eye toggle */
function indent(d) { return ' style="--d:' + d + '"'; }

/* the timeline and details only ever show what is visible in the tree: a view or filter that hides an item also deselects it */
function pruneSelection() {
  groups.forEach(function (g) {
    var shown = imodelShown(g);
    if (!shown) selected[g.id] = false;
    for (var j = 0; j < g.n; j++) if (!shown || !modelMatches(g, j)) selected[g.id + j] = false;
  });
}
/* the default hierarchy of a system managed state is the Project model; My models have their own default */
function pmName() { return curState === 'My models' ? 'Full Model View' : 'Project model'; }
function renderTree() {
  pruneSelection();
  groups.forEach(function (g) { for (var q = 0; q < (g.n || 0); q++) if (g.sync[q] === 'fail') hidden[g.id + q] = true; }); /* a model that failed to sync can be selected and inspected, but never turned on in the viewer */
  var h = '';
  function walkImodel(g, d) {
    if (!imodelShown(g)) return;
    var open = !collapsed[g.id];
    var imNi = niIm(g);
    h += '<div class="node' + (selected[g.id] ? ' sel' : '') + (imNi ? ' ni' : '') + '"' + indent(d) + ' data-row="' + g.id + '">' + eyeBtn('geye', g.id, keysOfVisible(g.id)) +
      '<button class="caret" data-col="' + g.id + '" aria-label="Collapse">' + (open ? '&#9662;' : '&#9656;') + '</button>' + ICON.imodel + '' +
      '<span class="lines"><b class="gname">' + g.name + '</b></span>' + (imNi ? '<span class="ni-tag" title="Did not exist at this date">Not issued</span>' : '<span class="tag wide">' + g.tag + '</span>') + '' + (isOwn(g) ? '<button class="more-h" data-imenu="' + g.id + '" aria-haspopup="menu" aria-label="More actions for ' + esc(g.name) + '" title="More actions"><svg width="16" height="16" viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.8" fill="#3a3a3a"/><circle cx="12" cy="12" r="1.8" fill="#3a3a3a"/><circle cx="19" cy="12" r="1.8" fill="#3a3a3a"/></svg></button>' : '') + '</div>';
    if (!open) return;
    var lastP = [];
    for (var j = 0; j < g.n; j++) {
      if (!modelMatches(g, j)) continue;
      var pp = g.paths ? g.paths[j] : [], pv = lastP, diff = false, hid = false, ind = d + 1 + pp.length;
      pp.forEach(function (nm, L) { /* the Stage, Section and discipline folders inside a My model collapse and hide like the registry folders */
        var pid = g.id + ':' + pp.slice(0, L + 1).join('/');
        if (diff || pv[L] !== nm) { diff = true; if (!hid) { PFK[pid] = []; for (var q = 0; q < g.n; q++) if (g.paths[q].slice(0, L + 1).join('/') === pp.slice(0, L + 1).join('/')) PFK[pid].push(g.id + q); var pk = PFK[pid].filter(keyMatches); h += '<div class="node"' + indent(d + 1 + L) + '>' + eyeBtn('feye', pid, pk) + '<button class="caret" data-col="' + pid + '" aria-label="Collapse">' + (collapsed[pid] ? '&#9656;' : '&#9662;') + '</button>' + ICON.folder + '<span class="lines"><b class="gname fname">' + esc(nm) + '</b></span></div>'; } }
        if (collapsed[pid]) hid = true;
      });
      lastP = pp;
      if (hid) continue;
      var k = g.id + j, w = W[j % W.length], fail = g.sync[j] === 'fail', sel = selected[k] || selected[g.id];
      var mNi = niKey(k);
      h += '<div class="node' + (sel ? ' sel' : '') + (mNi ? ' ni' : '') + (fail ? ' failm' : '') + '"' + indent(ind) + ' data-row="' + k + '">' + eyeBtn('eye', k, [k]) + ICON.cube +
        (g.names ? '<span class="lines"><b class="gname" style="font-weight:400">' + g.names[j] + '</b><span class="ph"></span></span>' : lines(w[0], w[1])) +
        (mNi ? '<span class="ni-tag" title="Did not exist at this date">Not issued</span>' : '<span class="tags">' + (g.sync[j] === 'fail' && showSync ? ALERT : '') + '<span class="tag code">' + g.suit[j] + '</span><span class="tag wide" title="Revision">' + (revAt(g, j, tl.at) || '') + '</span></span>') + '</div>';
    }
  }
  function walkFolder(f, d) {
    if (!folderShown(f)) return;
    var open = !collapsed[f.folder];
    var fids = descIms(f);
    h += '<div class="node' + (fids.length && fids.every(function (i) { return selected[i]; }) ? ' sel' : '') + '"' + indent(d) + ' data-frow="' + f.folder + '">' + eyeBtn('feye', f.folder, keysOfVisible(f)) +
      '<button class="caret" data-col="' + f.folder + '" aria-label="Collapse">' + (open ? '&#9662;' : '&#9656;') + '</button>' + ICON.folder +
      '<span class="lines"><b class="gname fname">' + f.name + '</b></span></div>';
    if (!open) return;
    f.kids.forEach(function (k) { if (typeof k === 'string') walkImodel(gById(k), d + 1); else walkFolder(k, d + 1); });
  }
  registry.forEach(function (f) { if (typeof f === 'string') walkImodel(gById(f), 1); else walkFolder(f, 1); });
  var kidsHtml = h || (anyFilter() ? emptyHtml() : '');
  var rk = keysOfVisible({ kids: registry }), ropen = !collapsed.__root;
  var rids = descIms({ kids: registry });
  h = '<div class="node rootnode' + (rids.length && rids.every(function (i) { return selected[i]; }) ? ' sel' : '') + '"' + indent(0) + ' data-frow="__root">' + eyeBtn('reye', 'root', rk) +
    '<button class="caret" data-col="__root" aria-label="Collapse">' + (ropen ? '&#9662;' : '&#9656;') + '</button>' + ICON.folder +
    '<span class="lines"><b class="gname fname">' + esc(activeView || pmName()) + '</b></span>' +
    (activeView && activeView === defaultView ? '<span class="star on" title="Your default Hierarchy View">&#9733;</span>' : '') +
    '<button class="rootsw" data-root="1" aria-haspopup="menu" title="Switch, edit or create a Hierarchy View">Switch &#9662;</button></div>' + (ropen ? kidsHtml : '');
  document.getElementById('tree').innerHTML = h;
  renderFilter();

  var total = 0, vis = 0; for (var key in hidden) { total++; if (!hidden[key]) vis++; }
  document.getElementById('vcount').textContent = vis + ' of ' + total + ' models visible';
  var any = Object.keys(selected).some(function (k) { return selected[k]; });
  infoBtn.disabled = !any;
  infoBtn.title = any ? 'Details' : 'Select a model or iModel to see details';
  if (!any && !details.hidden) setDetails(false);
  else if (!details.hidden) renderDetails();
  updateTimelineBtn(any);
  renderVtools();
}
/* saved views store metadata only (rules, not model lists); suitability and sync stay live */
var META = ['orig', 'disc', 'stage', 'sect'];
var views = [{ name: 'My Drainage view', meta: { orig: [], disc: ['Drainage'], stage: ['Stage 3'], sect: [] } }];
var activeView = null;
function inMeta(g, M) { return metaOk(g, metaOf(g), M); }
function resetTime() {
  tl.at = null;
  document.getElementById('vBanner').hidden = true; document.querySelector('.viewer').classList.remove('history');
}
/* a Hierarchy View lists models; it opens with nothing on in the viewer, unless it was saved with viewer visibility */
function viewVis(v) {
  groups.forEach(function (g) { keysOf(g.id).forEach(function (k) { hidden[k] = true; }); });
  if (!v || !v.vis) return 0;
  var skipped = 0;
  v.vis.forEach(function (k) { if (hidden[k] === undefined) return; if (failKey(k) || niKey(k)) { skipped++; return; } hidden[k] = false; });
  return skipped;
}
function applyView(name) {
  resetTime();
  selected = {}; /* a Hierarchy View is its own scene: selection, details and timeline start fresh */
  var v = views.filter(function (x) { return x.name === name; })[0];
  activeView = v ? v.name : null;
  META.forEach(function (k) { F[k] = v ? v.meta[k].slice() : []; });
  var sk = v ? viewVis(v) : 0;
  renderTree();
  if (v && v.vis) toast('Opened "' + v.name + '" with its saved viewer visibility' + (sk ? '. ' + sk + (sk > 1 ? ' models' : ' model') + ' can no longer be shown and stay off' : ''));
}
var defaultView = null; /* name of the user's default hierarchy; null = Project model */
try {
  var sv = JSON.parse(localStorage.getItem('bicHierarchies') || 'null');
  if (sv && sv.views) { views = sv.views; defaultView = sv.def || null; }
} catch (err) {}
function persist() { try { if (curState === 'My models') { myStore = { views: views, def: defaultView }; localStorage.setItem('bicHierarchiesMy', JSON.stringify(myStore)); } else localStorage.setItem('bicHierarchies', JSON.stringify({ views: views, def: defaultView })); } catch (err) {} }
(function () {
  var v = views.filter(function (x) { return x.name === defaultView; })[0];
  if (v) { activeView = v.name; META.forEach(function (k) { F[k] = v.meta[k].slice(); }); }
})();
function emptyHtml() {
  var M = activeView ? viewMeta(activeView) : null;
  if (M && countIn(curState, M) === 0) {
    var other = Object.keys(DATA).filter(function (n) { return n !== curState && countIn(n, M) > 0; }).map(function (n) {
      return '<button class="link" data-emptystate="' + n + '">Open in ' + n + ' (' + countIn(n, M) + ' models)</button>';
    }).join('');
    return '<div class="fempty"><b>No models match this Hierarchy View in ' + curState + '.</b><div class="empty-actions">' + other + '<button class="link" data-emptyact="pm">Switch to ' + pmName() + '</button></div></div>';
  }
  return '<div class="fempty">No models match these filters.</div>';
}
function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
var editingIdx = null;
function miRow(idx, label, name) {
  var cur = (activeView || '') === name, def = (defaultView || '') === name;
  if (idx >= 0 && editingIdx === idx) {
    return '<div class="mi edit"><input type="text" id="miName" value="' + esc(label) + '" aria-label="Hierarchy View name">' +
      '<button class="act-ok" data-ok="' + idx + '">OK</button>' +
      '<button class="act-del" data-trash="' + idx + '" title="Delete this Hierarchy View" aria-label="Delete Hierarchy View">Delete</button>' +
      '<button class="act-x" data-cancel="1" title="Cancel" aria-label="Cancel">&#10005;</button></div>';
  }
  var cnt = countIn(curState, idx < 0 ? null : views[idx].meta);
  return '<div class="mi' + (cur ? ' cur' : '') + (idx >= 0 && cnt === 0 ? ' dim' : '') + '"><button class="mi-main" data-pick="' + idx + '" role="menuitem">' + (cur ? '&#10003; ' : '') + esc(label) + ' <span class="vc">' + cnt + '</span>' + (idx >= 0 && views[idx].vis ? ' <span class="vc" title="Includes saved viewer visibility">&#9673; visibility</span>' : '') + '</button>' +
    (idx >= 0 ? '<button class="pen" data-edit="' + idx + '" title="Rename or delete" aria-label="Edit Hierarchy View">&#9998;</button>' : '') +
    '<button class="star' + (def ? ' on' : '') + '" data-def="' + idx + '" title="' + (def ? 'Default. Click to unset' : 'Set as my default') + '" aria-label="Set as default">' + (def ? '&#9733;' : '&#9734;') + '</button></div>';
}
function renderViews() {
  document.getElementById('rootMenu').innerHTML = '<div class="mh">Hierarchy Views</div>' + miRow(-1, pmName(), '') +
    views.map(function (v, i) { return miRow(i, v.name, v.name); }).join('') +
    '<hr><button class="act" data-act="new">+ Create new Hierarchy View</button>';
  var hint = document.getElementById('vhint'), n = 0;
  if (activeView) {
    var M = views.filter(function (x) { return x.name === activeView; })[0].meta;
    groups.forEach(function (g) { for (var i = 0; i < g.n; i++) if (!mOk(g, i, M) && g.sync[i] === 'fail') n++; });
  } else closeEdit();
  hint.hidden = !n;
  document.getElementById('vhintTxt').textContent = n + (n === 1 ? ' model' : ' models') + ' outside this Hierarchy View ' + (n === 1 ? 'has' : 'have') + ' a sync failure';
}
var vedit = document.getElementById('vedit');
function closeEdit() { vedit.hidden = true; vedit.innerHTML = ''; }
vedit.addEventListener('click', function (e) {
  var id = e.target.id;
  if (id === 'vcancel') return closeEdit();
  if (id === 'vrenOk') {
    var n = document.getElementById('vrenName').value.trim();
    if (!n) return toast('Give the Hierarchy View a name');
    if (n !== activeView && views.some(function (v) { return v.name === n; })) return toast('A hierarchy with that name already exists');
    views.forEach(function (v) { if (v.name === activeView) v.name = n; });
    if (defaultView === activeView) defaultView = n;
    activeView = n; persist(); closeEdit(); renderTree(); toast('Hierarchy renamed');
  } else if (id === 'vdelOk') {
    views = views.filter(function (v) { return v.name !== activeView; });
    if (defaultView === activeView) defaultView = null;
    persist(); closeEdit(); applyView(''); toast('Hierarchy deleted');
  }
});
/* ---------- Manage Versions page: every change of one iModel as a list ---------- */
var tlHidFrom = false; /* the preview was launched from the Hidden tab of Manage Versions */
var vpFrom = null; /* iModel whose Manage Versions page launched the current preview */
var vp = { edDesc: null, q: '', fFrom: '', fTo: '', fBy: '', fModel: '', fId: '', ai: false, open: {}, id: null, tab: 'all', desc: true, editing: null };
var hideStore = {}; /* "key|i" -> true: changesets this user hid. They leave the list and the timeline, but the history itself is untouched */
function isHid(key, i) { return !!hideStore[key + '|' + i]; }
var CS_USERS = ['Priya Nair', 'Arun Kumar', 'Maria Santos', 'Daniel Reyes'];
function csBy(g, i) { return CS_USERS[hashStr(g.id + '|by|' + i) % CS_USERS.length]; }
function vpFiltersOn() { return !!(vp.q || vp.fFrom || vp.fTo || vp.fBy || vp.fModel || vp.fId); }
function isoLocal(s) { var a = s.split('-'); return new Date(+a[0], +a[1] - 1, +a[2]).getTime(); }
function vpMatch(g, r) {
  var t = TL_START + r.f * (TL_END - TL_START);
  if (vp.fFrom && t < isoLocal(vp.fFrom)) return false;
  if (vp.fTo && t >= isoLocal(vp.fTo) + 86400000) return false;
  if (vp.fBy && csBy(g, r.i) !== vp.fBy) return false;
  if (vp.fModel && !changeModels(g, r.i).some(function (x) { return x.name === vp.fModel; })) return false;
  if (vp.fId) { var q = vp.fId.replace('#', '').toLowerCase(); if (String(r.n).indexOf(q) < 0 && (g.id + '-cs-' + r.n).toLowerCase().indexOf(q) < 0) return false; }
  if (vp.q && ((r.name || '') + ' ' + descOf(g, r.i)).toLowerCase().indexOf(vp.q.toLowerCase()) < 0) return false;
  return true;
}
function vpFilterReset() { vp.q = vp.fFrom = vp.fTo = vp.fBy = vp.fModel = vp.fId = ''; closeCf(); }
var descStore = {}; /* "key|i" -> text the author wrote; '' means they cleared or dismissed the draft; absent means the default (AI draft when AI is on) */
function descOf(g, i) { var k = g.id + '|' + i; if (k in descStore) return descStore[k]; return vp.ai ? aiDescribe(g, i) : ''; }
var nvStore = {}; /* "key|i" -> name, or null when a name was removed; anything absent follows the sample rule */
function nvName(key, i, own) {
  var k = key + '|' + i;
  if (k in nvStore) return nvStore[k];
  var gg = own && gById(key);
  return own && (i === 1 || i === 4 || (gg && gg.id === key && i === burstMid(gg))) ? NV_NAMES[hashStr(key + i) % NV_NAMES.length] : null;
}
/* the middle changeset of the busiest burst (changesets a few hours apart) of an iModel; it carries a named version so a mixed cluster can be seen */
function burstMid(g) {
  var fs = eventFracs(g.id, g), best = null, run = [0];
  for (var i = 1; i <= fs.length; i++) { if (i < fs.length && fs[i] - fs[i - 1] < 0.0004) run.push(i); else { if (run.length > 1 && (!best || run.length >= best.length)) best = run; run = [i]; } }
  return best ? best[Math.floor(best.length / 2)] : -1;
}
function vpRows(g) {
  var own = isOwn(g);
  return eventFracs(g.id, g).map(function (f, i) { return { i: i, n: i + 1, f: f, name: nvName(g.id, i, own), hid: isHid(g.id, i) }; });
}
/* sample "what changed" figures and suggestions for why a changeset might be worth naming */
var MODEL_POOL = ['Platform finishes', 'Station furniture', 'Ceiling grid', 'Wayfinding and signage', 'Lighting layout', 'Door schedule', 'Platform furniture'];
/* a changeset is created on the iModel, but it touches individual models: which ones, and what happened to each */
function changeModels(g, i) {
  var ev = eventFracs(g.id, g)[i], out = [];
  for (var j = 0; j < g.n; j++) {
    var ts = mTokens(g, j), k = -1;
    ts.forEach(function (x, n) { if (Math.abs(x.at - ev) < 1e-9) k = n; });
    if (k < 0) continue;
    var t = ts[k], m = { name: mName(g, j) };
    if (k === 0) m.added = true;                                   /* new model in the iModel */
    else {
      m.rev = ts[k - 1].rev + ' â†’ ' + t.rev;                   /* new revision: P01.01 â†’ P01.02 in WIP, P01 â†’ P02 in Shared */
      if (curState === 'WIP' && !t.wip) m.promo = true;            /* a WIP file promoted to Shared takes the next Shared revision */
      var sc = g.suit && g.suit[j], nn = sc ? +sc.slice(1) : 0;
      if (!t.wip && k === ts.length - 1 && nn > 1) m.suit = sc.charAt(0) + (nn - 1) + ' â†’ ' + sc;
    }
    out.push(m);
  }
  return out;
}
/* a: models added, m: models with a new revision, r: models with a new suitability (kept as a/m/r for the bar) */
function changeCounts(g, i) {
  var c = { a: 0, m: 0, r: 0 };
  changeModels(g, i).forEach(function (x) { if (x.added) c.a++; if (x.rev) c.m++; if (x.suit) c.r++; });
  return c;
}
function changeTotal(c) { return c.a + c.m + c.r; }
function changeModelCount(g, i) { return changeModels(g, i).length; }
function suggestions(g, rows) {
  var out = {}, biggest = null, best = null;
  rows.forEach(function (r) {
    if (r.name) return;
    var sn = changeModels(g, r.i).filter(function (x) { return x.suit; }).length;
    if (rows.length >= 5 && r.i === 3) out[r.i] = { why: 'Last change before transmittal TR-012', name: 'Issued for TR-012' };
    else if (sn && (!best || sn > best.n)) best = { i: r.i, n: sn };
    else if (!biggest || changeModelCount(g, r.i) > changeModelCount(g, biggest.i)) biggest = r;
  });
  if (best && !out[best.i]) out[best.i] = { why: best.n + (best.n > 1 ? ' models' : ' model') + ' moved to a higher suitability', name: 'Issued for review' };
  if (biggest && !out[biggest.i]) out[biggest.i] = { why: 'Most models changed (' + changeModelCount(g, biggest.i) + ')', name: 'Major update' };
  return out;
}
function openVersions(id, from, to) {
  if (!isOwn(gById(id))) return toast('Manage Versions is only available for iModels you author');
  vp.id = id; vp.tab = 'all'; vp.desc = true; vp.editing = null; vp.edDesc = null; vp.open = {};
  var g = gById(id); vpFilterReset(); if (from) { vp.fFrom = from; vp.fTo = to || from; } /* opened from a cluster on the Timeline: only that date, the user can clear it */
  document.getElementById('vpCrumb').innerHTML = pathOf(id).concat(g.name).map(function (n, i, a) { return (i === a.length - 1 ? '<b style="color:var(--fg);font-weight:600">' : '<span>') + esc(n) + (i === a.length - 1 ? '</b>' : '</span>'); }).join('<span>&rsaquo;</span>');
  document.getElementById('vpTag').textContent = g.tag;
  document.getElementById('vpage').hidden = false;
  renderVersions();
  document.getElementById('vpBack').focus();
}
function closeVersions() { document.getElementById('vpage').hidden = true; vp.id = null; if (tl.open) renderTimeline(); }
/* AI assist: a one-line description written from the model-level diff (a draft; the user is never forced to keep it) */
function aiDescribe(g, i) {
  var ms = changeModels(g, i), add = [], rev = [], suit = [];
  ms.forEach(function (x) { if (x.added) add.push(x.name); if (x.rev) rev.push(x.name); if (x.suit) suit.push(x.suit.split(' \u2192 ')[1]); });
  var out = [];
  if (add.length) out.push('Added ' + add.join(', '));
  if (rev.length) out.push('Revised ' + rev.join(', '));
  if (suit.length) out.push(suit.length + (suit.length > 1 ? ' models' : ' model') + ' promoted to ' + suit[0]);
  return out.join('. ') + '.';
}
/* changesets that look like noise: one or two models with only a new revision, nothing named, nothing suggested */
function aiLowImpact(g, rows, sug) {
  return rows.filter(function (r) { return !r.name && !r.hid && !sug[r.i] && changeModelCount(g, r.i) <= 2 && !changeCounts(g, r.i).a && !changeCounts(g, r.i).r; });
}
function descCell(g, r) {
  if (vp.edDesc === r.i) return '<input type="text" id="vpDesc" value="' + esc(descOf(g, r.i)) + '" placeholder="Add a description" aria-label="Changeset description">';
  var k = g.id + '|' + r.i, t = descOf(g, r.i), ai = vp.ai && !(k in descStore);
  return '<button class="desc-btn" data-vdesc="' + r.i + '" title="Click to edit the description">' + (t ? (ai ? '<span class="ai-desc"><span class="sp">âœ¦</span>' + esc(t) + '</span>' : '<span class="ai-desc">' + esc(t) + '</span>') : '<span class="desc-add">Add description</span>') + '</button>';
}
function commitDesc(save) {
  if (vp.edDesc === null) return;
  var g = gById(vp.id), i = vp.edDesc, inp = document.getElementById('vpDesc'), changed = false;
  vp.edDesc = null;
  if (save && inp) {
    var v = inp.value.trim(), cur = descOf(g, i);
    if (v !== cur) { descStore[g.id + '|' + i] = v; changed = true; }
  }
  renderVersions();
  if (changed) toast('Description saved');
}
function renderVersions() {
  var g = gById(vp.id), own = isOwn(g), allRows = vpRows(g);
  var rows = allRows.filter(function (r) { return !r.hid; }), hidRows = allRows.filter(function (r) { return r.hid; });
  var named = rows.filter(function (r) { return r.name; }), sug = own && vp.ai ? suggestions(g, rows) : {};
  if (!vp.ai && vp.tab === 'sug') vp.tab = 'all';
  document.getElementById('vpAi').hidden = !own || !vp.ai;
  var sugRows = rows.filter(function (r) { return sug[r.i]; });
  document.getElementById('vtAll').textContent = (own ? 'All changes' : 'All shares received') + ' (' + rows.length + ')';
  document.getElementById('vtNamed').textContent = 'Named versions (' + named.length + ')';
  document.getElementById('vtSug').innerHTML = 'Suggested (' + sugRows.length + ')' + relTag('ai');
  document.getElementById('vtSug').hidden = !own || !vp.ai;
  document.getElementById('vtHid').innerHTML = 'Hidden (' + hidRows.length + ')' + relTag('hide');
  document.querySelectorAll('[data-vtab]').forEach(function (b) { b.classList.toggle('on', b.dataset.vtab === vp.tab); });
  var list = (vp.tab === 'hid' ? hidRows : vp.tab === 'named' ? named : vp.tab === 'sug' ? sugRows : rows).slice().sort(function (a, b) { return vp.desc ? b.f - a.f : a.f - b.f; });
  var fOn = vpFiltersOn(), before = list.length;
  if (fOn) list = list.filter(function (r) { return vpMatch(g, r); });
  document.getElementById('vpFilt').hidden = !fOn;
  document.getElementById('vfCount').textContent = fOn ? list.length + ' of ' + before + ' shown' : '';
  var low = own && vp.ai && vp.tab === 'all' ? aiLowImpact(g, rows, suggestions(g, rows)) : [];
  var h = low.length ? '<div class="ai-note"><span class="sp">\u2726</span><span>' + low.length + ' changeset' + (low.length > 1 ? 's look' : ' looks') + ' low-impact (only a new revision on 1\u20132 models, nothing named). Hide ' + (low.length > 1 ? 'them' : 'it') + ' for everyone to keep the list and timeline clean?</span><button class="btn sm" id="vpHideLow">Review and hide</button>' + relTag('ai') + '</div>' : '';
  h += '<div class="vp-row vp-hd"><span class="hc">' + (own ? 'Changeset' + cfBtn('id', 'changeset ID') : 'Share') + '</span><span class="hc">Description' + (own ? cfBtn('desc', 'description') + relTag('search') : '') + '</span><span class="hc">' + (own ? 'Models changed' + cfBtn('model', 'model') : 'What was shared') + '</span><span class="hc">' + (own ? 'Created by' + cfBtn('by', 'created by') + relTag('createdBy') : 'Shared by') + '</span>' +
    '<span class="hc"><button id="vpSort" aria-label="Sort by date">Date ' + (vp.desc ? '&#9662;' : '&#9652;') + '</button>' + (own ? cfBtn('date', 'date') : '') + '</span><span>Named version</span><span></span></div>';
  if (!list.length && fOn) h += '<div class="vp-empty">No changesets match these filters. Clear the filters to see the full list.</div>';
  else if (!list.length) h += '<div class="vp-empty">' + (vp.tab === 'hid' ? 'Nothing hidden. Use the row menu on a changeset to hide it from this list and the timeline for everyone with access.' : vp.tab === 'sug' ? 'No suggestions right now.' : 'No named versions yet. Open All changes and name a changeset to mark it for downstream use.') + '</div>';
  list.forEach(function (r, n) {
    var nv;
    if (r.hid) nv = '<span style="color:var(--muted)">Hidden for everyone with access</span><button class="link" data-vunhide="' + r.i + '">Unhide</button>';
    else if (!own) nv = '<span style="color:var(--muted)">Not applicable to received iModels</span>';
    else if (vp.editing === r.i) nv = '<input type="text" id="vpName" value="' + esc(r.name || (sug[r.i] ? sug[r.i].name : '')) + '" placeholder="Version name" aria-label="Version name">' + (!r.name && sug[r.i] ? '<span class="ai-tag" title="Suggested from how your project names versions">\u2726 AI draft</span>' : '') + '<button class="btn sm" data-vsave="' + r.i + '">Save</button>' +
      (r.name ? '<button class="link" data-vclear="' + r.i + '">Remove name</button>' : '') + '<button class="link" data-vcancel="1">Cancel</button>';
    else if (r.name) nv = '<span class="pill-nv" title="' + esc(r.name) + '"><i class="ev own nv"></i><b>' + esc(r.name) + '</b><span style="color:var(--muted);font-size:11px">#' + r.n + '</span></span><button class="link" data-vedit="' + r.i + '">Edit</button>';
    else nv = '<span class="vp-sugcell">' + (sug[r.i] ? '<span><span class="sug">Suggested</span><span class="sug-why">' + esc(sug[r.i].why) + '</span></span>' : '') + '<button class="link" data-vedit="' + r.i + '">Name this version</button></span>';
    var c = changeCounts(g, r.i), tot = changeTotal(c), nm = changeModelCount(g, r.i);
    var chg;
    if (own) {
      var open = !!vp.open[r.i], parts = [];
      if (c.a) parts.push(c.a + ' added'); if (c.m) parts.push(c.m + ' new revision' + (c.m > 1 ? 's' : '')); if (c.r) parts.push(c.r + ' new suitability');
      chg = '<span class="vp-chg"><span class="nums">' + parts.join(' \u00b7 ') + '</span><span class="bar"><i class="a" style="width:' + c.a / tot * 100 + '%"></i><i class="m" style="width:' + c.m / tot * 100 + '%"></i><i class="r" style="width:' + c.r / tot * 100 + '%"></i></span>' +
        '<button class="link vp-exp" data-vexp="' + r.i + '" aria-expanded="' + open + '">' + nm + (nm > 1 ? ' models' : ' model') + (open ? ' \u25B4' : ' \u25BE') + '</button></span>';
    } else chg = '<span class="vp-chg"><span>' + (3 + r.n * 4) + ' models updated</span></span>';
    h += '<div class="vp-row' + (r.name ? ' named' : '') + '"><span>' + (own ? '#' + r.n : 'Share ' + r.n) + '</span>' + (own ? descCell(g, r) : '<span class="ph" style="width:' + (50 + (r.n * 17) % 40) + '%"></span>') + chg + (own ? '<span>' + esc(csBy(g, r.i)) + '</span>' : '<span class="ph" style="width:60%"></span>') + '<span>' + fmtDate(r.f) + '</span><span class="vp-nv">' + nv + '</span>' +
      '<button class="tb" style="width:30px;height:30px" aria-label="More actions" title="More actions" data-vmore="' + r.i + '"><svg width="16" height="16" viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.6" fill="#3a3a3a"/><circle cx="12" cy="12" r="1.6" fill="#3a3a3a"/><circle cx="19" cy="12" r="1.6" fill="#3a3a3a"/></svg></button></div>';
    if (own && vp.open[r.i]) h += '<div class="vp-sub"><div class="vp-sub-h">Models changed in changeset #' + r.n + '</div>' + changeModels(g, r.i).map(function (x) {
      return '<div class="vp-sub-r"><svg width="14" height="14" viewBox="0 0 24 24" class="ico"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/></svg><span class="nm">' + esc(x.name) + '</span><span class="kd">' + (x.added ? 'Added' : x.promo ? 'Promoted to Shared' : 'New revision') + '</span><span class="su">' + (x.rev || '') + '</span><span class="su">' + (x.suit ? 'Suitability ' + x.suit : '') + '</span></div>';
    }).join('') + '</div>';
  });
  document.getElementById('vpTable').innerHTML = h;
  var inp = document.getElementById('vpName') || document.getElementById('vpDesc'); if (inp) { inp.focus(); inp.select(); }
}
document.getElementById('vpBack').addEventListener('click', closeVersions);
document.getElementById('vfClear').addEventListener('click', function () { vpFilterReset(); renderVersions(); });
/* column filters: a funnel in each header opens a small popover for that column */
var cfPop = document.createElement('div'), cfKey = null;
cfPop.className = 'cfpop'; cfPop.hidden = true; document.body.appendChild(cfPop);
function closeCf() { cfKey = null; if (typeof cfPop !== 'undefined') cfPop.hidden = true; }
var CF_FIELDS = { id: ['fId'], desc: ['q'], model: ['fModel'], by: ['fBy'], date: ['fFrom', 'fTo'] };
function cfOn(k) { return CF_FIELDS[k].some(function (f) { return !!vp[f]; }); }
function cfBtn(k, label) { return '<button class="cf' + (cfOn(k) ? ' on' : '') + '" data-cf="' + k + '" aria-label="Filter by ' + label + '" title="Filter by ' + label + '"><svg width="12" height="12" viewBox="0 0 24 24"><path d="M3 4h18l-7 8v7l-4 2v-9z"/></svg></button>'; }
function openCf(btn, k) {
  if (cfKey === k && !cfPop.hidden) return closeCf();
  var g = gById(vp.id), rows = vpRows(g), h = '';
  if (k === 'id') h = '<label>Changeset ID<input type="text" data-cff="fId" placeholder="e.g. 12" value="' + esc(vp.fId) + '"></label>';
  else if (k === 'desc') h = '<label>Description or version name contains<input type="text" data-cff="q" placeholder="Search" value="' + esc(vp.q) + '"></label>';
  else if (k === 'date') h = '<label>From<input type="date" data-cff="fFrom" value="' + esc(vp.fFrom) + '"></label><label>To<input type="date" data-cff="fTo" value="' + esc(vp.fTo) + '"></label>';
  else {
    var vals = [];
    rows.forEach(function (r) { if (k === 'by') { var b = csBy(g, r.i); if (vals.indexOf(b) < 0) vals.push(b); } else changeModels(g, r.i).forEach(function (x) { if (vals.indexOf(x.name) < 0) vals.push(x.name); }); });
    var f = k === 'by' ? 'fBy' : 'fModel';
    h = '<label>' + (k === 'by' ? 'Created by' : 'Model') + '<select data-cff="' + f + '"><option value="">' + (k === 'by' ? 'Anyone' : 'Any model') + '</option>' + vals.sort().map(function (v) { return '<option' + (vp[f] === v ? ' selected' : '') + '>' + esc(v) + '</option>'; }).join('') + '</select></label>';
  }
  cfPop.innerHTML = h + '<button class="link" data-cfclear="' + k + '" style="align-self:flex-start">Clear</button>';
  cfKey = k; cfPop.hidden = false;
  var r = btn.getBoundingClientRect();
  cfPop.style.left = Math.min(Math.max(8, r.left - 20), window.innerWidth - cfPop.offsetWidth - 8) + 'px'; cfPop.style.top = (r.bottom + 6) + 'px';
  var first = cfPop.querySelector('input,select'); if (first) first.focus();
}
cfPop.addEventListener('input', function (e) { var f = e.target.dataset.cff; if (!f) return; vp[f] = e.target.value.trim(); vp.editing = null; renderVersions(); });
cfPop.addEventListener('click', function (e) { var c = e.target.closest('[data-cfclear]'); if (!c) return; CF_FIELDS[c.dataset.cfclear].forEach(function (f) { vp[f] = ''; }); closeCf(); renderVersions(); });
document.addEventListener('mousedown', function (e) { if (!cfPop.hidden && !cfPop.contains(e.target) && !e.target.closest('[data-cf]')) closeCf(); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !cfPop.hidden) { closeCf(); e.stopPropagation(); } }, true);
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !document.getElementById('vpage').hidden && !(e.target && (e.target.id === 'vpName' || e.target.id === 'vpDesc'))) closeVersions(); });
document.querySelectorAll('[data-vtab]').forEach(function (b) { b.addEventListener('click', function () { vp.tab = b.dataset.vtab; vp.editing = null; renderVersions(); }); });
document.getElementById('vpTable').addEventListener('click', function (e) {
  var t = e.target.closest('button'); if (!t) return;
  var D = t.dataset;
  if (D.cf) return openCf(t, D.cf);
  if (D.vdesc !== undefined) { vp.edDesc = +D.vdesc; vp.editing = null; return renderVersions(); }
  if (t.id === 'vpHideLow') {
    var g0 = gById(vp.id), rr = vpRows(g0).filter(function (r) { return !r.hid; }), ids = aiLowImpact(g0, rr, suggestions(g0, rr)).map(function (r) { return r.i; });
    ids.forEach(function (i) { hideStore[g0.id + '|' + i] = true; }); renderVersions();
    return toastUndo(ids.length + ' changeset' + (ids.length > 1 ? 's' : '') + ' hidden for everyone with access', function () { ids.forEach(function (i) { delete hideStore[g0.id + '|' + i]; }); renderVersions(); });
  }
  if (t.id === 'vpSort') vp.desc = !vp.desc;
  else if (D.vedit !== undefined) vp.editing = +D.vedit;
  else if (D.vcancel) vp.editing = null;
  else if (D.vsave !== undefined) {
    var nm = document.getElementById('vpName').value.trim();
    if (!nm) return toast('Give the version a name');
    nvStore[vp.id + '|' + D.vsave] = nm; vp.editing = null; toast('Named version saved. It shows on the timeline');
  } else if (D.vclear !== undefined) { nvStore[vp.id + '|' + D.vclear] = null; vp.editing = null; toast('Name removed'); }
  else if (D.vexp !== undefined) vp.open[D.vexp] = !vp.open[D.vexp];
  else if (D.vunhide !== undefined) { delete hideStore[vp.id + '|' + D.vunhide]; toast('Changeset unhidden for everyone. It is back in the list and on the timeline'); }
  else if (D.vmore !== undefined) return openRowMenu(t, +D.vmore);
  renderVersions();
});
document.getElementById('vpTable').addEventListener('focusout', function (e) { if (e.target.id === 'vpDesc') commitDesc(true); });
document.getElementById('vpTable').addEventListener('keydown', function (e) {
  if (e.target.id === 'vpDesc') { if (e.key === 'Enter') commitDesc(true); else if (e.key === 'Escape') { e.stopPropagation(); commitDesc(false); } return; }
  if (e.target.id !== 'vpName') return;
  if (e.key === 'Enter') { var b = document.querySelector('[data-vsave]'); if (b) b.click(); }
  else if (e.key === 'Escape') { e.stopPropagation(); vp.editing = null; renderVersions(); }
});
/* release tags for fields inside cards and menus (defined early because menus are built at load) */
var REL_FIELDS = { modifiedBy: 'LA 2', createdBy: 'LA 2', customMeta: 'LA 2', preview: 'LA 1', copyId: 'LA 2', hide: 'LA 2', ai: 'AI', search: 'LA 2' };
/* three-dot menu on a changeset row */
var rowMenu = document.createElement('div'), rowMenuBtn = null, rowMenuFor = null;
rowMenu.className = 'rootmenu'; rowMenu.hidden = true; rowMenu.style.minWidth = '190px'; rowMenu.style.zIndex = 60;
rowMenu.innerHTML = '<button class="act" data-rmact="preview" role="menuitem">Preview in viewer'+relTag('preview')+'</button><button class="act" data-rmact="copy" role="menuitem">Copy changeset ID'+relTag('copyId')+'</button><button class="act" data-rmact="hide" role="menuitem">Hide changeset'+relTag('hide')+'</button>';
document.body.appendChild(rowMenu);
function closeRowMenu() { rowMenu.hidden = true; if (rowMenuBtn) rowMenuBtn.classList.remove('is-open'); rowMenuBtn = null; }
function openRowMenu(btn, i) {
  var again = rowMenuBtn === btn; closeRowMenu(); if (again) return;
  rowMenuBtn = btn; rowMenuFor = i; rowMenu.hidden = false; btn.classList.add('is-open');
  rowMenu.lastChild.innerHTML = (isHid(vp.id, i) ? 'Unhide changeset' : 'Hide changeset') + relTag('hide');
  var g = gById(vp.id); 
  var r = btn.getBoundingClientRect();
  rowMenu.style.left = Math.max(8, r.right - rowMenu.offsetWidth) + 'px';
  rowMenu.style.top = (r.bottom + 4) + 'px';
}
rowMenu.addEventListener('click', function (e) {
  var a = e.target.closest('[data-rmact]'); if (!a) return;
  var g = gById(vp.id), id = g.id + '-cs-' + (rowMenuFor + 1), i = rowMenuFor; closeRowMenu();
  if (a.dataset.rmact === 'hide') {
    var k = g.id + '|' + i;
    if (hideStore[k]) { delete hideStore[k]; renderVersions(); return toast('Changeset unhidden for everyone. It is back in the list and on the timeline'); }
    if (vpRows(g)[i].name) return toast('Remove the version name before hiding this changeset');
    hideStore[k] = true; renderVersions();
    return toastUndo('Changeset #' + (i + 1) + ' hidden for everyone with access', function () { delete hideStore[k]; renderVersions(); toast('Changeset #' + (i + 1) + ' unhidden'); });
  }
  if (a.dataset.rmact === 'preview') {
    /* go back to Models with only this iModel selected and the playhead on this changeset */
    var r = vpRows(g)[i], fromHid = vp.tab === 'hid'; closeVersions();
    selected = {}; selected[g.id] = true; renderTree();
    setTimeline(true); vpFrom = g.id; tlHidFrom = fromHid; setAt(r.f); renderTimeline();
    return toast('Previewing changeset #' + r.n + ' of ' + g.name + ' \u00b7 not live');
  }
  try { navigator.clipboard.writeText(id); } catch (x) {}
  toast((isOwn(g) ? 'Changeset' : 'Share') + ' ID copied: ' + id);
});
document.addEventListener('click', function (e) { if (!rowMenu.contains(e.target) && !e.target.closest('[data-vmore]')) closeRowMenu(); });
/* three-dot menu on iModel rows (shown on hover) */
var imMenu = document.createElement('div'), imMenuFor = null, imMenuBtn = null;
imMenu.className = 'rootmenu'; imMenu.hidden = true; imMenu.style.minWidth = '190px';
imMenu.innerHTML = '<button class="act" data-imact="versions" role="menuitem">Manage Versions</button>';
document.body.appendChild(imMenu);
function closeImMenu() { imMenu.hidden = true; if (imMenuBtn) imMenuBtn.classList.remove('is-open'); imMenuBtn = null; }
function openImMenu(btn, id) {
  var again = imMenuBtn === btn; closeImMenu(); if (again) return;
  imMenuFor = id; imMenuBtn = btn; btn.classList.add('is-open'); imMenu.hidden = false;
  var r = btn.getBoundingClientRect();
  imMenu.style.left = Math.max(8, Math.min(r.left, window.innerWidth - imMenu.offsetWidth - 8)) + 'px';
  imMenu.style.top = (r.bottom + 4) + 'px';
}
imMenu.addEventListener('click', function (e) {
  if (!e.target.closest('[data-imact]')) return;
  var g = gById(imMenuFor); closeImMenu();
  openVersions(g.id);
});
document.addEventListener('click', function (e) { if (!imMenu.contains(e.target)) closeImMenu(); });
document.getElementById('tree').addEventListener('scroll', closeImMenu);
var rootMenu = document.getElementById('rootMenu');
function setMenu(open) { rootMenu.hidden = !open; if (!open) editingIdx = null; }
function openMenuAt(btn) {
  if (!rootMenu.hidden) return setMenu(false);
  var r = btn.getBoundingClientRect();
  rootMenu.hidden = false;
  rootMenu.style.left = Math.max(8, Math.min(r.right - rootMenu.offsetWidth, window.innerWidth - rootMenu.offsetWidth - 8)) + 'px';
  rootMenu.style.top = (r.bottom + 4) + 'px';
}
document.addEventListener('click', function (e) { if (e.composedPath().indexOf(rootMenu) < 0) setMenu(false); });
function commitRename(idx) {
  var n = document.getElementById('miName').value.trim(), old = views[idx].name;
  if (!n) return toast('Give the Hierarchy View a name');
  if (n !== old && views.some(function (v) { return v.name === n; })) return toast('A Hierarchy View with that name already exists');
  views[idx].name = n; if (activeView === old) activeView = n; if (defaultView === old) defaultView = n;
  setMenu(false); persist(); renderTree(); toast('Hierarchy View renamed');
}
rootMenu.addEventListener('keydown', function (e) {
  if (e.target.id !== 'miName') return;
  if (e.key === 'Enter') commitRename(editingIdx); else if (e.key === 'Escape') { editingIdx = null; renderViews(); }
});
rootMenu.addEventListener('click', function (e) {
  var t = e.target.closest('button'); if (!t) return;
  var D = t.dataset;
  if (D.edit !== undefined) { editingIdx = +D.edit; renderViews(); var f = document.getElementById('miName'); f.focus(); f.select(); return; }
  if (D.cancel) { editingIdx = null; return renderViews(); }
  if (D.ok !== undefined) return commitRename(+D.ok);
  if (D.trash !== undefined) {
    var gone = views[+D.trash].name;
    views.splice(+D.trash, 1); setMenu(false);
    if (defaultView === gone) defaultView = null;
    persist(); toast('Hierarchy View deleted');
    return gone === activeView ? applyView('') : renderTree();
  }
  if (t.dataset.def !== undefined) {
    var nm = +t.dataset.def < 0 ? null : views[+t.dataset.def].name;
    defaultView = defaultView === nm ? null : nm; persist(); renderTree();
    return toast(defaultView ? 'Default set. "' + defaultView + '" opens each time you come back' : 'Default cleared. ' + pmName() + ' opens each time');
  }
  if (t.dataset.pick !== undefined) { setMenu(false); return applyView(+t.dataset.pick < 0 ? '' : views[+t.dataset.pick].name); }
  var a = t.dataset.act; setMenu(false);
  if (a === 'new') {
    applyView('');
    var fp = document.getElementById('fpanel'); fp.hidden = false;
    var fb = document.getElementById('filter'); fb.classList.add('on'); fb.setAttribute('aria-pressed', 'true');
    document.getElementById('vsaveBox').hidden = false; syncSave(); document.getElementById('vname').focus();
    toast('Pick metadata values, name the Hierarchy View and save');
  }
});
document.getElementById('vhintGo').addEventListener('click', function () { applyView(''); F.sync = ['Failed']; showSync = true; renderTree(); });
document.getElementById('vsaveBtn').addEventListener('click', function () {
  var b = document.getElementById('vsaveBox'); b.hidden = !b.hidden; if (!b.hidden) { var n = document.getElementById('vname'); if (!n.value) n.value = activeView || ''; n.focus(); }
  syncSave();
});
document.getElementById('vsaveOk').addEventListener('click', function () {
  var name = document.getElementById('vname').value.trim();
  if (!META.some(function (k) { return F[k].length; })) return toast('Pick at least one metadata value to save a Hierarchy View');
  if (!name) return toast('Give the Hierarchy View a name');
  var meta = {}; META.forEach(function (k) { meta[k] = F[k].slice(); });
  var keepVis = document.getElementById('vsaveVis').checked, vis = null;
  if (keepVis) { vis = []; groups.forEach(function (g) { keysOf(g.id).forEach(function (k) { if (!hidden[k]) vis.push(k); }); }); }
  views = views.filter(function (v) { return v.name !== name; }); views.push({ name: name, meta: meta, vis: vis });
  document.getElementById('vsaveVis').checked = false;
  activeView = name; document.getElementById('vname').value = ''; document.getElementById('vsaveBox').hidden = true; syncSave();
  persist(); renderTree(); toast(vis ? 'Hierarchy View saved with viewer visibility (' + vis.length + (vis.length === 1 ? ' model' : ' models') + '). Suitability and sync filters are not part of it' : 'Hierarchy View saved. Suitability and sync filters are not part of it');
});
function syncSave() { var open = !document.getElementById('vsaveBox').hidden; document.getElementById('vsaveBtn').hidden = open; document.getElementById('vsaveVisBox').hidden = !open; }
document.getElementById('vsaveX').addEventListener('click', function () { document.getElementById('vsaveBox').hidden = true; syncSave(); });
function renderFilter() {
  renderViews();
  var base = activeView ? views.filter(function (x) { return x.name === activeView; })[0].meta : { orig: [], disc: [], stage: [], sect: [] };
  var dirty = META.some(function (k) { return F[k].slice().sort().join('|') !== base[k].slice().sort().join('|'); });
  var sb = document.getElementById('vsaveBtn'); sb.disabled = !dirty;
  sb.title = dirty ? 'Save this metadata selection as a Hierarchy View' : 'Change the metadata selection to save a Hierarchy View';
  if (!dirty) document.getElementById('vsaveBox').hidden = true;
  syncSave();
  var ss = document.getElementById('showSync'); if (ss) ss.checked = showSync;
  document.querySelectorAll('#fpanel [data-f]').forEach(function (box) {
    var key = box.dataset.f;
    box.innerHTML = FOPT[key].map(function (o) {
      var on = F[key].indexOf(o) > -1;
      return '<button class="chip' + (on ? ' on' : '') + '" data-fv="' + o + '" aria-pressed="' + on + '">' + o + '</button>';
    }).join('');
  });
  var any = anyFilter();
  var active = FKEYS.filter(function (k) { return F[k].length; }).length;
  var badge = document.getElementById('fbadge');
  badge.hidden = !active; badge.textContent = active;
  var nm = 0;
  groups.forEach(function (g) { for (var i = 0; i < g.n; i++) if (modelMatches(g, i)) nm++; });
  document.getElementById('fsum').hidden = !any;
  document.getElementById('fcount').textContent = nm + (nm === 1 ? ' model' : ' models') + ' match';
  var fv = document.getElementById('fview');
  fv.disabled = F.sync.length > 0 || nm === 0;
  fv.title = F.sync.length ? 'Sync status results are not shown in the viewer' : 'Turn on all matching models in the viewer';
}
document.getElementById('fpanel').addEventListener('click', function (e) {
  var c = e.target.closest('.chip'); if (!c) return;
  var key = c.closest('[data-f]').dataset.f, v = c.dataset.fv, i = F[key].indexOf(v);
  if (i > -1) F[key].splice(i, 1); else F[key].push(v);
  renderTree();
});
document.getElementById('fclear').addEventListener('click', function () { FKEYS.forEach(function (k) { F[k] = []; }); activeView = null; renderTree(); });
document.getElementById('fview').addEventListener('click', function () {
  var n = 0;
  groups.forEach(function (g) { for (var i = 0; i < g.n; i++) if (modelMatches(g, i)) { hidden[g.id + i] = false; n++; } });
  renderTree();
  toast(n + (n === 1 ? ' model' : ' models') + ' turned on in the viewer');
});
document.getElementById('filter').addEventListener('click', function () {
  var fp = document.getElementById('fpanel'); fp.hidden = !fp.hidden;
  this.classList.toggle('on', !fp.hidden); this.setAttribute('aria-pressed', !fp.hidden);
});
function toggleKeys(keys) { var allOff = keys.every(function (k) { return hidden[k]; }), nf = keys.filter(failKey).length; keys.forEach(function (k) { hidden[k] = !allOff; }); if (allOff && nf) toast(nf + (nf > 1 ? ' models' : ' model') + ' with a sync failure stay off in the viewer'); }
/* every model is either 2D or 3D, so a whole kind can be turned on or off at once */
function allKeys() { var out = []; groups.forEach(function (g) { for (var j = 0; j < g.n; j++) { var k = g.id + j; if (keyMatches(k)) out.push(k); } }); return out; }
document.getElementById('vtools').addEventListener('click', function (e) {
  var b = e.target.closest('[data-vt]'); if (!b || b.disabled) return; var a = b.dataset.vt, ks = allKeys();
  if (a === 'all') ks.forEach(function (k) { hidden[k] = false; });
  else if (a === 'none') ks.forEach(function (k) { hidden[k] = true; });
  else if (a === 'invert') ks.forEach(function (k) { hidden[k] = !hidden[k]; });
  else if (a === 'sel') toggleKeys(selKeys());
  renderTree();
});
function renderVtools() {
  var ks = allKeys();
  document.getElementById('vtSel').disabled = !selKeys().length;
}
var selAnchor = null;
/* the models the selection covers: a selected iModel stands for all of its visible models */
function selKeys() {
  var out = {}; groups.forEach(function (g) { if (selected[g.id]) keysOfVisible(g.id).forEach(function (k) { out[k] = 1; }); for (var j = 0; j < g.n; j++) if (selected[g.id + j] && keyMatches(g.id + j)) out[g.id + j] = 1; });
  return Object.keys(out);
}

document.getElementById('tree').addEventListener('click', function (e) {
  var t = e.target.closest('[data-imenu],[data-emptyact],[data-emptystate],[data-root],[data-frow],[data-eye],[data-geye],[data-feye],[data-reye],[data-col],[data-row]'); if (!t) return;
  var d = t.dataset;
  if (d.root) { e.stopPropagation(); return openMenuAt(t); }
  if (d.imenu) { e.stopPropagation(); return openImMenu(t, d.imenu); }
  if (d.emptyact) return applyView('');
  if (d.emptystate) return switchState(d.emptystate);
  if (d.eye) { if (failKey(d.eye)) return toast('Sync failed. This model can\'t be turned on in the viewer'); if (niKey(d.eye)) return toast('Not issued at this date, so it cannot be turned on'); hidden[d.eye] = !hidden[d.eye]; }
  else if (d.geye) toggleKeys(keysOfVisible(d.geye));
  else if (d.reye) toggleKeys(keysOfVisible({ kids: registry }));
  else if (d.feye) toggleKeys(PFK[d.feye] ? PFK[d.feye].filter(keyMatches) : keysOfVisible(folderById(d.feye, registry)));
  else if (d.col) collapsed[d.col] = !collapsed[d.col];
  else if (d.frow) toggleFolderSel(d.frow);
  else if (d.row) {
    /* Shift-click selects every visible row between the last clicked row and this one; a plain click still toggles one */
    var keys = [].map.call(document.querySelectorAll('#tree [data-row]'), function (n) { return n.dataset.row; }), ai = keys.indexOf(selAnchor), bi = keys.indexOf(d.row);
    if (e.shiftKey && ai > -1 && bi > -1) keys.slice(Math.min(ai, bi), Math.max(ai, bi) + 1).forEach(function (k) { selected[k] = true; });
    else { selected[d.row] = !selected[d.row]; selAnchor = d.row; }
  }
  renderTree();
});

/* ---------- details panel ---------- */
var details = document.getElementById('details'), infoBtn = document.getElementById('info'), dbody = document.getElementById('dbody');
var dstate = { tab: 'Details', closed: {}, imMore: {}, more: {}, asOf: null, init: false, iq: '', showClosed: false, ig: {}, pins: false, loc: null, issue: null, itab: 'Details', isec: {}, ilist: [] };

function kvRows(extra) {
  var rows = [[45,60],[30,25],[40,35],[45,80],[40,30],[35,20],[50,30],[35,20]];
  if (extra) rows = rows.concat([[40,50],[45,35],[35,45]]);
  return rows.map(function (r) { return '<span class="ph k" style="width:' + r[0] * 1.6 + '%;max-width:100%"></span><span class="ph" style="width:' + r[1] + '%"></span>'; }).join('');
}
function pathOf(id) {
  var found = null;
  (function walk(list, trail) {
    list.forEach(function (f) {
      if (typeof f === 'string') { if (f === id) found = trail; }
      else walk(f.kids, trail.concat(f.name));
    });
  })(registry, []);
  return found || [];
}
function imodelProps(g) {
  var more = dstate.imMore[g.id];
  /* always shown */
  var h = '<div class="kv imkv">' +
    '<span class="lbl">Last updated</span><span class="ph" style="width:55%"></span>' +
    '<span class="lbl">Modified by' + relTag('modifiedBy') + '</span><span class="ph" style="width:40%"></span>';
  /* behind Show more */
  if (more) {
    h += '<span class="lbl">Created on</span><span class="ph" style="width:55%"></span>' +
      '<span class="lbl">Created by' + relTag('createdBy') + '</span><span class="ph" style="width:45%"></span>' +
      '<span class="lbl">Custom model metadata' + relTag('customMeta') + '</span><span class="ph" style="width:50%"></span>' +
      '<span class="lbl">iModel ID</span><span class="idcell"><span class="ph" style="width:70%"></span><button class="copy" aria-label="Copy iModel ID" title="Copy iModel ID"><svg width="14" height="14" viewBox="0 0 24 24" class="ico"><rect x="8" y="8" width="12" height="12"/><path d="M16 8V4H4v12h4"/></svg></button></span>';
  }
  return h + '</div><button class="link" data-immore="' + g.id + '">' + (more ? 'Show less' : 'Show more') + '</button>';
}
function selectionModels() {
  var out = [];
  groups.forEach(function (g) {
    for (var i = 0; i < (g.n || 0); i++) { var k = g.id + i; if (selected[g.id] || selected[k]) out.push({ key: k, g: g, i: i }); }
  });
  return out;
}
/* something that did not exist at the snapshot date shows what is true then, and a way to the date it first appeared */
function niBody(since) {
  return '<div class="ni-body">Not issued on ' + fmtDate(dstate.asOf) + '. First issued on ' + fmtDate(since) + '. <button class="link" data-goto="' + since + '">Go to ' + fmtDate(since) + '</button></div>';
}
function modelCard(m) {
  var alert = m.g.sync[m.i] === 'fail' && showSync; /* the alert follows the Show sync status toggle, like the hierarchy */
  var ni = dstate.asOf != null && modelSince(m.key) > dstate.asOf;
  var title = m.g.names ? '<b class="ttl im-name" style="font-size:14px">' + m.g.names[m.i] + '</b>' : '<span class="ph dark ttl" style="width:62%;flex:none"></span>';
  if (ni) return '<div class="card inner"><div class="c-head">' + ICON.cube + title + '<span class="ni-tag" title="Did not exist at this date">Not issued</span></div>' + niBody(modelSince(m.key)) + '</div>';
  return '<div class="card inner"><div class="c-head">' + ICON.cube + title + (ni ? '<span class="ni-tag" title="Did not exist at this date">Not issued</span>' : alert ? '<span class="alert" title="Sync failed"></span>' : '') + '</div>' +
    '<div class="pk" style="margin-bottom:10px"><span class="l">Revision</span><span>' + (revAt(m.g, m.i, dstate.asOf) || 'â€”') + '</span><span class="l">Suitability</span><span>' + m.g.suit[m.i] + '</span></div>' +
    '<div class="kv">' + kvRows(dstate.more[m.key]) + '</div>' +
    '<button class="link" data-more="' + m.key + '">' + (dstate.more[m.key] ? 'Show less' : 'Show more') + '</button></div>';
}
function imodelCard(g, ms) {
  var open = !dstate.closed[g.id];
  var crumb = pathOf(g.id).map(function (n) { return '<span class="cr">' + ICON.folder + n + '</span>'; }).join('<span class="sepc">&rsaquo;</span>');
  var h = '<div class="card"><div class="crumb">' + crumb + '</div>' +
    '<div class="c-head"><button class="chev" data-chev="' + g.id + '" aria-label="Collapse">' + (open ? '&#9662;' : '&#9656;') + '</button>' + ICON.imodel +
    '<b class="ttl im-name">' + g.name + '</b><span class="badge" title="Originator">' + g.orig + '</span></div>';
  var niIm = dstate.asOf != null && imodelSince(g) > dstate.asOf, dis = '';
  if (niIm) return '<div class="card"><div class="crumb">' + crumb + '</div><div class="c-head">' + ICON.imodel + '<b class="ttl im-name">' + g.name + '</b><span class="badge" title="Originator">' + g.orig + '</span><span class="ni-tag" title="Did not exist at this date">Not issued</span></div>' + niBody(imodelSince(g)) + '</div>';
  if (open) {
    h += imodelProps(g) +
      '<div class="btn-row"><button class="open zoomim" data-gid="' + g.id + '"' + dis + '><svg width="16" height="16" viewBox="0 0 24 24" class="ico"><circle cx="10" cy="10" r="6"/><path d="M15 15l6 6M10 7.5v5M7.5 10h5"/></svg>Zoom to iModel</button>' +
      '<button class="open openim" data-gid="' + g.id + '"' + dis + '><svg width="16" height="16" viewBox="0 0 24 24" class="ico"><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/></svg>Open iModel</button></div>' +
      ms.map(function (m) { return modelCard(m); }).join('');
  }
  return h + '</div>';
}
var ISS_T = ['Two components instead of three', 'Testing edge clash', 'Placeholder', 'Missing level assignment', 'Duplicate element ids', 'Wrong suitability code'], ISS_R = ['REV-0001 Greenwood plaza', 'REV-0004 Stage 3 coordination'];
var ISS_D = ['Architecture', 'Structure', 'Drainage', 'Mechanical'], ISS_C = ['Maintainability', 'Constructability', 'Coordination'], ISS_P = ['High', 'Medium', 'Low'], ISS_U = ['Colleen Hoover / Struxon', 'Sam Patel / Hatch'];
function pad2(n) { return ('0' + n).slice(-2); }
/* issues come from reviews (a reviewer raises them against a model), not from sync */
function issuesOf(m) {
  var out = [], h = hashStr(m.key), n = h % 4, nm = mName(m.g, m.i); /* an issue stays visible in later revisions until it is closed */
  var since = modelSince(m.key), tk = mTokens(m.g, m.i), end = Math.min(TODAY - 0.03, tk[tk.length - 1].at + 0.02); /* issues are raised while the model is being revised */
  for (var q = 0; q < n; q++) {
    var d = hashStr(m.key + 'i' + q), t = ISS_T[(h + q * 2) % ISS_T.length];
    var cAt = since + ((d >>> 8) % 1000) / 1000 * (end - since); /* created after its model first appeared */
    var clAt = q === 2 ? cAt + (((d >>> 12) % 1000) / 1000) * (TODAY - 0.005 - cAt) : null; /* closed date; null = still open */
    out.push({ uid: m.key + '#' + q, key: m.key, g: m.g, id: 'Q1-' + ('00000' + (300 + d % 90)).slice(-5), title: t, closed: clAt != null, cAt: cAt, clAt: clAt, review: ISS_R[d % 2], mname: nm, mi: m.i, raised: revAt(m.g, m.i, cAt) || 'P01',
      created: fmtDate(cAt) + ', ' + pad2(8 + d % 10) + ':' + pad2((d >>> 5) % 60) + ':' + pad2((d >>> 7) % 60), cdate: fmtDate(cAt), disc: ISS_D[d % 4], cat: ISS_C[(d >>> 2) % 3], prio: ISS_P[(d >>> 3) % 3], by: ISS_U[d % 2],
      lat: (30 + (d % 9000) / 1000).toFixed(6), lon: '-' + (70 + ((d >>> 3) % 9000) / 1000).toFixed(6), elev: (30 + ((d >>> 5) % 9000) / 1000).toFixed(6),
      px: 12 + (d % 76), py: 22 + ((d >>> 4) % 66) });
  }
  return out;
}
/* the issues of the selection as they were at a timeline date (null = live): later ones are hidden, and one closed after that date was still open then */
function allIssues(at, stats) {
  var A = [];
  selectionModels().forEach(function (m) {
    issuesOf(m).forEach(function (x) {
      if (at != null && x.cAt > at) { if (stats) stats.later++; return; }
      var e = {}; for (var k in x) e[k] = x[k];
      e.closed = x.clAt != null && (at == null || x.clAt <= at);
      e.rev = revAt(x.g, x.mi, at) || '\u2014'; /* the model's revision at that date */
      if (stats && at != null && x.clAt != null && !e.closed) stats.closedNow++;
      A.push(e);
    });
  });
  return A;
}
/* flags in the viewer for the open issues of the selection; the one the user located is ringed */
function renderPins() {
  var el = document.getElementById('ipins'), b = document.getElementById('issPin');
  b.classList.toggle('on', !!dstate.pins); b.setAttribute('aria-pressed', !!dstate.pins);
  el.innerHTML = dstate.pins ? allIssues(tl.at).filter(function (x) { return (!x.closed || dstate.showClosed) && !hidden[x.key]; }).map(function (x) { /* a pin never shows without its model, so none floats in empty space */ /* open issues are red flags, closed ones (when shown) are grey */
    return '<span class="ipin' + (dstate.loc === x.uid ? ' loc' : '') + (x.closed ? ' closed' : '') + '" style="left:' + x.px + '%;top:' + x.py + '%" title="' + x.id + ' ' + esc(x.title) + (x.closed ? ' (resolved)' : '') + '">' + (x.closed ? FLAG_G : FLAG) + '</span>';
  }).join('') : '';
}
function issueDetail(x, ALL) {
  var T = ['Details', 'Related', 'Comments', 'Attachments', 'Audit trail'], tab = dstate.itab || 'Details', sec = dstate.isec;
  function box(key, title, kebab, body) {
    var o = !sec[key];
    return '<div class="isec"><button class="sh" data-isec="' + key + '" aria-expanded="' + o + '"><span>' + (o ? '&#9662;' : '&#9656;') + '</span><span>' + title + '</span><span class="sp"></span>' + (kebab ? '<span aria-hidden="true">&#8942;</span>' : '') + '</button>' + (o ? '<div class="sb">' + body + '</div>' : '') + '</div>';
  }
  var h = '<div class="ihd"><button data-iback aria-label="Back to issues">&lsaquo;</button>' + FLAG + '<b>ID:' + x.id + '</b><span class="sp"></span>' +
    '<button data-inav="-1" aria-label="Previous issue">&lsaquo;</button><button data-inav="1" aria-label="Next issue">&rsaquo;</button><button data-iclose aria-label="Close">&times;</button></div>' +
    '<div class="itabs" role="tablist">' + T.map(function (t) { return '<button role="tab" data-itab="' + t + '"' + (t === tab ? ' class="on"' : '') + '>' + t + '</button>'; }).join('') + '</div><div class="idetbody">';
  if (tab === 'Details') {
    h += '<div class="pk" style="margin-top:12px"><span class="l">Status:</span><span><span class="ist">' + (x.closed ? 'RESOLVED' : 'NOT RESOLVED') + '</span></span><span class="l">Raised on:</span><span><span class="itag">' + x.raised + '</span></span></div>' +
      box('model', 'Model location', true, '<div class="imgph">' + FLAG + '</div>') +
      box('props', 'Properties', false, '<div class="pk"><span class="l">Subject:</span><span>' + esc(x.title) + '</span><span class="l">Description:</span><span>We need to fix this issue and make it so the components do not clash with each other. Please take care of this as soon as possible.</span><span class="l">Discipline</span><span>' + x.disc + '</span><span class="l">Category:</span><span>' + x.cat + '</span><span class="l">Priority:</span><span>' + x.prio + '</span><span class="l">Created by:</span><span>' + x.by + '</span><span class="l">Created date:</span><span>' + x.cdate + '</span></div>') +
      box('map', 'Map location', true, '<div class="imgph">' + FLAG + '</div><div class="pk"><span class="l">Latitude:</span><span>' + x.lat + '</span><span class="l">Longitude:</span><span>' + x.lon + '</span><span class="l">Elevation:</span><span>' + x.elev + '</span></div>');
  } else if (tab === 'Related') {
    h += '<div class="pk" style="margin-top:12px"><span class="l">Review:</span><span><a style="text-decoration:underline">' + x.review + '</a></span><span class="l">Model:</span><span>' + esc(x.mname) + ' (' + x.rev + ')</span><span class="l">iModel:</span><span>' + esc(x.g.name) + '</span></div>';
  } else h += '<div class="d-empty" style="margin-top:12px">Placeholder content</div>';
  return h + '</div>';
}
var dstate_sig = '';
/* the panel is a snapshot: its content only follows the selection. Moving the timeline leaves it alone and shows a note with Refresh */
function renderDetails(refresh) {
  var sig = Object.keys(selected).filter(function (k) { return selected[k]; }).sort().join(',');
  if (refresh || !dstate.init || sig !== dstate_sig) { dstate_sig = sig; dstate.asOf = tl.at; dstate.init = true; }
  var seen = {}; selectionModels().forEach(function (m) { seen[m.g.id] = 1; });
  var n = Object.keys(seen).length; /* the title counts selected iModels only, not their models */
  if (!n && !details.hidden) { setDetails(false); return; } /* unselecting everything closes the pane */
  document.getElementById('dTitle').textContent = n + ' selected';
  document.querySelectorAll('[data-dtab]').forEach(function (b) { b.classList.toggle('on', b.dataset.dtab === dstate.tab); });
  /* Issues come from reviews */
  var st = { later: 0, closedNow: 0 }, ALL = allIssues(dstate.asOf, st), past = dstate.asOf != null;
  var openN = ALL.filter(function (x) { return !x.closed; }).length;
  var ic = document.getElementById('issCnt'); ic.hidden = !openN; ic.textContent = openN;
  dstate.agc = dstate.agc || {}; var acN = activityData(seen).total, ac = document.getElementById('actCnt'); ac.hidden = !acN; ac.textContent = acN;
  var bar = document.getElementById('issBar');
  var cur = dstate.tab === 'Issues' && dstate.issue ? ALL.filter(function (x) { return x.uid === dstate.issue; })[0] : null;
  if (dstate.issue && !cur) dstate.issue = null;
  details.classList.toggle('idet', !!cur);
  bar.hidden = dstate.tab !== 'Issues' || !!cur;
  renderPins();
  var stale0 = tl.at !== dstate.asOf, whenF = function (a) { return a == null ? 'live (today)' : fmtDate(a); };
  var staleNote = stale0 ? '<div class="dnote" role="status"><span>Timeline is now at <b>' + whenF(tl.at) + '</b>. Issues below are for <b>' + whenF(dstate.asOf) + '</b>.</span><button class="link" data-drefresh>Refresh</button></div>' : '';
  var pastNote = past ? '<div class="dnote ro" role="status"><span><b>Issues as of ' + fmtDate(dstate.asOf) + '</b></span></div>' : '';
  var pinNote = '';
  if (dstate.pins && dstate.tab === 'Issues') {
    var shownI = ALL.filter(function (x) { return !x.closed || dstate.showClosed; }), offI = shownI.filter(function (x) { return hidden[x.key]; }), offK = {};
    offI.forEach(function (x) { offK[x.key] = 1; });
    var nOffK = Object.keys(offK).length;
    if (offI.length) pinNote = '<div class="dnote" role="status"><span>' + (offI.length === 1 ? 'The flag for 1 issue is' : 'Flags for ' + offI.length + ' issues are') + ' not displayed because ' + (nOffK === 1 ? 'its model is' : 'their ' + nOffK + ' models are') + ' hidden in the viewer.</span><button class="link" data-ion>Show ' + (nOffK === 1 ? 'model' : nOffK + ' models') + '</button></div>';
  }
  var stickyNotes = staleNote || pastNote || pinNote ? '<div class="dsticky">' + staleNote + pastNote + pinNote + '</div>' : ''; /* stays visible while the list scrolls */
  if (dstate.tab === 'Activity') { dbody.innerHTML = activityHtml(seen); return; }
  if (dstate.tab === 'Issues' && cur) { dbody.innerHTML = issueDetail(cur, ALL).replace('<div class="idetbody">', '<div class="idetbody">' + stickyNotes); return; }
  if (dstate.tab === 'Issues') {
    var q = (dstate.iq || '').toLowerCase(), list = ALL.filter(function (x) { return (dstate.showClosed || !x.closed) && (!q || (x.id + ' ' + x.title + ' ' + x.mname).toLowerCase().indexOf(q) >= 0); });
    dstate.ilist = list.map(function (x) { return x.uid; });
    if (!list.length) { dbody.innerHTML = stickyNotes + '<div class="d-empty">' + (ALL.length ? 'No issues match' : past ? 'No issues existed on the selection at this date' : 'No issues on the selected iModels or models') + '</div>'; return; }
    var ords = [], byg = {};
    list.forEach(function (x) { if (!byg[x.g.id]) { byg[x.g.id] = []; ords.push(x.g); } byg[x.g.id].push(x); });
    dbody.innerHTML = stickyNotes + ords.map(function (g) {
      var gk = 'g' + g.id, go = !dstate.ig[gk], mine = curState === 'My models';
      var mods = [], mm = {}; byg[g.id].forEach(function (x) { if (!mm[x.key]) { mm[x.key] = []; mods.push(x.key); } mm[x.key].push(x); });
      var cr = pathOf(g.id).map(function (n) { return '<span class="cr">' + ICON.folder + n + '</span>'; }).join('<span class="sepc">&rsaquo;</span>'); /* where this iModel sits in the hierarchy, same as the Details tab */
      return '<div class="icrumb">' + (cr ? '<div class="crumb">' + cr + '</div>' : '') + '</div>' +
        '<button class="igh" data-ig="' + gk + '" aria-expanded="' + go + '"><span>' + (go ? '&#9662;' : '&#9656;') + '</span>' + ICON.imodel + '<span class="nm">' + esc(g.name) + '</span>' + (mine ? '<span class="badge">MY MODEL</span>' : '<span class="badge" title="Originator">' + esc(g.orig) + '</span>') + '<span class="ct">' + byg[g.id].length + '</span></button>' +
        (go ? mods.map(function (k) {
          var f = mm[k][0], mk = 'm' + k, mo = !dstate.ig[mk];
          return '<button class="igh sub" data-ig="' + mk + '" aria-expanded="' + mo + '"><span>' + (mo ? '&#9662;' : '&#9656;') + '</span>' + ICON.cube + '<span class="nm">' + esc(f.mname) + ' (' + f.rev + ')</span><span class="ct">' + mm[k].length + '</span></button>' +
            (mo ? mm[k].map(function (x) {
              return '<div class="icard' + (x.closed ? ' closed' : '') + '" data-iopen="' + x.uid + '" role="button" tabindex="0"><button class="th" data-iloc="' + x.uid + '" aria-label="Locate issue ' + x.id + ' in the viewer" title="Locate in the viewer">' + ICON.cube + '<span class="lo"><svg width="20" height="20" viewBox="0 0 24 24" class="ico"><circle cx="10" cy="10" r="6"/><path d="M15 15l6 6M10 7.5v5M7.5 10h5"/></svg></span></button>' +
                '<span class="tx"><span class="tt">' + FLAG + '<span>' + x.id + ' - ' + esc(x.title) + '</span></span>' +
                '<span>Status: ' + (x.closed ? 'Resolved' : 'Not resolved') + '</span><span>Raised on: <span class="itag">' + x.raised + '</span></span><span>Related review: <a>' + x.review + '</a></span><span>Created: ' + x.created + '</span></span><span class="go">&rsaquo;</span></div>';
            }).join('') : '');
        }).join('') : '');
    }).join('');
    return;
  }
  if (dstate.tab !== 'Details') { dbody.innerHTML = '<div class="d-empty">Placeholder content</div>'; return; }
  var order = [], map = {};
  selectionModels().forEach(function (m) { if (!map[m.g.id]) { map[m.g.id] = []; order.push(m.g); } map[m.g.id].push(m); });
  var stale = tl.at !== dstate.asOf, when = function (a) { return a == null ? 'live (today)' : fmtDate(a); };
  var note = stale ? '<div class="dnote" role="status"><span>Timeline is now at <b>' + when(tl.at) + '</b>. Details below are for <b>' + when(dstate.asOf) + '</b>.</span><button class="link" data-drefresh>Refresh</button></div>' : '';
  var pastD = dstate.asOf != null ? '<div class="dnote ro" role="status"><span><b>Details as of ' + fmtDate(dstate.asOf) + '</b></span></div>' : '';
  dbody.innerHTML = (note || pastD ? '<div class="dsticky">' + note + pastD + '</div>' : '') + order.map(function (g) { return imodelCard(g, map[g.id]); }).join('');
}
/* Activity: transmittals, reviews and requests for information on the selected iModels. Dates come from the same history as the Timeline (changesets of own iModels, transmittals received for received ones), so it follows the Timeline date and the cluster link */
var ACT_TYPES = { TR: 'Transmittal for review & comment', TI: 'Transmittal for information', RW: 'Review', RFI: 'Request for information' };
var ACT_TYPE_FILTERS = [['', 'All types'], ['TR', 'Transmittals'], ['RW', 'Reviews'], ['RFI', 'Requests for information']];
var ACT_TITLES = ['Greenwood plaza design documentation', 'Station concourse coordination package', 'Platform structural design review', 'MEP services coordination set', 'Drainage design submission'];
function actPad(n, w) { n = String(n); while (n.length < w) n = '0' + n; return n; }
function actDay(f) { return TL_START + f * (TL_END - TL_START); }
function actYmd(ms, sep) { var d = new Date(ms); return d.getFullYear() + sep + actPad(d.getMonth() + 1, 2) + sep + actPad(d.getDate(), 2); }
function actCode(g) { var p = pathOf(g.id), l = p[p.length - 1] || ''; return (l.split(' - ')[0] || 'PRJ').trim(); }
var DAY = 86400000;
/* one iModel's activity, before any filtering. Built from the same data as the rest of the screen: the model's revisions for the current state (WIP, Shared...), its issues (which come from reviews), and sync status */
function actBuild(g) {
  var code = actCode(g), out = [];
  if (!isOwn(g)) {
    vpRows(g).forEach(function (r) {
      out.push({ id: g.id + 'i' + r.i, type: 'TI', num: '7001-' + g.orig + '-TR-' + actPad(r.n, 4), title: ACT_TITLES[(hashStr(g.id) + r.i) % ACT_TITLES.length], at: actDay(r.f), from: g.orig, recv: true });
    });
    return [{ label: null, rev: null, items: out }];
  }
  var secs = [];
  for (var j = 0; j < g.n; j++) {
    var key = g.id + j, toks = mTokens(g, j), shared = toks.filter(function (t) { return !t.wip; }), h = hashStr(key), items = [], trs = [], iss = issuesOf({ key: key, g: g, i: j });
    if (!toks.length) { secs.push({ label: mName(g, j), rev: null, items: [] }); continue; }
    /* a transmittal can only carry a shared revision, and never a model whose sync failed */
    if (!failKey(key) && shared.length) {
      var nTR = 1 + h % 3;
      for (var k = 0; k < nTR; k++) {
        var tk = shared[Math.min(shared.length - 1, Math.floor(k * shared.length / nTR))], sent = actDay(tk.at) + (k ? 0 : 0.3 * DAY);
        var tr = { id: key + 't' + k, type: 'TR', num: '7001-' + code + '-TR-' + actPad(1 + (h + k * 5) % 12, 4), title: ACT_TITLES[(h + k) % ACT_TITLES.length], at: sent, due: sent + 7 * DAY, resp: null, rev: tk.rev, kids: 0 };
        trs.push(tr); items.push(tr);
      }
    }
    /* each review that raised issues on this model: the issues come from it. It answers the latest transmittal sent before it */
    var byRev = {}; iss.forEach(function (x) { (byRev[x.review] = byRev[x.review] || []).push(x); });
    Object.keys(byRev).forEach(function (lab) {
      var L = byRev[lab], first = Math.min.apply(null, L.map(function (x) { return x.cAt; })), lastF = Math.max.apply(null, L.map(function (x) { return x.cAt; })), at = actDay(first), par = null;
      trs.forEach(function (t) { if (t.at <= at) par = t; });
      var rv = { id: key + 'r' + lab, type: 'RW', num: '5001-' + code + '-RW-' + lab.split(' ')[0].replace('REV-', ''), title: lab.split(' ').slice(1).join(' '), at: at, due: par ? par.due : at + 10 * DAY, resp: actDay(lastF) + 2 * DAY, rev: revAt(g, j, first) || '', issues: L, parent: par ? par.id : null };
      if (par) { par.kids++; par.resp = Math.max(par.resp || 0, rv.resp); par.due = Math.max(par.due, at + 5 * DAY); rv.due = par.due; } /* a review answers within its transmittal's due date */
      items.push(rv);
    });
    trs.forEach(function (t, k) { if (!t.kids && (h + k) % 2) t.resp = t.at + (3 + (h + k) % 5) * DAY; }); /* a transmittal with no review is answered, or not */
    var nR = h % 3;
    for (var q = 0; q < nR; q++) {
      var tq = toks[(h + q * 3) % toks.length], s2 = actDay(tq.at), hh = hashStr(key + 'f' + q);
      items.push({ id: key + 'f' + q, type: 'RFI', num: '6001-' + code + '-RFI-' + actPad(1 + (h + q * 7) % 14, 4), title: ACT_TITLES[hh % ACT_TITLES.length], at: s2, due: s2 + 10 * DAY, resp: hh % 3 ? s2 + (3 + hh % 8) * DAY : null, rev: tq.rev });
    }
    items.sort(function (a, b) { return a.at - b.at; });
    var vt = toks.filter(function (t) { return !t.wip || curState === 'WIP'; }), last = vt[vt.length - 1] || toks[toks.length - 1];
    secs.push({ label: mName(g, j), rev: last.rev, j: j, items: items });
  }
  return secs;
}
function actState(it, now) {
  var pending = it.resp == null || it.resp > now;
  if (pending) { var d = Math.round((it.due - now) / DAY); return d < 0 ? { cls: 'over', txt: -d + ' day' + (d === -1 ? '' : 's') + ' overdue', pend: true } : { cls: 'soon', txt: d === 0 ? 'Due today' : 'Due in ' + d + ' day' + (d === 1 ? '' : 's'), pend: true }; }
  var late = Math.round((it.resp - it.due) / DAY);
  return late > 0 ? { cls: 'late', txt: late + ' day' + (late === 1 ? '' : 's') + ' overdue', pend: false } : { cls: 'ok', txt: 'On time', pend: false };
}
function actWord(it, st) { return it.recv ? 'Received' : it.type === 'RW' ? (st.pend ? 'In review' : 'Completed') : st.pend ? 'Pending response' : 'Responded'; }
/* filtered, grouped data for the current selection; also gives the Activity count */
function activityData(seen) {
  var now = dstate.asOf != null ? actDay(dstate.asOf) : actDay(TODAY), res = { groups: [], total: 0, sections: 0 };
  var from = dstate.actFrom ? isoLocal(dstate.actFrom) : null, to = dstate.actTo || dstate.actFrom ? isoLocal(dstate.actTo || dstate.actFrom) + DAY : null, q = (dstate.aq || '').toLowerCase(), S = dstate.aStat || {};
  groups.forEach(function (g) {
    if (!seen[g.id]) return;
    var wantModel = function (j) { return selected[g.id] || selected[g.id + j]; }, secs = actBuild(g), gs = [];
    secs.forEach(function (sec, j) {
      if (isOwn(g) && !wantModel(j)) return;
      var vis = sec.items.filter(function (it) {
        if (it.at > now) return false; /* did not exist yet at the Timeline date */
        var st = actState(it, now);
        if (dstate.aType && it.type !== dstate.aType && !(dstate.aType === 'TR' && it.type === 'TI')) return false;
        if (from != null && (it.at < from || it.at >= to)) return false;
        if (q && (it.num + ' ' + it.title + ' ' + ACT_TYPES[it.type]).toLowerCase().indexOf(q) < 0) return false;
        var any = S.prog || S.done || S.over;
        if (any && !((S.prog && st.pend) || (S.done && !st.pend) || (S.over && (st.cls === 'over' || st.cls === 'late')))) return false;
        return true;
      });
      if (vis.length) gs.push({ g: g, label: sec.label, rev: (isOwn(g) && revAt(g, j, dstate.asOf)) || sec.rev, items: vis, key: g.id + '-' + j }); /* the revision the model had at the Timeline date */
    });
    if (gs.length) { res.groups.push({ g: g, secs: gs, n: gs.reduce(function (a, s) { return a + s.items.length; }, 0) }); res.total += res.groups[res.groups.length - 1].n; res.sections += gs.length; }
  });
  return res;
}
function actCard(it, now, linked, inGroup) {
  var st = actState(it, now), ic = st.cls === 'ok' ? '&#10003;' : '&#9719;', nowF = dstate.asOf != null ? dstate.asOf : TODAY, isl = '';
  if (it.issues) { var rs = it.issues.filter(function (x) { return x.cAt <= nowF; }), op = rs.filter(function (x) { return x.clAt == null || x.clAt > nowF; }).length; isl = '<div class="astat">' + rs.length + ' issue' + (rs.length === 1 ? '' : 's') + ' raised &middot; ' + op + ' open &middot; <button class="link" data-aissues>View issues</button></div>'; }
  var chips = it.type === 'TR' ? '<div class="achips"><span class="achip ok">QA RESPONSE</span><span class="achip' + (st.pend ? '' : ' ok') + '">REVIEW RESPONSE</span></div>' : '';
  return '<div class="acard t-' + it.type + '"><div class="acat"><span>' + ACT_TYPES[it.type] + '</span><span class="asent">' + (it.recv ? 'Received ' : (it.type === 'RW' ? 'Raised ' : 'Sent ')) + actYmd(it.at, ' ') + (it.rev ? ' &middot; ' + it.rev : '') + '</span></div>'
    + '<div class="anum">' + it.num + '</div><div class="atitle">' + esc(it.title) + '</div>'
    + '<div class="astat">' + actWord(it, st) + '.' + (it.recv ? ' From ' + esc(it.from) : ' Due date: ' + actYmd(it.due, ' ') + ' - <span class="ast ' + st.cls + '">' + ic + ' ' + st.txt + '</span>') + '</div>' + isl + chips + '</div>';
}
function activityHtml(seen) {
  var A = activityData(seen), now = dstate.asOf != null ? actDay(dstate.asOf) : actDay(TODAY), S = dstate.aStat || {}, pop = dstate.apop, past = dstate.asOf != null;
  var chips = [];
  if (dstate.aType) chips.push(['type', ACT_TYPE_FILTERS.filter(function (x) { return x[0] === dstate.aType; })[0][1]]);
  [['prog', 'In progress'], ['done', 'Completed'], ['over', 'Overdue']].forEach(function (x) { if (S[x[0]]) chips.push(['stat:' + x[0], x[1]]); });
  if (dstate.actFrom) chips.push(['date', dstate.actFrom.replace(/-/g, '/') + ((dstate.actTo && dstate.actTo !== dstate.actFrom) ? ' - ' + dstate.actTo.replace(/-/g, '/') : '')]);
  if (dstate.aq) chips.push(['q', 'â€œ' + esc(dstate.aq) + 'â€']);
  var tools = '<div class="atools"><select id="actType" class="astype" aria-label="Activity type">' + ACT_TYPE_FILTERS.map(function (x) { return '<option value="' + x[0] + '"' + (dstate.aType === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select>'
    + '<span class="asearch"><input id="actQ" type="text" placeholder="Search by name, number" value="' + esc(dstate.aq || '') + '" aria-label="Search activity"><svg width="16" height="16" viewBox="0 0 24 24" class="ico"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/></svg></span>'
    + '<button class="tb' + (pop === 'filter' || S.prog || S.done || S.over ? ' on' : '') + '" data-apop="filter" aria-label="Filter" aria-expanded="' + (pop === 'filter') + '"><svg width="18" height="18" viewBox="0 0 24 24" class="ico"><path d="M4 5h16l-6 8v6l-4-2v-4z"/></svg></button>'
    + '<button class="tb' + (pop === 'date' || dstate.actFrom ? ' on' : '') + '" data-apop="date" aria-label="Date range" aria-expanded="' + (pop === 'date') + '"><svg width="18" height="18" viewBox="0 0 24 24" class="ico"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></svg></button></div>';
  var panel = '';
  if (pop === 'filter') panel = '<div class="apanel"><div class="wp-lbl" style="margin-top:0">Status</div>' + [['prog', 'In progress', 'Waiting for a response or review'], ['done', 'Completed', 'Responded or reviewed'], ['over', 'Overdue', 'Past the due date, answered or not']].map(function (x) { return '<label class="wp-radio"><input type="checkbox" data-astat="' + x[0] + '"' + (S[x[0]] ? ' checked' : '') + '><span>' + x[1] + '<small>' + x[2] + '</small></span></label>'; }).join('') + '</div>';
  if (pop === 'date') panel = '<div class="apanel"><div class="wp-lbl" style="margin-top:0">Sent or received between</div><div style="display:flex;gap:8px;align-items:center"><input type="date" id="actFrom" class="wp-field" value="' + esc(dstate.actFrom || '') + '" aria-label="From"><span>to</span><input type="date" id="actTo" class="wp-field" value="' + esc(dstate.actTo || dstate.actFrom || '') + '" aria-label="To"></div><p class="wp-note">Opening Activity from the Timeline sets this to that date.</p></div>';
  var chipRow = chips.length ? '<div class="achiprow">' + chips.map(function (c) { return '<span class="achipf">' + c[1] + '<button data-achip="' + c[0] + '" aria-label="Remove filter">&times;</button></span>'; }).join('') + '<button class="link" data-aclear>Clear all</button></div>' : '';
  var whenF = function (a) { return a == null ? 'live (today)' : fmtDate(a); };
  var note = (tl.at !== dstate.asOf ? '<div class="dnote" role="status"><span>Timeline is now at <b>' + whenF(tl.at) + '</b>. Activity below is for <b>' + whenF(dstate.asOf) + '</b>.</span><button class="link" data-drefresh>Refresh</button></div>' : '') + (past ? '<div class="dnote ro" role="status"><span><b>Activity as of ' + fmtDate(dstate.asOf) + '</b></span></div>' : '');
  var body = '';
  if (!A.total) body = '<div class="d-empty">' + (chips.length ? 'No activity matches the filters' : past ? 'No activity existed on the selection at this date' : 'No activity on the selected iModels') + '</div>';
  else {
    var flat = A.sections === 1;
    var secHtml = function (s, grouped) {
      var tops = s.items.filter(function (it) { return !it.parent || !s.items.some(function (p) { return p.id === it.parent; }); }), key = 's' + s.key, open = !dstate.agc[key];
      var list = tops.map(function (it) {
        var kids = s.items.filter(function (c) { return c.parent === it.id; });
        return actCard(it, now) + kids.map(function (c) { return '<div class="achild"><svg width="16" height="16" viewBox="0 0 24 24" class="ico alink"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>' + actCard(c, now) + '</div>'; }).join('');
      }).join('');
      if (!grouped || !s.label) return list;
      return '<div class="asec"><button class="ash" data-agc="' + key + '" aria-expanded="' + open + '"><span>' + (open ? '&#9662;' : '&#9656;') + '</span><span class="nm">' + esc(s.label) + ' (' + s.rev + ')</span><span class="acount">' + s.items.length + '</span></button>' + (open ? '<div class="asecb">' + list + '</div>' : '') + '</div>';
    };
    body = flat ? secHtml(A.groups[0].secs[0], false) : A.groups.map(function (G) {
      var key = 'g' + G.g.id, open = !dstate.agc[key], cr = pathOf(G.g.id).map(function (n) { return '<span class="cr">' + ICON.folder + n + '</span>'; }).join('<span class="sepc">&rsaquo;</span>');
      return '<div class="agrp"><button class="agh" data-agc="' + key + '" aria-expanded="' + open + '"><span>' + (open ? '&#9662;' : '&#9656;') + '</span><span class="agn">' + (cr ? cr + '<span class="sepc">&rsaquo;</span>' : '') + ICON.imodel + '<b>' + esc(G.g.name) + '</b></span><span class="acount">' + G.n + '</span></button>' + (open ? G.secs.map(function (s) { return secHtml(s, true); }).join('') : '') + '</div>';
    }).join('');
  }
  return '<div class="atop">' + tools + panel + chipRow + note + '</div>' + body;
}
function setDetails(on) { details.hidden = !on; document.querySelector('.main').classList.toggle('has-details', on); infoBtn.classList.toggle('on', on); infoBtn.setAttribute('aria-pressed', on); if (on) renderDetails(true); }
infoBtn.addEventListener('click', function () { setDetails(details.hidden); });
document.getElementById('close').addEventListener('click', function () { setDetails(false); });
document.getElementById('issQ').addEventListener('input', function () { dstate.iq = this.value; renderDetails(); });
document.getElementById('issClosed').addEventListener('change', function () { dstate.showClosed = this.checked; renderDetails(); });
document.getElementById('issPin').addEventListener('click', function () { dstate.pins = !dstate.pins; if (!dstate.pins) dstate.loc = null; renderDetails(); });
dbody.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.classList.contains('icard')) { dstate.issue = e.target.dataset.iopen; dstate.itab = 'Details'; renderDetails(); } });
document.getElementById('issFilter').addEventListener('click', function () { toast('Filter by status, type, assignee and related review'); });
document.getElementById('issDate').addEventListener('click', function () { toast('Filter by created date range'); });
document.querySelectorAll('[data-dtab]').forEach(function (b) { b.addEventListener('click', function () { dstate.tab = b.dataset.dtab; renderDetails(); }); });
dbody.addEventListener('click', function (e) {
  var t = e.target.closest('[data-more],[data-immore],[data-chev],[data-drefresh],[data-goto],[data-iloc],[data-ion],[data-iopen],[data-iback],[data-iclose],[data-inav],[data-itab],[data-isec],[data-ig],.zoomim,.openim,.copy'); if (!t) return;
  if (t.dataset.ion !== undefined) {
    var ik = {}; allIssues(tl.at).filter(function (x) { return (!x.closed || dstate.showClosed) && hidden[x.key]; }).forEach(function (x) { ik[x.key] = 1; });
    var ks = Object.keys(ik).filter(function (k) { return !failKey(k) && !niKey(k); }); ks.forEach(function (k) { hidden[k] = false; });
    renderTree(); return toastUndo(ks.length + (ks.length === 1 ? ' model is' : ' models are') + ' now visible in the viewer.', function () { ks.forEach(function (k) { hidden[k] = true; }); renderTree(); });
  }
  if (t.dataset.iloc) {
    var lx = allIssues().filter(function (x) { return x.uid === t.dataset.iloc; })[0];
    if (lx) {
      var wasOff = !!hidden[lx.key]; dstate.pins = true; dstate.loc = lx.uid;
      if (wasOff) { hidden[lx.key] = false; renderTree(); }
      renderDetails();
      if (wasOff) toastUndo('Model "' + lx.mname + '" is now visible. The viewer is focused on issue ' + lx.id + '.', function () { hidden[lx.key] = true; dstate.loc = null; renderTree(); });
      else toast('The viewer is focused on issue ' + lx.id + '.');
    }
    return;
  }
  if (t.dataset.iopen) { dstate.issue = t.dataset.iopen; dstate.itab = 'Details'; return renderDetails(); }
  if (t.hasAttribute('data-iback')) { dstate.issue = null; return renderDetails(); }
  if (t.hasAttribute('data-iclose')) { dstate.issue = null; return setDetails(false); }
  if (t.dataset.inav) { var L = dstate.ilist, ix = L.indexOf(dstate.issue); if (ix >= 0 && L.length) { dstate.issue = L[(ix + (+t.dataset.inav) + L.length) % L.length]; } return renderDetails(); }
  if (t.dataset.itab) { dstate.itab = t.dataset.itab; return renderDetails(); }
  if (t.dataset.isec) { dstate.isec[t.dataset.isec] = !dstate.isec[t.dataset.isec]; return renderDetails(); }
  if (t.dataset.ig) { dstate.ig[t.dataset.ig] = !dstate.ig[t.dataset.ig]; return renderDetails(); }
  if (t.hasAttribute('data-drefresh')) return renderDetails(true);
  if (t.dataset.goto !== undefined) { setAt(parseFloat(t.dataset.goto)); return renderDetails(true); }
  if (t.classList.contains('copy')) {
    try { navigator.clipboard.writeText('xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx').then(function () { toast('iModel ID copied'); }, function () { toast('Copy not available here'); }); }
    catch (err) { toast('Copy not available here'); }
    return;
  }
  if (t.dataset.immore !== undefined) { var g = t.dataset.immore; dstate.imMore[g] = !dstate.imMore[g]; }
  else if (t.dataset.more !== undefined) { var i = t.dataset.more; dstate.more[i] = !dstate.more[i]; }
  else if (t.dataset.chev !== undefined) { var c = t.dataset.chev; dstate.closed[c] = !dstate.closed[c]; }
  else if (t.classList.contains('zoomim')) {
    var zg = gById(t.dataset.gid), anyOn = false;
    for (var q = 0; q < zg.n; q++) if (!hidden[zg.id + q]) anyOn = true;
    if (anyOn) return toast('Viewer zooms to the extents of ' + zg.name + '. Selection and visibility stay as they are');
    /* first iteration: zooming to an iModel that is off turns it on first. Models that failed to sync or did not exist at the timeline date stay off */
    var on = []; for (var q2 = 0; q2 < zg.n; q2++) { var zk = zg.id + q2; if (zg.sync[q2] !== 'fail' && !niKey(zk)) on.push(zk); }
    if (!on.length) return toast(zg.name + ' has no model that can be shown in the viewer right now');
    on.forEach(function (zk) { hidden[zk] = false; }); renderTree();
    return toast('Turned on ' + on.length + (on.length > 1 ? ' models' : ' model') + ' of ' + zg.name + ' and zoomed the viewer to it');
  }
  else return openIv(t.dataset.gid);
  renderDetails();
});

/* iModel viewer placeholder: only the layout of the screen Open iModel leads to */
function openIv(id) {
  var g = gById(id); document.getElementById('ivName').textContent = g.name;
  document.getElementById('ivSub').textContent = 'Placeholder for ' + g.name;
  var names = g.names || [], h = '<div class="n"><i class="e"></i><span>&#9662;</span>' + ICON.imodel + '<b class="nm">' + esc(g.name) + '</b></div>';
  for (var q = 0; q < (g.n || 0); q++) h += '<div class="n k"><i class="e"></i><span>&#9656;</span>' + ICON.cube + (names[q] ? '<span class="nm">' + esc(names[q]) + '</span>' : '<span class="ph" style="width:60%"></span>') + '</div>';
  document.getElementById('ivTree').innerHTML = h;
  document.getElementById('ivpage').hidden = false;
}
function closeIv() { document.getElementById('ivpage').hidden = true; }
document.getElementById('ivBack').addEventListener('click', closeIv);
document.getElementById('ivBackHint').addEventListener('click', closeIv);
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !document.getElementById('ivpage').hidden) closeIv(); }, true);

/* ---------- timeline ---------- */
var tl = { open: false, scale: 'Years', pos: {}, at: null }; /* at = playhead date as a fraction; null = live (today) */
var tlPanel = document.getElementById('timeline'), tlBtn = document.getElementById('tlBtn'), tlInner = document.getElementById('tlInner');
var TL_START = new Date(2025, 3, 1).getTime(), TL_END = new Date(2027, 11, 31).getTime();
var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
function frac(t) { return (t - TL_START) / (TL_END - TL_START); }
var TODAY = frac(new Date(2026, 9, 29).getTime());

function axisHtml() {
  var h = '';
  for (var d = new Date(2025, 3, 1); d.getTime() <= TL_END; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) {
    var mo = d.getMonth(), txt = '', yr = false;
    if (mo === 0) { txt = d.getFullYear(); yr = true; }
    else if (tl.scale === 'Months' || mo === 3 || mo === 5 || mo === 8) txt = MON[mo];
    if (txt !== '') h += '<span class="ax' + (yr ? ' yr' : '') + '" style="left:' + (frac(d.getTime()) * 100) + '%">' + txt + '</span>';
  }
  return h;
}
function selAny(g) { if (selected[g.id]) return true; for (var i = 0; i < g.n; i++) if (selected[g.id + i]) return true; return false; }
function isOwn(g) { return !/^Received/.test(g.tag); }
/* one row per selected iModel or model, in tree order; the hierarchy path is shown as a muted line so rows can be compared across stages and sections */
function timelineRows() {
  var rows = [];
  (function walk(list, trail) {
    list.forEach(function (k) {
      if (typeof k !== 'string') return walk(k.kids, trail.concat(k.name));
      var g = gById(k); if (!selAny(g)) return;
      /* the timeline is iModel level: selecting a model shows the row of the iModel it belongs to */
      rows.push({ key: g.id, type: 'imodel', label: g.name, tag: g.tag, g: g, path: trail });
    });
  })(registry, []);
  return rows;
}
function hashStr(t) { var h = 7; for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h; }
function fmtDate(f) { var d = new Date(TL_START + f * (TL_END - TL_START)); return d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear(); }
/* own iModels: a dot per changeset created. Received iModels: a dot per date the other team shared data with us */
var NV_NAMES = ['Issued for review', 'Issued for construction', 'Coordination baseline', 'Handover to HARR'];
/* ---- one revision history per model, shared by the tree, Details, Issues, timeline and Manage Versions ----
   Shared / Accepted: P01, P02, P03. WIP: P01.01, P01.02 ... then promoted to Shared it becomes the next revision (P02) and the next WIP is P02.01.
   Full history of a model: P01, P01.01, P01.02, P02, P02.01, P02.02, P03 ... Shared shows only its promoted revisions, WIP shows all of them.
   Every revision lands on one of fourteen shared dates of its iModel, so the iModel changesets are exactly the dates its models change. */
var GRID = 14;
function gridAt(k) { return 0.05 + k / (GRID - 1) * (TODAY - 0.05 - 0.04); }
function mName(g, j) { return g.names && g.names[j] ? g.names[j] : 'Model ' + (j + 1); }
function mFull(g, j) {
  if (g.tag === 'My model') { /* one version per run of the model's workflow, a clearly separate stretch of days apart so each shows as its own dot */
    var nr = myRuns(g), tt = []; for (var r0 = 0; r0 < nr; r0++) { var at0 = Math.max(0.05, TODAY - 0.004 - (nr - 1 - r0) * 0.035); tt.push({ rev: 'P0' + (r0 + 1), wip: false, src: at0, at: at0 }); } return tt;
  }
  var seed = hashStr((g.origs ? g.origs[j] : g.orig) + '|' + mName(g, j)), ns = 3 + seed % 2, t = [{ rev: 'P01', wip: false }];
  for (var r = 1; r < ns; r++) { var w = 1 + ((seed >>> r) & 1); for (var q = 1; q <= w; q++) t.push({ rev: 'P0' + r + '.0' + q, wip: true }); t.push({ rev: 'P0' + (r + 1), wip: false }); }
  var tail = (seed >>> 5) % 3; for (var q2 = 1; q2 <= tail; q2++) t.push({ rev: 'P0' + ns + '.0' + q2, wip: true });
  var a0 = (seed >>> 8) % (GRID - t.length + 1);
  var rcv = !isOwn(g), lag = 0.003 + (seed % 3) * 0.0015; /* received iModels: the dot is the date WE received it, a few days after the other team synced it on their side */
  t.forEach(function (x, k) { x.src = gridAt(a0 + k); x.at = rcv ? Math.min(x.src + lag, TODAY - 0.004) : x.src; });
  /* real iModels also have busy days: some own WIP histories end with a burst of changesets a few hours apart, all on one day */
  if (!rcv && seed % 3 === 0) {
    var lt = t[t.length - 1], bs = lt.rev.split('.')[0], bq = lt.wip ? parseInt(lt.rev.split('.')[1], 10) : 0;
    for (var bk = 1; bk <= 4; bk++) t.push({ rev: bs + '.0' + (bq + bk), wip: true, src: lt.at + bk * 0.00018, at: lt.at + bk * 0.00018 });
  }
  return t;
}
function mTokens(g, j) { var f = mFull(g, j), wip = curState === 'WIP' || (g.suit && g.suit[j] === 'S0'); return wip ? f : f.filter(function (x) { return !x.wip; }); }
function revAt(g, j, at) { var r = null; mTokens(g, j).forEach(function (x) { if (at == null || x.at <= at) r = x; }); return r ? r.rev : null; }
/* the most recent revision change anywhere in an iModel */
function imodelRev(g, at) {
  var best = null;
  for (var j = 0; j < g.n; j++) mTokens(g, j).forEach(function (x) { if ((at == null || x.at <= at) && (!best || x.at >= best.at)) best = { at: x.at, rev: x.rev, nm: mName(g, j) }; });
  return best;
}
function eventFracs(key, g) {
  if (key !== g.id) return mTokens(g, +key.slice(g.id.length)).map(function (x) { return x.at; });
  var all = {}; for (var j = 0; j < g.n; j++) mTokens(g, j).forEach(function (x) { all[x.at] = x.at; });
  return Object.keys(all).map(function (k) { return all[k]; }).sort(function (a, b) { return a - b; });
}
/* when an iModel / model first appears (its first changeset or first share). Before that date it is "Not issued" */
function imodelSince(g) { return eventFracs(g.id, g)[0]; }
function modelSince(k) { var g = gById(k.slice(0, -1)); return mTokens(g, +k.slice(g.id.length))[0].at; }
function niIm(g) { return tl.at != null && imodelSince(g) > tl.at; }
function niKey(k) { return tl.at != null && modelSince(k) > tl.at; }
function eventsHtml(key, g) {
  var own = isOwn(g), fs = eventFracs(key, g), mt = key !== g.id ? mTokens(g, +key.slice(g.id.length)) : null;
  return fs.map(function (f, i) {
    var rv = mt && mt[i] ? ' \u00b7 ' + mt[i].rev : '';
    if (own && isHid(key, i)) return '';
    if (!own) return '<span class="ev rcv" data-i="' + i + '" data-f="' + f + '" style="left:' + f * 100 + '%" title="Received from ' + g.orig + rv + ' Â· received ' + fmtDate(f) + (mt && mt[i] ? ' (synced on their side ' + fmtDate(mt[i].src) + ')' : '') + '"></span>';
    /* a few changesets of an own iModel carry a named version, marked for downstream use */
    var nm = nvName(key, i, true), nv = !!nm;
    return '<span class="ev own' + (nv ? ' nv' : '') + '" data-i="' + i + '" data-f="' + f + '" style="left:' + f * 100 + '%" title="' + (nv ? 'Named version: ' + esc(nm) : 'Changeset created') + rv + ' Â· ' + fmtDate(f) + '"></span>';
  }).join('');
}
function renderTimeline() {
  var rows0 = timelineRows(), prev = null;
  var h = '<div class="tl-axis"><div class="tl-name"></div><div class="tk">' + axisHtml() + '</div></div><div class="tl-rows">';
  [rows0].forEach(function (rows) {
    rows.forEach(function (r, n) {
    /* a new selection under an existing stage / section joins that group, so the path is written once */
    var gk = r.path.join('|'), first = gk !== prev; prev = gk;
    var path = r.path.map(esc).join(' &rsaquo; ');
    h += '<div class="tl-row' + (first && n ? ' gstart' : '') + '"><div class="tl-name"><span class="tl-pc"' + (first ? ' title="' + path.replace(/&rsaquo;/g, '>') + '"' : '') + '>' + (first ? path + ' &rsaquo;' : '') + '</span>' +
      (r.type === 'imodel' ? ICON.imodel : ICON.cube) +
      (r.label ? '<span class="gname" style="font-weight:500">' + esc(r.label) + '</span>' : '<span class="ph" style="width:110px"></span>') +
      (r.tag ? '<span class="tl-tag">' + r.tag + '</span>' : '') +
      '</div><div class="tk" data-key="' + r.key + '"><div class="base"></div>' + eventsHtml(r.key, r.g) + '</div></div>';
    });
  });
  h += '</div><div class="today"><span class="grab"></span><span class="pill" id="tlPill">' + (tl.at == null ? 'Today' : fmtDate(tl.at)) + '</span></div>';
  var hn = Object.keys(hideStore).filter(function (k) { return hideStore[k]; }).length, hel = document.getElementById('tlHidNote');
  hel.hidden = !hn || !tlHidFrom || tl.at == null; hel.textContent = hn + ' hidden changeset' + (hn > 1 ? 's' : '') + ' not shown. Manage Versions > Hidden';
  tlInner.style.setProperty('--today', tl.at == null ? TODAY : tl.at);
  tlInner.classList.toggle('named-only', !!tl.namedOnly);
  tlInner.innerHTML = h;
  tlInner.classList.toggle('zoom', tl.scale === 'Months'); tlClosePop(); tlCluster();
}
function isoOf(f) { var d = new Date(TL_START + f * (TL_END - TL_START)); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function fmtTime(f) { var d = new Date(TL_START + f * (TL_END - TL_START)); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
/* dots that would touch at the current scale are drawn as one marker with a count; no data changes, it is only how the row is drawn. A wider scale (Months) splits them again */
function tlCluster() {
  tlInner.querySelectorAll('.ev-cl').forEach(function (x) { x.remove(); });
  tlInner.querySelectorAll('.ev.cl-h').forEach(function (x) { x.classList.remove('cl-h'); });
  tlInner.querySelectorAll('.tk[data-key]').forEach(function (tk) {
    var w = tk.getBoundingClientRect().width; if (!w) return;
    var evs = [].slice.call(tk.querySelectorAll('.ev')).filter(function (e) { return !(tl.namedOnly && e.classList.contains('own') && !e.classList.contains('nv')); }).sort(function (a, b) { return +a.dataset.f - +b.dataset.f; });
    var groups = [], cur = null;
    evs.forEach(function (e) { if (cur && (+e.dataset.f - cur[cur.length - 1]._f) * w < 14) cur.push(e); else { cur = [e]; groups.push(cur); } e._f = +e.dataset.f; });
    groups.forEach(function (gr) {
      if (gr.length < 2) return;
      var f0 = +gr[0].dataset.f, f1 = +gr[gr.length - 1].dataset.f, b = document.createElement('button');
      b.type = 'button'; b.className = 'ev-cl ' + (gr[0].classList.contains('rcv') ? 'rcv' : 'own') + (gr.some(function (e) { return e.classList.contains('nv'); }) ? ' nv' : '');
      b.style.left = ((f0 + f1) / 2 * 100) + '%'; b.textContent = gr.length; b.dataset.key = tk.dataset.key; b.dataset.is = gr.map(function (e) { return e.dataset.i; }).join(',');
      b.title = gr.length + (b.classList.contains('rcv') ? ' transmittals received Â· ' : ' changesets Â· ') + fmtDate(f0) + (fmtDate(f0) !== fmtDate(f1) ? ' to ' + fmtDate(f1) : '') + '. Click to see them';
      b.setAttribute('aria-label', b.title); gr.forEach(function (e) { e.classList.add('cl-h'); }); tk.appendChild(b);
    });
  });
}
var tlPopEl = null;
function tlClosePop() { if (tlPopEl) { tlPopEl.remove(); tlPopEl = null; } }
function tlOpenPop(btn) {
  tlClosePop();
  var g = gById(btn.dataset.key), own = isOwn(g), rows = vpRows(g), ids = btn.dataset.is.split(',').map(Number).sort(function (a, b) { return b - a; }), r0 = rows[ids[ids.length - 1]], r1 = rows[ids[0]];
  var d0 = fmtDate(r0.f), d1 = fmtDate(r1.f);
  var h = '<div class="ch"><b>' + ids.length + (own ? ' changesets' : ' transmittals received') + '</b> <span>' + (d0 === d1 ? d0 : d0 + ' to ' + d1) + ' &middot; newest first</span></div><div class="cl">' + ids.map(function (i) {
    var r = rows[i], nm = own ? nvName(g.id, i, true) : null, cm = own ? changeModels(g, i).length : 0;
    return '<button class="cr" data-cf="' + r.f + '" data-ci="' + i + '"><i class="ev ' + (own ? 'own' : 'rcv') + (nm ? ' nv' : '') + '"></i><span>' + (nm ? '<b>' + esc(nm) + '</b> ' : '') + (own ? 'Changeset #' + r.n : 'Transmittal received') + '<small>' + (own ? cm + ' model' + (cm === 1 ? '' : 's') + ' changed' : 'From ' + esc(g.orig)) + '</small></span><span>' + (own ? (d0 === d1 ? '' : fmtDate(r.f) + ', ') + fmtTime(r.f) : fmtDate(r.f)) + '</span></button>';
  }).join('') + '</div><div class="cf2">' + (own ? '<button class="btn sm ghost" data-clvp="' + g.id + '" data-cfrom="' + isoOf(r0.f) + '" data-cto="' + isoOf(r1.f) + '">Manage Versions</button>' : '<button class="btn sm ghost" data-clact="' + g.id + '" data-cfrom="' + isoOf(r0.f) + '" data-cto="' + isoOf(r1.f) + '">View activity</button>') + '<small>' + (!own ? 'The dates your team received data from ' + esc(g.orig) + '. Pick one to see the models as of that date.' : d0 === d1 ? 'All on the same day. Pick one to see the models as of that changeset.' : tl.scale === 'Years' ? 'Switch the scale to Months to spread them out.' : 'Pick one to see the models as of that changeset.') + '</small></div>';
  var el = document.createElement('div'); el.className = 'clpop'; el.dataset.key = g.id; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', own ? 'Changesets close together' : 'Transmittals received close together'); el.innerHTML = h; document.body.appendChild(el); tlPopEl = el;
  var r = btn.getBoundingClientRect(), pw = el.offsetWidth, ph = el.offsetHeight;
  el.style.left = Math.max(8, Math.min(window.innerWidth - pw - 8, r.left + r.width / 2 - pw / 2)) + 'px';
  el.style.top = (r.top - ph - 8 >= 8 ? r.top - ph - 8 : Math.min(window.innerHeight - ph - 8, r.bottom + 8)) + 'px';
}
document.addEventListener('click', function (e) {
  if (tlPopEl && !tlPopEl.contains(e.target) && !(e.target.closest && e.target.closest('.ev-cl'))) tlClosePop();
});
/* label for the exact point being viewed, so a busy day is not ambiguous */
function tlPointLabel(g, i) { var r = vpRows(g)[i]; if (!isOwn(g)) return 'Transmittal received'; return fmtTime(r.f) + ' \u00b7 ' + (isOwn(g) ? 'Changeset #' + r.n : 'Transmittal received'); }
document.addEventListener('click', function (e) {
  var cr = e.target.closest && e.target.closest('.clpop [data-cf]'), mv = e.target.closest && e.target.closest('[data-clvp]');
  if (cr) { var gid = tlPopEl.dataset.key, g = gById(gid); setAt(+cr.dataset.cf, tlPointLabel(g, +cr.dataset.ci)); tlClosePop(); }
  else if (mv) { tlClosePop(); openVersions(mv.dataset.clvp, mv.dataset.cfrom, mv.dataset.cto); }
  else if (e.target.closest && e.target.closest('[data-clact]')) { var ab = e.target.closest('[data-clact]'); tlClosePop(); selected[ab.dataset.clact] = true; dstate.tab = 'Activity'; dstate.aType = ''; dstate.aq = ''; dstate.aStat = {}; dstate.apop = null; dstate.actFrom = ab.dataset.cfrom; dstate.actTo = ab.dataset.cto; renderTree(); setDetails(true); renderDetails(true); }
  else if (e.target.closest && e.target.closest('[data-apop],[data-achip],[data-aclear],[data-agc],[data-aissues]')) {
    var ae = e.target.closest('[data-apop],[data-achip],[data-aclear],[data-agc],[data-aissues]');
    if (ae.hasAttribute('data-aissues')) { dstate.tab = 'Issues'; dstate.issue = null; }
    else if (ae.dataset.apop) dstate.apop = dstate.apop === ae.dataset.apop ? null : ae.dataset.apop;
    else if (ae.dataset.agc) { dstate.agc = dstate.agc || {}; dstate.agc[ae.dataset.agc] = !dstate.agc[ae.dataset.agc]; }
    else if (ae.hasAttribute('data-aclear')) { dstate.aType = ''; dstate.aq = ''; dstate.aStat = {}; dstate.actFrom = dstate.actTo = ''; }
    else { var c = ae.dataset.achip; if (c === 'type') dstate.aType = ''; else if (c === 'q') dstate.aq = ''; else if (c === 'date') dstate.actFrom = dstate.actTo = ''; else (dstate.aStat = dstate.aStat || {})[c.split(':')[1]] = false; }
    renderDetails();
  }
});
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') tlClosePop(); });
document.addEventListener('change', function (e) {
  var t = e.target; if (!t || !t.id && !t.dataset) return;
  if (t.id === 'actType') { dstate.aType = t.value; renderDetails(); }
  else if (t.dataset.astat) { dstate.aStat = dstate.aStat || {}; dstate.aStat[t.dataset.astat] = t.checked; renderDetails(); }
  else if (t.id === 'actFrom' || t.id === 'actTo') { var f = document.getElementById('actFrom').value, to2 = document.getElementById('actTo').value; dstate.actFrom = f || to2; dstate.actTo = to2 || f; renderDetails(); }
});
document.addEventListener('input', function (e) {
  if (e.target && e.target.id === 'actQ') { dstate.aq = e.target.value; renderDetails(); var q = document.getElementById('actQ'); q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
});
if (window.ResizeObserver) new ResizeObserver(function () { tlCluster(); }).observe(tlInner);
/* the playhead: drag it, or click a dot, to look at the models as of that date; the viewer then says it is not live */
function setAt(f, x) {
  f = Math.min(TODAY, Math.max(0, f)); tl.atx = x || null;
  tl.at = f >= TODAY - 0.002 ? null : f;
  tlInner.style.setProperty('--today', tl.at == null ? TODAY : tl.at);
  var pill = document.getElementById('tlPill'); if (pill) pill.textContent = tl.at == null ? 'Today' : fmtDate(tl.at);
  var live = tl.at == null;
  noTlRender = true; renderTree(); noTlRender = false; /* the hierarchy follows the date: later files show as Not issued */
  if (live) { vpFrom = null; tlHidFrom = false; }
  document.getElementById('vBanner').hidden = live;
  document.getElementById('vBackVp').hidden = !vpFrom;
  document.querySelector('.viewer').classList.toggle('history', !live);
  if (!live) document.getElementById('vDate').textContent = fmtDate(tl.at) + (tl.atx ? ', ' + tl.atx : '');
}
document.getElementById('vBackVp').addEventListener('click', function () {
  var id = vpFrom; if (!id) return;
  setAt(TODAY); openVersions(id); /* leaving the preview: back to live, and back on the page you came from */
});
document.getElementById('vLive').addEventListener('click', function () { setAt(TODAY); });
tlInner.addEventListener('click', function (e) {
  var cl = e.target.closest('.ev-cl');
  if (cl) { var cg = gById(cl.dataset.key), li = Math.max.apply(null, cl.dataset.is.split(',').map(Number)); setAt(vpRows(cg)[li].f, tlPointLabel(cg, li)); tlOpenPop(cl); return; }
  var d = e.target.closest('.ev'); if (d && d.dataset.f) setAt(+d.dataset.f);
});
tlInner.addEventListener('pointerdown', function (e) {
  var g = e.target.closest('.grab, .pill'); if (!g) return;
  e.preventDefault(); g.setPointerCapture(e.pointerId);
  var tk = tlInner.querySelector('.tk');
  function move(ev) { var r = tk.getBoundingClientRect(); setAt((ev.clientX - r.left) / r.width); }
  function up() { g.removeEventListener('pointermove', move); g.removeEventListener('pointerup', up); g.removeEventListener('pointercancel', up); }
  g.addEventListener('pointermove', move); g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
});
function setTimeline(on) {
  tl.open = on; setTlHidden(false);
  tlPanel.hidden = !on;
  document.body.classList.toggle('tl-open', on);
  tlBtn.classList.toggle('on', on);
  tlBtn.setAttribute('aria-pressed', on);
  if (on) renderTimeline();
}
function updateTimelineBtn(any) {
  tlBtn.disabled = !any;
  tlBtn.title = any ? 'Timeline' : 'Select a model or iModel to see its timeline';
  if (!any && tl.open) setTimeline(false);
  else if (tl.open && !noTlRender) renderTimeline();
}
var noTlRender = false;
/* hiding the timeline only gives the viewer the full height; the date you are viewing stays. Turning it off goes back to live */
function setTlHidden(h) { document.body.classList.toggle('tl-collapsed', h); document.getElementById('tlShow').hidden = !h; }
function turnOffTimeline() { setTimeline(false); if (tl.at != null) setAt(TODAY); }
function askTurnOff() {
  if (tl.at == null) return turnOffTimeline();
  var ov = document.getElementById('overlay');
  ov.innerHTML = '<div class="scrim"><div class="dlg" role="dialog" aria-label="Turn off timeline"><h2>Turn off timeline?</h2><p style="margin:0 0 12px">You are viewing the models as of <b>' + fmtDate(tl.at) + '</b>. Turning the timeline off takes you back to live, and this view is not saved.</p><div class="note">To get more room without losing it, hide the timeline instead.</div>' +
    '<div class="acts"><button class="btn ghost" id="tlKeep">Keep timeline</button><button class="btn ghost" id="tlHideInst">Hide timeline</button><button class="btn" id="tlOff">Turn off</button></div></div></div>';
  document.getElementById('tlKeep').onclick = function () { ov.innerHTML = ''; };
  document.getElementById('tlHideInst').onclick = function () { ov.innerHTML = ''; setTlHidden(true); };
  document.getElementById('tlOff').onclick = function () { ov.innerHTML = ''; turnOffTimeline(); };
}
tlBtn.addEventListener('click', function () { if (tl.open) askTurnOff(); else setTimeline(true); });
document.getElementById('tlClose').addEventListener('click', askTurnOff);
document.getElementById('tlHide').addEventListener('click', function () { setTlHidden(true); });
document.getElementById('tlShow').addEventListener('click', function () { setTlHidden(false); });
document.getElementById('tlScale').addEventListener('change', function (e) { tl.scale = e.target.value; renderTimeline(); });
document.getElementById('tlNamed').addEventListener('change', function () { tl.namedOnly = this.checked; renderTimeline(); });
tlPanel.querySelectorAll('[data-todo]').forEach(function (b) { b.addEventListener('click', function () { toast('Not prototyped'); }); });
/* timeline can be stretched up or down from its top edge */
(function () {
  var grip = document.getElementById('tlResize'), DEF = 280;
  function setH(px) { var max = Math.max(160, window.innerHeight - 48 - 180); document.body.style.setProperty('--tl-h', Math.round(Math.min(max, Math.max(120, px))) + 'px'); }
  grip.addEventListener('pointerdown', function (e) {
    e.preventDefault(); grip.setPointerCapture(e.pointerId); grip.classList.add('drag');
    var y0 = e.clientY, h0 = tlPanel.getBoundingClientRect().height;
    function move(ev) { setH(h0 + (y0 - ev.clientY)); }
    function up() { grip.classList.remove('drag'); grip.removeEventListener('pointermove', move); grip.removeEventListener('pointerup', up); grip.removeEventListener('pointercancel', up); }
    grip.addEventListener('pointermove', move); grip.addEventListener('pointerup', up); grip.addEventListener('pointercancel', up);
  });
  grip.addEventListener('dblclick', function () { setH(DEF); });
})();
/* model registry pane can be hidden to give the viewer the full width */
(function () {
  var b = document.getElementById('sideToggle'), main = document.querySelector('.main');
  b.addEventListener('click', function () {
    var hide = !main.classList.contains('side-hidden');
    main.classList.toggle('side-hidden', hide);
    b.classList.toggle('off', hide); b.setAttribute('aria-pressed', !hide);
    b.title = b.ariaLabel = hide ? 'Show model registry' : 'Hide model registry';
    b.setAttribute('aria-label', b.title);
  });
})();

/* ---------- misc ---------- */
var tt;
function toastUndo(msg, undo) {
  toast(msg); var t = document.querySelector('.toast'); clearTimeout(tt);
  var b = document.createElement('button'); b.className = 'link'; b.textContent = 'Undo'; b.style.cssText = 'color:var(--btn-fg);margin-left:12px;background:none;border:0;font:inherit;text-decoration:underline;cursor:pointer';
  b.addEventListener('click', function () { t.remove(); undo(); }); t.appendChild(b);
  tt = setTimeout(function () { t.remove(); }, 5000);
}
function toast(msg) { var o = document.querySelector('.toast'); if (o) o.remove(); var t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); clearTimeout(tt); tt = setTimeout(function () { t.remove(); }, 2200); }
document.querySelectorAll('[data-tab]').forEach(function (b) { b.addEventListener('click', function () {
  document.querySelectorAll('[data-tab]').forEach(function (x) { x.classList.toggle('on', x === b); });
  if (b.dataset.tab !== 'Models') toast(b.dataset.tab + ' is not part of this prototype');
}); });
(function () {
  var btn = document.getElementById('more'), menu = document.createElement('div');
  menu.className = 'moremenu'; menu.hidden = true;
  menu.innerHTML = '<label><input type="checkbox" id="showSync"> Show sync status</label>';
  btn.parentNode.style.position = 'relative'; btn.parentNode.appendChild(menu);
  btn.addEventListener('click', function (e) { e.stopPropagation(); menu.hidden = !menu.hidden; });
  document.addEventListener('click', function (e) { if (!menu.contains(e.target)) menu.hidden = true; });
  menu.querySelector('input').addEventListener('change', function () { showSync = this.checked; renderTree(); });
})();

var fstash = null; /* the project's filters and Hierarchy Views wait here while the user is in My models, which keeps its own Hierarchy Views */
var myStore = { views: [], def: null };
try { var mvs = JSON.parse(localStorage.getItem('bicHierarchiesMy') || 'null'); if (mvs && mvs.views) myStore = mvs; } catch (err) {}
function loadState(name) {
  var D = DATA[name]; curState = name; myViewer = false;
  if (name === 'My models' && !fstash) {
    fstash = { F: {}, av: activeView, views: views, def: defaultView };
    FKEYS.forEach(function (k) { fstash.F[k] = F[k].slice(); F[k] = []; });
    views = myStore.views; defaultView = myStore.def; activeView = null;
    var mv0 = views.filter(function (x) { return x.name === defaultView; })[0]; if (mv0) { activeView = mv0.name; META.forEach(function (k) { F[k] = mv0.meta[k].slice(); }); }
    setMenu(false);
  } else if (name !== 'My models' && fstash) {
    myStore = { views: views, def: defaultView };
    FKEYS.forEach(function (k) { F[k] = fstash.F[k]; }); activeView = fstash.av; views = fstash.views; defaultView = fstash.def; fstash = null;
    setMenu(false);
  }
  groups = D.groups; registry = D.registry; FOPT.suit = D.suits; setFopt(name);
  hidden = {}; selected = {}; collapsed = name === 'My models' ? {} : { st2: true };
  groups.forEach(function (g) { keysOf(g.id).forEach(function (k) { hidden[k] = true; }); });
  F.suit = []; F.sync = []; /* suitability codes differ per state, so live filters reset */
  var av = views.filter(function (x) { return x.name === activeView; })[0]; if (av && av.vis) viewVis(av);
  /* each Hierarchy View and each state is its own scene, so a switch always returns to live */
  tl.namedOnly = false; document.getElementById('tlNamed').checked = false; resetTime();
  if (activeView && activeView === defaultView && countIn(name, viewMeta(activeView)) === 0) {
    toast('Your default Hierarchy View has no models in ' + name + '. Showing ' + pmName());
    activeView = null; META.forEach(function (k) { F[k] = []; });
  }
  renderTree();
  showMyModels();
}
var stateSel2 = document.getElementById('stateSel2');
stateSel2.innerHTML = document.getElementById('stateSel').innerHTML;
stateSel2.addEventListener('change', function () { switchState(this.value); });
var myViewer = false;
function showMyModels() { document.getElementById('mypage').hidden = curState !== 'My models' || myViewer; document.getElementById('myBack').hidden = !(curState === 'My models' && myViewer); stateSel2.value = curState; }
document.getElementById('myBack').addEventListener('click', function () { myViewer = false; showMyModels(); });
function setMyView(tile) {
  document.getElementById('myListView').hidden = tile; document.getElementById('myTileView').hidden = !tile;
  document.getElementById('myTile').classList.toggle('on', tile); document.getElementById('myTile').setAttribute('aria-pressed', tile);
  document.getElementById('myList').classList.toggle('on', !tile); document.getElementById('myList').setAttribute('aria-pressed', !tile);
}
document.getElementById('myTile').addEventListener('click', function () { setMyView(true); });
document.getElementById('myList').addEventListener('click', function () { setMyView(false); });
var myModels = []; /* starts empty */
var MY_ICON = '<svg width="20" height="20" viewBox="0 0 24 24" class="ico"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 8v1M12 11v5M10 16h4"/></svg>';
function renderMyModels() {
  document.getElementById('myRows').innerHTML = myModels.length ? myModels.map(function (m, i) {
    return '<div class="my-row"><span class="my-name"><span class="my-thumb">' + MY_ICON + '</span><a href="#" data-myview="' + i + '" title="Open in viewer">' + esc(m.name) + '</a></span><span>' + esc(m.desc) + '</span><span class="my-ok"><i></i>Completed on: ' + m.on + '</span><span>' + m.on + '</span><a href="#" onclick="return false" style="color:var(--fg)">Saved views</a><span>' + m.by + '</span><button class="tb" style="width:30px;height:30px" aria-label="More actions" data-mymenu="' + i + '"><svg width="16" height="16" viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.6" fill="#3a3a3a"/><circle cx="12" cy="12" r="1.6" fill="#3a3a3a"/><circle cx="19" cy="12" r="1.6" fill="#3a3a3a"/></svg></button></div>';
  }).join('') : '<div class="my-empty">No My models yet. Click Create model to build one in the Model Builder.</div>';
  document.getElementById('myTileView').innerHTML = myModels.length ? myModels.map(function (m, i) {
    return '<div class="my-card" data-myview="' + i + '" style="cursor:pointer" title="Open in viewer"><div class="pic">' + MY_ICON.replace('width="20" height="20"', 'width="52" height="52"') + '</div><div class="txt"><b>' + esc(m.name) + '</b><span>' + esc(m.desc) + '</span></div><div class="foot"><span class="my-ok"><i></i>Updated on: ' + m.on + '</span></div></div>';
  }).join('') : '<div class="my-empty">No My models yet. Click Create model to build one in the Model Builder.</div>';
}
renderMyModels();
/* Create My model opens a workflow builder (rendered with a BPMN editor in the product; a lightweight stand-in here) */
var wfNodes = [], wfEdges = [], wfDrag = null, wfConn = null, wfSeq = 0, wfSel = null;
var WF_USER = '<svg width="14" height="14" viewBox="0 0 24 24" class="ico" style="stroke-width:2"><path d="M12 2l8.5 5v10L12 22l-8.5-5V7z"/><circle cx="12" cy="8.5" r="1" fill="currentColor"/><path d="M12 11.5v5M9.8 14.5l2.2 2.2 2.2-2.2"/></svg>';
var WF_SVC = '<svg width="14" height="14" viewBox="0 0 24 24" class="ico" style="stroke-width:2"><circle cx="12" cy="12" r="3.2"/><circle cx="12" cy="12" r="8" stroke-dasharray="3.2 2.6"/></svg>';
var WF_DATA = '<svg width="36" height="46" viewBox="0 0 36 46"><path d="M3 2h20l10 10v32H3z" fill="var(--bg)" stroke="currentColor" stroke-width="2"/><path d="M23 2v10h10" fill="none" stroke="currentColor" stroke-width="2"/><path d="M18 20l7 4v8l-7 4-7-4v-8z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
var WF_CHK = '<svg width="14" height="14" viewBox="0 0 24 24" class="ico" style="stroke-width:2"><path d="M12 2.5l8 3v6c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10v-6z"/><path d="M8.5 12l2.6 2.6 4.4-5"/></svg>';
var WF_BELL = '<svg width="14" height="14" viewBox="0 0 24 24" class="ico" style="stroke-width:2"><path d="M6 17V11a6 6 0 0112 0v6l1.5 2h-15z"/><path d="M10 21h4"/></svg>';
var WF_LOCK = '<svg width="14" height="14" viewBox="0 0 24 24" class="ico" style="stroke-width:2"><rect x="5" y="11" width="14" height="10"/><path d="M8 11V8a4 4 0 018 0v3"/></svg>';
function wfIcon(k) { return k === 'service' ? WF_SVC : k === 'check' ? WF_CHK : k === 'notify' ? WF_BELL : k === 'govern' ? WF_LOCK : WF_USER; }
var WF_GW = '<svg width="44" height="44" viewBox="0 0 44 44"><path d="M22 2L42 22L22 42L2 22Z" fill="var(--bg)" stroke="currentColor" stroke-width="2"/><path d="M22 12v20M12 22h20" stroke="currentColor" stroke-width="3" fill="none"/></svg>';
function wfById(id) { return wfNodes.filter(function (n) { return n.id === id; })[0]; }
function wfSize(n) { return n.t === 'task' ? { w: 120, h: 84 } : n.t === 'gw' ? { w: 44, h: 44 } : n.t === 'data' ? { w: 196, h: 44 } : { w: 36, h: 36 }; }
/* iModels a Select iModel task can draw from: WIP, Shared and Accepted, including received iModels */
function wfSources() {
  var out = [];
  ['WIP', 'Shared', 'Accepted', 'My models'].forEach(function (st) {
    var D = DATA[st]; if (!D) return;
    D.groups.forEach(function (g) {
      var mods = []; for (var j = 0; j < g.n; j++) mods.push((g.names && g.names[j]) || ('Model ' + (j + 1)));
      out.push({ key: st + '|' + g.id, state: st, g: g, name: g.name, tag: g.tag, path: pathIn(D.registry, g.id).join(' â€º '), mods: mods });
    });
  });
  return out;
}
function wfSrc(key) { return wfSources().filter(function (x) { return x.key === key; })[0]; }
function wfChangesets(src) { return vpRows(src.g).filter(function (r) { return !r.hid; }).reverse(); }
function wfCsLabel(src, r) { var own = isOwn(src.g); return (own ? '#' + r.n : 'Share ' + r.n) + ' Â· ' + fmtDate(r.f) + (r.name ? ' Â· ' + r.name : ''); }
function wfCfgText(n) {
  var c = n.cfg; if (!c || !c.key) return null;
  var src = wfSrc(c.key), cs = 'Latest';
  if (c.cs !== 'latest') { var r = vpRows(src.g)[c.cs]; cs = r ? (r.name || (isOwn(src.g) ? '#' + r.n : 'Share ' + r.n)) : 'Latest'; }
  var md = c.all ? 'All models' : c.mods.length + ' of ' + src.mods.length + ' models';
  return { name: src.name, line: cs + ' Â· ' + md, ok: c.all || c.mods.length > 0 };
}
function wfSub(n) {
  if (n.k === 'notify') return '<small>' + wfAudText(n.f.aud) + '</small><small>' + WF_WHEN[n.f.when] + '</small>';
  if (n.k === 'govern') return '<small>' + wfAudText(n.f.aud) + '</small>';
  if (n.k === 'check') { return '<small>' + (n.chk.stop === 'stop' ? 'Stops on fail' : 'Warns on fail') + '</small>'; }
  if (n.k === 'service' && n.fn === 'filter') return n.flt && n.flt.name ? '<small>' + (n.flt.mode === 'view' ? 'Saved view' : 'Group') + '</small><small>' + esc(n.flt.name) + '</small>' : '<small class="warn">Not configured</small>';
  if (n.k !== 'select') return '';
  var t = wfCfgText(n);
  return t ? '<small>' + esc(t.name) + '</small><small>' + esc(t.line) + '</small>' : '<small class="warn">Not configured</small>';
}
function wfDrawEdges() {
  document.getElementById('wfEdgeG').innerHTML = wfEdges.map(function (e) { var r = wfEdgeSvg(e); return e === wfSelE ? r.replace('<path ', '<path class="esel" ') : r; }).join('');
  var old = wfNodesEl.querySelector('.wf-edel'); if (old) old.remove();
  if (wfSelE && wfEdges.indexOf(wfSelE) > -1) { var pt = wfEdgePts(wfSelE); if (pt) { var mid = pt[1].x === pt[2].x && pt[1].y === pt[2].y ? pt[1] : { x: pt[1].x, y: (pt[1].y + pt[2].y) / 2 }; var bt = document.createElement('button'); bt.className = 'wf-edel'; bt.dataset.edel = '1'; bt.title = 'Delete flow'; bt.setAttribute('aria-label', 'Delete flow'); bt.innerHTML = '&times;'; bt.style.left = (mid.x - 10) + 'px'; bt.style.top = (mid.y - 10) + 'px'; wfNodesEl.appendChild(bt); } }
}
function wfEdgePts(e) {
  if (e.k === 'assoc') return null; var a = wfById(e.a), b = wfById(e.b); if (!a || !b) return null;
  var sa = wfSize(a), sb = wfSize(b), ac = { x: a.x + sa.w / 2, y: a.y + sa.h / 2 }, bc = { x: b.x + sb.w / 2, y: b.y + sb.h / 2 }, fwd = bc.x >= ac.x, x1 = ac.x + (fwd ? sa.w / 2 : -sa.w / 2), x2 = bc.x + (fwd ? -sb.w / 2 : sb.w / 2), mx = (x1 + x2) / 2;
  return [{ x: x1, y: ac.y }, { x: mx, y: ac.y }, { x: mx, y: bc.y }, { x: x2, y: bc.y }];
}
function wfEdgeSvg(e) {
    var a = wfById(e.a), b = wfById(e.b); if (!a || !b) return '';
    var sa = wfSize(a), sb = wfSize(b), ac = { x: a.x + sa.w / 2, y: a.y + sa.h / 2 }, bc = { x: b.x + sb.w / 2, y: b.y + sb.h / 2 };
    if (e.k === 'assoc') { /* BPMN data output association: dotted line with an open arrowhead, from the function to its output */
      var dx = bc.x - ac.x, dy = bc.y - ac.y;
      if (Math.abs(dy) >= Math.abs(dx)) { var y1 = ac.y + (dy > 0 ? sa.h / 2 : -sa.h / 2), y2 = bc.y + (dy > 0 ? -sb.h / 2 : sb.h / 2); return '<path d="M' + ac.x + ' ' + y1 + ' L' + bc.x + ' ' + y2 + '" stroke-dasharray="2 4" stroke-linecap="round" marker-end="url(#wfArrowOpen)"/>'; }
      var xa = ac.x + (dx > 0 ? sa.w / 2 : -sa.w / 2), xb = bc.x + (dx > 0 ? -sb.w / 2 : sb.w / 2); return '<path d="M' + xa + ' ' + ac.y + ' L' + xb + ' ' + bc.y + '" stroke-dasharray="2 4" stroke-linecap="round" marker-end="url(#wfArrowOpen)"/>';
    }
    var fwd = bc.x >= ac.x, x1 = ac.x + (fwd ? sa.w / 2 : -sa.w / 2), x2 = bc.x + (fwd ? -sb.w / 2 : sb.w / 2), mx = (x1 + x2) / 2;
    return '<path d="M' + x1 + ' ' + ac.y + ' L' + mx + ' ' + ac.y + ' L' + mx + ' ' + bc.y + ' L' + x2 + ' ' + bc.y + '" marker-end="url(#wfArrow)"/>';
}
function wfRender() {
  document.getElementById('wfNodes').innerHTML = wfNodes.map(function (n, i) {
    var pos = 'left:' + n.x + 'px;top:' + n.y + 'px', sel = n.id === wfSel ? ' sel' : '', conn = n.t === 'data' ? '' : '<span class="wf-conn' + (n.t === 'task' || n.t === 'gw' ? '' : ' top') + '" data-conn="' + n.id + '" title="Drag to another node to connect">&rarr;</span>';
    if (n.t === 'task') return '<div class="wf-node wf-task' + sel + '" data-i="' + i + '" style="' + pos + ';width:120px;height:84px"><span class="ti">' + wfIcon(n.k) + '</span><span class="tx"><b>' + esc(n.label) + '</b>' + wfSub(n) + '</span>' + conn + '</div>';
    if (n.t === 'data') return '<div class="wf-node wf-data' + sel + '" data-i="' + i + '" style="' + pos + ';width:196px;height:44px" title="Output iModel"><span class="ti" style="position:static;margin-right:6px">'+WF_USER+'</span><span class="dl">' + esc(wfOutName(n)) + '</span></div>';
    if (n.t === 'gw') return '<div class="wf-node wf-gw' + sel + '" data-i="' + i + '" style="' + pos + '" title="Parallel gateway">' + WF_GW + conn + '</div>';
    return '<div class="wf-node' + sel + '" data-i="' + i + '" style="' + pos + '"><i class="c' + (n.t === 'end' ? ' thick' : '') + '"></i><span>' + (n.t === 'end' ? 'End' : 'Start') + (n.t === 'start' ? wfStartTag() : '') + '</span>' + conn + '</div>';
  }).join('');
  wfDrawEdges();
  document.getElementById('wfHint').hidden = wfNodes.length > 0;
}
/* the trigger follows from the sources: a source on Latest is live and re-runs the process when it changes; if every source is pinned to a changeset nothing can change, so it runs only when the user runs it */
function wfTrigger() {
  var sel = wfNodes.filter(function (x) { return x.k === 'select' && x.cfg && x.cfg.key; }), live = [], pinned = [];
  sel.forEach(function (x) { var t = wfCfgText(x); (x.cfg.cs === 'latest' ? live : pinned).push({ name: t.name, line: t.line }); });
  return { mode: !sel.length ? 'none' : live.length ? 'auto' : 'static', live: live, pinned: pinned };
}
function wfRun(why) {
  var st = wfNodes.filter(function (x) { return x.t === 'start'; })[0]; if (!st) return; st.runs = st.runs || [];
  st.runs.unshift({ n: st.runs.length + 1, why: why, at: new Date() });
}
function wfStartTag() { var t = wfTrigger(); return t.mode === 'none' ? '' : '<small class="st" style="display:block;font-size:10px;font-weight:400;color:var(--muted)">' + (t.mode === 'auto' ? '&#9889; on change' : 'manual') + '</small>'; }
/* a Check is a function that sits on an iModel's flow: it validates it and passes it on, so it can be chained before Merge or later functions such as reprojection */
var WF_CK = { gcs: { n: 'GCS check', d: 'Coordinate system is defined and matches the project' }, perm: { n: 'Permission check', d: 'You can read this iModel' }, dup: { n: 'Duplicate file check', d: 'No file appears more than once in this iModel' } };
function wfAddCheck(x, y, kind) { var t = { id: 'n' + (++wfSeq), t: 'task', k: 'check', label: WF_CK[kind].n, chk: { kind: kind, stop: 'stop', res: null }, x: x, y: y }; wfNodes.push(t); return t; }
function wfAddChecks() { var ox = 280, oy = 380, a = [wfAddCheck(ox, oy, 'gcs'), wfAddCheck(ox + 160, oy, 'perm'), wfAddCheck(ox + 320, oy, 'dup')]; wfEdges.push({ a: a[0].id, b: a[1].id }, { a: a[1].id, b: a[2].id }); wfRender(); wfSelect(a[0].id); }
function wfAddFn(kind, x, y) { var t = { id: 'n' + (++wfSeq), t: 'task', k: kind, label: kind === 'notify' ? 'Notify' : 'Govern access', f: kind === 'notify' ? { when: 'done', aud: wfAud() } : { aud: wfAud() }, x: x, y: y }; wfNodes.push(t); return t; }
var WF_WHEN = { done: 'It passes', fail: 'It fails', both: 'It passes or fails' }, WF_GROUPS = ['Design team', 'Delivery team', 'Project managers', 'Client reviewers'];
/* sharing works like Teams: the creator by default, or a group, the whole organization, or specific people */
function wfAud() { return { mode: 'me', group: WF_GROUPS[0], people: '' }; }
function wfAudText(a) { return a.mode === 'me' ? 'Only you' : a.mode === 'group' ? 'Group: ' + a.group : a.mode === 'org' ? 'Whole organization' : (a.people.split(',').filter(function (x) { return x.trim(); }).length || 'No') + ' people'; }
function wfAudHtml(a) {
  var o = { me: 'You (default)', group: 'A group', org: 'Whole organization', people: 'Specific people' };
  return Object.keys(o).map(function (k) { return '<label class="wp-radio"><input type="radio" name="wpaud" data-wpaud="' + k + '"' + (a.mode === k ? ' checked' : '') + '><span>' + o[k] + '</span></label>'; }).join('') +
    (a.mode === 'group' ? '<select class="wp-sel" data-wpaudg aria-label="Group">' + WF_GROUPS.map(function (g) { return '<option' + (a.group === g ? ' selected' : '') + '>' + esc(g) + '</option>'; }).join('') + '</select>' : '') +
    (a.mode === 'people' ? '<input type="text" class="wp-field" data-wpaudp placeholder="Names or emails, separated by commas" aria-label="Specific people" value="' + esc(a.people) + '">' : '');
}
function wfOutName(n) { var t = wfNodes.filter(function (x) { return x.pr === n.pr && x.t === 'task'; })[0]; return (t && t.out) || 'Combined iModel'; }
/* a function (tool) always arrives with its output, like a processing tool and its derived data: the output is created and linked with it */
function wfAddTool(x, y, grp, kind) {
  var flt = kind === 'filter', pr = ++wfSeq, t = { id: 'n' + (++wfSeq), t: 'task', k: 'service', fn: flt ? 'filter' : 'merge', flt: flt ? { mode: 'view', name: null } : undefined, label: flt ? 'Filter iModel' : 'Merge iModels', grp: grp, pr: pr, out: flt ? 'Filtered iModel' : 'Combined iModel', x: x, y: y },
      o = { id: 'n' + (++wfSeq), t: 'data', grp: grp, pr: pr, x: x - 38, y: y + 84 + 36 };
  wfNodes.push(t, o); wfEdges.push({ a: t.id, b: o.id, k: 'assoc' }); return t;
}
/* every Select iModel task that feeds a node, following sequence flows backwards through gateways */
function wfUpstream(id) {
  var seen = {}, out = [], q = [id];
  while (q.length) { var cur = q.shift(); wfEdges.forEach(function (e) { if (e.k !== 'assoc' && e.b === cur && !seen[e.a]) { seen[e.a] = 1; var n = wfById(e.a); if (n) { if (n.k === 'select') out.push(n); q.push(e.a); } } }); }
  return out;
}
function wfNewSelect(x, y, grp) { return { id: 'n' + (++wfSeq), t: 'task', k: 'select', label: 'Select iModel', grp: grp, x: x, y: y, cfg: { key: null, cs: 'latest', all: true, mods: [], pv: 0, tok: 0 } }; }
/* Combined Composite expands into BPMN 2.0 elements: start, parallel split, two Select iModel tasks, parallel join, Merge iModels, end */
function wfAddCombined() {
  var k = wfNodes.filter(function (n) { return n.grp && n.t === 'start'; }).length, ox = 270, oy = 50 + (k % 2) * 230, g = ++wfSeq, cy = oy + 97;
  var s0 = { id: 'n' + (++wfSeq), t: 'start', grp: g, x: ox, y: cy - 18 },
      g1 = { id: 'n' + (++wfSeq), t: 'gw', grp: g, x: ox + 80, y: cy - 22 },
      a = wfNewSelect(ox + 170, oy, g), b = wfNewSelect(ox + 170, oy + 110, g),
      g2 = { id: 'n' + (++wfSeq), t: 'gw', grp: g, x: ox + 320, y: cy - 22 },
      e0 = { id: 'n' + (++wfSeq), t: 'end', grp: g, x: ox + 570, y: cy - 18 };
  wfNodes.push(s0, g1, a, b, g2, e0);
  var cb = wfAddTool(ox + 400, cy - 42, g);
  [[s0, g1], [g1, a], [g1, b], [a, g2], [b, g2], [g2, cb], [cb, e0]].forEach(function (p) { wfEdges.push({ a: p[0].id, b: p[1].id }); });
  wfAttachOutputFns(cb, g);
  wfRender();
}
/* Govern access and Notify sit beside the output iModel and are linked to it with an association, not in the flow: they describe the result, not a step */
function wfAttachOutputFns(fn, g) {
  var o = wfNodes.filter(function (x) { return x.pr === fn.pr && x.t === 'data'; })[0]; if (!o) return;
  var gv = wfAddFn('govern', o.x + 226, o.y - 20), nt = wfAddFn('notify', fn.x + 130, fn.y - 70);
  gv.grp = nt.grp = g;
  wfEdges.push({ a: gv.id, b: o.id, k: 'assoc' }, { a: nt.id, b: fn.id, k: 'assoc' }); /* Govern applies to the output; Notify watches the function that passes or fails */
}
/* Filtered Composite: one source iModel, filtered by one of its saved views or by a project group (picked, never written here) */
function wfAddFiltered() {
  var k = wfNodes.filter(function (n) { return n.grp && n.t === 'start'; }).length, ox = 270, oy = 50 + (k % 2) * 230, g = ++wfSeq, cy = oy + 97;
  var s0 = { id: 'n' + (++wfSeq), t: 'start', grp: g, x: ox, y: cy - 18 }, a = wfNewSelect(ox + 90, cy - 42, g), e0 = { id: 'n' + (++wfSeq), t: 'end', grp: g, x: ox + 420, y: cy - 18 };
  wfNodes.push(s0, a, e0);
  var fl = wfAddTool(ox + 270, cy - 42, g, 'filter');
  [[s0, a], [a, fl], [fl, e0]].forEach(function (p) { wfEdges.push({ a: p[0].id, b: p[1].id }); });
  wfAttachOutputFns(fl, g);
  wfRender(); wfSelect(a.id);
}
/* saved views belong to the iModel; groups belong to the project and are made by a BIM manager */
var WF_GROUPS_Q = [
  { n: 'All concrete', q: "SELECT ECInstanceId FROM Bis.PhysicalElement WHERE Material LIKE 'Concrete%'" },
  { n: 'Structural steel', q: "SELECT ECInstanceId FROM Bis.PhysicalElement WHERE Material LIKE 'Steel%'" },
  { n: 'Mechanical services', q: "SELECT ECInstanceId FROM Bis.PhysicalElement WHERE Category = 'Mechanical'" },
  { n: 'Fire-rated walls', q: "SELECT ECInstanceId FROM Bis.PhysicalElement WHERE FireRating IS NOT NULL" }
];
function wfViewsOf(src) { var V = ['Level 1 plan', 'Coordination view', 'Structure only', 'Services overview', 'Site context'], h = hashStr(src.key), n = 3 + h % 3, out = []; for (var i = 0; i < n; i++) out.push(V[(h + i) % V.length]); return out.filter(function (v, i, a) { return a.indexOf(v) === i; }); }
function wfSelect(id) { wfSel = id; wfSelE = null; wfPickOpen = false; wfQ = ''; wfLim = 6; wfFilt = 'All'; wfMQ = ''; if (wfNodesEl) wfDrawEdges(); document.getElementById('wfNodes').querySelectorAll('.sel').forEach(function (x) { x.classList.remove('sel'); }); var i = wfNodes.indexOf(wfById(id)); var el = i > -1 && document.querySelector('#wfNodes .wf-node[data-i="' + i + '"]'); if (el) el.classList.add('sel'); wfProps(); }
var wfQ = '', wfSelE = null, wfPickOpen = false, wfLim = 6, wfFilt = 'All', wfMQ = '';
function wfProps() {
  var el = document.getElementById('wfProps'), n = wfById(wfSel);
  if (!n) { el.hidden = true; return; }
  el.hidden = false;
  var title = n.t === 'data' ? wfOutName(n) : n.t === 'task' ? n.label : n.t === 'gw' ? 'Parallel gateway' : (n.t === 'end' ? 'End event' : 'Start event'), kind = n.t === 'data' ? 'Output iModel Â· output node' : n.t === 'task' ? (n.k === 'select' ? 'Select Â· iModel' : 'Function Â· service task') : n.t === 'gw' ? 'Gateway' : 'Event';
  var h = '<div class="wp-h"><b>' + esc(title) + '</b><span>' + kind + '</span></div><div class="wp-body">', foot = '';
  if (n.k === 'select') {
    var c = n.cfg, src = c.key ? wfSrc(c.key) : null, q = wfQ.trim().toLowerCase();
    h += '<div class="wp-lbl">1 Â· iModel</div>';
    if (src && !wfPickOpen) {
      /* the chosen iModel is shown as one compact card; the long list only opens on Change */
      h += '<div class="wp-sumcard"><span><b>' + esc(src.name) + '</b><small>' + (src.path ? esc(src.path) + ' Â· ' : '') + esc(src.tag) + ' Â· ' + src.state + '</small></span><button class="link" data-wppick="open">Change</button></div>';
    } else {
      var all = wfSources(), states = ['All'].concat(all.map(function (x) { return x.state; }).filter(function (v, i, a) { return a.indexOf(v) === i; }));
      var hit = all.filter(function (s2) { return (wfFilt === 'All' || s2.state === wfFilt) && (!q || (s2.name + ' ' + s2.path + ' ' + s2.tag).toLowerCase().indexOf(q) >= 0); });
      h += '<input type="text" id="wpQ" placeholder="Search by name, stage, section or originator" value="' + esc(wfQ) + '" aria-label="Search iModels">' +
        '<div class="wp-chips" role="group" aria-label="Filter by state">' + states.map(function (st) { return '<button class="wp-chip' + (wfFilt === st ? ' on' : '') + '" data-wpst="' + st + '" aria-pressed="' + (wfFilt === st) + '">' + st + '</button>'; }).join('') + '</div>' +
        '<div class="wp-count">' + hit.length + (hit.length === 1 ? ' iModel' : ' iModels') + (src ? ' <button class="link" data-wppick="close">Cancel</button>' : '') + '</div>';
      if (!hit.length) h += '<p class="wp-note">No iModels match. Clear the search or pick another state.</p>';
      else {
        var cur = '';
        h += '<div class="wp-list">';
        hit.slice(0, wfLim).forEach(function (s2) {
          if (wfFilt === 'All' && s2.state !== cur) { cur = s2.state; h += '<div class="wp-state">' + cur + '</div>'; }
          h += '<label class="wp-radio"><input type="radio" name="wpim" data-wpim="' + s2.key + '"' + (c.key === s2.key ? ' checked' : '') + '><span>' + esc(s2.name) + '<small>' + (s2.path ? esc(s2.path) + ' Â· ' : '') + esc(s2.tag) + '</small></span></label>';
        });
        h += '</div>' + (hit.length > wfLim ? '<button class="btn sm ghost wp-more" data-wpmore="1">Show more (' + (hit.length - wfLim) + ' left)</button>' : '');
      }
    }
    if (src) {
      var rows = wfChangesets(src), named = rows.filter(function (r) { return r.name; });
      h += '<div class="wp-lbl">2 Â· Changeset</div><select class="wp-sel" data-wpcs aria-label="Changeset"><option value="latest"' + (c.cs === 'latest' ? ' selected' : '') + '>Latest (default)</option>' +
        (named.length ? '<optgroup label="Named versions (LA 2)">' + named.map(function (r) { return '<option value="' + r.i + '"' + (c.cs === r.i ? ' selected' : '') + '>' + esc(wfCsLabel(src, r)) + '</option>'; }).join('') + '</optgroup>' : '') +
        '<optgroup label="All changesets">' + rows.map(function (r) { return '<option value="' + r.i + '"' + (c.cs === r.i ? ' selected' : '') + '>' + esc(wfCsLabel(src, r)) + '</option>'; }).join('') + '</optgroup></select>';
      h += '<div class="wp-lbl">3 Â· Models</div><label class="wp-radio"><input type="radio" name="wpmm" data-wpmm="all"' + (c.all ? ' checked' : '') + '><span>All models in this iModel (' + src.mods.length + ')</span></label>' +
        '<label class="wp-radio"><input type="radio" name="wpmm" data-wpmm="pick"' + (!c.all ? ' checked' : '') + '><span>Choose models</span></label>';
      if (!c.all) {
        var mq = wfMQ.trim().toLowerCase(), many = src.mods.length > 4;
        h += '<div style="padding-left:22px">' + (many ? '<input type="text" id="wpMQ" placeholder="Search models" value="' + esc(wfMQ) + '" aria-label="Search models">' : '') +
          '<div class="wp-count">' + c.mods.length + ' of ' + src.mods.length + ' selected <button class="link" data-wpmall="all">Select all</button> <button class="link" data-wpmall="none">Clear</button></div>' +
          '<div class="wp-mods wp-list" style="padding:4px 6px">' + src.mods.map(function (m, j) { return mq && m.toLowerCase().indexOf(mq) < 0 ? '' : '<label><input type="checkbox" data-wpmd="' + j + '"' + (c.mods.indexOf(j) > -1 ? ' checked' : '') + '>' + esc(m) + '</label>'; }).join('') + '</div></div>';
      }
    }
    if (src) {
      var okc = c.all || c.mods.length > 0;
      h += '<div class="wp-lbl">Preview</div>';
      if (!okc) h += '<div class="wp-pv"><span style="color:var(--muted);font-size:12px">Pick at least one model to preview.</span></div>';
      else if (c.pv === 1) h += '<div class="wp-pv"><span style="color:var(--muted);font-size:12px">Loading preview&hellip;</span></div>';
      else if (c.pv === 2) {
        var cr = c.cs === 'latest' ? null : vpRows(src.g)[c.cs], shown = c.all ? src.mods.length : c.mods.length;
        h += '<div class="wp-pv ready">' + (cr ? '<span class="nl">Viewing as of ' + fmtDate(cr.f) + ' \u00b7 not live</span>' : '') + '<div class="lab"><b>' + esc(src.name) + '</b><span>' + (cr ? (cr.name || (isOwn(src.g) ? 'Changeset #' + cr.n : 'Share ' + cr.n)) : 'Latest') + '</span><br><span>' + shown + ' of ' + src.mods.length + ' model' + (src.mods.length > 1 ? 's' : '') + ' visible</span></div></div>' +
          '<div class="wp-pv-act"><button class="btn sm ghost" data-wppv="1">Reload preview</button><span>Preview does not change the workflow.</span></div>';
      } else h += '<div class="wp-pv"><button class="btn sm" data-wppv="1">Preview</button></div>';
    }
    var t = wfCfgText(n);
    foot = '<div class="wp-foot">' + (t ? esc(t.name) + ' Â· ' + esc(t.line) : 'Choose an iModel to continue.') + (t && !t.ok ? '<div class="warn">Pick at least one model.</div>' : '') + '</div>';
  } else if (n.k === 'service' && n.fn === 'filter') {
    var fu = wfUpstream(n.id), fs = fu.length && fu[0].cfg && fu[0].cfg.key ? wfSrc(fu[0].cfg.key) : null, fl = n.flt;
    h += '<div class="wp-lbl">Input</div>' + (fs ? '<p style="margin:0 0 6px"><b>' + esc(fs.name) + '</b><br><span style="color:var(--muted);font-size:12px">' + esc(wfCfgText(fu[0]).line) + '</span></p>' : '<p class="wp-note" style="margin:0">Choose an iModel in the Select iModel task first.</p>');
    h += '<div class="wp-lbl">Filter by</div><label class="wp-radio"><input type="radio" name="wpfm" data-wpfm="view"' + (fl.mode === 'view' ? ' checked' : '') + '><span>A saved view<small>Saved views belong to the iModel</small></span></label>' +
      '<label class="wp-radio"><input type="radio" name="wpfm" data-wpfm="group"' + (fl.mode === 'group' ? ' checked' : '') + '><span>A group<small>Groups belong to the project</small></span></label>';
    var opts = fl.mode === 'view' ? (fs ? wfViewsOf(fs) : []) : WF_GROUPS_Q.map(function (x) { return x.n; });
    h += '<select class="wp-sel" data-wpfv aria-label="' + (fl.mode === 'view' ? 'Saved view' : 'Group') + '"' + (fl.mode === 'view' && !fs ? ' disabled' : '') + '><option value="">' + (fl.mode === 'view' ? 'Pick a saved view' : 'Pick a group') + '</option>' + opts.map(function (o) { return '<option' + (fl.name === o ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>';
    if (fl.mode === 'group') {
      var gq = WF_GROUPS_Q.filter(function (x) { return x.n === fl.name; })[0];
      h += gq ? '<div class="wp-lbl">Query (read only)</div><div class="wp-pv" style="font-family:monospace;font-size:11px;word-break:break-word;height:auto;min-height:0;padding:8px">' + esc(gq.q) + '</div>' : '';
      h += '<p class="wp-note">Groups are created by a BIM manager in the project. They can only be picked here, not created or edited.</p>';
    }
    h += '<div class="wp-lbl">Output iModel</div><input type="text" class="wp-field" data-wpout aria-label="Output iModel name" value="' + esc(n.out || '') + '"><p class="wp-note">A new My model. It updates, creating a revision, whenever the source changes.</p>';
    foot = '<div class="wp-foot">' + (fl.name ? (fl.mode === 'view' ? 'Saved view: ' : 'Group: ') + esc(fl.name) : 'Pick a saved view or a group.') + (!fs ? '<div class="warn">Choose a source iModel first.</div>' : '') + '</div>';
  } else if (n.k === 'service') {
    var ups = wfUpstream(n.id), ok = 0;
    h += '<div class="wp-lbl">Inputs</div>' + (ups.length ? ups.map(function (u) { var t2 = wfCfgText(u); if (t2 && t2.ok) ok++; return '<p style="margin:0 0 6px">' + (t2 ? '<b>' + esc(t2.name) + '</b><br><span style="color:var(--muted);font-size:12px">' + esc(t2.line || '') + '</span>' : '<span style="color:var(--muted)">Not configured yet</span>') + '</p>'; }).join('') : '<p class="wp-note">Connect Select iModel tasks to this function.</p>');
    h += '<div class="wp-lbl">Output iModel</div><input type="text" class="wp-field" data-wpout aria-label="Output iModel name" value="' + esc(n.out || '') + '"><p class="wp-note">Created with this function and linked to it. Saved to My models.</p>';
    h += '<p class="wp-note">To validate a source first, add a Check between the Select iModel and this function.</p>';
    foot = '<div class="wp-foot">' + ok + ' of ' + ups.length + ' sources configured' + (ok < 2 ? '<div class="warn">Merge needs at least 2 configured iModels.</div>' : '') + '</div>';
  } else if (n.t === 'data') {
    var fn = wfNodes.filter(function (x) { return x.pr === n.pr && x.t === 'task'; })[0];
    h += '<div class="wp-lbl">Output iModel</div><input type="text" class="wp-field" data-wpout aria-label="Output iModel name" value="' + esc(fn ? fn.out : '') + '"><p class="wp-note">Produced by <b>' + esc(fn ? fn.label : '') + '</b>. It is added and removed together with the function.</p><div class="wp-lbl">Changesets</div><p class="wp-note" style="margin:0">' + ((wfNodes.filter(function (x) { return x.t === 'start'; })[0] || {}).runs || []).length + ' created by runs. See Start for the run list.</p>';
  } else if (n.k === 'notify') {
    h += '<div class="wp-lbl">Notify when</div><select class="wp-sel" data-wpf="when" aria-label="Notify when">' + Object.keys(WF_WHEN).map(function (k) { return '<option value="' + k + '"' + (n.f.when === k ? ' selected' : '') + '>' + WF_WHEN[k] + '</option>'; }).join('') + '</select>' +
      '<div class="wp-lbl">Who to notify</div>' + wfAudHtml(n.f.aud) + '<p class="wp-note">Starts with you. Share with a group, the whole organization or specific people.</p><div class="wp-lbl">Also notify if still running <span class="rtag">LA 2</span></div><label class="wp-note" style="display:flex;gap:6px;align-items:center;margin:0;opacity:.6"><input type="checkbox" disabled aria-label="Notify if running too long"> after <input type="text" class="wp-field" disabled value="5" style="width:48px;margin:0" aria-label="Hours"> hours</label><p class="wp-note">Not in LA 1. Flags a task that runs unusually long, for example a Merge still running after 5 hours.</p>';
  } else if (n.k === 'govern') {
    h += '<div class="wp-lbl">Who can see the output iModel</div>' + wfAudHtml(n.f.aud) + '<p class="wp-note">Starts with you. Share with a group, the whole organization or specific people.</p>';
  } else if (n.k === 'check') {
    var ck = n.chk, ups2 = wfUpstream(n.id), t3 = ups2.length ? wfCfgText(ups2[0]) : null;
    h += '<div class="wp-lbl">Checking</div>' + (t3 ? '<p style="margin:0"><b>' + esc(t3.name) + '</b><br><span style="color:var(--muted);font-size:12px">' + esc(t3.line) + '</span></p>' : '<p class="wp-note" style="margin:0">Connect this after a Select iModel. The checks shown are the ones that apply to iModels.</p>');
    h += '<div class="wp-lbl">What it checks</div><p style="margin:0">' + esc(WF_CK[ck.kind].d) + '</p>' +
      '<div class="wp-lbl">If a check fails</div><select class="wp-sel" data-wpstop aria-label="If a check fails"><option value="stop"' + (ck.stop === 'stop' ? ' selected' : '') + '>Stop the run</option><option value="warn"' + (ck.stop === 'warn' ? ' selected' : '') + '>Warn and continue</option></select>' +
      '<div class="wp-pv-act" style="margin-top:8px"><button class="btn sm" data-wprun="1"' + (t3 ? '' : ' disabled') + '>Run check</button></div>';
    if (ck.res === 'run') h += '<p class="wp-note">Running checks&hellip;</p>';
    else if (ck.res) h += '<div class="wp-chk">' + ck.res.map(function (r) { return '<p style="margin:4px 0"><b>' + (r.ok ? '&#10003;' : '!') + '</b> ' + esc(r.t) + (r.ok ? '' : '<br><span style="color:var(--alert);font-size:12px">' + esc(r.m) + '</span>') + '</p>'; }).join('') + '</div>';
    h += '<p class="wp-note">The iModel passes through unchanged, so you can chain it into Merge or another function.</p>';
  } else if (n.t === 'start') {
    var tg = wfTrigger(), runs = n.runs || [];
    h += '<div class="wp-lbl">Trigger</div>';
    if (tg.mode === 'none') h += '<p class="wp-note" style="margin:0">Choose iModels in the Select iModel tasks. The trigger follows from the changeset you pick on each one.</p>';
    else {
      h += '<p style="margin:0 0 6px"><b>' + (tg.mode === 'auto' ? 'Runs automatically when a source changes' : 'Manual only') + '</b></p>';
      if (tg.mode === 'static') h += '<p class="wp-note" style="margin:0 0 8px">Every source is pinned to a changeset, so nothing can change. Run it yourself after you change settings.</p>';
      else h += '<p class="wp-note" style="margin:0 0 8px">Each run adds a new changeset to the output iModel.</p>';
      if (tg.live.length) h += '<div class="wp-state">Live sources (trigger a run)</div>' + tg.live.map(function (x) { return '<p style="margin:2px 0">' + esc(x.name) + '<br><span style="color:var(--muted);font-size:12px">' + esc(x.line) + '</span></p>'; }).join('');
      if (tg.pinned.length) h += '<div class="wp-state">Pinned sources (do not trigger)</div>' + tg.pinned.map(function (x) { return '<p style="margin:2px 0">' + esc(x.name) + '<br><span style="color:var(--muted);font-size:12px">' + esc(x.line) + '</span></p>'; }).join('');
      h += '<div class="wp-pv-act" style="margin-top:10px;gap:6px">' + (tg.mode === 'static' ? '<button class="btn sm" data-wprunnow="1">Run now</button>' : '<button class="btn sm ghost" data-wpsim="' + esc(tg.live[0].name) + '" title="Debug tool for this prototype, not part of the feature">Simulate source change (debug)</button>') + '</div>';
    }
    h += '<div class="wp-lbl">Runs</div>' + (runs.length ? runs.map(function (r) { return '<p style="margin:3px 0">Changeset ' + r.n + ' on output<br><span style="color:var(--muted);font-size:12px">' + esc(r.why) + ' &middot; ' + r.at.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + '</span></p>'; }).join('') : '<p class="wp-note" style="margin:0">No runs yet.</p>');
  } else h += '<p style="color:var(--muted)">No configuration for this element.</p>';
  var lnk = '';
  if (n.k === 'govern' || n.k === 'notify') {
    var le = wfEdges.filter(function (x) { return x.k === 'assoc' && x.a === n.id; })[0], lo = le && wfById(le.b);
    var nt2 = n.k === 'notify';
    lnk = lo ? '<div class="wp-lbl">' + (nt2 ? 'Watches' : 'Applies to') + '</div><p style="margin:0"><b>' + esc(lo.t === 'data' ? wfOutName(lo) : lo.label) + '</b></p><p class="wp-note">Drag the arrow from this node onto ' + (nt2 ? 'another Merge, Filter or check' : 'another output iModel') + ' to change it.</p>' : '<div class="wp-lbl">' + (nt2 ? 'Watches' : 'Applies to') + '</div><p class="wp-note warn">Not linked. Drag the arrow from this node onto ' + (nt2 ? 'a Merge, Filter or check' : 'an output iModel') + '.</p>';
  }
  el.innerHTML = h + lnk + '</div>' + foot;
}
function wfValid() {
  var ok = document.getElementById('wfName').value.trim() && document.getElementById('wfCode').value.trim();
  document.getElementById('wfSave').disabled = document.getElementById('wfSaveMore').disabled = !ok;
}
var wfEditing = null;
function openWf(m) {
  m = m && m.wf ? m : null; wfEditing = m; wfCodeTouched = !!m;
  ['wfName', 'wfCode', 'wfDesc'].forEach(function (id) { document.getElementById(id).value = ''; });
  if (m) { document.getElementById('wfName').value = m.wf.name; document.getElementById('wfCode').value = m.wf.code; document.getElementById('wfDesc').value = m.wf.desc; }
  wfNodes = m ? structuredClone(m.wf.nodes) : []; wfEdges = m ? structuredClone(m.wf.edges) : []; wfSel = null; wfSelE = null; wfQ = ''; wfRender(); wfProps(); wfValid(); document.getElementById('wfBanner').hidden = false; document.getElementById('wfpage').hidden = false;
}
document.getElementById('myCreate').addEventListener('click', function () { openWf(); });
var myMenuEl = null;
function myCloseMenu() { if (myMenuEl) { myMenuEl.remove(); myMenuEl = null; } }
/* a My model opens in the same viewer screen as the other states: its models in the hierarchy on the left, the viewer and details pane on the right */
function openMyViewer(i) {
  var m = myModels[i]; if (!m) return; loadState('My models'); myViewer = true;
  var g = gById(m.gid); if (g) { groups = [g]; registry = [g.id]; hidden = {}; selected = {}; setFopt('My models'); keysOf(g.id).forEach(function (k) { hidden[k] = true; }); keysOf(g.id).forEach(function (k) { hidden[k] = false; }); selected[g.id] = true; collapsed[g.id] = false; }
  renderTree(); showMyModels();
}
/* Run Transform exists only when every source is pinned; a model on Latest runs itself */
function myIsStatic(m) { if (!m) return false; var keep = wfNodes; wfNodes = m.wf.nodes; var t = wfTrigger().mode; wfNodes = keep; return t === 'static'; }
function myRuns(g) { var m = myModels.filter(function (x) { return x.gid === g.id; })[0], st = m && m.wf.nodes.filter(function (x) { return x.t === 'start'; })[0]; return Math.max(1, (st && st.runs && st.runs.length) || 1); }
function myAction(act, i) {
  var m = myModels[i]; if (!m) return;
  if (act === 'builder') return openWf(m);
  if (act === 'versions') { openMyViewer(i); return openVersions(m.gid); }
  if (act === 'export') return toast('Export is not part of this prototype yet');
  if (act === 'report') return myReport(m);
  if (act === 'run') {
    var st = m.wf.nodes.filter(function (x) { return x.t === 'start'; })[0]; if (!st) return;
    toast('Transform started for ' + m.name + '\u2026');
    setTimeout(function () { st.runs = st.runs || []; st.runs.unshift({ n: st.runs.length + 1, why: 'Run manually', at: new Date() }); toast('Transform finished. Changeset ' + st.runs[0].n + ' was added to ' + m.name); }, 1200);
    return;
  }
  if (act === 'delete') {
    var ov = document.getElementById('overlay');
    ov.innerHTML = '<div class="scrim"><div class="dlg" role="dialog" aria-label="Delete model"><h2>Delete ' + esc(m.name) + '?</h2><p style="margin:0 0 12px">This removes the model and its workflow from My models. The source iModels are not affected.</p><div class="acts"><button class="btn ghost" id="delNo">Cancel</button><button class="btn" id="delYes">Delete</button></div></div></div>';
    document.getElementById('delNo').onclick = function () { ov.innerHTML = ''; };
    document.getElementById('delYes').onclick = function () {
      ov.innerHTML = ''; var D = DATA['My models']; D.groups = D.groups.filter(function (g) { return g.id !== m.gid; }); D.registry = D.registry.filter(function (k) { return k !== m.gid; });
      myModels.splice(myModels.indexOf(m), 1); renderMyModels(); loadState('My models'); toast(m.name + ' was deleted');
    };
  }
}
/* the report summarises how the model is built: its sources, when it updates and every run */
function myReport(m) {
  var keep = wfNodes; wfNodes = m.wf.nodes; var tg = wfTrigger(), sel = wfNodes.filter(function (x) { return x.k === 'select'; }).map(function (x) { return wfCfgText(x); }).filter(Boolean), st = wfNodes.filter(function (x) { return x.t === 'start'; })[0], runs = (st && st.runs) || []; wfNodes = keep;
  var ov = document.getElementById('overlay');
  ov.innerHTML = '<div class="scrim"><div class="dlg" role="dialog" aria-label="Report" style="max-width:520px;width:100%"><h2>Report: ' + esc(m.name) + '</h2>' +
    '<p style="margin:0 0 4px"><b>Updates</b>: ' + (tg.mode === 'auto' ? 'automatically when a source changes' : 'manually only') + '</p>' +
    '<p style="margin:0 0 4px"><b>Created</b>: ' + esc(m.on) + ' by ' + esc(m.by) + '</p>' +
    '<p style="margin:10px 0 4px"><b>Sources</b></p>' + sel.map(function (x) { return '<p style="margin:0 0 2px">' + esc(x.name) + ' <span style="color:var(--muted);font-size:12px">' + esc(x.line) + '</span></p>'; }).join('') +
    '<p style="margin:10px 0 4px"><b>Runs</b></p>' + (runs.length ? runs.map(function (r) { return '<p style="margin:0 0 2px">Changeset ' + r.n + ' <span style="color:var(--muted);font-size:12px">' + esc(r.why) + ' \u00b7 ' + r.at.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) + ' ' + r.at.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + '</span></p>'; }).join('') : '<p class="note" style="margin:0">No runs yet.</p>') +
    '<div class="acts"><button class="btn" id="repOk">Close</button></div></div></div>';
  document.getElementById('repOk').onclick = function () { ov.innerHTML = ''; };
}
document.getElementById('mypage').addEventListener('click', function (e) {
  var v = e.target.closest('[data-myview]'), mn = e.target.closest('[data-mymenu]');
  if (mn) {
    e.preventDefault(); myCloseMenu(); var r = mn.getBoundingClientRect(), i = mn.dataset.mymenu; myMenuEl = document.createElement('div'); myMenuEl.className = 'rootmenu'; myMenuEl.style.cssText = 'position:fixed;z-index:60;left:' + (r.right - 190) + 'px;top:' + (r.bottom + 2) + 'px;width:190px';
    myMenuEl.innerHTML = [myIsStatic(myModels[+i]) ? ['run', 'Run Transform'] : null, ['builder', 'Edit Builder'], ['versions', 'Manage Versions'], ['delete', 'Delete'], ['export', 'Export'], ['report', 'View Report']].filter(Boolean).map(function (x) { return '<button class="act" role="menuitem" data-mact="' + x[0] + '">' + x[1] + '</button>'; }).join('');
    myMenuEl.addEventListener('click', function (ev) { var b = ev.target.closest('[data-mact]'); if (!b) return; myCloseMenu(); myAction(b.dataset.mact, +i); });
    document.body.appendChild(myMenuEl); e.stopPropagation(); return;
  }
  if (v) { e.preventDefault(); myCloseMenu(); openMyViewer(+v.dataset.myview); }
});
document.addEventListener('click', function (e) { if (myMenuEl && !myMenuEl.contains(e.target) && !e.target.closest('[data-mymenu]')) myCloseMenu(); });
document.getElementById('wfClose').addEventListener('click', function () { document.getElementById('wfpage').hidden = true; });
document.getElementById('wfBannerX').addEventListener('click', function () { document.getElementById('wfBanner').hidden = true; });
var wfCodeTouched = false;
function wfCodeGen(nm) { var stop = { and: 1, of: 1, the: 1, a: 1, an: 1, for: 1, to: 1 }; return nm.toUpperCase().split(/[^A-Z0-9]+/).filter(function (w) { return w && !stop[w.toLowerCase()]; }).slice(0, 3).map(function (w) { return w.slice(0, 3); }).join('-'); }
document.getElementById('wfName').addEventListener('input', function () { if (!wfCodeTouched) document.getElementById('wfCode').value = wfCodeGen(this.value); wfValid(); });
document.getElementById('wfCode').addEventListener('input', function () { wfCodeTouched = this.value.trim() !== ''; wfValid(); });
/* saving a Model Builder creates the Merge output as a My model: it appears in the My models list and tiles, in the My models tree, and can be picked as a source */
document.getElementById('wfSave').addEventListener('click', function () {
  var mg = wfNodes.filter(function (x) { return x.k === 'service'; })[0];
  if (!mg) { toast('Add a Merge or a Filter to create the output iModel'); return; }
  var isFlt = mg.fn === 'filter';
  var ups = wfUpstream(mg.id).filter(function (u) { var t = wfCfgText(u); return t && t.ok; });
  if (isFlt) { if (ups.length < 1) { toast('Filter needs a configured source iModel'); return; } if (!mg.flt || !mg.flt.name) { toast('Pick a saved view or a group to filter by'); return; } }
  else if (ups.length < 2) { toast('Merge needs at least 2 configured iModels'); return; }
  var names = [], seen = {}, srcN = [], origN = [];
  ups.forEach(function (u) { var src = wfSrc(u.cfg.key); (u.cfg.all ? src.mods : u.cfg.mods.map(function (j) { return src.mods[j]; })).forEach(function (m) { var k = m, c = 2; while (seen[k]) k = m + ' (' + (c++) + ')'; seen[k] = 1; names.push(k); srcN.push(pathIn(DATA[src.state].registry, src.g.id).slice(0, 2).concat(src.name)); origN.push(src.g.orig); }); });
  var st0 = wfNodes.filter(function (x) { return x.t === 'start'; })[0]; if (st0 && !(st0.runs && st0.runs.length)) wfRun('Created');
  var D = DATA['My models'], id = wfEditing ? wfEditing.gid : 'um' + (++wfSeq), nm = document.getElementById('wfName').value.trim(), ds = document.getElementById('wfDesc').value.trim(), tg = wfTrigger();
  if (wfEditing) D.groups = D.groups.filter(function (g) { return g.id !== id; });
  D.groups.unshift({ id: id, n: names.length, name: mg.out || nm, tag: 'My model', orig: 'You', names: names, paths: srcN, origs: origN, suit: names.map(function () { return 'S0'; }), sync: names.map(function () { return 'ok'; }) });
  if (!wfEditing) D.registry.unshift(id); /* a My model sits at the top; the Stage, Section and discipline of its sources are kept inside it */
  var entry = { gid: id, wf: { name: nm, code: document.getElementById('wfCode').value.trim(), desc: ds, nodes: structuredClone(wfNodes), edges: structuredClone(wfEdges) }, name: (mg.out || nm), desc: ds || ((isFlt ? 'Filtered by ' + (mg.flt.mode === 'view' ? 'saved view ' : 'group ') + mg.flt.name : 'Merge of ' + ups.length + ' iModels') + (tg.mode === 'auto' ? ' \u00b7 updates when a source changes' : ' \u00b7 manual runs')), on: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }), by: 'You' };
  if (wfEditing) myModels[myModels.indexOf(wfEditing)] = Object.assign(entry, { on: wfEditing.on }); else myModels.unshift(entry);
  var wasEdit = !!wfEditing; wfEditing = null;
  renderMyModels(); if (curState === 'My models') loadState('My models');
  document.getElementById('wfpage').hidden = true; toast(nm + (wasEdit ? ' was updated' : ' was added to My models'));
});
document.querySelector('.wf-tools').addEventListener('click', function (e) {
  var b = e.target.closest('[data-wftool]'); if (!b) return;
  this.querySelectorAll('[data-wftool]').forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
});
document.querySelectorAll('.wf-grp').forEach(function (g) {
  g.addEventListener('click', function () { var o = document.getElementById(g.dataset.grp), t = g.textContent.slice(2); o.hidden = !o.hidden; g.setAttribute('aria-expanded', !o.hidden); g.innerHTML = (o.hidden ? '&#9656; ' : '&#9662; ') + t; });
});
(function () {
  var pop = document.getElementById('wfPop'), cv = document.getElementById('wfCanvas');
  function show(btn) { pop.querySelectorAll('[data-poptpl]').forEach(function (d) { d.hidden = d.dataset.poptpl !== btn.dataset.wftpl; }); var r = btn.getBoundingClientRect(), c = cv.getBoundingClientRect(); pop.style.top = Math.max(8, r.top - c.top - 6) + 'px'; pop.hidden = false; }
  var box = document.getElementById('wfTpls');
  var muted = false; /* after adding, keep the preview closed until the pointer leaves the item, so it does not cover the new nodes */
  box.addEventListener('click', function (e) { if (e.target.closest('[data-wftpl]')) { pop.hidden = true; muted = true; } });
  box.addEventListener('mouseover', function (e) { var b = e.target.closest('[data-wftpl]'); if (b && !muted) show(b); });
  box.addEventListener('focusin', function (e) { var b = e.target.closest('[data-wftpl]'); if (b) show(b); });
  box.addEventListener('mouseout', function (e) { muted = false; if (!e.relatedTarget || !e.relatedTarget.closest || !e.relatedTarget.closest('[data-wftpl]')) pop.hidden = true; });
  box.addEventListener('focusout', function () { pop.hidden = true; });
})();
document.getElementById('wfSaveTpl').addEventListener('click', function () { toast('Select nodes with the Lasso tool, then save them as a reusable template. Not prototyped yet'); });
document.getElementById('wfSearch').addEventListener('input', function () {
  var q = this.value.trim().toLowerCase();
  document.querySelectorAll('.wf-el').forEach(function (b) { b.hidden = q && b.textContent.toLowerCase().indexOf(q) < 0; });
});
document.getElementById('wfEvents').addEventListener('click', function (e) {
  var b = e.target.closest('[data-wfel]'); if (!b) return;
  wfNodes.push({ id: 'n' + (++wfSeq), t: b.dataset.wfel, x: 290 + (wfNodes.length % 8) * 70, y: 490 }); wfRender();
});
/* a task from the palette: Select iModel can be added as many times as needed */
document.getElementById('wfTasks').addEventListener('click', function (e) {
  var b = e.target.closest('[data-wftask]'); if (!b) return;
  var n = wfNewSelect(280 + (wfNodes.length % 5) * 150, 380, null); wfNodes.push(n); wfRender(); wfSelect(n.id);
});
document.getElementById('wfCanvas').addEventListener('click', function (e) {
  var b = e.target.closest('[data-wffn]'); if (!b) return;
  var nsv = wfNodes.filter(function (n) { return n.k === 'service' || n.k === 'check' || n.k === 'notify' || n.k === 'govern'; }).length, t = b.dataset.wffn === 'notify' || b.dataset.wffn === 'govern' ? wfAddFn(b.dataset.wffn, 300 + (nsv % 4) * 40, 400) : b.dataset.wffn === 'check' ? wfAddCheck(300 + (nsv % 4) * 40, 400, b.dataset.wfck) : wfAddTool(560 + (nsv % 3) * 40, 300, null); wfRender(); wfSelect(t.id);
});
/* a template is a reusable block that is placed on the canvas like any element, so templates can be chained into larger workflows */
document.getElementById('wfTpls').addEventListener('click', function (e) {
  var b = e.target.closest('[data-wftpl]'); if (!b) return;
  if (b.dataset.wftpl === 'combined') wfAddCombined();
  if (b.dataset.wftpl === 'filtered') wfAddFiltered();
});
var wfNodesEl = document.getElementById('wfNodes');
function wfDelEdge() { if (!wfSelE) return; wfEdges = wfEdges.filter(function (x) { return x !== wfSelE; }); wfSelE = null; wfDrawEdges(); }
wfNodesEl.addEventListener('click', function (e) { if (e.target.closest('[data-edel]')) wfDelEdge(); });
document.addEventListener('keydown', function (e) {
  if ((e.key !== 'Delete' && e.key !== 'Backspace') || document.getElementById('wfpage').hidden) return;
  var tg = e.target; if (tg && /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)) return;
  if (wfSelE) { e.preventDefault(); wfDelEdge(); }
});
/* self-organise: layer the nodes left to right by how far they are from a start, stack each layer, and keep an output under its function */
function wfTidy() {
  var core = wfNodes.filter(function (n) { return n.t !== 'data'; }), E = wfEdges.filter(function (x) { return x.k !== 'assoc'; }), lay = {};
  core.forEach(function (n) { lay[n.id] = 0; });
  for (var it = 0; it < core.length; it++) E.forEach(function (x) { if (lay[x.a] !== undefined && lay[x.b] !== undefined && lay[x.b] < lay[x.a] + 1 && lay[x.a] < core.length) lay[x.b] = lay[x.a] + 1; });
  var connected = {}; E.forEach(function (x) { connected[x.a] = connected[x.b] = 1; });
  var cols = {}; core.forEach(function (n) { if (!connected[n.id] && n.t !== 'start' && n.t !== 'end' && core.length > 1 && E.length) return; (cols[lay[n.id]] = cols[lay[n.id]] || []).push(n); });
  function slotH(n) { var h = wfSize(n).h; if (n.pr) h += 36 + 44; return h; }
  var maxH = 0, keys = Object.keys(cols).map(Number).sort(function (a, b) { return a - b; });
  keys.forEach(function (k) { cols[k].sort(function (a, b) { return a.y - b.y; }); var H = cols[k].reduce(function (t, n) { return t + slotH(n) + 40; }, -40); maxH = Math.max(maxH, H); });
  keys.forEach(function (k) {
    var list = cols[k], H = list.reduce(function (t, n) { return t + slotH(n) + 40; }, -40), y = 40 + (maxH - H) / 2, cx = 290 + k * 190 + 60;
    list.forEach(function (n) { var sz = wfSize(n); n.x = Math.round(cx - sz.w / 2); n.y = Math.round(y + (n.pr ? 0 : 0)); y += slotH(n) + 40; });
  });
  wfNodes.filter(function (n) { return n.t === 'data'; }).forEach(function (d) { var f = wfNodes.filter(function (x) { return x.pr === d.pr && x.t === 'task'; })[0]; if (f) { d.x = f.x - 38; d.y = f.y + 120; } });
  var loose = core.filter(function (n) { return !cols[lay[n.id]] || cols[lay[n.id]].indexOf(n) < 0; }), lx = 290;
  loose.forEach(function (n) { n.x = lx; n.y = 40 + maxH + 60; lx += 170; });
  wfRender();
}
document.getElementById('wfTidy').addEventListener('click', wfTidy);
wfNodesEl.addEventListener('pointerdown', function (e) {
  var cn = e.target.closest('[data-conn]');
  if (cn) { /* start drawing a sequence flow from this node */
    e.stopPropagation(); wfConn = { from: cn.dataset.conn }; wfNodesEl.setPointerCapture(e.pointerId); return;
  }
  if (e.target.closest('[data-edel]')) return;
  var n = e.target.closest('.wf-node');
  if (!n) {
    var rr = wfNodesEl.getBoundingClientRect(), px = e.clientX - rr.left, py = e.clientY - rr.top, hit = null;
    wfEdges.forEach(function (ed) { var pt = wfEdgePts(ed); if (!pt) return; for (var k = 0; k < 3; k++) { var A = pt[k], B = pt[k + 1], dx = B.x - A.x, dy = B.y - A.y, L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((px - A.x) * dx + (py - A.y) * dy) / L)) : 0, d = Math.hypot(px - (A.x + t * dx), py - (A.y + t * dy)); if (d < 7) hit = ed; } });
    if (hit) { wfSel = null; wfSelE = hit; wfNodesEl.querySelectorAll('.sel').forEach(function (x) { x.classList.remove('sel'); }); wfDrawEdges(); wfProps(); return; }
    if (wfSelE) { wfSelE = null; wfDrawEdges(); }
  }
  if (!n) { if (wfSel) { wfSel = null; wfNodesEl.querySelectorAll('.sel').forEach(function (x) { x.classList.remove('sel'); }); wfProps(); } return; }
  wfSelect(wfNodes[+n.dataset.i].id);
  var r = wfNodesEl.getBoundingClientRect(), m = wfNodes[+n.dataset.i];
  wfDrag = { m: m, dx: e.clientX - r.left - m.x, dy: e.clientY - r.top - m.y, el: n }; n.setPointerCapture(e.pointerId);
});
wfNodesEl.addEventListener('pointermove', function (e) {
  var r = wfNodesEl.getBoundingClientRect();
  if (wfConn) {
    var a = wfById(wfConn.from), sa = wfSize(a);
    document.getElementById('wfTmp').setAttribute('d', 'M' + (a.x + sa.w) + ' ' + (a.y + sa.h / 2) + ' L' + (e.clientX - r.left) + ' ' + (e.clientY - r.top)); return;
  }
  if (!wfDrag) return;
  wfDrag.m.x = Math.max(0, e.clientX - r.left - wfDrag.dx); wfDrag.m.y = Math.max(0, e.clientY - r.top - wfDrag.dy);
  wfDrag.el.style.left = wfDrag.m.x + 'px'; wfDrag.el.style.top = wfDrag.m.y + 'px'; wfDrawEdges();
});
wfNodesEl.addEventListener('pointerup', function (e) {
  if (wfConn) {
    document.getElementById('wfTmp').setAttribute('d', '');
    var t = document.elementFromPoint(e.clientX, e.clientY), tn = t && t.closest && t.closest('.wf-node');
    if (tn) {
      var to = wfNodes[+tn.dataset.i];
      var fromN = wfById(wfConn.from);
      if (fromN && (fromN.k === 'govern' || fromN.k === 'notify')) { /* access attaches to an output iModel; a notification watches a task that passes or fails (a function or a check). One link per node */
        if (fromN.k === 'govern' ? !(to && to.t === 'data') : !(to && to.t === 'task' && (to.k === 'service' || to.k === 'check'))) { toast(fromN.k === 'govern' ? 'Access applies to an output iModel' : 'Notify can only watch a task that passes or fails, such as Merge, Filter or a check'); wfConn = null; return; }
        wfEdges = wfEdges.filter(function (x) { return !(x.k === 'assoc' && x.a === fromN.id); }); wfEdges.push({ a: fromN.id, b: to.id, k: 'assoc' }); wfDrawEdges(); wfProps();
      } else if (to && to.t !== 'data' && to.id !== wfConn.from && !wfEdges.some(function (x) { return x.a === wfConn.from && x.b === to.id; })) { wfEdges.push({ a: wfConn.from, b: to.id }); wfDrawEdges(); }
    }
    wfConn = null; return;
  }
  wfDrag = null;
});
wfNodesEl.addEventListener('dblclick', function (e) {
  var n = e.target.closest('.wf-node'); if (!n) return; var m = wfNodes[+n.dataset.i], gone = m.pr ? wfNodes.filter(function (x) { return x.pr === m.pr; }).map(function (x) { return x.id; }) : [m.id];
  wfNodes = wfNodes.filter(function (x) { return gone.indexOf(x.id) < 0; });
  wfEdges = wfEdges.filter(function (x) { return gone.indexOf(x.a) < 0 && gone.indexOf(x.b) < 0; }); if (gone.indexOf(wfSel) > -1) wfSel = null; wfRender(); wfProps();
});
function wfRefreshStart() { var i = wfNodes.map(function (x) { return x.t; }).indexOf('start'); if (i < 0) return; var el = wfNodesEl.querySelector('.wf-node[data-i="' + i + '"] > span'); if (el) el.innerHTML = 'Start' + wfStartTag(); }
function wfRefreshNode(n) { wfRefreshStart(); var el = wfNodesEl.querySelector('.wf-node[data-i="' + wfNodes.indexOf(n) + '"] .tx'); if (el) el.innerHTML = '<b>' + esc(n.label) + '</b>' + wfSub(n); }
document.getElementById('wfProps').addEventListener('change', function (e) {
  if (e.target.dataset.wpaud || e.target.dataset.wpaudg !== undefined) { var fa = wfById(wfSel); if (fa && fa.f) { if (e.target.dataset.wpaud) fa.f.aud.mode = e.target.dataset.wpaud; else fa.f.aud.group = e.target.value; wfProps(); wfRefreshNode(fa); } return; }
  if (e.target.dataset.wpfm !== undefined || e.target.dataset.wpfv !== undefined) { var fn2 = wfById(wfSel); if (fn2 && fn2.flt) { if (e.target.dataset.wpfm) { fn2.flt.mode = e.target.dataset.wpfm; fn2.flt.name = null; } else fn2.flt.name = e.target.value || null; wfProps(); wfRender(); } return; }
  if (e.target.dataset.wpstop !== undefined) { var g2 = wfById(wfSel); if (g2 && g2.chk) g2.chk.stop = e.target.value; return; }
  var n = wfById(wfSel); if (!n || !n.cfg) return; var t = e.target, c = n.cfg;
  if (t.dataset.wpim) { c.key = t.dataset.wpim; c.cs = 'latest'; c.all = true; c.mods = []; wfPickOpen = false; wfQ = ''; wfLim = 6; wfFilt = 'All'; wfNodes.forEach(function (x) { if (x.fn === 'filter' && x.flt.mode === 'view') x.flt.name = null; }); }
  else if (t.dataset.wpcs !== undefined) c.cs = t.value === 'latest' ? 'latest' : +t.value;
  else if (t.dataset.wpmm) { c.all = t.dataset.wpmm === 'all'; if (!c.all && !c.mods.length) c.mods = []; }
  else if (t.dataset.wpmd !== undefined) { var j = +t.dataset.wpmd; c.mods = t.checked ? c.mods.concat(j).sort() : c.mods.filter(function (x) { return x !== j; }); }
  else return;
  c.pv = 0; c.tok = (c.tok || 0) + 1;
  var sc = document.querySelector('#wfProps .wp-body').scrollTop; wfProps(); document.querySelector('#wfProps .wp-body').scrollTop = sc; wfRefreshNode(n);
});
document.getElementById('wfProps').addEventListener('click', function (e) {
  var pk = e.target.closest('[data-wppick],[data-wpst],[data-wpmore],[data-wpmall]');
  if (pk) {
    var D2 = pk.dataset, nn = wfById(wfSel);
    if (D2.wppick) { wfPickOpen = D2.wppick === 'open'; if (!wfPickOpen) { wfQ = ''; wfFilt = 'All'; wfLim = 6; } }
    else if (D2.wpst) { wfFilt = D2.wpst; wfLim = 6; }
    else if (D2.wpmore) wfLim += 6;
    else if (D2.wpmall && nn && nn.cfg) { var sr = wfSrc(nn.cfg.key); nn.cfg.mods = D2.wpmall === 'all' && sr ? sr.mods.map(function (m, j) { return j; }) : []; nn.cfg.pv = 0; nn.cfg.tok = (nn.cfg.tok || 0) + 1; wfRefreshNode(nn); }
    var sc2 = document.querySelector('#wfProps .wp-body').scrollTop; wfProps(); document.querySelector('#wfProps .wp-body').scrollTop = sc2; return;
  }
  var rn = e.target.closest('[data-wprunnow],[data-wpsim]');
  if (rn) { wfRun(rn.dataset.wpsim ? 'Source changed: ' + rn.dataset.wpsim : 'Run manually'); wfProps(); return; }
  var r = e.target.closest('[data-wprun]');
  if (r) {
    var f = wfById(wfSel); if (!f || !f.chk) return; var ck = f.chk; ck.res = 'run'; wfProps();
    setTimeout(function () {
      if (ck.res !== 'run') return; var out = [];
      if (ck.kind === 'gcs') out.push({ t: 'GCS check', ok: false, m: 'Coordinate system differs from the project GCS.' });
      else if (ck.kind === 'perm') out.push({ t: 'Permission check', ok: true });
      else out.push({ t: 'Duplicate file check', ok: false, m: '1 duplicate file found in this iModel.' });
      ck.res = out; if (wfSel === f.id) wfProps();
    }, 700); return;
  }
  var b = e.target.closest('[data-wppv]'); if (!b) return;
  var n = wfById(wfSel); if (!n || !n.cfg) return; var c = n.cfg, tok = c.tok = (c.tok || 0) + 1;
  c.pv = 1; wfProps();
  setTimeout(function () { if (c.tok === tok && c.pv === 1) { c.pv = 2; if (wfSel === n.id) { var sc = document.querySelector('#wfProps .wp-body'); var y = sc ? sc.scrollTop : 0; wfProps(); document.querySelector('#wfProps .wp-body').scrollTop = y; } } }, 700);
});
document.getElementById('wfProps').addEventListener('input', function (e) {
  if (e.target.dataset.wpaudp !== undefined) { var fp = wfById(wfSel); if (fp && fp.f) { fp.f.aud.people = e.target.value; wfRefreshNode(fp); } return; }
  if (e.target.dataset.wpf) { var fn = wfById(wfSel); if (fn && fn.f) { fn.f[e.target.dataset.wpf] = e.target.value; wfRefreshNode(fn); } return; }
  if (e.target.dataset.wpout !== undefined) { var o = wfById(wfSel), f = o && (o.t === 'task' ? o : wfNodes.filter(function (x) { return x.pr === o.pr && x.t === 'task'; })[0]); if (f) { f.out = e.target.value; wfRender(); } return; }
  if (e.target.id === 'wpMQ') { wfMQ = e.target.value; var sm = document.querySelector('#wfProps .wp-body').scrollTop; wfProps(); document.querySelector('#wfProps .wp-body').scrollTop = sm; var qm = document.getElementById('wpMQ'); qm.focus(); qm.setSelectionRange(qm.value.length, qm.value.length); return; }
  if (e.target.id !== 'wpQ') return; wfQ = e.target.value; wfLim = 6; var sc = document.querySelector('#wfProps .wp-body').scrollTop; wfProps(); var q = document.getElementById('wpQ'); q.focus(); q.setSelectionRange(q.value.length, q.value.length);
});
function switchState(name) { document.getElementById('stateSel').value = name; loadState(name); }
document.getElementById('stateSel').addEventListener('change', function () {
  loadState(this.value);
});
document.getElementById('transmittal').addEventListener('click', function () {
  var keys = Object.keys(selected).filter(function (k) { return selected[k] && !failKey(k); }), nFail = 0;
  groups.forEach(function (g) { for (var q = 0; q < (g.n || 0); q++) if (g.sync[q] === 'fail' && (selected[g.id] || selected[g.id + q])) nFail++; });
  var ov = document.getElementById('overlay');
  var list = keys.length ? '<ul>' + keys.map(function () { return '<li><span class="ph" style="width:60%"></span><span class="tags"><span class="tag"></span><span class="tag"></span></span></li>'; }).join('') + '</ul>' : (nFail ? '' : '<div class="note">No models selected. Click rows in the list to select them.</div>');
  if (nFail) list += '<div class="note">' + nFail + (nFail > 1 ? ' selected models are' : ' selected model is') + ' left out because ' + (nFail > 1 ? 'their' : 'its') + ' sync failed.</div>';
  ov.innerHTML = '<div class="scrim"><div class="dlg" role="dialog" aria-label="Create transmittal"><h2>Create transmittal</h2>' + list +
    '<div class="acts"><button class="btn ghost" id="cx">Cancel</button><button class="btn" id="ok"' + (keys.length ? '' : ' disabled style="opacity:.5;cursor:not-allowed"') + '>Create</button></div></div></div>';
  document.getElementById('cx').onclick = function () { ov.innerHTML = ''; };
  document.getElementById('ok').onclick = function () { if (!keys.length) return; ov.innerHTML = ''; toast('Transmittal created with ' + keys.length + ' model' + (keys.length > 1 ? 's' : '')); };
});

/* Model configuration: tabs for Model hierarchy and My models. The hierarchy has up to 3 levels picked from the project's metadata (values come from metadata management); Preview shows the tree, Save and publish commits it. Teams own the last level, each with a CRS */
var ADM_META = { stage: 'Project Stage', disc: 'Discipline', doc: 'Document Type', sect: 'Section', suit: 'Suitability Code' };
var ADM_VALS = {
  stage: ['2 - Stage 2', '3 - Stage 3'],
  sect: ['PLS - Platform', 'STA - Station'],
  disc: ['A - Architecture', 'B - Building Surveying', 'C - Civil Engineering', 'D - Drainage', 'S - Structure'],
  doc: ['Model', 'Drawing', 'Report', 'Specification', 'Schedule'],
  suit: ['S0', 'S1', 'S2', 'S3', 'S4', 'A1', 'A2', 'A3']
};
var ADM_TEAMS = ['GRAY - Grayson Dobbs', 'APEX - Apex Engineering', 'HARR - Harrison', 'KSTN - Keystone Engineering'];
var ADM_DEFT = { 'A - Architecture': 0, 'B - Building Surveying': 1, 'C - Civil Engineering': 2, 'D - Drainage': 3, 'S - Structure': 2 }; /* the project's usual owner of each discipline */
var ADM_CRS = ['EPSG : 3857 - WGS 84 / Pseudo_Mercator', 'EPSG : 4326 - WGS 84', 'EPSG : 27700 - OSGB36 / British National Grid'];
var admCfg = [], admSaved = false, admExp = {}, admSel = {}, admTeam = {}, admCrs = {}, admOff = {}, admTab = 'h', admF = { q: '', team: [], crs: [] }, admFO = null;
function admKids(path) { return ADM_VALS[admCfg[path.length]].map(function (v) { return path.concat([v]); }); }
function admLeaves(path) { if (path.length === admCfg.length) return [path]; return admKids(path).reduce(function (a, k) { return a.concat(admLeaves(k)); }, []); }
function admTop() { return ADM_VALS[admCfg[0]].map(function (v) { return [v]; }); }
function admTeamOf(path) { var k = path.join('|'); if (k in admTeam) return admTeam[k]; for (var i = path.length - 1; i >= 0; i--) if (path[i] in ADM_DEFT) return ADM_TEAMS[ADM_DEFT[path[i]]]; return ''; }
function admCrsOf(path) { return admCrs[path.join('|')] || ADM_CRS[0]; }
function admFiltering() { return !!(admF.q || admF.team.length || admF.crs.length); }
function admLeafOK(l) {
  if (admF.q && !l.some(function (x) { return x.toLowerCase().indexOf(admF.q.toLowerCase()) > -1; })) return false;
  if (admF.team.length && admF.team.indexOf(admTeamOf(l) || 'Unassigned') < 0) return false;
  if (admF.crs.length && admF.crs.indexOf(admCrsOf(l)) < 0) return false;
  return true;
}
function admVisible(path) { return admLeaves(path).some(admLeafOK); }
function admTeamChip(t) { return t ? '<span class="adm-team t' + ADM_TEAMS.indexOf(t) + '">' + esc(t) + '</span>' : ''; }
function admCrsHtml(c) { var i = c.indexOf(' - '); return '<span class="adm-crs"><b>' + esc(c.slice(0, i)) + '</b>' + esc(c.slice(i)) + '</span>'; }
function admRowsHtml(path, depth) {
  if (admFiltering() && !admVisible(path)) return '';
  var key = path.join('|'), leaf = path.length === admCfg.length, open = !!admExp[key] || admFiltering();
  var leaves = admLeaves(path), all = leaves.every(function (l) { return admSel[l.join('|')]; }), some = leaves.some(function (l) { return admSel[l.join('|')]; });
  var off = leaf && admOff[key];
  var h = '<div class="adm-td' + (off ? ' off' : '') + '" style="padding-left:' + (12 + depth * 28) + 'px"><input type="checkbox" data-asel="' + esc(key) + '"' + (all ? ' checked' : '') + (some && !all ? ' data-ind="1"' : '') + ' aria-label="Select ' + esc(path[path.length - 1]) + '">' +
    (leaf ? '<button class="chev sp"></button>' + ICON.imodel : '<button class="chev" data-aexp="' + esc(key) + '" aria-label="' + (open ? 'Collapse' : 'Expand') + '">' + (open ? '&#9660;' : '&#9654;') + '</button>' + ICON.folder) +
    '<span class="nm" style="' + (leaf ? 'font-weight:400' : '') + '">' + esc(path[path.length - 1]) + '</span>' + (off ? '<span class="adm-off">Disabled</span>' : '') + '</div>' +
    '<div class="adm-td' + (off ? ' off' : '') + '">' + (leaf ? admTeamChip(admTeamOf(path)) : '') + '</div><div class="adm-td' + (off ? ' off' : '') + '">' + (leaf ? admCrsHtml(admCrsOf(path)) : '') + '</div>';
  if (!leaf && open) h += admKids(path).map(function (k) { return admRowsHtml(k, depth + 1); }).join('');
  return h;
}
function admFpop(k) {
  if (admFO !== k) return '';
  if (k === 'q') return '<div class="adm-fpop"><input type="text" id="admQ" placeholder="Filter levels" value="' + esc(admF.q) + '" style="width:100%"><button class="lnk" data-aclr="q">Clear</button></div>';
  var opts = k === 'team' ? ADM_TEAMS.concat(['Unassigned']) : ADM_CRS;
  return '<div class="adm-fpop">' + opts.map(function (o) { return '<label><input type="checkbox" data-afv="' + k + '" value="' + esc(o) + '"' + (admF[k].indexOf(o) > -1 ? ' checked' : '') + '>' + esc(o) + '</label>'; }).join('') + '<button class="lnk" data-aclr="' + k + '">Clear</button></div>';
}
function admRender() {
  var bar = document.getElementById('admBar'), p = document.getElementById('admPanel'), sv = document.getElementById('admSave');
  var selL = admCfg.length ? admTop().reduce(function (a, t) { return a.concat(admLeaves(t)); }, []).filter(function (l) { return admSel[l.join('|')]; }) : [];
  var canOff = selL.some(function (l) { return !admOff[l.join('|')]; }), canOn = selL.some(function (l) { return admOff[l.join('|')]; });
  var tabs = '<div class="adm-tabs" role="tablist"><button class="adm-tab' + (admTab === 'h' ? ' on' : '') + '" data-atab="h" role="tab">Model hierarchy</button><button class="adm-tab' + (admTab === 'm' ? ' on' : '') + '" data-atab="m" role="tab">My models</button></div>';
  var desc = '<p class="adm-desc2">Define the model hierarchy to determine how models are grouped and viewed across the project.</p>';
  if (admTab === 'm') {
    bar.innerHTML = desc + tabs; p.className = 'adm-panel';
    p.innerHTML = '<div class="adm-empty"><span class="ph w60"></span><span class="ph w80"></span><span>My models settings are a placeholder in this prototype.</span></div>'; sv.disabled = true; return;
  }
  bar.innerHTML = admCfg.length ?
    desc + tabs + '<div class="adm-bar"><button class="adm-cfgbtn" data-admcfg>&#9881; Edit tree</button><button class="adm-cfgbtn" data-admteam' + (selL.length ? '' : ' disabled') + '>&#128101; Assign team</button><button class="adm-cfgbtn" data-admcrs' + (selL.length ? '' : ' disabled') + '>&#128101; Edit CRS</button><button class="adm-cfgbtn" data-admoff' + (canOff ? '' : ' disabled') + '>&#8856; Disable</button><button class="adm-cfgbtn" data-admon' + (canOn ? '' : ' disabled') + '>&#8856; Enable</button></div>' :
    desc + tabs + '<button class="adm-cfgbtn" data-admcfg>&#9881; Configure tree</button>';
  if (!admCfg.length) { p.className = 'adm-panel'; p.innerHTML = '<div class="adm-empty"><svg width="26" height="26" viewBox="0 0 24 24" class="ico"><rect x="9" y="3" width="6" height="5"/><rect x="3" y="16" width="6" height="5"/><rect x="15" y="16" width="6" height="5"/><path d="M12 8v4M6 16v-4h12v4"/></svg><b>No hierarchy configured</b><span>Click "Configure tree" to define your model hierarchy levels.</span><button class="adm-cfgbtn" data-admcfg>&#9881; Configure tree</button></div>'; sv.disabled = true; return; }
  var allL = admTop().reduce(function (a, t) { return a.concat(admLeaves(t)); }, []);
  var allSel = allL.every(function (l) { return admSel[l.join('|')]; }), someSel = allL.some(function (l) { return admSel[l.join('|')]; });
  function fb(k) { var on = k === 'q' ? !!admF.q : admF[k].length > 0; return '<button class="adm-fb' + (on ? ' on' : '') + '" data-afb="' + k + '" aria-label="Filter ' + k + '">&#9663;</button>' + admFpop(k); }
  p.className = 'adm-panel tbl';
  p.innerHTML = '<div class="adm-grid"><div class="adm-th"><input type="checkbox" data-asel="__all"' + (allSel ? ' checked' : '') + ' aria-label="Select all"><span>Level</span>' + fb('q') + '</div><div class="adm-th"><span>Team</span>' + fb('team') + '</div><div class="adm-th"><span>CRS</span>' + fb('crs') + '</div>' +
    admTop().map(function (t) { return admRowsHtml(t, 0); }).join('') + '</div>';
  p.querySelectorAll('[data-ind]').forEach(function (c) { c.indeterminate = true; });
  if (!allSel && someSel) { var ha = p.querySelector('[data-asel="__all"]'); if (ha) ha.indeterminate = true; }
  sv.disabled = admSaved;
}
function admDialog() {
  var work = admCfg.length ? admCfg.slice() : ['stage']; /* Project Stage is the first level the project already uses */
  var ov = document.getElementById('overlay');
  function ok() { return work.length && work.every(Boolean); }
  function draw() {
    var lv = work.map(function (k, i) {
      var opts = Object.keys(ADM_META).filter(function (o) { return o === k || work.indexOf(o) < 0; });
      return '<div class="adm-lv"><label>Level ' + (i + 1) + '</label><select class="statesel" data-lv="' + i + '"><option value="">Select metadata</option>' + opts.map(function (o) { return '<option value="' + o + '"' + (o === k ? ' selected' : '') + '>' + ADM_META[o] + '</option>'; }).join('') + '</select><button class="x" data-rm="' + i + '" aria-label="Delete level ' + (i + 1) + '" title="Delete level">&#128465;</button></div>';
    }).join('');
    var canAdd = work.length < 3 && ok();
    ov.innerHTML = '<div class="scrim"><div class="dlg cfg" role="dialog" aria-label="Configure tree"><div class="cf-hd"><span>Configure tree</span><button id="xx" aria-label="Close">&times;</button></div><div class="cf-bd"><div>Select up to 3 hierarchy levels. The values of the levels are defined in metadata management and can be edited there.</div><div class="adm-lvls">' + lv + '</div><button class="adm-addlv" id="addlv"' + (canAdd ? '' : ' disabled style="opacity:.5;cursor:not-allowed"') + '>+ Add Level</button></div>' +
      '<div class="cf-ft"><button class="btn" id="ok"' + (ok() ? '' : ' disabled') + '>Preview</button><button class="btn ghost" id="cx">Cancel</button></div></div></div>';
    ov.querySelectorAll('[data-lv]').forEach(function (s2) { s2.onchange = function () { work[+s2.dataset.lv] = s2.value; draw(); }; });
    ov.querySelectorAll('[data-rm]').forEach(function (b) { b.onclick = function () { if (work.length === 1) work[0] = ''; else work.splice(+b.dataset.rm, 1); draw(); }; });
    document.getElementById('addlv').onclick = function () { if (canAdd) { work.push(''); draw(); } };
    document.getElementById('cx').onclick = document.getElementById('xx').onclick = function () { ov.innerHTML = ''; };
    document.getElementById('ok').onclick = function () {
      if (!ok()) return;
      if (work.join() !== admCfg.join()) { admExp = {}; admSel = {}; admTeam = {}; admCrs = {}; admOff = {}; admF = { q: '', team: [], crs: [] }; admFO = null; admExp[ADM_VALS[work[0]][0]] = true; ADM_VALS[work[0]].forEach(function (v) { admExp[v] = true; }); if (work.length > 2) { var lastv = ADM_VALS[work[0]][ADM_VALS[work[0]].length - 1]; ADM_VALS[work[1]].forEach(function (v2) { admExp[lastv + '|' + v2] = true; }); } }
      admCfg = work.slice(); admSaved = false; ov.innerHTML = ''; admRender();
    };
  }
  draw();
}
function admPickDialog(title, text, opts, apply) {
  var keys = Object.keys(admSel).filter(function (k) { return admSel[k]; }), ov = document.getElementById('overlay');
  ov.innerHTML = '<div class="scrim"><div class="dlg cfg" role="dialog" aria-label="' + title + '"><div class="cf-hd"><span>' + title + '</span><button id="xx" aria-label="Close">&times;</button></div><div class="cf-bd"><div>' + text.replace('N', keys.length + ' selected ' + (admCfg.length === 1 ? 'level' : 'last-level') + (keys.length === 1 ? ' item' : ' items')) + '</div><select class="statesel" id="admPick">' + opts.map(function (t) { return '<option>' + esc(t) + '</option>'; }).join('') + '</select></div><div class="cf-ft"><button class="btn" id="ok">Apply</button><button class="btn ghost" id="cx">Cancel</button></div></div></div>';
  document.getElementById('cx').onclick = document.getElementById('xx').onclick = function () { ov.innerHTML = ''; };
  document.getElementById('ok').onclick = function () { var v = document.getElementById('admPick').value; keys.forEach(function (k) { apply(k, v); }); admSaved = false; ov.innerHTML = ''; admRender(); toast(title + ': ' + v); };
}
function admSelLeaves() { return Object.keys(admSel).filter(function (k) { return admSel[k]; }); }
document.getElementById('admSave').addEventListener('click', function () { admSaved = true; this.disabled = true; toast('Model hierarchy saved and published'); });
document.getElementById('admBar').addEventListener('click', function (e) {
  var t = e.target.closest && e.target.closest('button'); if (!t) return;
  if (t.dataset.atab) { admTab = t.dataset.atab; admFO = null; admRender(); return; }
  if (t.disabled) return;
  if ('admteam' in t.dataset) admPickDialog('Assign team', 'Assign a team to the N. The team can create and manage the models filed there.', ADM_TEAMS, function (k, v) { admTeam[k] = v; });
  else if ('admcrs' in t.dataset) admPickDialog('Edit CRS', 'Set the coordinate reference system for the N.', ADM_CRS, function (k, v) { admCrs[k] = v; });
  else if ('admoff' in t.dataset) { admSelLeaves().forEach(function (k) { admOff[k] = true; }); admSaved = false; admRender(); toast('Disabled: models can no longer be filed here'); }
  else if ('admon' in t.dataset) { admSelLeaves().forEach(function (k) { delete admOff[k]; }); admSaved = false; admRender(); toast('Enabled'); }
});
document.getElementById('admPanel').addEventListener('click', function (e) {
  var t = e.target, x = t.closest && t.closest('[data-aexp]');
  if (x) { admExp[x.dataset.aexp] = !admExp[x.dataset.aexp]; admRender(); return; }
  var fb = t.closest && t.closest('[data-afb]');
  if (fb) { admFO = admFO === fb.dataset.afb ? null : fb.dataset.afb; admRender(); var q = document.getElementById('admQ'); if (q) q.focus(); return; }
  var cl = t.closest && t.closest('[data-aclr]');
  if (cl) { if (cl.dataset.aclr === 'q') admF.q = ''; else admF[cl.dataset.aclr] = []; admRender(); return; }
  if (admFO && !(t.closest && t.closest('.adm-fpop'))) { admFO = null; admRender(); }
});
document.getElementById('admPanel').addEventListener('change', function (e) {
  var f = e.target.closest && e.target.closest('[data-afv]');
  if (f) { var arr = admF[f.dataset.afv], i = arr.indexOf(f.value); if (f.checked && i < 0) arr.push(f.value); if (!f.checked && i > -1) arr.splice(i, 1); admRender(); return; }
  var c = e.target.closest && e.target.closest('[data-asel]'); if (!c) return;
  var leaves = c.dataset.asel === '__all' ? admTop().reduce(function (a, t2) { return a.concat(admLeaves(t2)); }, []) : admLeaves(c.dataset.asel.split('|'));
  leaves.forEach(function (l) { if (!admFiltering() || admLeafOK(l)) admSel[l.join('|')] = c.checked; }); admRender();
});
document.getElementById('admPanel').addEventListener('input', function (e) { if (e.target.id === 'admQ') { admF.q = e.target.value; var pos = e.target.selectionStart; admRender(); var q = document.getElementById('admQ'); q.focus(); q.setSelectionRange(pos, pos); } });
admRender();
/* Administration: an empty page for now, the rail item stays selected while it is open and Models brings the screen back */
function showAdmin(on) {
  document.getElementById('adminpage').hidden = !on; if (on) { document.getElementById('admMain').hidden = false; document.getElementById('admModel').hidden = true; }
  var a = document.getElementById('railAdmin'), m = document.getElementById('railModels');
  a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  m.classList.toggle('on', !on); on ? m.removeAttribute('aria-current') : m.setAttribute('aria-current', 'page');
}
document.getElementById('railAdmin').addEventListener('click', function () { showAdmin(true); });
document.getElementById('adminpage').addEventListener('click', function (e) {
  var t = e.target; if (!t.closest) return;
  if (t.closest('[data-admcfg]')) admDialog();
    else if (t.closest('[data-admmodel]')) { document.getElementById('admMain').hidden = true; document.getElementById('admModel').hidden = false; }
  else if (t.closest('[data-admback]')) { e.preventDefault(); document.getElementById('admMain').hidden = false; document.getElementById('admModel').hidden = true; }
  else if (t.closest('[data-admhome]')) { e.preventDefault(); toast('Home is not part of this prototype'); }
  else if (t.closest('.adm-btn')) toast('Only Model configuration is part of this prototype');
});
document.getElementById('railModels').addEventListener('click', function () { showAdmin(false); });
document.querySelectorAll('[data-nav]').forEach(function (b) { b.addEventListener('click', function () { toast(b.getAttribute('aria-label') + ' is not part of this prototype'); }); });
/* one My model is ready made so the flow can be tried without building one each time: two sources merged into Platform coordination, with the Merge, Access and Notify nodes */
(function () {
  var srcs = wfSources(), a = srcs.filter(function (x) { return x.state === 'WIP'; })[0], b = srcs.filter(function (x) { return x.state === 'Shared' && x.name !== a.name; })[0];
  wfNodes = []; wfEdges = []; wfAddCombined();
  var sel = wfNodes.filter(function (x) { return x.k === 'select'; }); sel[0].cfg.key = a.key; sel[1].cfg.key = b.key;
  var mg = wfNodes.filter(function (x) { return x.k === 'service'; })[0]; mg.out = 'Platform coordination';
  wfRun('Run manually'); wfRun('Source changed: A - Architecture'); wfRun('Source changed: D - Drainage');
  myModels.push({ gid: 'ua', name: 'Platform coordination', desc: 'Merge of 2 iModels \u00b7 updates when a source changes', on: '14 Oct 2026', by: 'You', wf: { name: 'Platform coordination merge', code: 'PLA-COO', desc: '', nodes: structuredClone(wfNodes), edges: structuredClone(wfEdges) } });
  wfNodes = []; wfEdges = []; wfSel = null; renderMyModels();
})();
/* ---------- release markers: which release (LA 1 or LA 2) each feature belongs to ----------
   Set rel to 'LA 1' or 'LA 2' on a line to tag that feature; null shows a grey TBD tag */
var REL = [
  { name: 'Create transmittal', sel: '#transmittal', rel: null },
  { name: 'Filter and Hierarchy Views', sel: '#filter', rel: null },
  { name: 'Details button (opens the panel)', sel: '#info', rel: null },
  { name: 'Timeline button', sel: '#tlBtn', rel: 'LA 1' },
  { name: 'More menu (Show sync status)', sel: '#more', rel: null },
  { name: 'Visibility toolbar', sel: '#vtools', rel: null },
  { name: 'Details tab', sel: '[data-dtab="Details"]', rel: null },
  { name: 'Activity tab', sel: '[data-dtab="Activity"]', rel: null },
  { name: 'Issues tab', sel: '[data-dtab="Issues"]', rel: null },
  { name: 'Related tab', sel: '[data-dtab="Related"]', rel: null },
  { name: 'Show open issues in viewer (pin)', sel: '#issPin', rel: null },
  { name: 'Show closed issues', sel: '.sw', rel: null },
  { name: 'Manage Versions', sel: '#vpage .vp-title h2', rel: 'LA 1' },
  { name: 'My models: Create model', sel: '#myCreate', rel: null },
  { name: 'Model Builder', sel: '#wfpage .wf-head', rel: null }
];
/* fields inside a card get their release tag inline; undefined means no tag */
function relTag(k) { var r = REL_FIELDS[k]; return r ? '<i class="rtag' + (r === 'LA 1' ? '' : ' b') + '">' + r + '</i>' : ''; }
function applyRel() {
  REL.forEach(function (f) {
    document.querySelectorAll(f.sel).forEach(function (el) {
      el.setAttribute('data-rel', f.rel || 'TBD');
      if (getComputedStyle(el).position === 'static') el.classList.add('relhost');
    });
  });
}
document.getElementById('aiDbg').addEventListener('change', function () { vp.ai = this.checked; vp.editing = null; if (!document.getElementById('vpage').hidden) renderVersions(); toast(vp.ai ? 'Project AI on: drafted descriptions and suggestions show' : 'Project AI off: no AI elements show'); });
document.getElementById('relOn').addEventListener('change', function () { document.body.classList.toggle('rel-on', this.checked); });
applyRel();
loadState(document.getElementById('stateSel').value); /* first paint of the selected state */
}
