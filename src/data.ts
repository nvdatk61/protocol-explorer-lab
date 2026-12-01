import raw from './protocols.json'

export type Category = 'core' | 'application' | 'security'

export interface NodeDef {
  id: string
  label: string
  addr: string
  icon: 'laptop' | 'router' | 'server' | 'cloud' | 'switch' | 'camera' | 'tv'
}

export interface Packet {
  n: number
  t: string
  src: string
  dst: string
  proto: string
  info: string
  size: string
  step: number
  lab: string // short arrow label used in the sequence view
  c: string // colour name: blue | green | amber | violet | teal | slate
}

export interface Step {
  title: string
  sub: string
}

export interface Protocol {
  id: string
  name: string
  full: string
  blurb: string
  cat: Category
  layer: number
  desc: string
  overview: [string, string][]
  steps: Step[]
  nodes: string[]
  legend: { col: string; label: string }[]
  packets: Packet[]
}

const KNOWN: [string, string, NodeDef['icon']][] = [
  ['192.168.1.10', 'Client', 'laptop'],
  ['8.8.8.8', 'DNS Resolver', 'server'],
  ['203.0.113.10', 'Web Server', 'server'],
  ['198.41.0.4', 'Root Server', 'server'],
  ['192.5.6.30', '.com TLD Server', 'server'],
  ['198.51.100.53', 'Authoritative Server', 'server'],
  ['198.51.100.25', 'Mail Server', 'server'],
  ['192.0.2.80', 'Proxy', 'server'],
  ['10.0.0.20', 'App Server', 'server'],
  ['192.168.1.20', 'File Server', 'server'],
  ['AS', 'ISP Router', 'router'],
  ['8 ports', 'Switch', 'switch'],
  ['198.51.100.1', 'Access Server', 'server'],
  ['192.168.1.64', 'IP Camera', 'camera'],
  ['192.168.1.30', 'TV Box', 'tv'],
  ['192.168.0.23', 'Their Laptop', 'laptop'],
  ['192.168.1.1', 'Router', 'router'],
  ['198.51.100.200', 'Their Router', 'router'],
]

export function nodeOf(addr: string): NodeDef {
  if (addr === 'internet') return { id: addr, label: 'Internet', addr: '', icon: 'cloud' }
  const k = KNOWN.find(([a]) => a === addr)
  if (k) return { id: addr, label: k[1], addr, icon: k[2] }
  if (addr.startsWith('AS')) return { id: addr, label: 'Router', addr, icon: 'router' }
  return { id: addr, label: addr, addr: '', icon: 'server' }
}

interface Meta {
  id: string
  name: string
  full: string
  blurb: string
  cat: Category
  layer: number
  port: string
  transport: string
  format?: string
  methods?: string
  rfc: string
  desc: string
}

const metas: Meta[] = [
  { id: 'http', name: 'HTTP', full: 'Hypertext Transfer Protocol', blurb: 'Hypertext Transfer Protocol', cat: 'application', layer: 7, port: '80 (HTTPS: 443)', transport: 'TCP', format: 'Text (headers + optional body)', methods: 'GET, POST, PUT, DELETE, HEAD', rfc: 'RFC 9110, RFC 9112', desc: 'HTTP is the protocol of the web: a client asks for a resource, such as an HTML page, and the server answers with a status code, headers and usually a body. Every exchange is one request and one response, written as readable text in HTTP/1.1.' },
  { id: 'https', name: 'HTTPS', full: 'HTTP Secure', blurb: 'HTTP Secure', cat: 'application', layer: 7, port: '443', transport: 'TCP + TLS', rfc: 'RFC 9110, RFC 8446', desc: 'HTTPS is HTTP carried inside a TLS tunnel. The connection is encrypted and the server proves its identity with a certificate, so others on the path cannot read or alter the page.' },
  { id: 'websocket', name: 'WebSocket', full: 'WebSocket', blurb: 'Two-way web messaging', cat: 'application', layer: 7, port: '80 / 443', transport: 'TCP', rfc: 'RFC 6455', desc: 'Starts as an HTTP request, then upgrades the same connection to a persistent channel where client and server can push messages at any time.' },
  { id: 'webrtc', name: 'WebRTC', full: 'Web Real-Time Communication', blurb: 'Browser video calls', cat: 'application', layer: 7, port: 'Dynamic (UDP)', transport: 'UDP', rfc: 'RFC 8825', desc: 'Lets browsers exchange audio, video and data directly, using ICE to find a path through NATs and DTLS/SRTP to secure the media.' },
  { id: 'sip', name: 'SIP', full: 'Session Initiation Protocol', blurb: 'Internet phone calls', cat: 'application', layer: 7, port: '5060 / 5061', transport: 'UDP / TCP', rfc: 'RFC 3261', desc: 'Sets up, changes and ends voice and video sessions. The audio itself travels separately over RTP.' },
  { id: 'rtsp', name: 'RTSP', full: 'Real Time Streaming Protocol', blurb: 'IP camera streams', cat: 'application', layer: 7, port: '554', transport: 'TCP', rfc: 'RFC 7826', desc: 'A remote control for media servers: DESCRIBE, SETUP and PLAY commands start a stream that flows over RTP.' },
  { id: 'rtmp', name: 'RTMP', full: 'Real-Time Messaging Protocol', blurb: 'Live streaming upload', cat: 'application', layer: 7, port: '1935', transport: 'TCP', rfc: 'Adobe specification', desc: 'A long-lived connection that uploads live video from an encoder to a streaming platform.' },
  { id: 'quic', name: 'QUIC', full: 'QUIC', blurb: 'HTTP/3 over UDP', cat: 'core', layer: 4, port: '443', transport: 'UDP', rfc: 'RFC 9000', desc: 'A transport built on UDP that merges the transport and TLS handshakes and multiplexes streams without head-of-line blocking. HTTP/3 runs on it.' },
  { id: 'tcp', name: 'TCP', full: 'Transmission Control Protocol', blurb: 'Transmission Control Protocol', cat: 'core', layer: 4, port: 'Any (e.g. 80, 443)', transport: 'IP', rfc: 'RFC 9293', desc: 'Provides an ordered, reliable byte stream. A three-way handshake opens the connection; sequence numbers and acknowledgements recover lost data.' },
  { id: 'udp', name: 'UDP', full: 'User Datagram Protocol', blurb: 'User Datagram Protocol', cat: 'core', layer: 4, port: 'Any (e.g. 53, 123)', transport: 'IP', rfc: 'RFC 768', desc: 'Sends independent datagrams with no handshake, ordering or retransmission. Small overhead, so it suits DNS, voice and games.' },
  { id: 'ip', name: 'IP', full: 'Internet Protocol', blurb: 'Internet Protocol', cat: 'core', layer: 3, port: 'n/a (protocol 4)', transport: 'Link layer', rfc: 'RFC 791', desc: 'Addresses and routes packets hop by hop between networks on a best-effort basis.' },
  { id: 'bgp', name: 'BGP', full: 'Border Gateway Protocol', blurb: 'Routing between networks', cat: 'core', layer: 7, port: '179', transport: 'TCP', rfc: 'RFC 4271', desc: 'Autonomous systems use BGP to announce which IP prefixes they can reach, which is how the Internet’s global routing table is built.' },
  { id: 'ipv6', name: 'IPv6', full: 'Internet Protocol version 6', blurb: 'Address setup, neighbour discovery', cat: 'core', layer: 3, port: 'n/a', transport: 'Link layer', rfc: 'RFC 8200', desc: '128-bit addresses, with SLAAC and Neighbor Discovery replacing ARP and much of DHCP.' },
  { id: 'dns', name: 'DNS', full: 'Domain Name System', blurb: 'Domain Name System', cat: 'application', layer: 7, port: '53', transport: 'UDP (TCP for large)', rfc: 'RFC 1035', desc: 'Translates names such as www.example.com into IP addresses by asking a resolver, which queries root, TLD and authoritative servers as needed.' },
  { id: 'doh', name: 'DNS over HTTPS', full: 'DNS over HTTPS', blurb: 'Private DNS lookups', cat: 'security', layer: 7, port: '443', transport: 'TCP + TLS', rfc: 'RFC 8484', desc: 'Sends DNS queries inside HTTPS so on-path observers cannot see or tamper with them.' },
  { id: 'dnssec', name: 'DNSSEC', full: 'DNS Security Extensions', blurb: 'Signed DNS answers', cat: 'security', layer: 7, port: '53', transport: 'UDP / TCP', rfc: 'RFC 4033', desc: 'Adds digital signatures to DNS records so a resolver can verify that answers are authentic and unmodified.' },
  { id: 'dhcp', name: 'DHCP', full: 'Dynamic Host Configuration', blurb: 'Dynamic Host Configuration', cat: 'core', layer: 7, port: '67 / 68', transport: 'UDP', rfc: 'RFC 2131', desc: 'Automatically hands a device an IP address, gateway and DNS servers when it joins a network (Discover, Offer, Request, Acknowledge).' },
  { id: 'icmp', name: 'ICMP', full: 'Internet Control Message', blurb: 'Internet Control Message', cat: 'core', layer: 3, port: 'n/a (protocol 1)', transport: 'IP', rfc: 'RFC 792', desc: 'Carries diagnostics and errors, such as echo requests used by ping and time-exceeded replies used by traceroute.' },
  { id: 'igmp', name: 'IGMP', full: 'Internet Group Management', blurb: 'Multicast and TV channels', cat: 'core', layer: 3, port: 'n/a (protocol 2)', transport: 'IP', rfc: 'RFC 3376', desc: 'Hosts tell their router which multicast groups they want, so IPTV streams are only sent where needed.' },
  { id: 'ntp', name: 'NTP', full: 'Network Time Protocol', blurb: 'Network Time Protocol', cat: 'application', layer: 7, port: '123', transport: 'UDP', rfc: 'RFC 5905', desc: 'Keeps clocks in sync by exchanging timestamps and correcting for network delay.' },
  { id: 'ethernet', name: 'Ethernet', full: 'Ethernet', blurb: 'Frames and switches', cat: 'core', layer: 2, port: 'n/a', transport: 'Physical medium', rfc: 'IEEE 802.3', desc: 'Frames carry MAC addresses; switches learn which port each address lives on and forward frames only there.' },
  { id: 'pppoe', name: 'PPPoE', full: 'PPP over Ethernet', blurb: 'Broadband logins', cat: 'core', layer: 2, port: 'n/a', transport: 'Ethernet', rfc: 'RFC 2516', desc: 'Lets a home router log in to an ISP over Ethernet using a username and password.' },
  { id: 'wifi', name: 'Wi-Fi', full: 'Wi-Fi (WPA2)', blurb: 'Joining a network (WPA2)', cat: 'security', layer: 2, port: 'n/a', transport: 'Radio', rfc: 'IEEE 802.11', desc: 'A device scans, authenticates and runs a four-way handshake to derive per-session keys.' },
  { id: 'wpa3', name: 'WPA3', full: 'Wi-Fi Protected Access 3', blurb: 'Wi-Fi Protected Access 3', cat: 'security', layer: 2, port: 'n/a', transport: 'Radio', rfc: 'IEEE 802.11', desc: 'Replaces the PSK handshake with SAE, which resists offline password guessing.' },
  { id: 'radius', name: 'RADIUS', full: '802.1X Enterprise Wi-Fi', blurb: '802.1X Enterprise Wi-Fi', cat: 'security', layer: 7, port: '1812', transport: 'UDP', rfc: 'RFC 2865', desc: 'A central server checks each user’s credentials on behalf of access points.' },
  { id: 'captive', name: 'Captive Portal', full: 'Captive Portal', blurb: 'Hotel and café Wi-Fi logins', cat: 'application', layer: 7, port: '80 / 443', transport: 'TCP', rfc: 'RFC 8910', desc: 'Until you sign in, the network redirects web requests to a login page.' },
  { id: 'smtp', name: 'SMTP', full: 'Simple Mail Transfer Protocol', blurb: 'Simple Mail Transfer Protocol', cat: 'application', layer: 7, port: '25 / 587', transport: 'TCP', rfc: 'RFC 5321', desc: 'Moves email from a sender’s client or server to the recipient’s mail server.' },
  { id: 'pop3', name: 'POP3', full: 'Post Office Protocol v3', blurb: 'Post Office Protocol v3', cat: 'application', layer: 7, port: '110 / 995', transport: 'TCP', rfc: 'RFC 1939', desc: 'Downloads mail from a server to one device, usually removing it from the server.' },
  { id: 'imap', name: 'IMAP', full: 'Internet Message Access', blurb: 'Internet Message Access', cat: 'application', layer: 7, port: '143 / 993', transport: 'TCP', rfc: 'RFC 9051', desc: 'Keeps mail on the server and synchronises folders and flags across all your devices.' },
  { id: 'ftp', name: 'FTP', full: 'File Transfer Protocol', blurb: 'File Transfer Protocol', cat: 'application', layer: 7, port: '21', transport: 'TCP', rfc: 'RFC 959', desc: 'A control connection carries commands while a separate data connection moves the files. Not encrypted by default.' },
  { id: 'smb', name: 'SMB', full: 'Server Message Block', blurb: 'Windows file sharing', cat: 'application', layer: 7, port: '445', transport: 'TCP', rfc: 'MS-SMB2', desc: 'File, printer and named-pipe sharing across a local network.' },
  { id: 'ssh', name: 'SSH', full: 'Secure Shell', blurb: 'Secure Shell', cat: 'security', layer: 7, port: '22', transport: 'TCP', rfc: 'RFC 4253', desc: 'An encrypted channel for remote shells, port forwarding and file copy, with host keys protecting against impersonation.' },
  { id: 'tls', name: 'TLS/SSL', full: 'Transport Layer Security', blurb: 'Transport Layer Security', cat: 'security', layer: 6, port: 'n/a', transport: 'TCP', rfc: 'RFC 8446', desc: 'Negotiates ciphers, authenticates the server with a certificate and encrypts everything that follows.' },
  { id: 'httpproxy', name: 'HTTP Proxy', full: 'Forward proxy and CONNECT', blurb: 'Forward proxy and CONNECT', cat: 'application', layer: 7, port: '3128 / 8080', transport: 'TCP', rfc: 'RFC 9110', desc: 'A middleman that fetches pages for clients; CONNECT lets it tunnel encrypted traffic.' },
  { id: 'socks5', name: 'SOCKS5', full: 'Socket Secure proxy', blurb: 'Socket Secure proxy', cat: 'application', layer: 5, port: '1080', transport: 'TCP', rfc: 'RFC 1928', desc: 'A general-purpose proxy that relays any TCP or UDP traffic after a short negotiation.' },
  { id: 'reverseproxy', name: 'Reverse Proxy', full: 'TLS offloading', blurb: 'TLS offloading', cat: 'application', layer: 7, port: '443', transport: 'TCP + TLS', rfc: 'RFC 9110', desc: 'Sits in front of servers, terminating TLS and balancing load across back ends.' },
  { id: 'wireguard', name: 'WireGuard', full: 'A modern VPN', blurb: 'A modern VPN', cat: 'security', layer: 3, port: '51820', transport: 'UDP', rfc: 'Noise protocol', desc: 'A small, fast VPN using fixed modern cryptography and a one-round-trip handshake.' },
  { id: 'ipsec', name: 'IPsec', full: 'IKEv2 and ESP', blurb: 'IKEv2 and ESP', cat: 'security', layer: 3, port: '500 / 4500', transport: 'UDP', rfc: 'RFC 4301', desc: 'IKEv2 negotiates keys, then ESP encrypts each IP packet inside a tunnel.' },
  { id: 'modbus', name: 'Modbus', full: 'Industrial control (OT)', blurb: 'Industrial control (OT)', cat: 'application', layer: 7, port: '502', transport: 'TCP', rfc: 'Modbus.org', desc: 'A simple request/response protocol for reading and writing registers on industrial devices. No built-in authentication.' },
]

interface Raw {
  overview: [string, string][]
  steps: { title: string; sub: string }[]
  legend: { col: string; label: string }[]
  packets: {
    n: number
    t: string
    src: string
    dst: string
    proto: string
    info: string
    size: string
    col: string
    lab: string
    step: number
  }[]
}
const RAW = raw as unknown as Record<string, Raw>

const decode = (t: string) => t.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"')

export const PROTOCOLS: Protocol[] = metas.map((m) => {
  const r = RAW[m.name]
  const nodes: string[] = []
  const packets: Packet[] = r.packets.map((k) => {
    for (const a of [k.src, k.dst]) if (!nodes.includes(a)) nodes.push(a)
    return { n: k.n, t: k.t, src: k.src, dst: k.dst, proto: k.proto, info: k.info, size: k.size, step: k.step, lab: k.lab, c: k.col }
  })
  return {
    id: m.id,
    name: m.name,
    full: m.full,
    blurb: m.blurb,
    cat: m.cat,
    layer: m.layer,
    desc: m.desc,
    overview: r.overview,
    steps: r.steps.map((x) => ({ title: decode(x.title), sub: decode(x.sub) })),
    nodes,
    legend: r.legend.map((l) => ({ col: l.col, label: decode(l.label) })),
    packets,
  }
})

export const LAYER_NAMES = ['', 'Physical', 'Data Link', 'Network', 'Transport', 'Session', 'Presentation', 'Application']
