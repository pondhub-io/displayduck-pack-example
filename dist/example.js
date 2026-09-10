const H = () => typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : `req-${Date.now()}-${Math.random().toString(36).slice(2)}`;
class $ {
  constructor() {
    this.pending = /* @__PURE__ */ new Map(), this.subscribers = /* @__PURE__ */ new Map(), this.handleMessage = (e) => {
      const t = e.data;
      if (!(!t || typeof t != "object")) {
        if (t.kind === "response") {
          this.handleResponse(t);
          return;
        }
        t.kind === "push" && this.handlePush(t);
      }
    }, self.addEventListener("message", this.handleMessage);
  }
  call(e, t) {
    const n = H(), i = { kind: "request", id: n, method: e, params: t };
    return new Promise((a, c) => {
      this.pending.set(n, { resolve: a, reject: c }), self.postMessage(i);
    });
  }
  emit(e, t) {
    const n = { kind: "event", method: e, params: t };
    self.postMessage(n);
  }
  subscribe(e, t) {
    let n = this.subscribers.get(e);
    return n || (n = /* @__PURE__ */ new Set(), this.subscribers.set(e, n)), n.add(t), () => {
      n?.delete(t);
    };
  }
  handleResponse(e) {
    const t = this.pending.get(e.id);
    t && (this.pending.delete(e.id), e.ok ? t.resolve(e.result) : t.reject(new Error(e.error ?? "RPC call failed.")));
  }
  handlePush(e) {
    const t = this.subscribers.get(e.channel);
    if (t?.size)
      for (const n of [...t])
        n(e.payload);
  }
}
let k = null;
const B = () => (k || (k = new $()), k), W = /* @__PURE__ */ new Map(), V = (s) => String(s ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;"), G = (s) => {
  const e = W.get(s);
  if (e)
    return e;
  const t = s.replace(/\bthis\b/g, "__item"), n = new Function("scope", `with (scope) { return (${t}); }`);
  return W.set(s, n), n;
}, S = (s, e) => {
  try {
    return G(s)(e);
  } catch {
    return "";
  }
}, A = (s, e = 0, t) => {
  const n = [];
  let i = e;
  for (; i < s.length; ) {
    const a = s.indexOf("{{", i);
    if (a === -1)
      return n.push({ type: "text", value: s.slice(i) }), { nodes: n, index: s.length };
    a > i && n.push({ type: "text", value: s.slice(i, a) });
    const c = s.indexOf("}}", a + 2);
    if (c === -1)
      return n.push({ type: "text", value: s.slice(a) }), { nodes: n, index: s.length };
    const l = s.slice(a + 2, c).trim();
    if (i = c + 2, l === "/if" || l === "/each") {
      if (t === l)
        return { nodes: n, index: i };
      n.push({ type: "text", value: `{{${l}}}` });
      continue;
    }
    if (l.startsWith("#if ")) {
      const f = A(s, i, "/if");
      n.push({
        type: "if",
        condition: l.slice(4).trim(),
        children: f.nodes
      }), i = f.index;
      continue;
    }
    if (l.startsWith("#each ")) {
      const f = A(s, i, "/each");
      n.push({
        type: "each",
        source: l.slice(6).trim(),
        children: f.nodes
      }), i = f.index;
      continue;
    }
    n.push({ type: "expr", value: l });
  }
  return { nodes: n, index: i };
}, E = (s, e) => {
  let t = "";
  for (const n of s) {
    if (n.type === "text") {
      t += n.value;
      continue;
    }
    if (n.type === "expr") {
      t += V(S(n.value, e));
      continue;
    }
    if (n.type === "if") {
      S(n.condition, e) && (t += E(n.children, e));
      continue;
    }
    const i = S(n.source, e);
    if (Array.isArray(i))
      for (const a of i) {
        const c = Object.create(e);
        c.__item = a, t += E(n.children, c);
      }
  }
  return t;
}, K = (s) => {
  const e = A(s).nodes;
  return (t) => E(e, t);
}, J = (s) => {
  if (typeof s != "function")
    return !1;
  const e = s;
  return e._isSignal === !0 && typeof e.set == "function" && typeof e.subscribe == "function";
}, Q = (s) => {
  let e = s;
  const t = /* @__PURE__ */ new Set(), n = (() => e);
  return n._isSignal = !0, n.set = (i) => {
    if (!Object.is(e, i)) {
      e = i;
      for (const a of t)
        a(e);
    }
  }, n.update = (i) => {
    n.set(i(e));
  }, n.subscribe = (i) => (t.add(i), () => t.delete(i)), n;
}, X = /* @__PURE__ */ new Set([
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
]), Y = () => {
  const s = self;
  for (const e of Object.getOwnPropertyNames(s))
    if (!X.has(e))
      try {
        delete s[e];
      } catch {
      }
};
Y();
const Z = (s, e) => {
  const t = [];
  for (const n of Object.keys(s)) {
    const i = s[n];
    J(i) && t.push(i.subscribe(() => e()));
  }
  return () => {
    for (const n of t)
      n();
  };
}, ee = (s, e) => new Proxy(
  { payload: e },
  {
    get(t, n) {
      if (typeof n != "string")
        return;
      if (n in t)
        return t[n];
      const i = s[n];
      return typeof i == "function" ? i.bind(s) : i;
    },
    has(t, n) {
      return typeof n != "string" ? !1 : n in t || n in s;
    }
  }
), D = "{{ASSETS}}", te = /\{\{pack-install-path\}\}\/([^"')\s]+)/g, M = (s, e) => {
  const t = e.trim().replace(/^\.\/+/, "").replace(/^\/+/, "");
  return !s || !t ? e : `${s.replace(/\/+$/, "")}/${t}`;
}, I = (s, e) => {
  if (!e)
    return s;
  let t = s;
  return t.includes(D) && (t = t.replaceAll(D, e)), t.replace(te, (n, i) => M(e, i));
};
class ne {
  constructor(e, t) {
    this.rpc = e, this.selector = t;
  }
  setText(e) {
    this.rpc.emit("dom.setText", { selector: this.selector, text: e });
  }
  setAttribute(e, t) {
    this.rpc.emit("dom.setAttribute", { selector: this.selector, name: e, value: t });
  }
  removeAttribute(e) {
    this.rpc.emit("dom.removeAttribute", { selector: this.selector, name: e });
  }
  setStyle(e, t) {
    this.rpc.emit("dom.setStyle", { selector: this.selector, property: e, value: t });
  }
  addClass(...e) {
    this.rpc.emit("dom.addClass", { selector: this.selector, names: e });
  }
  removeClass(...e) {
    this.rpc.emit("dom.removeClass", { selector: this.selector, names: e });
  }
  toggleClass(e, t) {
    this.rpc.emit("dom.toggleClass", { selector: this.selector, name: e, on: t });
  }
  async getRect() {
    return this.rpc.call("dom.getRect", { selector: this.selector });
  }
}
let se = class {
  get config() {
    return this._getConfig();
  }
  on(e, t, n) {
    return this._onRegister(e, t, n);
  }
  /** Internal: called once by createWidgetClass() right after construction. */
  _attach(e) {
    this.dom = e.dom, this.assets = e.assets, this.network = e.network, this.media = e.media, this.permissions = e.permissions, this.app = e.app, this._getConfig = e.getConfig, this._onRegister = e.onRegister;
  }
};
const ie = (s, e) => {
  const t = B();
  let n = null, i = {}, a = {}, c = "", l = [], f = [], m = !1, h = !1, R = () => {
  };
  const y = /* @__PURE__ */ new Map();
  let C = null;
  const U = (r, o, d) => {
    let p = y.get(r);
    p || (p = /* @__PURE__ */ new Map(), y.set(r, p));
    let g = p.get(o);
    return g || (g = /* @__PURE__ */ new Set(), p.set(o, g), t.emit("on.register", { eventName: r, selector: o })), g.add(d), C ??= t.subscribe("dom-event", (x) => {
      const u = x, b = y.get(u.eventName)?.get(u.selector);
      if (b)
        for (const q of [...b])
          q(u);
    }), () => {
      g?.delete(d);
    };
  }, T = {
    fetch: (r) => t.call("network.fetch", { url: r }),
    fetchAsDataUrl: (r) => t.call("network.fetchAsDataUrl", { url: r }),
    checkIframeEmbeddable: (r) => t.call("app.checkIframeEmbeddable", { url: r })
  }, w = /* @__PURE__ */ new Map();
  let P = null;
  const L = {
    playHls: (r) => t.call("media.playHls", { url: r }),
    stop: () => t.call("media.stop"),
    setVolume: (r) => t.call("media.setVolume", { volume: r }),
    setMuted: (r) => t.call("media.setMuted", { muted: r }),
    on: (r, o) => {
      let d = w.get(r);
      return d || (d = /* @__PURE__ */ new Set(), w.set(r, d)), d.add(o), P ??= t.subscribe("media-event", (p) => {
        const { eventName: g, detail: x } = p, u = w.get(g);
        if (u)
          for (const b of [...u])
            b(x);
      }), () => {
        d?.delete(o);
      };
    }
  }, z = {
    has: (r) => l.includes(r),
    get requested() {
      return f;
    }
  }, N = {
    setLoading: (r) => t.emit("app.setLoading", { loading: r }),
    focusView: () => t.call("app.focusView"),
    setRequireFocus: (r) => t.call("app.setRequireFocus", { required: r }),
    isViewFocused: () => t.call("app.isViewFocused")
  }, j = {
    query: (r) => new ne(t, r)
  }, F = {
    resolve: (r) => M(c, r)
  }, v = () => {
    if (m = !1, !n || h)
      return;
    const r = ee(n, i), o = I(e.template, c), d = I(e.styles, c), g = K(o)(r);
    t.emit("render", { html: g, styles: d }), n.afterRender?.();
  }, O = () => {
    m || h || (m = !0, queueMicrotask(() => {
      !h && m && v();
    }));
  };
  t.subscribe("init", (r) => {
    const o = r;
    i = o.payload ?? {}, a = o.config ?? {}, c = o.assetsBaseUrl ?? "", l = o.grantedPermissions ?? [], f = o.requestedPermissions ?? [], n = new s(), n._attach({
      dom: j,
      assets: F,
      network: T,
      media: L,
      permissions: z,
      app: N,
      getConfig: () => a,
      onRegister: U
    }), R = Z(n, O), n.onInit?.(), v();
  }), t.subscribe("payload-update", (r) => {
    const o = r;
    i = o.payload ?? {}, a = o.config ?? {}, n?.onUpdate?.(i), v();
  }), t.subscribe("destroy", () => {
    h = !0, m = !1, R(), C?.(), P?.(), n?.onDestroy?.();
  }), t.emit("ready");
};
let re = class extends se {
  constructor() {
    super(...arguments), this.liveSignal = Q(!1), this.timer = null;
  }
  onInit() {
    this.timer = setInterval(() => {
      this.liveSignal.update((e) => !e);
    }, 2e3), console.info("[DisplayDuck Example] signal demo initialized", {
      config: this.config
    });
  }
  onDestroy() {
    this.timer !== null && (clearInterval(this.timer), this.timer = null);
  }
};
const oe = `<div class="widget">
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
          <strong>{{ config.allowFocusGrab === true ? 'true' : 'false' }}</strong>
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
`, ae = ".widget{--accent: var(--color-primary);height:calc(var(--host-height) - .5em);width:calc(var(--host-width) - .5em);color:var(--color-text);font-size:clamp(.5em,var(--host-width) / 40,1em);border:1px solid color-mix(in srgb,var(--accent) 70%,transparent);border-radius:.75em;box-sizing:border-box;overflow:auto;background:linear-gradient(135deg,#ffffff14,#ffffff04)}.widget.theme-ocean{--accent: #28b8d8}.widget.theme-sunset{--accent: #ff795f}.widget .title{display:flex;align-items:center;gap:.75em;padding:.8em 1em;border-bottom:1px solid rgba(255,255,255,.12)}.widget .title .image{display:flex;flex:0 0 2.5em;height:2.5em;padding:.35em;border-radius:.6em;background:color-mix(in srgb,var(--accent) 22%,transparent)}.widget .title .image img{width:100%;height:auto;object-fit:contain}.widget .title .text{min-width:0;flex:1}.widget .title .text h1,.widget .title .text p{margin:0}.widget .title .text h1{font-size:1.35em}.widget .title .text .eyebrow{margin-bottom:.15em}.widget .title .status{display:flex;align-items:center;gap:.35em;margin-top:.25em;color:#ffffff9e;font-size:.72em;letter-spacing:.08em;font-weight:700}.widget .title .status.is-running{color:#7ee6ad}.widget .title .status .status-dot{width:.55em;height:.55em;border-radius:50%;background:currentColor}.widget .eyebrow{color:var(--accent);font-size:.7em;font-weight:800;letter-spacing:.12em;text-transform:uppercase}.widget h2{margin:.2em 0 0;font-size:1.05em}.widget .content{padding:1em}.widget .card{padding:1em;border:1px solid rgba(255,255,255,.1);border-radius:.65em;background:#00000021}.widget .card-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:1em}.widget .value-pill{flex:0 0 auto;border-radius:99em;padding:.35em .6em;background:color-mix(in srgb,var(--accent) 18%,transparent);color:var(--accent);font-size:.75em;font-weight:700}.widget .metric{display:flex;justify-content:space-between;gap:1em;color:#ffffffad;font-size:.8em}.widget .metric strong{color:var(--color-text)}.widget .metric .color-block{--selected-color: black;display:inline-block;height:1em;aspect-ratio:2/1;background:var(--selected-color)}.widget .last-action,.widget .hint{margin:1em 0 0;color:#ffffff94;font-size:.8em}.widget .metric-list,.widget .config-list{display:flex;flex-wrap:wrap}.widget .metric{flex:48%;padding-left:1%;padding-right:1%;padding-bottom:.55em;border-bottom:1px solid rgba(255,255,255,.08)}.widget .metric:last-child{border:0;padding-bottom:0}.widget .signals{display:flex}.widget .signals .signal-state{display:flex;align-items:center;font-size:1.1em}.widget .signals .signal-state.on{color:#7ee6ad}.widget .signals .signal-state.off,.widget .signals .signal-state.inverse.on{color:#ffffffa6}.widget .signals .signal-state.inverse.off{color:#e67e7e}.widget .signals .signal-state strong{color:inherit}.widget .signals .signal-state .signal-indicator{width:.7em;height:.7em;border-radius:50%;background:currentColor;box-shadow:0 0 .7em currentColor}.widget .signals .signal-state .signal-indicator:first-child{margin-right:.5em}.widget .detail-banner{margin-top:1em;padding:.65em;border-left:3px solid var(--accent);background:color-mix(in srgb,var(--accent) 12%,transparent);font-size:.82em}.widget .key-value{display:flex;justify-content:space-between;gap:1em;padding-bottom:.5em;border-bottom:1px solid rgba(255,255,255,.08)}.widget .key-value .key{color:#fff9}.widget .key-value .value{overflow-wrap:anywhere;text-align:right}.widget code{border-radius:.25em;padding:.1em .25em;background:#00000040;color:var(--accent)}", _ = ie(re, { template: oe, styles: ae }), ce = _, ge = { DisplayDuckWidget: _, Widget: ce };
export {
  _ as DisplayDuckWidget,
  ce as Widget,
  ge as default
};
