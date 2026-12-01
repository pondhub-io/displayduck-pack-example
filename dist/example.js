const Q = () => typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : `req-${Date.now()}-${Math.random().toString(36).slice(2)}`;
class Y {
  pending = /* @__PURE__ */ new Map();
  subscribers = /* @__PURE__ */ new Map();
  constructor() {
    self.addEventListener("message", this.handleMessage);
  }
  call(t, e) {
    const s = Q(), r = { kind: "request", id: s, method: t, params: e };
    return new Promise((l, c) => {
      this.pending.set(s, { resolve: l, reject: c }), self.postMessage(r);
    });
  }
  emit(t, e) {
    const s = { kind: "event", method: t, params: e };
    self.postMessage(s);
  }
  subscribe(t, e) {
    let s = this.subscribers.get(t);
    return s || (s = /* @__PURE__ */ new Set(), this.subscribers.set(t, s)), s.add(e), () => {
      s?.delete(e);
    };
  }
  handleMessage = (t) => {
    const e = t.data;
    if (!(!e || typeof e != "object")) {
      if (e.kind === "response") {
        this.handleResponse(e);
        return;
      }
      e.kind === "push" && this.handlePush(e);
    }
  };
  handleResponse(t) {
    const e = this.pending.get(t.id);
    e && (this.pending.delete(t.id), t.ok ? e.resolve(t.result) : e.reject(new Error(t.error ?? "RPC call failed.")));
  }
  handlePush(t) {
    const e = this.subscribers.get(t.channel);
    if (e?.size)
      for (const s of [...e])
        s(t.payload);
  }
}
let R = null;
const Z = () => (R || (R = new Y()), R), W = /* @__PURE__ */ new Map(), ee = (i) => String(i ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;"), te = (i) => {
  const t = W.get(i);
  if (t)
    return t;
  const e = i.replace(/\bthis\b/g, "__item"), s = new Function("scope", `with (scope) { return (${e}); }`);
  return W.set(i, s), s;
}, A = (i, t) => {
  try {
    return te(i)(t);
  } catch {
    return "";
  }
}, E = (i, t = 0, e) => {
  const s = [];
  let r = t;
  for (; r < i.length; ) {
    const l = i.indexOf("{{", r);
    if (l === -1)
      return s.push({ type: "text", value: i.slice(r) }), { nodes: s, index: i.length };
    l > r && s.push({ type: "text", value: i.slice(r, l) });
    const c = i.indexOf("}}", l + 2);
    if (c === -1)
      return s.push({ type: "text", value: i.slice(l) }), { nodes: s, index: i.length };
    const d = i.slice(l + 2, c).trim();
    if (r = c + 2, d === "/if" || d === "/each") {
      if (e === d)
        return { nodes: s, index: r };
      s.push({ type: "text", value: `{{${d}}}` });
      continue;
    }
    if (d.startsWith("#if ")) {
      const f = E(i, r, "/if");
      s.push({
        type: "if",
        condition: d.slice(4).trim(),
        children: f.nodes
      }), r = f.index;
      continue;
    }
    if (d.startsWith("#each ")) {
      const f = E(i, r, "/each");
      s.push({
        type: "each",
        source: d.slice(6).trim(),
        children: f.nodes
      }), r = f.index;
      continue;
    }
    s.push({ type: "expr", value: d });
  }
  return { nodes: s, index: r };
}, P = (i, t) => {
  let e = "";
  for (const s of i) {
    if (s.type === "text") {
      e += s.value;
      continue;
    }
    if (s.type === "expr") {
      e += ee(A(s.value, t));
      continue;
    }
    if (s.type === "if") {
      A(s.condition, t) && (e += P(s.children, t));
      continue;
    }
    const r = A(s.source, t);
    if (Array.isArray(r))
      for (const l of r) {
        const c = Object.create(t);
        c.__item = l, e += P(s.children, c);
      }
  }
  return e;
}, se = (i) => {
  const t = E(i).nodes;
  return (e) => P(t, e);
}, ne = (i) => {
  if (typeof i != "function")
    return !1;
  const t = i;
  return t._isSignal === !0 && typeof t.set == "function" && typeof t.subscribe == "function";
}, ie = (i) => {
  let t = i;
  const e = /* @__PURE__ */ new Set(), s = (() => t);
  return s._isSignal = !0, s.set = (r) => {
    if (!Object.is(t, r)) {
      t = r;
      for (const l of e)
        l(t);
    }
  }, s.update = (r) => {
    s.set(r(t));
  }, s.subscribe = (r) => (e.add(r), () => e.delete(r)), s;
}, re = /* @__PURE__ */ new Set([
  // Worker/message-channel plumbing the RPC layer itself needs.
  "self",
  "postMessage",
  "addEventListener",
  "removeEventListener",
  "dispatchEvent",
  "onmessage",
  "onmessageerror",
  "onerror",
  "onunhandledrejection",
  "onrejectionhandled",
  "name",
  "close",
  // Timers / scheduling.
  "setTimeout",
  "clearTimeout",
  "setInterval",
  "clearInterval",
  "queueMicrotask",
  // Pure computation / encoding -- no network, no storage, no cross-context reach.
  "crypto",
  "Crypto",
  "CryptoKey",
  "SubtleCrypto",
  "TextEncoder",
  "TextDecoder",
  "structuredClone",
  "atob",
  "btoa",
  "URL",
  "URLSearchParams",
  "AbortController",
  "AbortSignal",
  // Pure string -> detached-tree parsing, no network/storage/rendering side
  // effects (parsed <script> tags are inert) -- safe to keep in a worker.
  "DOMParser",
  "XMLSerializer",
  "console",
  "performance",
  "Performance",
  "PerformanceEntry",
  "PerformanceMark",
  "PerformanceMeasure",
  // Standard ECMAScript built-ins.
  "Object",
  "Array",
  "Function",
  "Boolean",
  "Symbol",
  "Error",
  "EvalError",
  "RangeError",
  "ReferenceError",
  "SyntaxError",
  "TypeError",
  "URIError",
  "AggregateError",
  "Number",
  "BigInt",
  "Math",
  "Date",
  "String",
  "RegExp",
  "JSON",
  "Promise",
  "Proxy",
  "Reflect",
  "Map",
  "Set",
  "WeakMap",
  "WeakSet",
  "WeakRef",
  "FinalizationRegistry",
  "ArrayBuffer",
  "SharedArrayBuffer",
  "DataView",
  "Int8Array",
  "Uint8Array",
  "Uint8ClampedArray",
  "Int16Array",
  "Uint16Array",
  "Int32Array",
  "Uint32Array",
  "Float32Array",
  "Float64Array",
  "BigInt64Array",
  "BigUint64Array",
  "globalThis",
  "undefined",
  "NaN",
  "Infinity",
  "parseInt",
  "parseFloat",
  "isNaN",
  "isFinite",
  "encodeURIComponent",
  "decodeURIComponent",
  "encodeURI",
  "decodeURI"
]), oe = () => {
  const i = self;
  for (const t of Object.getOwnPropertyNames(i))
    if (!re.has(t))
      try {
        delete i[t];
      } catch {
      }
};
oe();
const ae = (i, t) => {
  const e = [];
  for (const s of Object.keys(i)) {
    const r = i[s];
    ne(r) && e.push(r.subscribe(() => t()));
  }
  return () => {
    for (const s of e)
      s();
  };
}, le = (i, t) => new Proxy(
  { payload: t },
  {
    get(e, s) {
      if (typeof s != "string")
        return;
      if (s in e)
        return e[s];
      const r = i[s];
      return typeof r == "function" ? r.bind(i) : r;
    },
    has(e, s) {
      return typeof s != "string" ? !1 : s in e || s in i;
    }
  }
), I = "{{ASSETS}}", ce = /\{\{pack-install-path\}\}\/([^"')\s]+)/g, T = (i, t) => {
  const e = t.trim().replace(/^\.\/+/, "").replace(/^\/+/, "");
  return !i || !e ? t : `${i.replace(/\/+$/, "")}/${e}`;
}, U = (i, t) => {
  if (!t)
    return i;
  let e = i;
  return e.includes(I) && (e = e.replaceAll(I, t)), e.replace(ce, (s, r) => T(t, r));
};
class de {
  constructor(t, e) {
    this.rpc = t, this.selector = e;
  }
  setText(t) {
    this.rpc.emit("dom.setText", { selector: this.selector, text: t });
  }
  setAttribute(t, e) {
    this.rpc.emit("dom.setAttribute", { selector: this.selector, name: t, value: e });
  }
  removeAttribute(t) {
    this.rpc.emit("dom.removeAttribute", { selector: this.selector, name: t });
  }
  setStyle(t, e) {
    this.rpc.emit("dom.setStyle", { selector: this.selector, property: t, value: e });
  }
  addClass(...t) {
    this.rpc.emit("dom.addClass", { selector: this.selector, names: t });
  }
  removeClass(...t) {
    this.rpc.emit("dom.removeClass", { selector: this.selector, names: t });
  }
  toggleClass(t, e) {
    this.rpc.emit("dom.toggleClass", { selector: this.selector, name: t, on: e });
  }
  async getRect() {
    return this.rpc.call("dom.getRect", { selector: this.selector });
  }
}
let ge = class {
  dom;
  assets;
  network;
  media;
  audio;
  metrics;
  storage;
  permissions;
  app;
  _getConfig;
  _getPayload;
  _onRegister;
  _onResizeRegister;
  get config() {
    return this._getConfig();
  }
  /** The full payload the host mounted this widget with (id, name,
   * directory, configuredWidgetId, config) -- most packs only need
   * `config`, but this is available for cases that need the widget's own
   * identity, e.g. distinguishing which manifest entry a shared bundle is
   * running as. */
  get payload() {
    return this._getPayload();
  }
  on(t, e, s) {
    return this._onRegister(t, e, s);
  }
  /** Pushed by the host's real ResizeObserver on the mount element -- a
   * worker can't do a synchronous getBoundingClientRect() read cheaply
   * (every read would be a round-trip), so this is push, not pull. */
  onResize(t) {
    return this._onResizeRegister(t);
  }
  /** Internal: called once by createWidgetClass() right after construction. */
  _attach(t) {
    this.dom = t.dom, this.assets = t.assets, this.network = t.network, this.media = t.media, this.audio = t.audio, this.metrics = t.metrics, this.storage = t.storage, this.permissions = t.permissions, this.app = t.app, this._getConfig = t.getConfig, this._getPayload = t.getPayload, this._onRegister = t.onRegister, this._onResizeRegister = t.onResizeRegister;
  }
};
const ue = (i, t) => {
  const e = Z();
  let s = null, r = {}, l = {}, c = "", d = [], f = [], p = !1, b = !1, _ = () => {
  };
  const w = /* @__PURE__ */ new Map();
  let C = null;
  const O = (n, o, a) => {
    let g = w.get(n);
    g || (g = /* @__PURE__ */ new Map(), w.set(n, g));
    let u = g.get(o);
    return u || (u = /* @__PURE__ */ new Set(), g.set(o, u), e.emit("on.register", { eventName: n, selector: o })), u.add(a), C ??= e.subscribe("dom-event", (S) => {
      const m = S, y = w.get(m.eventName)?.get(m.selector);
      if (y)
        for (const X of [...y])
          X(m);
    }), () => {
      u?.delete(a);
    };
  }, v = /* @__PURE__ */ new Set();
  let z = null;
  const q = (n) => (v.add(n), z ??= e.subscribe("resize", (o) => {
    const a = o;
    for (const g of [...v])
      g(a);
  }), () => {
    v.delete(n);
  }), H = {
    fetch: (n) => e.call("network.fetch", { url: n }),
    fetchAsDataUrl: (n) => e.call("network.fetchAsDataUrl", { url: n }),
    checkIframeEmbeddable: (n) => e.call("app.checkIframeEmbeddable", { url: n }),
    request: (n, o) => e.call("network.request", {
      url: n,
      method: o?.method ?? "GET",
      headers: o?.headers,
      body: o?.body
    })
  }, N = {
    get: (n) => e.call("storage.get", { key: n }),
    set: (n, o) => e.call("storage.set", { key: n, value: o }),
    remove: (n) => e.call("storage.remove", { key: n })
  }, x = /* @__PURE__ */ new Map();
  let D = null;
  const j = {
    playHls: (n) => e.call("media.playHls", { url: n }),
    stop: () => e.call("media.stop"),
    setVolume: (n) => e.call("media.setVolume", { volume: n }),
    setMuted: (n) => e.call("media.setMuted", { muted: n }),
    on: (n, o) => {
      let a = x.get(n);
      return a || (a = /* @__PURE__ */ new Set(), x.set(n, a)), a.add(o), D ??= e.subscribe("media-event", (g) => {
        const { eventName: u, detail: S } = g, m = x.get(u);
        if (m)
          for (const y of [...m])
            y(S);
      }), () => {
        a?.delete(o);
      };
    }
  }, F = {
    listDevices: (n) => e.call("audio.listDevices", { vendor: n }),
    setVolume: (n, o, a) => e.call("audio.setVolume", { vendor: n, deviceId: o, volumePercent: a }),
    setMuted: (n, o, a) => e.call("audio.setMuted", { vendor: n, deviceId: o, muted: a })
  };
  let M = null, h = null;
  const V = {
    subscribe: (n, o) => (h = o, M ??= e.subscribe("metrics-update", (a) => {
      h?.(a);
    }), e.call("metrics.subscribe", { intervalMs: n }), () => {
      h = null, e.call("metrics.unsubscribe").catch(() => {
      });
    })
  }, $ = {
    has: (n) => d.includes(n),
    get requested() {
      return f;
    }
  }, B = {
    setLoading: (n) => e.emit("app.setLoading", { loading: n }),
    focusView: () => e.call("app.focusView"),
    setRequireFocus: (n) => e.call("app.setRequireFocus", { required: n }),
    isViewFocused: () => e.call("app.isViewFocused"),
    switchView: (n) => e.call("app.switchView", { viewNumber: n })
  }, G = {
    query: (n) => new de(e, n)
  }, K = {
    resolve: (n) => T(c, n)
  }, k = () => {
    if (p = !1, !s || b)
      return;
    const n = le(s, r), o = U(t.template, c), a = U(t.styles, c), u = se(o)(n);
    e.emit("render", { html: u, styles: a }), s.afterRender?.();
  }, J = () => {
    p || b || (p = !0, queueMicrotask(() => {
      !b && p && k();
    }));
  };
  e.subscribe("init", (n) => {
    const o = n;
    r = o.payload ?? {}, l = o.config ?? {}, c = o.assetsBaseUrl ?? "", d = o.grantedPermissions ?? [], f = o.requestedPermissions ?? [], s = new i(), s._attach({
      dom: G,
      assets: K,
      network: H,
      media: j,
      audio: F,
      metrics: V,
      storage: N,
      permissions: $,
      app: B,
      getConfig: () => l,
      getPayload: () => r,
      onRegister: O,
      onResizeRegister: q
    }), _ = ae(s, J), s.onInit?.(), k();
  }), e.subscribe("payload-update", (n) => {
    const o = n;
    r = o.payload ?? {}, l = o.config ?? {}, s?.onUpdate?.(r), k();
  }), e.subscribe("destroy", () => {
    b = !0, p = !1, _(), C?.(), z?.(), D?.(), M?.(), h && (h = null, e.call("metrics.unsubscribe").catch(() => {
    })), s?.onDestroy?.();
  }), e.emit("ready");
};
let fe = class extends ge {
  constructor() {
    super(...arguments), this.liveSignal = ie(!1), this.timer = null;
  }
  onInit() {
    this.timer = setInterval(() => {
      this.liveSignal.update((t) => !t);
    }, 2e3), console.info("[DisplayDuck Example] signal demo initialized", {
      config: this.config
    });
  }
  onDestroy() {
    this.timer !== null && (clearInterval(this.timer), this.timer = null);
  }
};
const me = `<div class="widget">
  <div class="title">
    <div class="image">
      <img src="{{ASSETS}}/img/logo.png" alt="DisplayDuck Logo" />
    </div>
    <div class="text">
      <p class="eyebrow">DisplayDuck Example pack</p>
      <h1>Simple Playground</h1>
    </div>
  </div>

  <div class="content">
    <section class="card">
        <div class="metric-list">
        <div class="metric">
          <span>
            Live signal:
          </span>
          <strong>
            <div class="signals">
              <div class="signal-state {{ liveSignal() ? 'on' : 'off' }}">
                <span class="signal-indicator"></span>
              </div>
              <div class="signal-state inverse {{ liveSignal() ? 'on' : 'off' }}">
                <span class="signal-indicator"></span>
              </div>
            </div>
          </strong>
        </div>
        <div class="metric">
          <span>Widget has network access:</span>
          <strong>{{ config['permission:network'] === true ? 'true' : 'false' }}</strong>
        </div>
        <div class="metric">
          <span>Widget can ask focus?:</span>
          <strong>{{ config['permission:focus'] === true ? 'true' : 'false' }}</strong>
        </div>
        <div class="metric">
          <span>Widget example boolean:</span>
          <strong>{{ config.exampleBoolean === true ? 'true' : 'false' }}</strong>
        </div>
        <div class="metric">
          <span>Widget example color:</span>
          <strong><span class="color-block" style="--selected-color: {{ config.exampleColorPicker || '#ffffff' }}"></span></strong>
        </div>
        <div class="metric">
          <span>Widget example number:</span>
          <strong>{{ config.exampleNumber ?? '--' }}</strong>
        </div>
        <div class="metric">
          <span>Widget example number:</span>
          <strong>{{ config.exampleNumber ?? '--' }}</strong>
        </div>
        <div class="metric">
          <span>Widget dropdown value:</span>
          <strong>{{ config.exampleDropdown ?? '--' }}</strong>
        </div>
        <div class="metric">
          <span>Widget name from picker:</span>
          <strong>{{ config.exampleWidgetPicker ?? '--' }}</strong>
        </div>
      </div>
    </section>
  </div>
</div>
`, pe = ".widget{--accent: var(--color-primary);height:calc(var(--host-height) - .5em);width:calc(var(--host-width) - .5em);color:var(--color-text);font-size:clamp(.5em,var(--host-width) / 40,1em);border:1px solid color-mix(in srgb,var(--accent) 70%,transparent);border-radius:.75em;box-sizing:border-box;overflow:auto;background:linear-gradient(135deg,#ffffff14,#ffffff04)}.widget.theme-ocean{--accent: #28b8d8}.widget.theme-sunset{--accent: #ff795f}.widget .title{display:flex;align-items:center;gap:.75em;padding:.8em 1em;border-bottom:1px solid rgba(255,255,255,.12)}.widget .title .image{display:flex;flex:0 0 2.5em;height:2.5em;padding:.35em;border-radius:.6em;background:color-mix(in srgb,var(--accent) 22%,transparent)}.widget .title .image img{width:100%;height:auto;object-fit:contain}.widget .title .text{min-width:0;flex:1}.widget .title .text h1,.widget .title .text p{margin:0}.widget .title .text h1{font-size:1.35em}.widget .title .text .eyebrow{margin-bottom:.15em}.widget .title .status{display:flex;align-items:center;gap:.35em;margin-top:.25em;color:#ffffff9e;font-size:.72em;letter-spacing:.08em;font-weight:700}.widget .title .status.is-running{color:#7ee6ad}.widget .title .status .status-dot{width:.55em;height:.55em;border-radius:50%;background:currentColor}.widget .eyebrow{color:var(--accent);font-size:.7em;font-weight:800;letter-spacing:.12em;text-transform:uppercase}.widget h2{margin:.2em 0 0;font-size:1.05em}.widget .content{padding:1em}.widget .card{padding:1em;border:1px solid rgba(255,255,255,.1);border-radius:.65em;background:#00000021}.widget .card-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:1em}.widget .value-pill{flex:0 0 auto;border-radius:99em;padding:.35em .6em;background:color-mix(in srgb,var(--accent) 18%,transparent);color:var(--accent);font-size:.75em;font-weight:700}.widget .metric{display:flex;justify-content:space-between;gap:1em;color:#ffffffad;font-size:.8em}.widget .metric strong{color:var(--color-text)}.widget .metric .color-block{--selected-color: black;display:inline-block;height:1em;aspect-ratio:2/1;background:var(--selected-color)}.widget .last-action,.widget .hint{margin:1em 0 0;color:#ffffff94;font-size:.8em}.widget .metric-list,.widget .config-list{display:flex;flex-wrap:wrap}.widget .metric{flex:48%;padding-left:1%;padding-right:1%;padding-bottom:.55em;border-bottom:1px solid rgba(255,255,255,.08)}.widget .metric:last-child{border:0;padding-bottom:0}.widget .signals{display:flex}.widget .signals .signal-state{display:flex;align-items:center;font-size:1.1em}.widget .signals .signal-state.on{color:#7ee6ad}.widget .signals .signal-state.off,.widget .signals .signal-state.inverse.on{color:#ffffffa6}.widget .signals .signal-state.inverse.off{color:#e67e7e}.widget .signals .signal-state strong{color:inherit}.widget .signals .signal-state .signal-indicator{width:.7em;height:.7em;border-radius:50%;background:currentColor;box-shadow:0 0 .7em currentColor}.widget .signals .signal-state .signal-indicator:first-child{margin-right:.5em}.widget .detail-banner{margin-top:1em;padding:.65em;border-left:3px solid var(--accent);background:color-mix(in srgb,var(--accent) 12%,transparent);font-size:.82em}.widget .key-value{display:flex;justify-content:space-between;gap:1em;padding-bottom:.5em;border-bottom:1px solid rgba(255,255,255,.08)}.widget .key-value .key{color:#fff9}.widget .key-value .value{overflow-wrap:anywhere;text-align:right}.widget code{border-radius:.25em;padding:.1em .25em;background:#00000040;color:var(--accent)}", L = ue(fe, { template: me, styles: pe }), he = L, we = { DisplayDuckWidget: L, Widget: he };
export {
  L as DisplayDuckWidget,
  he as Widget,
  we as default
};
