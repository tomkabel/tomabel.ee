
      // One head script (one request once the site build moves inline scripts out): theme before first paint, a
      // debounced ResizeObserver, and the Embed queue that lets embed scripts call Embed.mount before the deferred
      // runtime (scripts/embed-runtime.js) has loaded; the runtime replays the queue.
      (() => {
        try {
          const saved = localStorage.getItem("theme");
          const prefersDark =
            window.matchMedia &&
            window.matchMedia("(prefers-color-scheme: dark)").matches;
          const theme = saved || (prefersDark ? "dark" : "light");
          document.documentElement.setAttribute("data-theme", theme);
        } catch {}
      })();
      // Debounce all ResizeObserver callbacks to prevent layout thrashing
      // during window resize (10+ D3 embeds re-render simultaneously otherwise)
      (() => {
        const _RO = window.ResizeObserver;
        if (!_RO) return;
        const DEBOUNCE_MS = 100;
        window.ResizeObserver = class {
          constructor(cb) {
            this._timer = null;
            this._ro = new _RO((entries, observer) => {
              clearTimeout(this._timer);
              this._timer = setTimeout(() => {
                requestAnimationFrame(() => cb(entries, observer));
              }, DEBOUNCE_MS);
            });
          }
          observe(el, opts) { this._ro.observe(el, opts); }
          unobserve(el) { this._ro.unobserve(el); }
          disconnect() { this._ro.disconnect(); clearTimeout(this._timer); }
        };
      })();
      (() => {
        if (window.Embed) return;
        const queue = [];
        window.Embed = {
          queue,
          mount: (...args) => { queue.push(["mount", args]); },
          whenReady: (...args) => new Promise((resolve) => queue.push(["whenReady", args, resolve])),
        };
      })();
    