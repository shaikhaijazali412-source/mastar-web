// === [LOCK START: __MW_SERVER_LOCK__] ===
import express from 'express';

const SERVER_LOCK_KEY = '__MW_SERVER_LOCK__';
const SERVER_LOCK_SEAL = Symbol.for('MW_SERVER_LOCK_SEAL');

if (!globalThis[SERVER_LOCK_KEY]) {
  const app = express();
  app.use(express.json());

  const lock = {
    bound: true,
    sealed: false,
    port: Number(process.env.PORT || 3000),
    vipUsers: new Map(), // Production ۾ حقيقي Database استعمال ڪريو
    app
  };
  app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(204);

  next();
});

  app.get('/billing/status', (req, res) => {
    const email = String(req.query.email || '').trim().toLowerCase();
    res.json({ vipUnlocked: Boolean(email && lock.vipUsers.get(email)) });
  });

  app.post('/billing/checkout', async (req, res) => {
    const { pack, email, region, currency } = req.body || {};
    if (!email) return res.status(400).json({ error: 'Email required' });

    const checkoutUrl = `https://your-gateway-checkout.example/pay?pack=${encodeURIComponent(pack || 'vip_filters_11_48')}&email=${encodeURIComponent(email)}&region=${encodeURIComponent(region || 'US')}&currency=${encodeURIComponent(currency || 'USD')}`;
    res.json({ checkoutUrl });
  });

  app.post('/billing/webhook', (req, res) => {
    const { event, email } = req.body || {};
    if (event === 'payment.succeeded' && email) {
      lock.vipUsers.set(String(email).trim().toLowerCase(), true);
    }
    res.json({ received: true });
  });

  app.post('/api/moderate', (req, res) => {
    const { text = '' } = req.body || {};
    const blocked = ['nsfw', 'xxx', 'porn', 'nude', 'explicit'].some(w =>
      String(text).toLowerCase().includes(w)
    );
    res.json({ allowed: !blocked, reason: blocked ? 'Blocked by server policy' : 'OK' });
  });

  lock.server = app.listen(lock.port, () => {
    console.log(`AMW API running on :${lock.port} (locked)`);
  });

  lock.unlockAndClose = function (signalKey) {
    if (signalKey !== SERVER_LOCK_SEAL) return false;
    if (lock.server && typeof lock.server.close === 'function') {
      lock.server.close();
    }
    lock.sealed = true;
    delete globalThis[SERVER_LOCK_KEY];
    return true;
  };

  lock.sealed = true;
  Object.freeze(lock);
  globalThis[SERVER_LOCK_KEY] = lock;
}

const __MW_ACTIVE_SERVER__ = globalThis[SERVER_LOCK_KEY];
export default __MW_ACTIVE_SERVER__.app;
// === [LOCK END: __MW_SERVER_LOCK__] ===



