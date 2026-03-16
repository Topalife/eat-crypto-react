import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import Navbar from '../components/Navbar'

const fmt = (n) => {
  if (!n && n !== 0) return '—'
  const abs = Math.abs(n)
  if (abs >= 1000000) return (n/1000000).toFixed(1)+'M'
  if (abs >= 1000)    return (n/1000).toFixed(1)+'K'
  return Number(n).toFixed(0)
}

const MEDALS = ['🥇','🥈','🥉']

export default function Leaderboard() {
  const { t, i18n } = useTranslation()
  const isEn = i18n.language === 'en'
  const [data, setData]       = useState([])
  const [loading, setLoading] = useState(true)
  const [sortMode, setSortMode] = useState('pnl')
  const [stats, setStats]     = useState({ traders:0, trades:0, winrate:0, pnl:0 })

  useEffect(() => { loadLeaderboard() }, [])

  async function loadLeaderboard() {
    try {
      const { data: rows, error } = await supabase.from('leaderboard').select('*')
      if (error) throw error
      const d = rows || []
      setData(d)
      setStats({
        traders: d.length,
        trades:  d.reduce((s,r) => s+(r.total_trades||0), 0),
        winrate: d.length ? (d.reduce((s,r) => s+(parseFloat(r.win_rate)||0), 0) / d.length).toFixed(1) : 0,
        pnl:     d.reduce((s,r) => s+(parseFloat(r.total_pnl)||0), 0),
      })
    } catch(e) {
      console.error(e)
    } finally { setLoading(false) }
  }

  const sorted = [...data].sort((a,b) => {
    if (sortMode === 'pnl')     return (b.total_pnl||0)   - (a.total_pnl||0)
    if (sortMode === 'winrate') return (b.win_rate||0)     - (a.win_rate||0)
    if (sortMode === 'trades')  return (b.total_trades||0) - (a.total_trades||0)
    if (sortMode === 'best')    return (b.best_trade||0)   - (a.best_trade||0)
    return 0
  })

  const top3 = sorted.slice(0,3)

  const tabStyle = (active) => ({
    fontFamily:"'Share Tech Mono',monospace", fontSize:10, letterSpacing:2,
    padding:'10px 20px', cursor:'pointer', background:'transparent',
    border:'1px solid', transition:'all .2s', textTransform:'uppercase',
    borderColor: active ? 'rgba(0,255,247,.4)' : 'rgba(255,255,255,.08)',
    color: active ? 'var(--cyan)' : 'var(--dim)',
    background: active ? 'rgba(0,255,247,.05)' : 'transparent',
  })

  return (
    <div style={{ minHeight:'100vh' }}>
      <div className="bg-layer"/>
      <Navbar/>

      <div style={{ position:'relative', zIndex:1, padding:'100px 48px 80px', maxWidth:1100, margin:'0 auto' }}>

        {/* Header */}
        <div style={{ marginBottom:48 }}>
          <div style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:10, letterSpacing:4, color:'var(--cyan)', marginBottom:12, opacity:.7 }}>
            {t('lb_sub')}
          </div>
          <h1 style={{ fontFamily:"'Orbitron',monospace", fontWeight:900, fontSize:'clamp(32px,5vw,56px)', letterSpacing:4, color:'var(--text)' }}>
            LEADER<span style={{ color:'var(--cyan)', textShadow:'0 0 20px rgba(0,255,247,.4)' }}>BOARD</span>
          </h1>
        </div>

        {/* Community stats strip */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:2, marginBottom:48 }}>
          {[
            [stats.traders, t('lb_traders'), 'var(--cyan)'],
            [stats.trades,  t('lb_total_trades'), 'var(--magenta)'],
            [stats.winrate+'%', t('lb_avg_wr'), 'var(--gold)'],
            [(stats.pnl>=0?'+':'')+' $'+fmt(stats.pnl), t('lb_total_pnl'), 'var(--green)'],
          ].map(([val,label,color],i) => (
            <div key={i} style={{ background:'var(--bg2)', border:'1px solid rgba(255,255,255,.05)', padding:'20px', textAlign:'center' }}>
              <div style={{ fontFamily:"'Orbitron',monospace", fontWeight:900, fontSize:24, color, marginBottom:8 }}>{val}</div>
              <div style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:9, letterSpacing:2, color:'var(--dim)', textTransform:'uppercase' }}>{label}</div>
            </div>
          ))}
        </div>

        {/* Podium top 3 */}
        {top3.length > 0 && (
          <div style={{ display:'flex', justifyContent:'center', alignItems:'flex-end', gap:16, marginBottom:48 }}>
            {[top3[1], top3[0], top3[2]].filter(Boolean).map((trader, i) => {
              const rank = trader === top3[0] ? 0 : trader === top3[1] ? 1 : 2
              const heights = [180, 220, 160]
              const colors  = ['var(--gold)', 'var(--cyan)', 'var(--magenta)']
              return (
                <div key={trader.id} style={{ display:'flex', flexDirection:'column', alignItems:'center', width:180 }}>
                  <div style={{ fontSize:32, marginBottom:8 }}>{MEDALS[rank]}</div>
                  <div style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:11, color: colors[rank], letterSpacing:2, marginBottom:4 }}>
                    {trader.username?.toUpperCase()}
                  </div>
                  <div style={{ fontFamily:"'Orbitron',monospace", fontSize:16, fontWeight:700, color: parseFloat(trader.total_pnl)>=0 ? 'var(--green)' : 'var(--red)', marginBottom:12 }}>
                    {parseFloat(trader.total_pnl)>=0?'+':''} ${fmt(trader.total_pnl)}
                  </div>
                  <div style={{ width:'100%', height:heights[rank], background:`rgba(${rank===0?'0,255,247':rank===1?'255,215,0':'255,0,204'},.08)`, border:`1px solid ${colors[rank]}`, borderBottom:'none', display:'flex', alignItems:'center', justifyContent:'center' }}>
                    <span style={{ fontFamily:"'Orbitron',monospace", fontSize:28, fontWeight:900, color: colors[rank], opacity:.3 }}>{rank+1}</span>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Sort tabs */}
        <div style={{ display:'flex', gap:8, marginBottom:24, flexWrap:'wrap' }}>
          {[['pnl','P&L $'],['winrate','Win Rate'],['trades',t('lb_tab_trades')],['best',t('lb_tab_best')]].map(([mode,label]) => (
            <button key={mode} style={tabStyle(sortMode===mode)} onClick={()=>setSortMode(mode)}>{label}</button>
          ))}
        </div>

        {/* Table */}
        <div style={{ border:'1px solid rgba(0,255,247,.1)', overflow:'hidden', background:'var(--bg2)' }}>
          {loading ? (
            <div style={{ padding:48, textAlign:'center', fontFamily:"'Share Tech Mono',monospace", color:'var(--dim)', fontSize:11, letterSpacing:2 }}>
              {t('lb_loading')}
            </div>
          ) : sorted.length === 0 ? (
            <div style={{ padding:48, textAlign:'center', fontFamily:"'Share Tech Mono',monospace", color:'var(--dim)', fontSize:11, letterSpacing:2 }}>
              {t('lb_empty_msg')}
            </div>
          ) : (
            <div style={{ overflowX:'auto' }}>
              <table style={{ width:'100%', borderCollapse:'collapse' }}>
                <thead>
                  <tr>
                    {['#', t('lb_trader'), 'Win Rate', t('lb_pnl'), t('lb_best'), t('lb_trades'), t('lb_active')].map((h,i) => (
                      <th key={i} style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:9, letterSpacing:2, color:'var(--dim)', padding:'14px 20px', textAlign: i>1?'right':'left', background:'rgba(0,0,0,.3)', borderBottom:'1px solid rgba(255,255,255,.04)', textTransform:'uppercase', whiteSpace:'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sorted.map((trader, idx) => (
                    <tr key={trader.id} style={{ borderBottom:'1px solid rgba(255,255,255,.04)', transition:'background .2s', cursor:'default' }}
                      onMouseOver={e=>e.currentTarget.style.background='rgba(0,255,247,.02)'}
                      onMouseOut={e=>e.currentTarget.style.background='transparent'}>
                      <td style={{ padding:'16px 20px', fontFamily:"'Orbitron',monospace", fontSize:14, fontWeight:900, color: idx===0?'var(--gold)':idx===1?'rgba(224,232,255,.5)':idx===2?'var(--magenta)':'var(--dim)' }}>
                        {idx < 3 ? MEDALS[idx] : idx+1}
                      </td>
                      <td style={{ padding:'16px 20px', fontFamily:"'Share Tech Mono',monospace", fontSize:12, letterSpacing:2, color:'var(--text)' }}>
                        {trader.username?.toUpperCase()}
                      </td>
                      <td style={{ padding:'16px 20px', textAlign:'right', fontFamily:"'Share Tech Mono',monospace", fontSize:12, color: parseFloat(trader.win_rate)>=50?'var(--green)':'var(--red)' }}>
                        {trader.win_rate ? trader.win_rate+'%' : '—'}
                      </td>
                      <td style={{ padding:'16px 20px', textAlign:'right' }}>
                        <span style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:13, fontWeight:700, color: parseFloat(trader.total_pnl)>=0?'var(--green)':'var(--red)', textShadow: parseFloat(trader.total_pnl)>=0?'0 0 10px rgba(0,255,136,.4)':'0 0 10px rgba(255,34,85,.4)' }}>
                          {parseFloat(trader.total_pnl)>=0?'+':''} ${fmt(trader.total_pnl)}
                        </span>
                      </td>
                      <td style={{ padding:'16px 20px', textAlign:'right', fontFamily:"'Share Tech Mono',monospace", fontSize:12, color:'var(--gold)' }}>
                        {trader.best_trade ? '+$'+fmt(trader.best_trade) : '—'}
                      </td>
                      <td style={{ padding:'16px 20px', textAlign:'right', fontFamily:"'Share Tech Mono',monospace", fontSize:12, color:'rgba(224,232,255,.6)' }}>
                        {trader.total_trades || 0}
                      </td>
                      <td style={{ padding:'16px 20px', textAlign:'right', fontFamily:"'Share Tech Mono',monospace", fontSize:12, color:'var(--cyan)' }}>
                        {trader.live_count || 0}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
