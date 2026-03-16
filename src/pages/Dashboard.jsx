import { useEffect, useState, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

const fmt = (n) => {
  if (n === null || n === undefined || isNaN(n)) return '—'
  const abs = Math.abs(n)
  if (abs >= 1000000) return (n / 1000000).toFixed(2) + 'M'
  if (abs >= 1000)    return (n / 1000).toFixed(1) + 'K'
  return Number(n).toLocaleString()
}

const today = () => new Date().toISOString().split('T')[0]

const EMPTY_FORM = {
  coin: '', date: today(), contract: '',
  mc_entry: '', mc_exit: '', pos_sol: '2',
  status: 'auto', notes: '', is_live: false,
}

export default function Dashboard() {
  const { t, i18n } = useTranslation()
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const [tab, setTab]           = useState('add')
  const [trades, setTrades]     = useState([])
  const [form, setForm]         = useState(EMPTY_FORM)
  const [editId, setEditId]     = useState(null)
  const [solPrice, setSolPrice] = useState(87.35)
  const [status, setStatus]     = useState({ text: '', color: 'var(--dim)' })
  const [loading, setLoading]   = useState(false)
  const [notes, setNotes]       = useState([])
  const [noteText, setNoteText] = useState('')
  const [watchlist, setWatchlist] = useState([])
  const [wlForm, setWlForm]     = useState({ coin:'', mc_target:'', reason:'' })
  const [goals, setGoals]       = useState([])
  const [goalForm, setGoalForm] = useState({ name:'', amount_usd:'' })
  const [syncing, setSyncing]   = useState(false)

  const username = user?.user_metadata?.username || user?.email?.split('@')[0] || 'trader'
  const isEn = i18n.language === 'en'

  const setSync = (text, color = 'var(--green)') => setStatus({ text, color })

  useEffect(() => {
    fetch('https://api.coingecko.com/api/v3/simple/price?ids=solana&vs_currencies=usd')
      .then(r => r.json())
      .then(d => { if (d?.solana?.usd) setSolPrice(d.solana.usd) })
      .catch(() => {})
  }, [])

  const loadTrades = useCallback(async () => {
    setSyncing(true)
    try {
      const { data, error } = await supabase
        .from('trades').select('*').eq('user_id', user.id).order('num', { ascending: false })
      if (error) throw error
      setTrades(data || [])
      const time = new Date().toLocaleTimeString(isEn ? 'en-US' : 'ru-RU', { hour:'2-digit', minute:'2-digit' })
      setSync(`✅ ${t('db_synced')} · ${time}`)
    } catch (e) {
      setSync('⚠️ ' + e.message, 'var(--red)')
    } finally { setSyncing(false) }
  }, [user, isEn, t])

  const loadNotes     = useCallback(async () => { const { data } = await supabase.from('notes').select('*').eq('user_id', user.id).order('created_at', { ascending: false }); setNotes(data || []) }, [user])
  const loadWatchlist = useCallback(async () => { const { data } = await supabase.from('watchlist').select('*').eq('user_id', user.id).order('created_at', { ascending: false }); setWatchlist(data || []) }, [user])
  const loadGoals     = useCallback(async () => { const { data } = await supabase.from('goals').select('*').eq('user_id', user.id).order('created_at', { ascending: false }); setGoals(data || []) }, [user])

  useEffect(() => {
    if (!user) return
    loadTrades(); loadNotes(); loadWatchlist(); loadGoals()
    const interval = setInterval(loadTrades, 60000)
    return () => clearInterval(interval)
  }, [user])

  const calcPnl = () => {
    const entry = parseFloat(form.mc_entry), exit = parseFloat(form.mc_exit), pos = parseFloat(form.pos_sol)
    if (!entry || !pos) return { pnlUsd: null, pnlPct: null, posUsd: null, mult: null }
    const posUsd = pos * solPrice
    if (!exit) return { pnlUsd: null, pnlPct: null, posUsd, mult: null }
    const mult = exit / entry
    return { pnlUsd: posUsd * mult - posUsd, pnlPct: (mult - 1) * 100, posUsd, mult }
  }
  const { pnlUsd, pnlPct, posUsd, mult } = calcPnl()

  const saveTrade = async () => {
    if (!form.coin) return setSync('// введи монету', 'var(--red)')
    setLoading(true)
    try {
      const entry = parseFloat(form.mc_entry)||0, exit = parseFloat(form.mc_exit)||0, pos = parseFloat(form.pos_sol)||0
      const posUsd = pos * solPrice, m = entry && exit ? exit/entry : 0
      const calcPnlUsd = entry && exit ? posUsd*m - posUsd : 0
      const calcPnlPct = entry && exit ? (m-1)*100 : 0
      let finalStatus = form.is_live ? 'LIVE' : form.status === 'auto' ? (calcPnlUsd >= 0 ? 'WIN' : 'LOSS') : form.status
      const payload = { user_id:user.id, coin:form.coin.toUpperCase(), date:form.date, contract:form.contract, mc_entry:entry, mc_exit:exit, pos_sol:pos, pos_usd:posUsd, pnl_usd:finalStatus==='LIVE'?0:calcPnlUsd, pnl_pct:finalStatus==='LIVE'?0:calcPnlPct, status:finalStatus, notes:form.notes }
      if (editId) {
        const { error } = await supabase.from('trades').update(payload).eq('id', editId)
        if (error) throw error
      } else {
        const maxNum = trades.length ? Math.max(...trades.map(t => t.num||0)) : 0
        const { error } = await supabase.from('trades').insert({ ...payload, num: maxNum+1 })
        if (error) throw error
      }
      setForm(EMPTY_FORM); setEditId(null); await loadTrades(); setTab('list')
    } catch (e) { setSync('// '+e.message,'var(--red)') }
    finally { setLoading(false) }
  }

  const deleteTrade = async (id) => { if (!confirm(isEn?'Delete trade?':'Удалить сделку?')) return; await supabase.from('trades').delete().eq('id',id); loadTrades() }
  const editTrade = (trade) => { setForm({ coin:trade.coin, date:trade.date, contract:trade.contract||'', mc_entry:trade.mc_entry||'', mc_exit:trade.mc_exit||'', pos_sol:trade.pos_sol||'2', status:trade.status, notes:trade.notes||'', is_live:trade.status==='LIVE' }); setEditId(trade.id); setTab('add') }
  const saveNote = async () => { if (!noteText.trim()) return; await supabase.from('notes').insert({ user_id:user.id, text:noteText.trim() }); setNoteText(''); loadNotes() }
  const deleteNote = async (id) => { await supabase.from('notes').delete().eq('id',id); loadNotes() }
  const saveWatchlist = async () => { if (!wlForm.coin) return; await supabase.from('watchlist').insert({ user_id:user.id, ...wlForm }); setWlForm({ coin:'',mc_target:'',reason:'' }); loadWatchlist() }
  const deleteWatchlist = async (id) => { await supabase.from('watchlist').delete().eq('id',id); loadWatchlist() }
  const saveGoal = async () => { if (!goalForm.name||!goalForm.amount_usd) return; await supabase.from('goals').insert({ user_id:user.id, ...goalForm }); setGoalForm({ name:'',amount_usd:'' }); loadGoals() }
  const deleteGoal = async (id) => { await supabase.from('goals').delete().eq('id',id); loadGoals() }

  const totalPnl = trades.filter(t=>t.status!=='LIVE').reduce((s,t)=>s+(t.pnl_usd||0),0)

  const inp = { width:'100%', background:'rgba(0,0,0,.4)', border:'1px solid rgba(255,255,255,.08)', color:'var(--text)', fontFamily:"'Share Tech Mono',monospace", fontSize:13, padding:'10px 14px', outline:'none', transition:'border-color .2s', boxSizing:'border-box' }
  const lbl = { fontFamily:"'Share Tech Mono',monospace", fontSize:9, letterSpacing:3, color:'var(--dim)', textTransform:'uppercase', marginBottom:6, display:'block' }
  const tabStyle = (active) => ({ fontFamily:"'Share Tech Mono',monospace", fontSize:10, letterSpacing:2, padding:'12px 20px', cursor:'pointer', background:'transparent', border:'none', borderBottom: active ? '2px solid var(--cyan)' : '2px solid transparent', color: active ? 'var(--cyan)' : 'var(--dim)', textTransform:'uppercase', transition:'all .2s' })
  const saveBtn = { background:'transparent', border:'1px solid var(--cyan)', color:'var(--cyan)', fontFamily:"'Share Tech Mono',monospace", fontSize:11, letterSpacing:3, padding:'14px', cursor:'pointer', textTransform:'uppercase', transition:'all .3s' }

  return (
    <div style={{ minHeight:'100vh', background:'var(--bg)' }}>
      <div className="bg-layer" />
      <nav style={{ position:'fixed', top:0, left:0, right:0, zIndex:100, padding:'14px 32px', display:'flex', alignItems:'center', justifyContent:'space-between', background:'rgba(5,5,16,.92)', backdropFilter:'blur(20px)', borderBottom:'1px solid rgba(0,255,247,.1)' }}>
        <Link to="/" style={{ fontFamily:"'Orbitron',monospace", fontWeight:900, fontSize:24, letterSpacing:4, textDecoration:'none' }}>
          <span style={{ color:'var(--cyan)', textShadow:'0 0 20px var(--cyan)' }}>EAT</span><span style={{ color:'var(--magenta)' }}>CRYPTO</span>
        </Link>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          <div style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:10, color:status.color, letterSpacing:1 }}>{status.text}</div>
          <Link to="/leaderboard" style={{ padding:'8px 16px', border:'1px solid rgba(255,215,0,.4)', color:'var(--gold)', background:'rgba(255,215,0,.05)', textDecoration:'none', fontFamily:"'Share Tech Mono',monospace", fontSize:10, letterSpacing:2, textTransform:'uppercase' }}>🏆 {isEn?'LEADERBOARD':'ЛИДЕРБОРД'}</Link>
          <Link to="/roadmap"     style={{ padding:'8px 16px', border:'1px solid rgba(157,0,255,.4)', color:'var(--purple)', background:'rgba(157,0,255,.05)', textDecoration:'none', fontFamily:"'Share Tech Mono',monospace", fontSize:10, letterSpacing:2, textTransform:'uppercase' }}>◈ ROADMAP</Link>
          <span className="nav-nick">{username.toUpperCase()}</span>
          <button onClick={async()=>{await signOut();navigate('/')}} style={{ padding:'8px 14px', background:'transparent', border:'1px solid rgba(255,255,255,.2)', color:'rgba(224,232,255,.6)', fontFamily:"'Share Tech Mono',monospace", fontSize:10, letterSpacing:1, cursor:'pointer', textTransform:'uppercase' }}
            onMouseOver={e=>{e.target.style.borderColor='var(--red)';e.target.style.color='var(--red)'}}
            onMouseOut={e=>{e.target.style.borderColor='rgba(255,255,255,.2)';e.target.style.color='rgba(224,232,255,.6)'}}>
            {isEn?'SIGN OUT':'ВЫЙТИ'}
          </button>
        </div>
      </nav>

      <div style={{ paddingTop:80, position:'relative', zIndex:1 }}>
        <div style={{ padding:'40px 48px 0', borderBottom:'1px solid rgba(255,255,255,.04)' }}>
          <h1 style={{ fontFamily:"'Orbitron',monospace", fontWeight:900, fontSize:'clamp(18px,2.5vw,28px)', letterSpacing:4, color:'var(--text)', marginBottom:8 }}>{t('db_title')}</h1>
          <div style={{ display:'flex', gap:4, marginTop:24 }}>
            {[['add',t('db_tab_new')],['list',t('db_tab_all')],['notes',t('db_tab_notes')],['watchlist','WATCHLIST'],['goals',t('db_tab_goals')]].map(([key,label])=>(
              <button key={key} style={tabStyle(tab===key)} onClick={()=>setTab(key)}>{label}</button>
            ))}
          </div>
        </div>

        <div style={{ padding:'12px 48px', background:'rgba(0,255,247,.02)', borderBottom:'1px solid rgba(0,255,247,.06)', display:'flex', alignItems:'center', gap:16 }}>
          <span style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:10, color:'var(--dim)', letterSpacing:2 }}>{isEn?'SOL PRICE / $':'ЦЕНА SOL / $'}</span>
          <input type="number" value={solPrice} onChange={e=>setSolPrice(parseFloat(e.target.value))} style={{ ...inp, width:100, padding:'6px 10px' }} />
          <span style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:10, color:'var(--dim)' }}>{isEn?'· used for USD P&L calc':'· для расчёта P&L в USD'}</span>
        </div>

        <div style={{ padding:'32px 48px' }}>

          {tab==='add' && (
            <div style={{ maxWidth:900, background:'var(--bg2)', border:'1px solid rgba(255,255,255,.06)', padding:32 }}>
              <div style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:11, letterSpacing:3, color:'var(--cyan)', marginBottom:24, textTransform:'uppercase' }}>
                {editId ? (isEn?'// EDIT TRADE':'// РЕДАКТИРОВАТЬ СДЕЛКУ') : t('db_new_title')}
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:16 }}>
                <div><label style={lbl}>{t('db_coin')}</label><input style={inp} placeholder="PEPE" value={form.coin} onChange={e=>setForm(f=>({...f,coin:e.target.value}))} onFocus={e=>e.target.style.borderColor='rgba(0,255,247,.4)'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,.08)'}/></div>
                <div><label style={lbl}>{t('db_date')}</label><input style={inp} type="date" value={form.date} onChange={e=>setForm(f=>({...f,date:e.target.value}))} onFocus={e=>e.target.style.borderColor='rgba(0,255,247,.4)'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,.08)'}/></div>
              </div>
              <div style={{ marginBottom:16 }}>
                <button onClick={()=>setForm(f=>({...f,is_live:!f.is_live}))} style={{ width:'100%', display:'flex', alignItems:'center', gap:12, background:form.is_live?'rgba(0,255,247,.06)':'rgba(0,0,0,.3)', border:`1px solid ${form.is_live?'rgba(0,255,247,.4)':'rgba(255,255,255,.08)'}`, padding:'12px 18px', cursor:'pointer', transition:'all .3s' }}>
                  <span style={{ width:9,height:9,borderRadius:'50%',background:form.is_live?'var(--cyan)':'var(--dim)',boxShadow:form.is_live?'0 0 8px var(--cyan)':'none',flexShrink:0 }}/>
                  <span style={{ fontFamily:"'Share Tech Mono',monospace",fontSize:11,letterSpacing:2,color:form.is_live?'var(--cyan)':'var(--dim)',textTransform:'uppercase' }}>{isEn?'LIVE trade (position open)':'LIVE сделка (позиция открыта)'}</span>
                  <span style={{ marginLeft:'auto',fontFamily:"'Share Tech Mono',monospace",fontSize:10,color:'var(--dim)' }}>{form.is_live?'▼':'▶'}</span>
                </button>
              </div>
              <div style={{ marginBottom:16 }}>
                <label style={lbl}>{t('db_contract')} <span style={{ color:'var(--dim)',fontSize:8,marginLeft:8 }}>{t('db_contract_opt')}</span></label>
                <input style={inp} placeholder="HRaegEhR1qD12ELx566...pump" value={form.contract} onChange={e=>setForm(f=>({...f,contract:e.target.value}))} onFocus={e=>e.target.style.borderColor='rgba(0,255,247,.4)'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,.08)'}/>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr 1fr', gap:16, marginBottom:16 }}>
                <div><label style={lbl}>{t('db_mc_entry')}</label><input style={inp} type="number" placeholder="420000" value={form.mc_entry} onChange={e=>setForm(f=>({...f,mc_entry:e.target.value}))} onFocus={e=>e.target.style.borderColor='rgba(0,255,247,.4)'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,.08)'}/>
                </div>
                <div><label style={lbl}>{t('db_mc_exit')}</label><input style={{...inp,opacity:form.is_live?.4:1}} type="number" placeholder="1260000" value={form.mc_exit} disabled={form.is_live} onChange={e=>setForm(f=>({...f,mc_exit:e.target.value}))} onFocus={e=>e.target.style.borderColor='rgba(0,255,247,.4)'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,.08)'}/>
                </div>
                <div><label style={lbl}>{t('db_position')}</label><input style={inp} type="number" placeholder="2.0" value={form.pos_sol} onChange={e=>setForm(f=>({...f,pos_sol:e.target.value}))} onFocus={e=>e.target.style.borderColor='rgba(0,255,247,.4)'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,.08)'}/>
                </div>
                <div><label style={lbl}>{t('db_status')}</label>
                  <select style={{...inp,cursor:'pointer'}} value={form.status} disabled={form.is_live} onChange={e=>setForm(f=>({...f,status:e.target.value}))}>
                    <option value="auto">{isEn?'Auto (by P&L)':'Авто (по P&L)'}</option>
                    <option value="WIN">WIN</option>
                    <option value="LOSS">LOSS</option>
                  </select>
                </div>
              </div>
              {(pnlUsd!==null||posUsd) && (
                <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:2, marginBottom:16, background:'rgba(0,0,0,.3)', border:'1px solid rgba(255,255,255,.04)' }}>
                  {[['P&L ($)',pnlUsd!==null?(pnlUsd>=0?'+$':'-$')+Math.abs(pnlUsd).toFixed(0):'—',pnlUsd>0?'var(--green)':pnlUsd<0?'var(--red)':'var(--dim)'],['P&L (%)',pnlPct!==null?(pnlPct>=0?'+':'')+pnlPct.toFixed(1)+'%':'—',pnlPct>0?'var(--green)':pnlPct<0?'var(--red)':'var(--dim)'],[isEn?'Position ($)':'Позиция ($)',posUsd?'$'+posUsd.toFixed(0):'—','var(--text)'],[isEn?'Multiplier':'Мультипликатор',mult?'x'+mult.toFixed(2):'—',mult>1?'var(--green)':mult<1?'var(--red)':'var(--dim)']].map(([label,val,color])=>(
                    <div key={label} style={{ padding:16,textAlign:'center' }}>
                      <div style={{ fontFamily:"'Share Tech Mono',monospace",fontSize:9,color:'var(--dim)',letterSpacing:2,marginBottom:6,textTransform:'uppercase' }}>{label}</div>
                      <div style={{ fontFamily:"'Orbitron',monospace",fontWeight:700,fontSize:18,color }}>{val}</div>
                    </div>
                  ))}
                </div>
              )}
              <div style={{ marginBottom:16 }}>
                <label style={lbl}>{t('db_notes')}</label>
                <textarea style={{...inp,minHeight:80,resize:'vertical'}} placeholder={t('db_notes_ph')} value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))} onFocus={e=>e.target.style.borderColor='rgba(0,255,247,.4)'} onBlur={e=>e.target.style.borderColor='rgba(255,255,255,.08)'}/>
              </div>
              <div style={{ display:'flex', gap:12 }}>
                <button style={{...saveBtn,flex:1}} onClick={saveTrade} onMouseOver={e=>{e.currentTarget.style.background='var(--cyan)';e.currentTarget.style.color='#000'}} onMouseOut={e=>{e.currentTarget.style.background='transparent';e.currentTarget.style.color='var(--cyan)'}}>
                  {loading?'...':t('db_save')}
                </button>
                {editId && <button style={{...saveBtn,padding:'14px 24px',borderColor:'rgba(255,255,255,.2)',color:'var(--dim)'}} onClick={()=>{setForm(EMPTY_FORM);setEditId(null)}}>{isEn?'CANCEL':'ОТМЕНА'}</button>}
              </div>
            </div>
          )}

          {tab==='list' && (
            <div>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
                <div style={{ fontFamily:"'Share Tech Mono',monospace",fontSize:10,color:'var(--dim)',letterSpacing:2 }}>
                  {trades.length} {isEn?'trades':'сделок'} · Total P&L: <span style={{ color:totalPnl>=0?'var(--green)':'var(--red)' }}>{totalPnl>=0?'+':''}${totalPnl.toFixed(0)}</span>
                </div>
                <button style={{...saveBtn,padding:'8px 20px',fontSize:10}} onClick={()=>{setForm(EMPTY_FORM);setEditId(null);setTab('add')}}>{t('db_tab_new')}</button>
              </div>
              <div style={{ overflowX:'auto' }}>
                <table style={{ width:'100%', borderCollapse:'collapse', minWidth:700 }}>
                  <thead><tr>{['#','ДАТА','МОНЕТА','MC ВХОД','MC ВЫХОД','SOL','P&L','СТАТУС',''].map((h,i)=>(
                    <th key={i} style={{ fontFamily:"'Share Tech Mono',monospace",fontSize:9,letterSpacing:2,color:'var(--dim)',padding:'12px 16px',textAlign:'left',background:'rgba(0,0,0,.3)',borderBottom:'1px solid rgba(255,255,255,.04)',textTransform:'uppercase' }}>{h}</th>
                  ))}</tr></thead>
                  <tbody>
                    {trades.length===0 ? <tr><td colSpan={9} style={{ textAlign:'center',padding:32,fontFamily:"'Share Tech Mono',monospace",color:'var(--dim)' }}>// {isEn?'no trades yet':'нет сделок'}</td></tr>
                    : trades.map(trade=>(
                      <tr key={trade.id} style={{ borderBottom:'1px solid rgba(255,255,255,.04)' }}>
                        <td style={{ padding:'12px 16px',fontFamily:"'Share Tech Mono',monospace",fontSize:11,color:'var(--dim)' }}>#{trade.num}</td>
                        <td style={{ padding:'12px 16px',fontFamily:"'Share Tech Mono',monospace",fontSize:11,color:'var(--dim)' }}>{trade.date}</td>
                        <td style={{ padding:'12px 16px',fontFamily:"'Orbitron',monospace",fontSize:11,fontWeight:700,color:'var(--text)' }}>{trade.coin}</td>
                        <td style={{ padding:'12px 16px',fontFamily:"'Share Tech Mono',monospace",fontSize:11,color:'rgba(224,232,255,.6)' }}>${fmt(trade.mc_entry)}</td>
                        <td style={{ padding:'12px 16px',fontFamily:"'Share Tech Mono',monospace",fontSize:11,color:'rgba(224,232,255,.6)' }}>{trade.mc_exit?'$'+fmt(trade.mc_exit):'—'}</td>
                        <td style={{ padding:'12px 16px',fontFamily:"'Share Tech Mono',monospace",fontSize:11,color:'rgba(224,232,255,.6)' }}>{trade.pos_sol}</td>
                        <td style={{ padding:'12px 16px' }}><span style={{ fontFamily:"'Share Tech Mono',monospace",fontSize:12,fontWeight:700,color:trade.pnl_usd>=0?'var(--green)':'var(--red)' }}>{trade.pnl_usd?(trade.pnl_usd>=0?'+':'')+('$'+Math.abs(trade.pnl_usd).toFixed(0)):'—'}</span></td>
                        <td style={{ padding:'12px 16px' }}><span style={{ fontFamily:"'Share Tech Mono',monospace",fontSize:9,letterSpacing:2,padding:'4px 10px',border:'1px solid',color:trade.status==='WIN'?'var(--green)':trade.status==='LOSS'?'var(--red)':'var(--cyan)',borderColor:trade.status==='WIN'?'rgba(0,255,136,.3)':trade.status==='LOSS'?'rgba(255,34,85,.3)':'rgba(0,255,247,.3)' }}>{trade.status}</span></td>
                        <td style={{ padding:'12px 16px',display:'flex',gap:8 }}>
                          <button onClick={()=>editTrade(trade)} style={{ background:'transparent',border:'1px solid rgba(0,255,247,.2)',color:'var(--cyan)',fontFamily:"'Share Tech Mono',monospace",fontSize:9,padding:'4px 10px',cursor:'pointer' }}>✏️</button>
                          <button onClick={()=>deleteTrade(trade.id)} style={{ background:'transparent',border:'1px solid rgba(255,34,85,.2)',color:'var(--red)',fontFamily:"'Share Tech Mono',monospace",fontSize:9,padding:'4px 10px',cursor:'pointer' }}>✕</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab==='notes' && (
            <div style={{ maxWidth:700 }}>
              <div style={{ fontFamily:"'Share Tech Mono',monospace",fontSize:11,color:'var(--cyan)',letterSpacing:3,marginBottom:20,textTransform:'uppercase' }}>// {isEn?'QUICK NOTES':'БЫСТРЫЕ ЗАМЕТКИ'}</div>
              <div style={{ display:'flex',gap:12,marginBottom:24 }}>
                <textarea style={{...inp,flex:1,minHeight:80,resize:'vertical'}} placeholder={isEn?'Write a note...':'Напиши заметку...'} value={noteText} onChange={e=>setNoteText(e.target.value)}/>
                <button style={{...saveBtn,padding:'0 24px',alignSelf:'stretch'}} onClick={saveNote}>+</button>
              </div>
              <div style={{ display:'flex',flexDirection:'column',gap:8 }}>
                {notes.map(n=>(
                  <div key={n.id} style={{ background:'var(--bg2)',border:'1px solid rgba(255,255,255,.05)',borderLeft:'2px solid rgba(0,255,247,.3)',padding:'16px 20px',display:'flex',justifyContent:'space-between',alignItems:'flex-start',gap:16 }}>
                    <p style={{ fontSize:14,color:'rgba(224,232,255,.7)',lineHeight:1.7,flex:1 }}>{n.text}</p>
                    <button onClick={()=>deleteNote(n.id)} style={{ background:'transparent',border:'none',color:'var(--dim)',cursor:'pointer',fontSize:16 }}>✕</button>
                  </div>
                ))}
                {notes.length===0 && <div style={{ fontFamily:"'Share Tech Mono',monospace",color:'var(--dim)',fontSize:11 }}>// {isEn?'no notes':'нет заметок'}</div>}
              </div>
            </div>
          )}

          {tab==='watchlist' && (
            <div style={{ maxWidth:800 }}>
              <div style={{ fontFamily:"'Share Tech Mono',monospace",fontSize:11,color:'var(--cyan)',letterSpacing:3,marginBottom:20,textTransform:'uppercase' }}>// WATCHLIST</div>
              <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr 2fr auto',gap:12,marginBottom:24,alignItems:'end' }}>
                <div><label style={lbl}>{isEn?'COIN':'МОНЕТА'}</label><input style={inp} placeholder="PEPE" value={wlForm.coin} onChange={e=>setWlForm(f=>({...f,coin:e.target.value}))}/></div>
                <div><label style={lbl}>{isEn?'MC TARGET ($)':'ЦЕЛЬ MC ($)'}</label><input style={inp} type="number" placeholder="1000000" value={wlForm.mc_target} onChange={e=>setWlForm(f=>({...f,mc_target:e.target.value}))}/></div>
                <div><label style={lbl}>{isEn?'REASON':'ПРИЧИНА'}</label><input style={inp} placeholder={isEn?'Why watching...':'Почему слежу...'} value={wlForm.reason} onChange={e=>setWlForm(f=>({...f,reason:e.target.value}))}/></div>
                <button style={{...saveBtn,padding:'10px 20px'}} onClick={saveWatchlist}>+</button>
              </div>
              <div style={{ display:'flex',flexDirection:'column',gap:2 }}>
                {watchlist.map(w=>(
                  <div key={w.id} style={{ background:'var(--bg2)',border:'1px solid rgba(255,255,255,.05)',padding:'14px 20px',display:'flex',alignItems:'center',gap:16 }}>
                    <span style={{ fontFamily:"'Orbitron',monospace",fontSize:12,fontWeight:700,color:'var(--cyan)',minWidth:80 }}>{w.coin}</span>
                    {w.mc_target?<span style={{ fontFamily:"'Share Tech Mono',monospace",fontSize:11,color:'var(--gold)' }}>${fmt(w.mc_target)}</span>:null}
                    <span style={{ fontSize:13,color:'rgba(224,232,255,.6)',flex:1 }}>{w.reason}</span>
                    <button onClick={()=>deleteWatchlist(w.id)} style={{ background:'transparent',border:'none',color:'var(--dim)',cursor:'pointer',fontSize:16 }}>✕</button>
                  </div>
                ))}
                {watchlist.length===0 && <div style={{ fontFamily:"'Share Tech Mono',monospace",color:'var(--dim)',fontSize:11 }}>// {isEn?'watchlist is empty':'watchlist пуст'}</div>}
              </div>
            </div>
          )}

          {tab==='goals' && (
            <div style={{ maxWidth:600 }}>
              <div style={{ fontFamily:"'Share Tech Mono',monospace",fontSize:11,color:'var(--cyan)',letterSpacing:3,marginBottom:20,textTransform:'uppercase' }}>// {isEn?'DEPOSIT GOALS':'ЦЕЛИ ПО ДЕПОЗИТУ'}</div>
              <div style={{ display:'grid',gridTemplateColumns:'2fr 1fr auto',gap:12,marginBottom:24,alignItems:'end' }}>
                <div><label style={lbl}>{isEn?'GOAL NAME':'НАЗВАНИЕ'}</label><input style={inp} placeholder={isEn?'First $10K':'Первые $10K'} value={goalForm.name} onChange={e=>setGoalForm(f=>({...f,name:e.target.value}))}/></div>
                <div><label style={lbl}>{isEn?'AMOUNT ($)':'СУММА ($)'}</label><input style={inp} type="number" placeholder="10000" value={goalForm.amount_usd} onChange={e=>setGoalForm(f=>({...f,amount_usd:e.target.value}))}/></div>
                <button style={{...saveBtn,padding:'10px 20px'}} onClick={saveGoal}>+</button>
              </div>
              <div style={{ display:'flex',flexDirection:'column',gap:8 }}>
                {goals.map(g=>{
                  const progress = Math.min((totalPnl/g.amount_usd)*100,100)
                  return (
                    <div key={g.id} style={{ background:'var(--bg2)',border:'1px solid rgba(255,255,255,.05)',padding:'20px 24px' }}>
                      <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12 }}>
                        <span style={{ fontFamily:"'Share Tech Mono',monospace",fontSize:12,letterSpacing:2,color:'var(--text)',textTransform:'uppercase' }}>{g.name}</span>
                        <div style={{ display:'flex',alignItems:'center',gap:12 }}>
                          <span style={{ fontFamily:"'Orbitron',monospace",fontSize:14,fontWeight:700,color:'var(--gold)' }}>${fmt(g.amount_usd)}</span>
                          <button onClick={()=>deleteGoal(g.id)} style={{ background:'transparent',border:'none',color:'var(--dim)',cursor:'pointer',fontSize:16 }}>✕</button>
                        </div>
                      </div>
                      <div style={{ height:6,background:'rgba(255,255,255,.06)',borderRadius:3,overflow:'hidden' }}>
                        <div style={{ height:'100%',width:progress+'%',background:progress>=100?'var(--green)':'linear-gradient(90deg,var(--cyan),var(--purple))',transition:'width .6s ease' }}/>
                      </div>
                      <div style={{ fontFamily:"'Share Tech Mono',monospace",fontSize:10,color:'var(--dim)',marginTop:8,display:'flex',justifyContent:'space-between' }}>
                        <span>${totalPnl.toFixed(0)} / ${fmt(g.amount_usd)}</span>
                        <span style={{ color:progress>=100?'var(--green)':'var(--cyan)' }}>{progress.toFixed(1)}%</span>
                      </div>
                    </div>
                  )
                })}
                {goals.length===0 && <div style={{ fontFamily:"'Share Tech Mono',monospace",color:'var(--dim)',fontSize:11 }}>// {isEn?'no goals set':'нет целей'}</div>}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}
