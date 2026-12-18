import dns from 'node:dns';
import mongoose from 'mongoose';

/**
 * Optional workaround for "querySrv ECONNREFUSED" with mongodb+srv:// URIs.
 * On some Windows setups Node's resolver points at 127.0.0.1 (no DNS server there),
 * so the SRV lookup Atlas needs fails even though the OS resolves it fine.
 * Setting DNS_SERVERS=8.8.8.8,1.1.1.1 makes Node use those servers instead.
 */
function applyDnsOverride() {
  const servers = (process.env.DNS_SERVERS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (servers.length) dns.setServers(servers);
}

export async function connectDB(uri) {
  applyDnsOverride();
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  return mongoose.connection;
}

export async function disconnectDB() {
  await mongoose.disconnect();
}
