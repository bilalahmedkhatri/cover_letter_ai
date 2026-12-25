// Full-suite tests use in-process fixtures or a real loopback HTTP server only.
// Fail closed before any accidental external socket or DNS request; this does
// not alter the application's production networking or replace its mocks.
import net from 'node:net';
import dns from 'node:dns';
import dgram from 'node:dgram';
import { syncBuiltinESMExports } from 'node:module';

const loopback = host => ['localhost', '127.0.0.1', '::1'].includes(host);
const deny = () => { throw new Error('Offline test suite: non-loopback network access is forbidden'); };
const connect = net.Socket.prototype.connect;
net.Socket.prototype.connect = function (...args) {
  const input = Array.isArray(args[0]) ? args[0] : args;
  const first = input[0];
  const options = typeof first === 'object' && first !== null ? first : null;
  const host = options ? options.host ?? 'localhost' : typeof input[1] === 'string' ? input[1] : 'localhost';
  if (options?.path || (!options && typeof first !== 'number') || !loopback(host)) deny();
  return connect.apply(this, args);
};

for (const api of [dns, dns.promises]) {
  const lookup = api.lookup;
  api.lookup = function (hostname, ...args) {
    if (!loopback(hostname)) deny();
    return lookup.call(this, hostname, ...args);
  };
  for (const key of Object.keys(api)) {
    if ((key.startsWith('resolve') || key === 'reverse') && typeof api[key] === 'function') api[key] = deny;
  }
  for (const key of Object.getOwnPropertyNames(api.Resolver.prototype)) {
    if (key.startsWith('resolve') || key === 'reverse') api.Resolver.prototype[key] = deny;
  }
}

// No fixture needs UDP or networked named pipes.
dgram.Socket.prototype.send = deny;
dgram.Socket.prototype.connect = deny;
syncBuiltinESMExports();
