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

async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error('MONGO_URI is not set. Copy .env.example to .env and set it.');
    process.exit(1);
  }
  try {
    await ensureSrvDns(uri);
    const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
    console.log(`MongoDB connected: ${conn.connection.host} / ${conn.connection.name}`);
  } catch (err) {
    console.error(`MongoDB connection failed: ${err.message}`);
    if (/whitelist|IP.*access list|ReplicaSetNoPrimary|Server selection timed out/i.test(err.message)) {
      console.error('Hint: in MongoDB Atlas > Network Access, add your current IP address (or 0.0.0.0/0 for testing).');
    }
    process.exit(1);
  }
}

module.exports = connectDB;
