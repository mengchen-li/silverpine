/* Silver Pine web demo.
   Stands in for the classroom server: class data is kept in this browser (localStorage),
   so a "student" tab and a "teacher" tab open in the same browser stay in sync.
   Open the teacher view with ?teacher=1 at the end of the address. */
(function () {
  var K = "silverpine-demo-db";
  // Browser storage when it is allowed; otherwise keep the class in memory for this visit.
  var mem = {};
  function load() { try { var v = localStorage.getItem(K); if (v) return JSON.parse(v); } catch (e) {} return JSON.parse(JSON.stringify(mem)); }
  function save(d) { mem = JSON.parse(JSON.stringify(d)); try { localStorage.setItem(K, JSON.stringify(d)); } catch (e) {} }
  var teacher = /[?&](teacher|t)=1/.test(location.search) || /^#(teacher|demo)$/.test(location.hash) || !!window.SP_PREVIEW;
  function clone(v) { return v == null ? v : JSON.parse(JSON.stringify(v)); }
  function snapDoc(path, d) { return { id: path.split("/").pop(), exists: !!d, data: function () { return clone(d) || undefined; }, metadata: { fromCache: false, hasPendingWrites: false } }; }
  function seedSample(code) {
    // Fill a new class with the sample teams, so the teacher view has something to show.
    try {
      var sp = window.__sp; if (!sp || !sp.sampleTeams) return;
      var d = load();
      sp.sampleTeams().forEach(function (t, i) {
        if (i === 0) return;
        var x = clone(t); x.cls = code; delete x.id; d["teams/demo-" + code + "-" + i] = x;
      });
      save(d);
    } catch (e) {}
  }
  function docRef(path) {
    return {
      id: path.split("/").pop(), path: path,
      get: function () { return Promise.resolve(snapDoc(path, load()[path])); },
      set: function (v) { var d = load(), isNew = !d[path]; d[path] = clone(v); save(d); if (isNew && /^classes\/[^/]+$/.test(path)) seedSample(path.split("/")[1]); return Promise.resolve(); },
      update: function (v) { var d = load(); if (!d[path]) return Promise.reject({ code: "not_found" }); Object.assign(d[path], clone(v)); save(d); return Promise.resolve(); },
      delete: function () { var d = load(); delete d[path]; save(d); return Promise.resolve(); },
      onSnapshot: function (next) { var last = null; function tick() { var v = JSON.stringify(load()[path] || null); if (v !== last) { last = v; next(snapDoc(path, load()[path])); } } tick(); var h = setInterval(tick, 400); return function () { clearInterval(h); }; }
    };
  }
  function query(coll, filters) {
    function run() {
      var d = load(), depth = coll.split("/").length + 1;
      return Object.keys(d).filter(function (p) { return p.indexOf(coll + "/") === 0 && p.split("/").length === depth; })
        .filter(function (p) { return filters.every(function (f) { return f[1] === "==" ? d[p][f[0]] === f[2] : true; }); })
        .sort().map(function (p) { return snapDoc(p, d[p]); });
    }
    return {
      path: coll,
      where: function (f, op, v) { return query(coll, filters.concat([[f, op, v]])); },
      orderBy: function () { return this; }, limit: function () { return this; },
      get: function () { var docs = run(); return Promise.resolve({ docs: docs, size: docs.length, empty: !docs.length }); },
      onSnapshot: function (next) { var last = null; function tick() { var docs = run(), v = JSON.stringify(docs.map(function (x) { return x.data(); })); if (v !== last) { last = v; next({ docs: docs, size: docs.length, empty: !docs.length, docChanges: function () { return []; } }); } } tick(); var h = setInterval(tick, 400); return function () { clearInterval(h); }; },
      doc: function (id) { return docRef(coll + "/" + (id || Math.random().toString(36).slice(2, 10))); }
    };
  }
  var db = { doc: docRef, collection: function (p) { return query(p, []); } };
  var uid = (function () { try { return localStorage.getItem("silverpine-demo-uid"); } catch (e) { return null; } })() || Math.random().toString(36).slice(2, 10);
  try { localStorage.setItem("silverpine-demo-uid", uid); } catch (e) {}
  var user = {
    canEdit: function () { return Promise.resolve(teacher); }, isOwner: function () { return Promise.resolve(teacher); },
    can: function () { return Promise.resolve(true); },
    id: function () { return Promise.resolve(uid); }, me: function () { return Promise.resolve({ id: uid, name: "" }); },
    profiles: function () { return Promise.resolve({}); }
  };
  // Dr. Okafor's journal note. The page asks this site's /api/sample function, which holds the API key
  // on the server (a Vercel environment variable). No key, or opened from a file: the game writes its own note.
  function sample(prompt) {
    return fetch("api/sample", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ prompt: prompt }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (r.status === 429) throw { code: "rate_limited" }; if (!r.ok || !j.text) throw { code: j.error || "unavailable" }; return { text: j.text }; }); });
  }
  window.SPHOST = { use: function (n) { return new Promise(function (r) { setTimeout(function () { r(n === "db" ? db : n === "user" ? user : n === "sample" ? sample : null); }, 30); }); } };
})();
