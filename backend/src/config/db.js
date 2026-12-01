const dns = require('dns');
const mongoose = require('mongoose');

// Atlas "mongodb+srv://" URIs need a DNS SRV lookup. On some Windows setups Node's resolver
// points at 127.0.0.1 and the lookup fails with "querySrv ECONNREFUSED". If that happens,
// switch Node to working DNS servers (DNS_SERVERS in .env, or public resolvers) and continue.
async function ensureSrvDns(uri) {
  if (!uri.startsWith('mongodb+srv://')) return;
  const host = uri.replace('mongodb+srv://', '').split('@').pop().split(/[/?]/)[0];
  try {
    await dns.promises.resolveSrv(`_mongodb._tcp.${host}`);
  } catch (err) {
    const servers = (process.env.DNS_SERVERS || '8.8.8.8,1.1.1.1').split(',').map((s) => s.trim()).filter(Boolean);
    console.warn(`DNS SRV lookup failed (${err.code}) using ${dns.getServers().join(', ')}; retrying with ${servers.join(', ')}`);
    dns.setServers(servers);
  }
}

// One shared connection. Serverless (Vercel) reuses it across requests on a warm instance.
let connecting = null;

async function connectDB() {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (connecting) return connecting;

  const uri = process.env.MONGO_URI;
  if (!uri) {
    const msg = 'MONGO_URI is not set. Copy .env.example to .env (or add it in Vercel > Settings > Environment Variables).';
    console.error(msg);
    throw new Error(msg);
  }

  connecting = (async () => {
    await ensureSrvDns(uri);
    // Indexes: built automatically in development; in production (Vercel) run `npm run db:indexes` instead
    const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000, autoIndex: process.env.NODE_ENV !== 'production' });
    console.log(`MongoDB connected: ${conn.connection.host} / ${conn.connection.name}`);
    return conn.connection;
  })();

  try {
    return await connecting;
  } catch (err) {
    connecting = null; // allow a retry on the next request
    console.error(`MongoDB connection failed: ${err.message}`);
    if (/whitelist|IP.*access list|ReplicaSetNoPrimary|Server selection timed out/i.test(err.message)) {
      console.error('Hint: in MongoDB Atlas > Network Access, allow your IP (on Vercel: 0.0.0.0/0).');
    }
    throw err;
  }
}

module.exports = connectDB;
