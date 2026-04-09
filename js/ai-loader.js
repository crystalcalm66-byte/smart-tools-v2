// ai-loader.js — Shared AI library loader for all tools
// Tries local file first, then CDN, then falls back gracefully.

window.AI_LOADER = {
  CDN_URLS: [
    'https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2',
    'https://cdn.unpkg.com/@xenova/transformers@2.17.2',
    'https://cdn.skypack.dev/@xenova/transformers@2.17.2'
  ],
  CDN_TIMEOUT: 8000,
  TransformersAPI: null,
  loaded: false,
  loading: false,
  failed: false,

  async load() {
    if (this.loaded || this.loading) return this.loaded;
    this.loading = true;

    // Try local file first
    try {
      const localPath = '../js/vendor/transformers.min.js';
      const mod = await this._importWithTimeout(localPath, this.CDN_TIMEOUT);
      if (mod) { this.TransformersAPI = mod; this.loaded = true; this.loading = false; return true; }
    } catch (e) { /* local not available */ }

    // Try CDNs
    for (let i = 0; i < this.CDN_URLS.length; i++) {
      try {
        const mod = await this._importWithTimeout(this.CDN_URLS[i] + '/dist/transformers.min.js', this.CDN_TIMEOUT);
        if (mod) { this.TransformersAPI = mod; this.loaded = true; this.loading = false; return true; }
      } catch (e) { /* try next CDN */ }
    }

    this.failed = true;
    this.loading = false;
    return false;
  },

  _importWithTimeout(url, timeout) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('timeout')), timeout);
      import(url).then(mod => { clearTimeout(timer); resolve(mod); })
        .catch(err => { clearTimeout(timer); reject(err); });
    });
  },

  getPipeline() {
    return this.TransformersAPI ? this.TransformersAPI : null;
  }
};
