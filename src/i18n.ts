// UI strings only. Protocol names, descriptions, packet tables and overview rows stay in English.
export type Lang = 'en' | 'vi' | 'ja'

export const LANGS: { code: Lang; name: string }[] = [
  { code: 'en', name: 'English' },
  { code: 'vi', name: 'Tiếng Việt' },
  { code: 'ja', name: '日本語' },
]

export interface Strings {
  tagline: string
  osi: string
  search: string
  list: string
  diagramOnly: string
  fullscreen: string
  shortcuts: string
  protocols: string
  tabs: { all: string; core: string; application: string; security: string }
  network: string
  sequence: string
  overview: string
  active: string
  packetFlow: string
  ack: string
  play: string
  pause: string
  step: string
  reset: string
  th: [string, string, string, string, string, string, string]
  none: string
  close: string
  kbTitle: string
  kb: [string, string, string, string, string, string, string, string]
  filterHint: string
}

export const STR: Record<Lang, Strings> = {
  en: {
    tagline: 'LEARN HOW THE INTERNET WORKS',
    osi: 'OSI LAYER',
    search: 'Search protocols',
    list: 'Protocol list',
    diagramOnly: 'Diagram only',
    fullscreen: 'Fullscreen',
    shortcuts: 'Keyboard shortcuts',
    protocols: 'Internet protocols',
    tabs: { all: 'ALL', core: 'CORE', application: 'APPLICATION', security: 'SECURITY' },
    network: 'NETWORK',
    sequence: 'SEQUENCE',
    overview: 'Protocol overview',
    active: 'ACTIVE',
    packetFlow: 'Packet flow',
    ack: 'Data ACKs not shown',
    play: 'PLAY',
    pause: 'PAUSE',
    step: 'STEP',
    reset: 'RESET',
    th: ['No.', 'Time', 'Source', 'Destination', 'Protocol', 'Info', 'Size'],
    none: 'No protocol matches.',
    close: 'CLOSE',
    kbTitle: 'Keyboard shortcuts',
    kb: ['Search protocols', 'Toggle protocol list', 'Diagram only', 'Fullscreen', 'Play / pause', 'Previous / next packet', 'Reset', 'This help'],
    filterHint: 'click to filter the list',
  },
  vi: {
    tagline: 'TÌM HIỂU CÁCH INTERNET HOẠT ĐỘNG',
    osi: 'TẦNG OSI',
    search: 'Tìm giao thức',
    list: 'Danh sách giao thức',
    diagramOnly: 'Chỉ xem sơ đồ',
    fullscreen: 'Toàn màn hình',
    shortcuts: 'Phím tắt',
    protocols: 'Giao thức Internet',
    tabs: { all: 'TẤT CẢ', core: 'CỐT LÕI', application: 'ỨNG DỤNG', security: 'BẢO MẬT' },
    network: 'MẠNG',
    sequence: 'TUẦN TỰ',
    overview: 'Tổng quan giao thức',
    active: 'ĐANG CHỌN',
    packetFlow: 'Luồng gói tin',
    ack: 'Không hiển thị ACK dữ liệu',
    play: 'PHÁT',
    pause: 'TẠM DỪNG',
    step: 'BƯỚC',
    reset: 'ĐẶT LẠI',
    th: ['STT', 'Thời gian', 'Nguồn', 'Đích', 'Giao thức', 'Thông tin', 'Kích thước'],
    none: 'Không có giao thức phù hợp.',
    close: 'ĐÓNG',
    kbTitle: 'Phím tắt',
    kb: ['Tìm giao thức', 'Bật/tắt danh sách giao thức', 'Chỉ xem sơ đồ', 'Toàn màn hình', 'Phát / tạm dừng', 'Gói trước / sau', 'Đặt lại', 'Trợ giúp này'],
    filterHint: 'bấm để lọc danh sách',
  },
  ja: {
    tagline: 'インターネットの仕組みを学ぼう',
    osi: 'OSI 階層',
    search: 'プロトコルを検索',
    list: 'プロトコル一覧',
    diagramOnly: '図のみ',
    fullscreen: '全画面',
    shortcuts: 'キーボードショートカット',
    protocols: 'インターネットプロトコル',
    tabs: { all: 'すべて', core: 'コア', application: 'アプリ', security: 'セキュリティ' },
    network: 'ネットワーク',
    sequence: 'シーケンス',
    overview: 'プロトコル概要',
    active: '選択中',
    packetFlow: 'パケットフロー',
    ack: 'データ ACK は表示していません',
    play: '再生',
    pause: '一時停止',
    step: 'ステップ',
    reset: 'リセット',
    th: ['番号', '時間', '送信元', '宛先', 'プロトコル', '情報', 'サイズ'],
    none: '該当するプロトコルがありません。',
    close: '閉じる',
    kbTitle: 'キーボードショートカット',
    kb: ['プロトコルを検索', '一覧の表示切替', '図のみ', '全画面', '再生 / 一時停止', '前 / 次のパケット', 'リセット', 'このヘルプ'],
    filterHint: 'クリックで一覧を絞り込み',
  },
}

export function initialLang(): Lang {
  try {
    const saved = localStorage.getItem('lang')
    if (saved === 'en' || saved === 'vi' || saved === 'ja') return saved
  } catch {
    /* storage unavailable: fall back to the browser language */
  }
  const nav = navigator.language.toLowerCase()
  return nav.startsWith('vi') ? 'vi' : nav.startsWith('ja') ? 'ja' : 'en'
}
