import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { supabase } from '../lib/supabase'

// ── Helpers ──
const fmt = (n) => {
  if (n === null || n === undefined || isNaN(n)) return '—'
  const abs = Math.abs(n)
  if (abs >= 1000000) return (n / 1000000).toFixed(1) + 'M'
  if (abs >= 1000)    return (n / 1000).toFixed(1) + 'K'
  return n.toFixed(0)
}
const fmtPnl = (n) => {
  if (!n && n !== 0) return '—'
  const sign = n >= 0 ? '+' : ''
  return sign + '$' + fmt(n)
}
const fmtPct = (n) => {
  if (!n && n !== 0) return '—'
  return (n >= 0 ? '+' : '') + n.toFixed(1) + '%'
}

// ── Ticker coins ──
const TICKER_COINS = [
  { name:'PEPE',   pnl:'+$4,200', pct:'+840%',  up:true  },
  { name:'WIF',    pnl:'+$1,800', pct:'+360%',  up:true  },
  { name:'BONK',   pnl:'-$320',   pct:'-64%',   up:false },
  { name:'POPCAT', pnl:'+$9,100', pct:'+1820%', up:true  },
  { name:'MEW',    pnl:'+$2,400', pct:'+480%',  up:true  },
  { name:'BOME',   pnl:'-$180',   pct:'-36%',   up:false },
  { name:'MYRO',   pnl:'+$3,600', pct:'+720%',  up:true  },
  { name:'SLERF',  pnl:'-$540',   pct:'-54%',   up:false },
]

// ── Strategies data ──
const STRATEGIES = [
  {
    num: '01',
    icon: '🎯',
    titleRu: 'Ранний вход',
    titleEn: 'Early Entry',
    descRu: 'Заходи при MC $100K–$500K пока нарратив только формируется. Высокий риск — высокая награда.',
    descEn: 'Enter at MC $100K–$500K while the narrative is just forming. High risk — high reward.',
    tags: ['MC <$500K', 'x10–x100', 'Momentum'],
    tagColors: ['m', 'go', '']
  },
  {
    num: '02',
    icon: '📊',
    titleRu: 'Вход по маркет кап',
    titleEn: 'Market Cap Entry',
    descRu: 'Зона $500K–$5M — максимальное соотношение риск/прибыль. Выше $10M нужен сильный нарратив.',
    descEn: 'The $500K–$5M zone offers the best risk/reward ratio. Above $10M you need a strong narrative.',
    tags: ['MC $500K–$5M', 'x5–x20', 'Organic'],
    tagColors: ['c', 'go', '']
  },
  {
    num: '03',
    icon: '🛡️',
    titleRu: 'Защита от бандлов',
    titleEn: 'Bundle Protection',
    descRu: 'Проверяй % бандлов перед входом. Больше 15% бандлов — красный флаг, риск дампа.',
    descEn: 'Check bundle % before entering. More than 15% bundles — red flag, dump risk.',
    tags: ['Bundle <15%', 'Safety', 'DYOR'],
    tagColors: ['g', '', 'p']
  },
  {
    num: '04',
    icon: '⚡',
    titleRu: 'Быстрый скальп',
    titleEn: 'Quick Scalp',
    descRu: 'Берёшь x2–x3 и выходишь. Не жди x100 на каждой сделке — стабильность важнее жадности.',
    descEn: 'Take x2–x3 and exit. Don\'t wait for x100 on every trade — consistency beats greed.',
    tags: ['x2–x3', 'Quick Exit', 'Discipline'],
    tagColors: ['go', 'c', 'm']
  },
]

// ── Rules data ──
const RULES = [
  { num:'01', titleRu:'Не более 10% на сделку',        titleEn:'Max 10% per trade',        descRu:'Никогда не ставь больше 10% депозита на одну позицию. Сохраняй капитал.',                    descEn:'Never put more than 10% of your deposit on one position. Preserve capital.' },
  { num:'02', titleRu:'5–10% депозита на сделку',       titleEn:'5–10% of deposit per trade', descRu:'3–5 позиций одновременно. Диверсификация важнее одной большой ставки.',                    descEn:'3–5 positions simultaneously. Diversification beats one big bet.' },
  { num:'03', titleRu:'Стоп-лосс всегда',               titleEn:'Always use stop-loss',      descRu:'Определяй уровень потери до входа. Максимум -50% от позиции — и выход.',                    descEn:'Define your loss level before entering. Max -50% from position — then exit.' },
  { num:'04', titleRu:'Фиксируй прибыль частями',       titleEn:'Take profit in parts',      descRu:'На x2 выводи вложенное. На x5 — ещё 50%. Остаток — бесплатный ride.',                      descEn:'At x2 withdraw your investment. At x5 — another 50%. The rest is a free ride.' },
  { num:'05', titleRu:'Не торгуй на эмоциях',           titleEn:'Don\'t trade on emotions',  descRu:'FOMO и жадность убивают депозит. Если эмоционален — выйди из рынка.',                      descEn:'FOMO and greed kill deposits. If you\'re emotional — step away from the market.' },
  { num:'06', titleRu:'Веди журнал каждой сделки',      titleEn:'Log every trade',           descRu:'Записывай вход, выход, причину и результат. Без аналитики нет роста.',                      descEn:'Record entry, exit, reason and result. Without analytics there is no growth.' },
]

export default function Home() {
  const { t, i18n } = useTranslation()
  const isEn = i18n.language === 'en'
  const canvasRef = useRef(null)

  const [trades, setTrades]   = useState([])
  const [stats, setStats]     = useState({ total:0, wins:0, losses:0, totalPnl:0, bestTrade:0, worstTrade:0, avgPnl:0, winRate:0 })
  const [filter, setFilter]   = useState('all')
  const [search, setSearch]   = useState('')
  const [sortCol, setSortCol] = useState('num')
  const [sortDir, setSortDir] = useState('desc')
  const [selected, setSelected] = useState(null)

  // Load trades
  useEffect(() => {
    loadTrades()
  }, [])

  async function loadTrades() {
    try {
      const { data, error } = await supabase
        .from('trades')
        .select('*')
        .order('num', { ascending: false })
      if (error) throw error
      const t = data || []
      setTrades(t)
      calcStats(t)
    } catch (e) {
      console.error(e)
    }
  }

  function calcStats(t) {
    const closed = t.filter(x => x.status !== 'LIVE')
    const wins   = closed.filter(x => x.status === 'WIN')
    const losses = closed.filter(x => x.status === 'LOSS')
    const totalPnl   = closed.reduce((s, x) => s + (x.pnl_usd || 0), 0)
    const bestTrade  = wins.length   ? Math.max(...wins.map(x => x.pnl_usd || 0))   : 0
    const worstTrade = losses.length ? Math.min(...losses.map(x => x.pnl_usd || 0)) : 0
    const avgPnl     = closed.length ? totalPnl / closed.length : 0
    const winRate    = closed.length ? (wins.length / closed.length) * 100 : 0
    setStats({ total: t.length, wins: wins.length, losses: losses.length, totalPnl, bestTrade, worstTrade, avgPnl, winRate })
  }

  // Filter + search + sort
  const filtered = trades
    .filter(t => filter === 'all' ? true : filter === 'win' ? t.status === 'WIN' : t.status === 'LOSS')
    .filter(t => t.coin?.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      let av = a[sortCol], bv = b[sortCol]
      if (typeof av === 'string') av = av.toLowerCase()
      if (typeof bv === 'string') bv = bv.toLowerCase()
      if (av < bv) return sortDir === 'asc' ? -1 : 1
      if (av > bv) return sortDir === 'asc' ? 1 : -1
      return 0
    })

  const handleSort = (col) => {
    if (sortCol === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortCol(col); setSortDir('desc') }
  }

  // Hero canvas animation
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let animId
    const particles = []

    const resize = () => {
      canvas.width  = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
    }
    resize()
    window.addEventListener('resize', resize)

    for (let i = 0; i < 60; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 2 + 0.5,
        color: ['rgba(0,255,247,', 'rgba(255,0,204,', 'rgba(157,0,255,'][Math.floor(Math.random() * 3)],
        alpha: Math.random() * 0.6 + 0.2,
      })
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      particles.forEach(p => {
        p.x += p.vx; p.y += p.vy
        if (p.x < 0) p.x = canvas.width
        if (p.x > canvas.width)  p.x = 0
        if (p.y < 0) p.y = canvas.height
        if (p.y > canvas.height) p.y = 0
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = p.color + p.alpha + ')'
        ctx.fill()
      })
      animId = requestAnimationFrame(draw)
    }
    draw()
    return () => { cancelAnimationFrame(animId); window.removeEventListener('resize', resize) }
  }, [])

  // Fade in on scroll
  useEffect(() => {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible') })
    }, { threshold: 0.1 })
    document.querySelectorAll('.fade').forEach(el => obs.observe(el))
    return () => obs.disconnect()
  }, [trades])

  return (
    <div style={{ minHeight: '100vh' }}>
      <div className="bg-layer" />
      <Navbar showHomeLinks />

      {/* ── HERO ── */}
      <section style={{ position:'relative', zIndex:1, minHeight:'100vh', display:'flex', alignItems:'center', padding:'120px 48px 80px', overflow:'hidden' }}>
        <div style={{ flex:1, maxWidth:640, position:'relative', zIndex:2 }}>
          <div className="live-badge">
            <div className="live-dot" />
            {t('hero_badge')}
          </div>
          <h1 style={{ fontFamily:"'Orbitron',monospace", fontWeight:900, fontSize:'clamp(52px,8vw,110px)', lineHeight:.95, letterSpacing:'-1px', marginBottom:28 }}>
            <span style={{ display:'block', color:'var(--text)' }}>EAT</span>
            <span style={{ display:'block', color:'transparent', WebkitTextStroke:'2px var(--cyan)', filter:'drop-shadow(0 0 8px rgba(0,255,247,0.6))' }}>CRYPTO</span>
            <span style={{ display:'block', background:'linear-gradient(90deg,var(--magenta),var(--purple))', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>JOURNAL</span>
          </h1>
          <p className="hero-sub" style={{ fontSize:16, color:'rgba(224,232,255,0.75)', lineHeight:1.9, maxWidth:460, marginBottom:48, borderLeft:'2px solid rgba(0,255,247,0.3)', paddingLeft:18 }}
            dangerouslySetInnerHTML={{ __html: t('hero_sub') }} />
          <div style={{ display:'flex', gap:16, flexWrap:'wrap' }}>
            <a href="https://t.me/+UYWMyW-2wFZjYWM0" className="btn-neon primary" target="_blank" rel="noreferrer">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>
              {t('hero_btn1')}
            </a>
            <a href="#stats" className="btn-neon secondary">{t('hero_btn2')}</a>
          </div>
        </div>

        {/* Canvas bg */}
        <div style={{ position:'absolute', inset:0, zIndex:0 }}>
          <canvas ref={canvasRef} style={{ width:'100%', height:'100%', opacity:.6 }} />
        </div>
      </section>

      {/* ── TICKER ── */}
      <div className="ticker">
        <div className="ticker-label">LIVE</div>
        <div className="ticker-inner">
          {[...TICKER_COINS, ...TICKER_COINS].map((c, i) => (
            <div key={i} style={{ display:'flex', alignItems:'center', gap:14, padding:'0 30px', fontFamily:"'Share Tech Mono',monospace", whiteSpace:'nowrap' }}>
              <span style={{ fontFamily:"'Orbitron',monospace", fontSize:11, fontWeight:700, color:'var(--text)', letterSpacing:2 }}>{c.name}</span>
              <span style={{ fontSize:13, color: c.up ? 'var(--green)' : 'var(--red)', textShadow: c.up ? '0 0 12px rgba(0,255,136,.8)' : '0 0 12px rgba(255,34,85,.8)' }}>{c.pnl}</span>
              <span style={{ fontSize:11, padding:'2px 8px', border:'1px solid', color: c.up ? 'var(--green)' : 'var(--red)', borderColor: c.up ? 'rgba(0,255,136,.3)' : 'rgba(255,34,85,.3)', background: c.up ? 'rgba(0,255,136,.07)' : 'rgba(255,34,85,.07)' }}>{c.pct}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── STATS ── */}
      <section className="stats fade" id="stats">
        <div className="sec-label"><span style={{ width:32, height:1, background:'var(--cyan)', display:'inline-block' }} /> // overview</div>
        <h2 className="sec-title">СТАТ<span className="hi">ИСТИКА</span></h2>
        <div className="stats-grid">
          <div className="s-card c"><div className="s-num c">{stats.total}</div><div className="s-lbl">{t('stats_total')}</div></div>
          <div className="s-card g"><div className="s-num g">{fmtPnl(stats.bestTrade)}</div><div className="s-lbl">{t('stats_best')}</div></div>
          <div className="s-card r"><div className="s-num r">{fmtPnl(stats.worstTrade)}</div><div className="s-lbl">{t('stats_worst')}</div></div>
          <div className="s-card m"><div className="s-num m">{stats.winRate ? stats.winRate.toFixed(1) + '%' : '—'}</div><div className="s-lbl">{t('stats_winrate')}</div></div>
          <div className="s-card go"><div className="s-num go">{fmtPnl(stats.avgPnl)}</div><div className="s-lbl">{t('stats_avg')}</div></div>
          <div className="s-card p"><div className="s-num p">{fmtPnl(stats.totalPnl)}</div><div className="s-lbl">{t('stats_pnl')}</div></div>
        </div>
      </section>

      {/* ── TRADES TABLE ── */}
      <section className="trades fade" id="trades">
        <div className="table-box">
          <div className="table-top">
            <div className="table-top-title">{t('trades_title')}</div>
          </div>
          <div className="trades-toolbar">
            <input className="t-search" placeholder={t('trades_search')} value={search} onChange={e => setSearch(e.target.value)} />
            <div style={{ display:'flex', gap:6 }}>
              <button className={`t-filter ${filter==='all'?'active-all':''}`}  onClick={() => setFilter('all')}>{t('trades_all')}</button>
              <button className={`t-filter ${filter==='win'?'active-win':''}`}  onClick={() => setFilter('win')}>{t('trades_wins')}</button>
              <button className={`t-filter ${filter==='loss'?'active-loss':''}`} onClick={() => setFilter('loss')}>{t('trades_losses')}</button>
            </div>
            <span style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:9, color:'var(--dim)', marginLeft:'auto' }}>
              <b style={{ color:'var(--text)' }}>{filtered.length}</b> / {trades.length}
            </span>
          </div>
          <div style={{ overflowX:'auto' }}>
            <table>
              <thead>
                <tr>
                  {[['num','#'],['date','ДАТА'],['coin','МОНЕТА'],['mc_entry','MC ВХОД'],['mc_exit','MC ВЫХОД'],['pos_sol','ПОЗИЦИЯ'],['pnl_usd','P&L'],['status','СТАТУС']].map(([col, label]) => (
                    <th key={col} onClick={() => handleSort(col)} style={{ whiteSpace:'nowrap' }}>
                      {label} <span style={{ opacity: sortCol===col ? 1 : .4, fontSize:8 }}>{sortCol===col ? (sortDir==='asc'?'↑':'↓') : '↕'}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={8} style={{ textAlign:'center', color:'var(--dim)', fontFamily:"'Share Tech Mono',monospace", padding:32 }}>// нет сделок</td></tr>
                ) : filtered.map(trade => (
                  <tr key={trade.id} onClick={() => setSelected(selected?.id === trade.id ? null : trade)}>
                    <td style={{ fontFamily:"'Share Tech Mono',monospace", color:'var(--dim)', fontSize:12 }}>#{trade.num}</td>
                    <td style={{ fontFamily:"'Share Tech Mono',monospace", color:'var(--dim)', fontSize:12 }}>{trade.date}</td>
                    <td><span style={{ fontFamily:"'Orbitron',monospace", fontSize:11, fontWeight:700, color:'var(--text)', letterSpacing:1 }}>{trade.coin}</span></td>
                    <td style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:12, color:'rgba(224,232,255,.65)' }}>${fmt(trade.mc_entry)}</td>
                    <td style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:12, color:'rgba(224,232,255,.65)' }}>{trade.mc_exit ? '$'+fmt(trade.mc_exit) : '—'}</td>
                    <td style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:12, color:'rgba(224,232,255,.65)' }}>{trade.pos_sol} SOL</td>
                    <td><span className={trade.pnl_usd >= 0 ? 'pnl-pos' : 'pnl-neg'}>{fmtPnl(trade.pnl_usd)}</span></td>
                    <td><span className={trade.status === 'WIN' ? 'wb' : trade.status === 'LOSS' ? 'lb' : 'live-badge-sm'}>{trade.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ── STRATEGIES ── */}
      <section style={{ padding:'100px 48px', position:'relative', zIndex:1 }} className="fade" id="strategies">
        <div className="sec-label"><span style={{ width:32, height:1, background:'var(--cyan)', display:'inline-block' }} /> // methodology</div>
        <h2 className="sec-title">СТРАТЕ<span className="hm">ГИИ</span></h2>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(280px,1fr))', gap:16 }}>
          {STRATEGIES.map(s => (
            <div key={s.num} style={{ background:'var(--bg2)', border:'1px solid rgba(255,255,255,.06)', padding:'28px 24px', position:'relative', transition:'all .3s' }}
              onMouseOver={e => e.currentTarget.style.borderColor='rgba(0,255,247,.2)'}
              onMouseOut={e => e.currentTarget.style.borderColor='rgba(255,255,255,.06)'}
            >
              <div style={{ position:'absolute', top:16, right:16, fontFamily:"'Share Tech Mono',monospace", fontSize:9, color:'var(--dim)', letterSpacing:2 }}>{s.num}</div>
              <div style={{ fontSize:28, marginBottom:12 }}>{s.icon}</div>
              <h3 style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:12, letterSpacing:3, color:'var(--cyan)', textTransform:'uppercase', marginBottom:10 }}>
                {isEn ? s.titleEn : s.titleRu}
              </h3>
              <p style={{ fontSize:14, color:'rgba(224,232,255,.65)', lineHeight:1.7, marginBottom:16 }}>
                {isEn ? s.descEn : s.descRu}
              </p>
              <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                {s.tags.map((tag, i) => (
                  <span key={i} style={{
                    fontFamily:"'Share Tech Mono',monospace", fontSize:9, letterSpacing:1,
                    padding:'4px 10px', border:'1px solid',
                    color: s.tagColors[i]==='c' ? 'var(--cyan)' : s.tagColors[i]==='m' ? 'var(--magenta)' : s.tagColors[i]==='go' ? 'var(--gold)' : s.tagColors[i]==='g' ? 'var(--green)' : s.tagColors[i]==='p' ? 'var(--purple)' : 'var(--dim)',
                    borderColor: s.tagColors[i]==='c' ? 'rgba(0,255,247,.3)' : s.tagColors[i]==='m' ? 'rgba(255,0,204,.3)' : s.tagColors[i]==='go' ? 'rgba(255,215,0,.3)' : s.tagColors[i]==='g' ? 'rgba(0,255,136,.3)' : s.tagColors[i]==='p' ? 'rgba(157,0,255,.3)' : 'rgba(255,255,255,.1)',
                  }}>{tag}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── RULES ── */}
      <section style={{ padding:'0 48px 100px', position:'relative', zIndex:1 }} className="fade" id="rules">
        <div className="sec-label"><span style={{ width:32, height:1, background:'var(--cyan)', display:'inline-block' }} /> // discipline</div>
        <h2 className="sec-title">ЖЕЛЕЗ<span className="hi">НЫЕ</span> ПРАВИЛА</h2>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(340px,1fr))', gap:2 }}>
          {RULES.map(r => (
            <div key={r.num} style={{ background:'var(--bg2)', padding:'24px 28px', border:'1px solid rgba(255,255,255,.04)', display:'flex', gap:20, transition:'background .2s' }}
              onMouseOver={e => e.currentTarget.style.background='rgba(0,255,247,.02)'}
              onMouseOut={e => e.currentTarget.style.background='var(--bg2)'}
            >
              <div style={{ fontFamily:"'Orbitron',monospace", fontSize:28, fontWeight:900, color:'rgba(0,255,247,.15)', flexShrink:0, lineHeight:1 }}>{r.num}</div>
              <div>
                <h4 style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:12, letterSpacing:2, color:'var(--text)', textTransform:'uppercase', marginBottom:8 }}>
                  {isEn ? r.titleEn : r.titleRu}
                </h4>
                <p style={{ fontSize:14, color:'rgba(224,232,255,.55)', lineHeight:1.7 }}>
                  {isEn ? r.descEn : r.descRu}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer style={{ position:'relative', zIndex:1, borderTop:'1px solid rgba(255,255,255,.05)', padding:'48px', textAlign:'center' }}>
        <div style={{ fontFamily:"'Orbitron',monospace", fontSize:20, fontWeight:900, marginBottom:16 }}>
          <span style={{ color:'var(--cyan)' }}>EAT</span><span style={{ color:'var(--magenta)' }}>CRYPTO</span>
        </div>
        <p style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:11, color:'var(--dim)', letterSpacing:2 }}>
          {isEn ? 'Real trades. Honest analytics.' : 'Реальные сделки. Честная аналитика.'}
        </p>
        <p style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:10, color:'rgba(90,96,128,.5)', letterSpacing:1, marginTop:16 }}>
          © 2026 EAT Crypto · DYOR
        </p>
      </footer>
    </div>
  )
}
