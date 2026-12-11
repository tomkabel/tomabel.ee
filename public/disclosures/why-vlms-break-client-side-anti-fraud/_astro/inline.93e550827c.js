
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
    