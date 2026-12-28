// Vercel serverless entry: one function serves the API, the built storefront and SPA routes.
let appPromise;

module.exports = async (req, res) => {
  try {
    if (!appPromise) {
      appPromise = import('../server/src/app.js').then((mod) => mod.app);
    }
    const app = await appPromise;
    return app(req, res);
  } catch (err) {
    console.error('[api] boot failed', err);
    res.status(500).json({ error: 'boot_failed', message: String((err && err.message) || err), where: (err && err.stack || '').split('\n').slice(0, 4) });
  }
};
