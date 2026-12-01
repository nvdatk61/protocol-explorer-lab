// Per-protocol diagram scenes: which devices appear, where, and how packets are
// routed between them. Positions are fractions (0..1) of the diagram panel and were
// read off screenshots of the reference, so they are approximate.

export type Icon = 'laptop' | 'router' | 'server' | 'rack' | 'cloud' | 'switch' | 'camera' | 'tv'

export interface SNode {
  key: string
  label: string
  sub?: string
  icon: Icon
  x: number
  y: number
  addrs: string[] // packet-table addresses that belong to this device
  scale?: number
}

export interface Scene {
  nodes: SNode[]
  links: [string, string][]
  scale: number // overall zoom: close-ups use > 1, crowded scenes < 1
}

const n = (key: string, label: string, sub: string | undefined, icon: Icon, x: number, y: number, addrs: string[] = [], scale?: number): SNode => ({
  key,
  label,
  sub,
  icon,
  x,
  y,
  addrs,
  scale,
})

const CLIENT_IP = '192.168.1.10'
const ROUTER_IP = '192.168.1.1'

// The standard "laptop - router - internet - server" scene.
function std(
  srv: { label: string; addr: string },
  opts: { helper?: { label: string; sub: string; addr: string }; scale?: number; router?: { label: string; sub: string }; alias?: Record<string, string[]> } = {},
): Scene {
  const nodes: SNode[] = [
    n('client', 'Client', CLIENT_IP, 'laptop', 0.2, 0.74, [CLIENT_IP, ...(opts.alias?.client ?? [])]),
    n('router', opts.router?.label ?? 'Router', opts.router?.sub ?? ROUTER_IP, 'router', 0.45, 0.58, [ROUTER_IP, ...(opts.alias?.router ?? [])]),
    n('net', 'Internet', undefined, 'cloud', 0.8, 0.76, opts.alias?.net ?? []),
    n('srv', srv.label, srv.addr, 'server', 0.89, 0.34, [srv.addr]),
  ]
  const links: [string, string][] = [['client', 'router'], ['router', 'net'], ['net', 'srv']]
  if (opts.helper) {
    nodes.push(n('help', opts.helper.label, opts.helper.sub, 'rack', 0.76, 0.34, [opts.helper.addr]))
    links.push(['net', 'help'])
  }
  return { nodes, links, scale: opts.scale ?? 1 }
}

const web = { label: 'Web Server', addr: '203.0.113.10' }
const www = (addr = '203.0.113.10') => ({ label: 'www.example.com', addr })

export const SCENES: Record<string, Scene> = {
  HTTP: std(web, { helper: { label: 'DNS Resolver', sub: '8.8.8.8', addr: '8.8.8.8' } }),
  HTTPS: std(web, { helper: { label: 'DNS Resolver', sub: '8.8.8.8', addr: '8.8.8.8' } }),
  WebSocket: std(www()),
  WebRTC: {
    scale: 0.8,
    nodes: [
      n('client', 'Client', CLIENT_IP, 'laptop', 0.1, 0.74, [CLIENT_IP]),
      n('router', 'Router', ROUTER_IP, 'router', 0.3, 0.6, [ROUTER_IP]),
      n('net', 'Internet', undefined, 'cloud', 0.58, 0.76),
      n('stun', 'STUN Server', '192.0.2.19', 'rack', 0.5, 0.36, ['192.0.2.19']),
      n('call', 'call.example.com', '203.0.113.10', 'server', 0.7, 0.38, ['203.0.113.10']),
      n('peer-r', "Sam's Router", '198.51.100.200', 'router', 0.83, 0.62, ['198.51.100.200']),
      n('peer', "Sam's Laptop", '192.168.0.23', 'laptop', 1.0, 0.82, ['192.168.0.23']),
    ],
    links: [['client', 'router'], ['router', 'net'], ['net', 'stun'], ['net', 'call'], ['net', 'peer-r'], ['peer-r', 'peer']],
  },
  SIP: {
    scale: 0.8,
    nodes: [
      n('client', 'Alice', CLIENT_IP, 'laptop', 0.1, 0.72, [CLIENT_IP]),
      n('router', 'Router', ROUTER_IP, 'router', 0.3, 0.58, [ROUTER_IP]),
      n('net', 'Internet', undefined, 'cloud', 0.58, 0.75),
      n('sip', 'SIP Server', '203.0.113.50', 'rack', 0.57, 0.36, ['203.0.113.50']),
      n('peer-r', "Bob's Router", '198.51.100.200', 'router', 0.84, 0.6, ['198.51.100.200']),
      n('peer', 'Bob', '192.168.0.23', 'laptop', 1.0, 0.82, ['192.168.0.23']),
    ],
    links: [['client', 'router'], ['router', 'net'], ['net', 'sip'], ['net', 'peer-r'], ['peer-r', 'peer']],
  },
  RTSP: {
    scale: 1.4,
    nodes: [
      n('client', 'Client', CLIENT_IP, 'laptop', 0.3, 0.72, [CLIENT_IP]),
      n('router', 'Router', ROUTER_IP, 'router', 0.64, 0.52, [ROUTER_IP]),
      n('cam', 'IP Camera', '192.168.1.64', 'camera', 0.45, 0.2, ['192.168.1.64']),
    ],
    links: [['client', 'router'], ['router', 'cam']],
  },
  RTMP: std({ label: 'Ingest Server', addr: '203.0.113.10' }),
  QUIC: std(www()),
  TCP: std(web),
  UDP: std({ label: 'Media Server', addr: '203.0.113.20' }),
  IP: std(web, { alias: { client: ['00:00:5e:00:53:10'], router: ['00:00:5e:00:53:01', 'Broadcast'], net: ['198.51.100.7'] } }),
  BGP: {
    scale: 0.8,
    nodes: [
      n('client', 'Client', CLIENT_IP, 'laptop', 0.12, 0.72, [CLIENT_IP]),
      n('router', 'Router', ROUTER_IP, 'router', 0.38, 0.55, [ROUTER_IP]),
      n('isp', 'ISP Router', 'AS 64500', 'router', 0.62, 0.68, ['192.0.2.4']),
      n('transit', 'Transit Router', 'AS 64510', 'router', 0.68, 0.4, ['192.0.2.5', '192.0.2.8']),
      n('host', 'Hosting Router', 'AS 64511', 'router', 0.9, 0.56, ['192.0.2.9']),
      n('srv', 'Web Server', '203.0.113.10', 'server', 0.78, 0.14, ['203.0.113.10']),
    ],
    links: [['client', 'router'], ['router', 'isp'], ['isp', 'transit'], ['transit', 'host'], ['host', 'srv']],
  },
  IPv6: {
    scale: 1.5,
    nodes: [
      n('client', 'Client', 'No IPv6 address', 'laptop', 0.27, 0.72, ['::', 'ff02::1', 'fe80::8d2e:4f61:a9b0:7c13']),
      n('router', 'Router', 'fe80::1', 'router', 0.66, 0.42, ['fe80::1', 'ff02::2', 'ff02::1:ffb0:7c13']),
    ],
    links: [['client', 'router']],
  },
  DNS: {
    scale: 0.85,
    nodes: [
      n('client', 'Client', CLIENT_IP, 'laptop', 0.12, 0.74, [CLIENT_IP]),
      n('router', 'Router', ROUTER_IP, 'router', 0.36, 0.6),
      n('net', 'Internet', undefined, 'cloud', 0.66, 0.78),
      n('dns', 'DNS Resolver', '8.8.8.8', 'rack', 0.65, 0.3, ['8.8.8.8']),
      n('root', 'Root Server', '198.41.0.4', 'rack', 0.84, 0.36, ['198.41.0.4']),
      n('tld', '.com TLD Server', '192.5.6.30', 'rack', 0.87, 0.55, ['192.5.6.30']),
      n('auth', 'Authoritative Server', '198.51.100.53', 'rack', 0.85, 0.76, ['198.51.100.53']),
    ],
    links: [['client', 'router'], ['router', 'net'], ['net', 'dns'], ['net', 'root'], ['net', 'tld'], ['net', 'auth']],
  },
  'DNS over HTTPS': std({ label: 'dns.google', addr: '8.8.8.8' }, { scale: 1.15 }),
  DNSSEC: {
    scale: 0.85,
    nodes: [
      n('client', 'Client', CLIENT_IP, 'laptop', 0.1, 0.72, [CLIENT_IP]),
      n('router', 'Router', ROUTER_IP, 'router', 0.35, 0.58),
      n('net', 'Internet', undefined, 'cloud', 0.64, 0.78),
      n('dns', 'DNS Resolver', '8.8.8.8', 'rack', 0.66, 0.3, ['8.8.8.8']),
      n('tld', '.com TLD Server', '192.5.6.30', 'rack', 0.87, 0.5, ['192.5.6.30']),
      n('auth', 'Authoritative Server', '198.51.100.53', 'rack', 0.85, 0.74, ['198.51.100.53']),
    ],
    links: [['client', 'router'], ['router', 'net'], ['net', 'dns'], ['net', 'tld'], ['net', 'auth']],
  },
  DHCP: {
    scale: 1.5,
    nodes: [
      n('client', 'Client', 'No IP address', 'laptop', 0.3, 0.72, ['0.0.0.0', CLIENT_IP]),
      n('router', 'Router', '192.168.1.1 · DHCP server', 'router', 0.6, 0.5, [ROUTER_IP, '255.255.255.255']),
    ],
    links: [['client', 'router']],
  },
  ICMP: std(web, { alias: { net: ['198.51.100.1'] } }),
  IGMP: {
    scale: 1.2,
    nodes: [
      n('tv', 'TV Box', '192.168.1.30', 'tv', 0.22, 0.24, ['192.168.1.30']),
      n('sw', 'Switch', '8 ports', 'switch', 0.28, 0.45),
      n('router', 'Router', ROUTER_IP, 'router', 0.55, 0.66, [ROUTER_IP, '224.0.0.1', '224.0.0.2', '233.252.0.1']),
      n('isp', 'ISP Router', 'TV channels', 'router', 0.8, 0.72, ['198.51.100.7', '203.0.113.80']),
      n('client', 'Client', CLIENT_IP, 'laptop', 0.14, 0.8, [CLIENT_IP]),
    ],
    links: [['tv', 'sw'], ['sw', 'router'], ['client', 'router'], ['router', 'isp']],
  },
  NTP: std({ label: 'time.windows.com', addr: '203.0.113.123' }),
  Ethernet: {
    scale: 1.2,
    nodes: [
      n('nas', 'NAS', 'MAC …:53:20', 'rack', 0.4, 0.16, ['00:00:5e:00:53:20', '192.168.1.20']),
      n('sw', 'Switch', '8 ports', 'switch', 0.3, 0.44, ['Broadcast']),
      n('router', 'Router', 'MAC …:53:01', 'router', 0.56, 0.65, ['00:00:5e:00:53:01']),
      n('isp', 'ISP Router', 'MAC …:51:01', 'router', 0.82, 0.6, ['198.51.100.7', '203.0.113.10']),
      n('client', 'Client', 'MAC …:53:10', 'laptop', 0.12, 0.8, ['00:00:5e:00:53:10', CLIENT_IP]),
    ],
    links: [['client', 'sw'], ['nas', 'sw'], ['sw', 'router'], ['router', 'isp']],
  },
  PPPoE: {
    scale: 1.1,
    nodes: [
      n('client', 'Client', CLIENT_IP, 'laptop', 0.3, 0.58, [CLIENT_IP]),
      n('router', 'Home Router', 'No IP address', 'router', 0.58, 0.38, ['00:00:5e:00:53:02', 'Broadcast']),
      n('acc', 'Access Server', '198.51.100.1', 'switch', 0.8, 0.72, ['00:00:5e:00:53:fe', '203.0.113.10', '198.51.100.7']),
    ],
    links: [['client', 'router'], ['router', 'acc']],
  },
  'Wi-Fi': {
    scale: 1.5,
    nodes: [
      n('client', 'Client', 'MAC …:53:10', 'laptop', 0.25, 0.76, ['00:00:5e:00:53:10']),
      n('ap', 'Access Point', '"HomeNet"', 'router', 0.62, 0.4, ['00:00:5e:00:53:01', 'Broadcast']),
    ],
    links: [['client', 'ap']],
  },
  WPA3: {
    scale: 1.5,
    nodes: [
      n('client', 'Client', 'MAC …:53:10', 'laptop', 0.25, 0.76, ['00:00:5e:00:53:10']),
      n('ap', 'Access Point', '"HomeNet"', 'router', 0.62, 0.4, ['00:00:5e:00:53:01', 'Broadcast']),
    ],
    links: [['client', 'ap']],
  },
  RADIUS: {
    scale: 1.3,
    nodes: [
      n('rad', 'RADIUS Server', '192.168.1.20', 'rack', 0.47, 0.17, ['192.168.1.20']),
      n('ap', 'Access Point', '192.168.1.2', 'router', 0.66, 0.62, ['00:00:5e:00:53:01', '192.168.1.2']),
      n('client', 'Client', 'MAC …:53:10', 'laptop', 0.22, 0.78, ['00:00:5e:00:53:10']),
    ],
    links: [['client', 'ap'], ['ap', 'rad']],
  },
  'Captive Portal': std({ label: 'msftconnecttest.com', addr: '203.0.113.30' }, { router: { label: 'Hotel Router', sub: '192.168.1.1 · captive portal' } }),
  SMTP: {
    scale: 0.85,
    nodes: [
      n('client', 'Client', CLIENT_IP, 'laptop', 0.1, 0.76, [CLIENT_IP]),
      n('router', 'Router', ROUTER_IP, 'router', 0.35, 0.6),
      n('net', 'Internet', undefined, 'cloud', 0.67, 0.8),
      n('dns', 'DNS Resolver', '8.8.8.8', 'rack', 0.67, 0.28, ['8.8.8.8']),
      n('smtp', 'smtp.example.com', '203.0.113.25', 'server', 0.78, 0.34, ['203.0.113.25']),
      n('mx', 'mx.example.org', '198.51.100.25', 'server', 0.97, 0.55, ['198.51.100.25']),
    ],
    links: [['client', 'router'], ['router', 'net'], ['net', 'dns'], ['net', 'smtp'], ['net', 'mx']],
  },
  POP3: std({ label: 'pop.example.org', addr: '198.51.100.110' }),
  IMAP: std({ label: 'imap.example.org', addr: '198.51.100.143' }),
  FTP: std({ label: 'ftp.example.com', addr: '203.0.113.21' }),
  SMB: {
    scale: 1.3,
    nodes: [
      n('client', 'Client', CLIENT_IP, 'laptop', 0.22, 0.76, [CLIENT_IP]),
      n('router', 'Router', ROUTER_IP, 'router', 0.62, 0.55, [ROUTER_IP]),
      n('nas', 'nas (File Server)', '192.168.1.20', 'rack', 0.5, 0.2, ['192.168.1.20']),
    ],
    links: [['client', 'router'], ['router', 'nas']],
  },
  SSH: std({ label: 'server.example.com', addr: '203.0.113.22' }),
  'TLS/SSL': std(www()),
  'HTTP Proxy': std(www(), { helper: { label: 'Proxy', sub: '192.0.2.80:8080', addr: '192.0.2.80' } }),
  SOCKS5: std(www(), { helper: { label: 'SOCKS Proxy', sub: '192.0.2.80:1080', addr: '192.0.2.80' } }),
  'Reverse Proxy': {
    scale: 0.85,
    nodes: [
      n('client', 'Client', CLIENT_IP, 'laptop', 0.1, 0.78, [CLIENT_IP]),
      n('router', 'Router', ROUTER_IP, 'router', 0.35, 0.64),
      n('net', 'Internet', undefined, 'cloud', 0.63, 0.82),
      n('rp', 'Reverse Proxy', '203.0.113.10', 'server', 0.78, 0.38, ['203.0.113.10', '10.0.0.10']),
      n('app', 'App Server', '10.0.0.20', 'server', 0.97, 0.62, ['10.0.0.20']),
    ],
    links: [['client', 'router'], ['router', 'net'], ['net', 'rp'], ['rp', 'app']],
  },
  WireGuard: std(www(), { helper: { label: 'VPN Server', sub: '192.0.2.51', addr: '192.0.2.51' } }),
  IPsec: std(www(), { helper: { label: 'VPN Gateway', sub: '192.0.2.51', addr: '192.0.2.51' } }),
  Modbus: {
    scale: 1.5,
    nodes: [
      n('client', 'Client', CLIENT_IP, 'laptop', 0.27, 0.74, [CLIENT_IP]),
      n('sw', 'Switch', 'Plant network', 'router', 0.68, 0.58),
      n('plc', 'PLC', '192.168.1.20', 'rack', 0.47, 0.22, ['192.168.1.20']),
    ],
    links: [['client', 'sw'], ['sw', 'plc']],
  },
}

// Resolve a packet-table address to a scene device key.
export function deviceFor(scene: Scene, addr: string): string | undefined {
  for (const nd of scene.nodes) if (nd.addrs.includes(addr)) return nd.key
  if (/^(224\.|233\.|255\.|ff0)/i.test(addr) || addr === 'Broadcast') return scene.nodes.find((x) => x.icon === 'router' || x.icon === 'switch')?.key
  return scene.nodes.find((x) => x.icon === 'cloud')?.key
}
