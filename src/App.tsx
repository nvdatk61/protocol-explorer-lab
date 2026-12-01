import { useEffect, useMemo, useState } from 'react'
import { LAYER_NAMES, PROTOCOLS, type Category } from './data'
import { NetworkView, SequenceView } from './Diagram'
import { LANGS, STR, initialLang, type Lang } from './i18n'

type Tab = 'all' | Category
type View = 'network' | 'sequence'
type Theme = 'light' | 'dark'

export default function App() {
  const [selId, setSelId] = useState('http')
  const [tab, setTab] = useState<Tab>('all')
  const [layer, setLayer] = useState<number | null>(null)
  const [lang, setLang] = useState<Lang>(initialLang)
  const [langOpen, setLangOpen] = useState(false)
  const [palette, setPalette] = useState(false)
  const [pq, setPq] = useState('')
  const [pi, setPi] = useState(0)
  const [view, setView] = useState<View>('network')
  const [theme, setTheme] = useState<Theme>(() =>
    window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
  )
  const [showList, setShowList] = useState(true)
  const [diagramOnly, setDiagramOnly] = useState(false)
  const [help, setHelp] = useState(false)
  const [idx, setIdx] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)

  const proto = PROTOCOLS.find((p) => p.id === selId) ?? PROTOCOLS[0]
  const active = idx > 0 ? proto.packets[idx - 1] : null
  const curStep = active ? active.step : -1

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  const L = STR[lang]
  useEffect(() => {
    if (!langOpen) return
    const close = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest('.langbox')) setLangOpen(false)
    }
    window.addEventListener('pointerdown', close)
    return () => window.removeEventListener('pointerdown', close)
  }, [langOpen])
  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem('lang', lang)
    } catch {
      /* storage unavailable */
    }
  }, [lang])

  const select = (id: string) => {
    setSelId(id)
    setIdx(0)
    setPlaying(false)
  }

  useEffect(() => {
    if (!playing) return
    const t = setInterval(() => {
      setIdx((i) => {
        if (i >= proto.packets.length) {
          setPlaying(false)
          return i
        }
        return i + 1
      })
    }, 1000 / speed)
    return () => clearInterval(t)
  }, [playing, speed, proto])

  const play = () => {
    if (idx >= proto.packets.length) setIdx(0)
    setPlaying((p) => !p)
  }
  const step = () => {
    setPlaying(false)
    setIdx((i) => Math.min(i + 1, proto.packets.length))
  }
  const back = () => {
    setPlaying(false)
    setIdx((i) => Math.max(i - 1, 0))
  }
  const reset = () => {
    setPlaying(false)
    setIdx(0)
  }

  const openPalette = (v: boolean) => {
    setPalette(v)
    setPq('')
    setPi(0)
  }

  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen()
    else void document.documentElement.requestFullscreen()
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        e.stopPropagation()
        openPalette(!palette)
        return
      }
      if (palette) return // the palette handles its own keys
      const t = e.target as HTMLElement
      if (t.tagName === 'INPUT' || t.tagName === 'SELECT') return
      if (e.key === 'l' || e.key === 'L') setShowList((v) => !v)
      else if (e.key === 'd' || e.key === 'D') setDiagramOnly((v) => !v)
      else if (e.key === 'f' || e.key === 'F') toggleFullscreen()
      else if (e.key === '?') setHelp((v) => !v)
      else if (e.key === 'Escape') setHelp(false)
      else if (e.key === ' ') {
        e.preventDefault()
        play()
      } else if (e.key === 'ArrowRight') step()
      else if (e.key === 'ArrowLeft') back()
      else if (e.key === 'r' || e.key === 'R') reset()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  })

  const counts = useMemo(
    () => ({
      all: PROTOCOLS.length,
      core: PROTOCOLS.filter((p) => p.cat === 'core').length,
      application: PROTOCOLS.filter((p) => p.cat === 'application').length,
      security: PROTOCOLS.filter((p) => p.cat === 'security').length,
    }),
    [],
  )

  const list = PROTOCOLS.filter((p) => {
    if (tab !== 'all' && p.cat !== tab) return false
    if (layer !== null && p.layer !== layer) return false
    return true
  })

  const hits = useMemo(() => {
    const q = pq.trim().toLowerCase()
    return PROTOCOLS.filter((p) => !q || `${p.name} ${p.full} ${p.blurb}`.toLowerCase().includes(q)).slice(0, 12)
  }, [pq])

  const pick = (id: string) => {
    select(id)
    setTab('all')
    setLayer(null)
    openPalette(false)
    requestAnimationFrame(() => document.querySelector('.row.sel')?.scrollIntoView({ block: 'nearest' }))
  }

  const rows = proto.overview

  return (
    <div className={`app ${diagramOnly ? 'only' : ''} ${showList ? '' : 'nolist'}`}>
      <header className="bar">
        <div className="brand">
          <div className="logo" aria-hidden>
            ◇
          </div>
          <div>
            <h1>
              PROTOCOL <em>LAB</em>
            </h1>
            <span className="tag">{L.tagline}</span>
          </div>
        </div>
        <div className="layers">
          <span className="cap">{L.osi}</span>
          <span className="cap cur">{LAYER_NAMES[proto.layer].toUpperCase()}</span>
          <div className="chips" role="group" aria-label="OSI layer filter">
            {[1, 2, 3, 4, 5, 6, 7].map((n) => (
              <button
                key={n}
                className={`chip ${proto.layer === n ? 'on' : ''} ${layer === n ? 'filter' : ''}`}
                onClick={() => setLayer(layer === n ? null : n)}
                title={`${LAYER_NAMES[n]} — ${L.filterHint}`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
        <div className="grow" />
        <button className="search" onClick={() => openPalette(true)} aria-label="Search protocols">
          <span className="ph">{L.search}</span>
          <kbd>Ctrl K</kbd>
        </button>
        <button className="ib" title={`${L.list} (L)`} aria-label="Protocol list" onClick={() => setShowList((v) => !v)} aria-pressed={showList}>
          ▤
        </button>
        <button className="ib" title={`${L.diagramOnly} (D)`} aria-label="Diagram only" onClick={() => setDiagramOnly((v) => !v)} aria-pressed={diagramOnly}>
          ▭
        </button>
        <button className="ib" title={`${L.fullscreen} (F)`} aria-label="Fullscreen" onClick={toggleFullscreen}>
          ⛶
        </button>
        <button className="ib" title={`${L.shortcuts} (?)`} aria-label="Keyboard shortcuts" onClick={() => setHelp(true)}>
          ⌨
        </button>
        <div className="seg" role="group" aria-label="Theme">
          <button className={theme === 'light' ? 'on' : ''} onClick={() => setTheme('light')} aria-label="Light mode">
            ☀
          </button>
          <button className={theme === 'dark' ? 'on' : ''} onClick={() => setTheme('dark')} aria-label="Dark mode">
            ☾
          </button>
        </div>
        <div className="langbox">
          <button className="lang" aria-label="Language" aria-haspopup="menu" aria-expanded={langOpen} onClick={() => setLangOpen((v) => !v)}>
            <span aria-hidden>◍</span> {lang.toUpperCase()} <span aria-hidden>▾</span>
          </button>
          {langOpen && (
            <ul className="menu" role="menu">
              {LANGS.map((l) => (
                <li key={l.code}>
                  <button
                    role="menuitemradio"
                    aria-checked={l.code === lang}
                    className={l.code === lang ? 'on' : ''}
                    onClick={() => {
                      setLang(l.code)
                      setLangOpen(false)
                    }}
                  >
                    {l.name}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </header>

      <aside className="panel list">
        <h2>{L.protocols}</h2>
        <div className="tabs" role="tablist">
          {(['all', 'core', 'application', 'security'] as Tab[]).map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
              {L.tabs[t]} <span className="count">{counts[t]}</span>
            </button>
          ))}
        </div>
        <ul>
          {list.map((p) => {
            const open = p.id === selId
            return (
              <li key={p.id}>
                <button className={`row ${open ? 'sel' : ''}`} onClick={() => select(p.id)} aria-expanded={open} aria-label={`${p.name} ${p.blurb}`}>
                  <span className="dot" />
                  <span className="txt">
                    <b>{p.name}</b>
                    <small>{p.blurb}</small>
                  </span>
                  <span className="chev">{open ? '⌄' : '›'}</span>
                </button>
                {open && (
                  <ol className="steps">
                    {p.steps.map((s, i) => (
                      <li key={s.title} className={i === curStep ? 'now' : i < curStep ? 'done' : ''}>
                        <span className="num">{i + 1}</span>
                        <span>
                          <b>{s.title}</b>
                          <small>{s.sub}</small>
                        </span>
                      </li>
                    ))}
                  </ol>
                )}
              </li>
            )
          })}
          {list.length === 0 && <li className="empty">{L.none}</li>}
        </ul>
      </aside>

      <main className={`panel stage ${view === 'sequence' ? 'seqview' : ''}`}>
        <div className="seg views" role="tablist" aria-label="View">
          <button role="tab" aria-selected={view === 'network'} className={view === 'network' ? 'on' : ''} onClick={() => setView('network')}>
            {L.network}
          </button>
          <button role="tab" aria-selected={view === 'sequence'} className={view === 'sequence' ? 'on' : ''} onClick={() => setView('sequence')}>
            {L.sequence}
          </button>
        </div>
        {view === 'network' ? <NetworkView proto={proto} active={active} /> : <SequenceView proto={proto} upTo={idx} />}
      </main>

      <aside className="panel overview">
        <h2>{L.overview}</h2>
        <div className="ov-head">
          <h3>{proto.name}</h3>
          <span className="badge">● {L.active}</span>
        </div>
        <p className="full">{proto.full}</p>
        <p className="desc">{proto.desc}</p>
        <dl>
          {rows.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </aside>

      <section className="panel flow">
        <div className="flow-head">
          <h2>{L.packetFlow}</h2>
          <span className="legend">
            {proto.legend.map((l) => (
              <span key={l.label} className="lg">
                <i className={`c-${l.col}`} /> {l.label}
              </span>
            ))}
          </span>
          <span className="note">{L.ack}</span>
          <div className="grow" />
          <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))} aria-label="Speed">
            {[0.5, 1, 2, 4].map((s) => (
              <option key={s} value={s}>
                {s}×
              </option>
            ))}
          </select>
          <button className="btn" onClick={back} aria-label="Previous step" disabled={idx === 0}>
            ‹
          </button>
          <button className="btn primary" onClick={play}>
            {playing ? `❚❚ ${L.pause}` : `▶ ${L.play}`}
          </button>
          <button className="btn" onClick={step}>
            {L.step}
          </button>
          <button className="btn" onClick={reset}>
            ↻ {L.reset}
          </button>
        </div>
        <div className="tbl">
          <table>
            <thead>
              <tr>
                <th>{L.th[0]}</th>
                <th>{L.th[1]}</th>
                <th>{L.th[2]}</th>
                <th>{L.th[3]}</th>
                <th>{L.th[4]}</th>
                <th>{L.th[5]}</th>
                <th>{L.th[6]}</th>
              </tr>
            </thead>
            <tbody>
              {proto.packets.map((k, i) => (
                <tr key={i} className={i < idx ? (i === idx - 1 ? 'cur' : 'seen') : 'future'}>
                  <td>
                    <span className={`no c-${k.c}`}>{k.n}</span>
                  </td>
                  <td>{k.t}</td>
                  <td>{k.src}</td>
                  <td>{k.dst}</td>
                  <td>{k.proto}</td>
                  <td>{k.info}</td>
                  <td>{k.size}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {palette && (
        <div className="modal top" onClick={() => openPalette(false)} role="dialog" aria-label="Search protocols">
          <div className="pal" onClick={(e) => e.stopPropagation()}>
            <input
              autoFocus
              value={pq}
              placeholder={L.search}
              aria-label="Search"
              onChange={(e) => {
                setPq(e.target.value)
                setPi(0)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') openPalette(false)
                else if (e.key === 'ArrowDown') {
                  e.preventDefault()
                  setPi((i) => Math.min(i + 1, hits.length - 1))
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault()
                  setPi((i) => Math.max(i - 1, 0))
                } else if (e.key === 'Enter' && hits[pi]) pick(hits[pi].id)
              }}
            />
            <ul>
              {hits.map((h, i) => (
                <li key={h.id}>
                  <button className={i === pi ? 'on' : ''} onMouseEnter={() => setPi(i)} onClick={() => pick(h.id)}>
                    <b>{h.name}</b>
                    <small>{h.blurb}</small>
                    <span className="lay">L{h.layer}</span>
                  </button>
                </li>
              ))}
              {hits.length === 0 && <li className="empty">{L.none}</li>}
            </ul>
          </div>
        </div>
      )}

      {help && (
        <div className="modal" onClick={() => setHelp(false)} role="dialog" aria-label="Keyboard shortcuts">
          <div className="card" onClick={(e) => e.stopPropagation()}>
            <h2>{L.kbTitle}</h2>
            <dl>
              {[
                ['Ctrl K', L.kb[0]],
                ['L', L.kb[1]],
                ['D', L.kb[2]],
                ['F', L.kb[3]],
                ['Space', L.kb[4]],
                ['← / →', L.kb[5]],
                ['R', L.kb[6]],
                ['?', L.kb[7]],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt>
                    <kbd>{k}</kbd>
                  </dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <button className="btn" onClick={() => setHelp(false)}>
              {L.close}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
