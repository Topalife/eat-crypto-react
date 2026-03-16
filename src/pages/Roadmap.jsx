import { useTranslation } from 'react-i18next'
import Navbar from '../components/Navbar'

const PHASES = [
  {
    color: 'var(--green)', status: 'done', period: '✓ Live',
    titleRu: 'Phase 0 — Запущено', titleEn: 'Phase 0 — Launched',
    items: [
      { icon:'📒', nameRu:'Журнал сделок (Dashboard)', nameEn:'Trade Journal (Dashboard)', descRu:'CRUD сделок, LIVE позиции, P&L расчёт, калькулятор', descEn:'Trade CRUD, LIVE positions, P&L calculation, calculator', done:true },
      { icon:'🏆', nameRu:'Лидерборд', nameEn:'Leaderboard', descRu:'Рейтинг трейдеров комьюнити по P&L, Win Rate, лучшей сделке', descEn:'Community trader rankings by P&L, Win Rate, best trade', done:true },
      { icon:'🗺️', nameRu:'Roadmap', nameEn:'Roadmap', descRu:'Публичный план развития проекта с фазами и статусами', descEn:'Public project development plan with phases and statuses', done:true },
      { icon:'🌐', nameRu:'Мультиязычность RU/EN', nameEn:'RU/EN Multilanguage', descRu:'Автоопределение языка браузера, переключатель в навбаре', descEn:'Browser language auto-detection, navbar switcher', done:true },
    ]
  },
  {
    color: 'var(--cyan)', status: 'active', period: 'Q2 2026',
    titleRu: 'Phase 1 — В работе', titleEn: 'Phase 1 — In Progress',
    items: [
      { icon:'📊', nameRu:'Расширенная аналитика', nameEn:'Advanced Analytics', descRu:'Календарь сделок, серии побед/поражений, лучший/худший месяц', descEn:'Trade calendar, win/loss streaks, best/worst month', done:false },
      { icon:'⚡', nameRu:'Цены в реальном времени', nameEn:'Real-time Prices', descRu:'Интеграция DexScreener для автоматического обновления P&L по LIVE позициям', descEn:'DexScreener integration for automatic P&L updates on LIVE positions', done:false },
      { icon:'📱', nameRu:'Мобильная версия', nameEn:'Mobile Version', descRu:'Полностью адаптивный дизайн для телефонов и планшетов', descEn:'Fully responsive design for phones and tablets', done:false },
    ]
  },
  {
    color: 'var(--purple)', status: 'planned', period: 'Q3 2026',
    titleRu: 'Phase 2 — Аналитика', titleEn: 'Phase 2 — Analytics',
    items: [
      { icon:'🧠', nameRu:'Журнал эмоций', nameEn:'Emotion Journal', descRu:'Отмечай состояние до/после сделки, выявляй паттерны плохих решений', descEn:'Track state before/after trades, identify bad decision patterns', done:false },
      { icon:'📈', nameRu:'Анализ по нарративам', nameEn:'Narrative Analysis', descRu:'Статистика по нарративам из заметок: AI, meme, gaming и др.', descEn:'Statistics by narratives from notes: AI, meme, gaming, etc.', done:false },
      { icon:'🕐', nameRu:'Анализ по времени', nameEn:'Time-based Analysis', descRu:'В какое время суток и дни недели твои сделки работают лучше', descEn:'What time of day and days of week your trades perform best', done:false },
      { icon:'✅', nameRu:'Чеклист перед входом', nameEn:'Pre-entry Checklist', descRu:'Обязательные условия стратегии, галочки перед каждой сделкой', descEn:'Mandatory strategy conditions, checkboxes before each trade', done:false },
    ]
  },
  {
    color: 'var(--gold)', status: 'planned', period: 'Q4 2026',
    titleRu: 'Phase 3 — Инструменты', titleEn: 'Phase 3 — Tools',
    items: [
      { icon:'🔍', nameRu:'Анализ токена по контракту', nameEn:'Token Analysis by Contract', descRu:'Вставляешь адрес — получаешь: бандл %, топ холдеры, налог, соцсети', descEn:'Insert address — get: bundle %, top holders, tax, socials', done:false },
      { icon:'🎯', nameRu:'Калькулятор позиции', nameEn:'Position Calculator', descRu:'Сколько SOL ставить исходя из % депозита на риск', descEn:'How much SOL to stake based on % of deposit at risk', done:false },
      { icon:'👁️', nameRu:'Watchlist с алертами', nameEn:'Watchlist with Alerts', descRu:'Отслеживаешь MC токена, уведомление в Telegram при достижении цели', descEn:'Track token MC, Telegram notification when target is reached', done:false },
      { icon:'📥', nameRu:'Импорт сделок из кошелька', nameEn:'Wallet Trade Import', descRu:'Автоматический импорт через Solana wallet адрес', descEn:'Automatic import via Solana wallet address', done:false },
    ]
  },
  {
    color: 'var(--magenta)', status: 'longterm', period: '2027+',
    titleRu: 'Phase 4 — Комьюнити', titleEn: 'Phase 4 — Community',
    items: [
      { icon:'👤', nameRu:'Публичный профиль трейдера', nameEn:'Public Trader Profile', descRu:'Своя страница со статистикой, как визитка трейдера', descEn:'Personal page with statistics, like a trader\'s business card', done:false },
      { icon:'📡', nameRu:'Копи-трейдинг сигналы', nameEn:'Copy Trading Signals', descRu:'Открываешь LIVE сделку — подписчики видят сигнал в Telegram', descEn:'Open LIVE trade — subscribers see signal in Telegram', done:false },
      { icon:'🤖', nameRu:'Telegram бот', nameEn:'Telegram Bot', descRu:'Уведомления о сделках, алерты по кошелькам, команды из чата', descEn:'Trade notifications, wallet alerts, commands from chat', done:false },
      { icon:'🏆', nameRu:'Челленджи', nameEn:'Challenges', descRu:'Публичные челленджи с лидербордом — удвой депозит за месяц', descEn:'Public challenges with leaderboard — double your deposit in a month', done:false },
    ]
  },
]

const STATUS_COLORS = { done:'var(--green)', active:'var(--cyan)', planned:'var(--purple)', longterm:'var(--magenta)' }

export default function Roadmap() {
  const { t, i18n } = useTranslation()
  const isEn = i18n.language === 'en'

  const doneCount    = PHASES.flatMap(p=>p.items).filter(i=>i.done).length
  const activeCount  = PHASES.filter(p=>p.status==='active').flatMap(p=>p.items).length
  const plannedCount = PHASES.filter(p=>p.status!=='done'&&p.status!=='active').flatMap(p=>p.items).length

  return (
    <div style={{ minHeight:'100vh' }}>
      <div className="bg-layer"/>
      <Navbar/>

      <div style={{ position:'relative', zIndex:1, padding:'100px 48px 80px', maxWidth:1000, margin:'0 auto' }}>

        {/* Hero */}
        <div style={{ marginBottom:48 }}>
          <div style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:12, letterSpacing:4, color:'var(--cyan)', marginBottom:16, opacity:.9 }}>
            {t('rm_label')}
          </div>
          <h1 style={{ fontFamily:"'Orbitron',monospace", fontWeight:900, fontSize:'clamp(36px,5vw,60px)', letterSpacing:4, lineHeight:1.1, marginBottom:20 }}>
            ROAD<span style={{ color:'var(--cyan)', textShadow:'0 0 30px rgba(0,255,247,.4)' }}>MAP</span>
          </h1>
          <p style={{ fontSize:15, letterSpacing:2, color:'rgba(224,232,255,.8)', maxWidth:600, lineHeight:1.9 }}>
            {t('rm_sub')}
          </p>
        </div>

        {/* Stats */}
        <div style={{ display:'flex', gap:2, marginBottom:32 }}>
          {[
            [doneCount,    t('rm_done'),        'var(--green)'],
            [activeCount,  t('rm_in_progress'), 'var(--cyan)'],
            [plannedCount, t('rm_planned'),      'var(--purple)'],
            [PHASES.length, t('rm_phases'),      'var(--gold)'],
          ].map(([val,label,color],i) => (
            <div key={i} style={{ background:'var(--bg2)', border:'1px solid rgba(255,255,255,.05)', padding:'16px 24px', flex:1, textAlign:'center' }}>
              <div style={{ fontFamily:"'Orbitron',monospace", fontWeight:900, fontSize:28, color, marginBottom:6 }}>{val}</div>
              <div style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:9, letterSpacing:2, color:'var(--dim)', textTransform:'uppercase' }}>{label}</div>
            </div>
          ))}
        </div>

        {/* Legend */}
        <div style={{ display:'flex', gap:20, marginBottom:48, flexWrap:'wrap' }}>
          {[['done',t('rm_done')],['active',t('rm_in_progress')],['planned',t('rm_planned')],['longterm',t('rm_longterm')]].map(([key,label]) => (
            <div key={key} style={{ display:'flex', alignItems:'center', gap:8, fontFamily:"'Share Tech Mono',monospace", fontSize:13, color:'rgba(224,232,255,.75)' }}>
              <div style={{ width:10, height:10, borderRadius:'50%', background:STATUS_COLORS[key], boxShadow: key==='active'?`0 0 8px ${STATUS_COLORS[key]}`:'none' }}/>
              {label}
            </div>
          ))}
        </div>

        {/* Phases */}
        <div style={{ position:'relative' }}>
          <div style={{ position:'absolute', left:15, top:0, bottom:0, width:1, background:'linear-gradient(180deg,var(--cyan),var(--purple),var(--magenta))', opacity:.2 }}/>
          {PHASES.map((phase, pi) => (
            <div key={pi} style={{ marginBottom:56, paddingLeft:48, position:'relative' }}>
              {/* Timeline dot */}
              <div style={{ position:'absolute', left:8, top:4, width:16, height:16, borderRadius:'50%', background:phase.color, boxShadow:`0 0 12px ${phase.color}`, border:`2px solid ${phase.color}`, animation: phase.status==='active'?'pulseDot 2s ease-in-out infinite':'' }}/>

              {/* Phase header */}
              <div style={{ display:'flex', alignItems:'center', gap:16, marginBottom:20 }}>
                <h2 style={{ fontFamily:"'Orbitron',monospace", fontSize:16, fontWeight:700, letterSpacing:3, color:phase.color, textTransform:'uppercase' }}>
                  {isEn ? phase.titleEn : phase.titleRu}
                </h2>
                <span style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:11, letterSpacing:2, padding:'4px 12px', border:`1px solid ${phase.color}`, color:phase.color, opacity:.85, marginLeft:'auto' }}>
                  {phase.period}
                </span>
              </div>

              {/* Items grid */}
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))', gap:8 }}>
                {phase.items.map((item, ii) => (
                  <div key={ii} style={{ background:'var(--bg2)', border:`1px solid ${item.done ? 'rgba(0,255,136,.15)' : 'rgba(255,255,255,.05)'}`, padding:'18px 20px', position:'relative', transition:'all .3s' }}
                    onMouseOver={e=>e.currentTarget.style.borderColor=phase.color.replace('var(','').replace(')','').trim()+' .25'}
                    onMouseOut={e=>e.currentTarget.style.borderColor=item.done?'rgba(0,255,136,.15)':'rgba(255,255,255,.05)'}>
                    {item.done && (
                      <div style={{ position:'absolute', top:12, right:12, fontFamily:"'Share Tech Mono',monospace", fontSize:9, letterSpacing:1, padding:'2px 8px', border:'1px solid rgba(0,255,136,.3)', color:'var(--green)', background:'rgba(0,255,136,.07)' }}>✓ DONE</div>
                    )}
                    <div style={{ display:'flex', alignItems:'flex-start', gap:12, marginBottom:8 }}>
                      <span style={{ fontSize:20, flexShrink:0, lineHeight:1 }}>{item.icon}</span>
                      <span style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:13, letterSpacing:2, color: item.done ? 'var(--green)' : 'var(--text)', textTransform:'uppercase', lineHeight:1.4 }}>
                        {isEn ? item.nameEn : item.nameRu}
                      </span>
                    </div>
                    <p style={{ fontSize:12, letterSpacing:1, color:'rgba(224,232,255,.7)', lineHeight:1.8, marginLeft:32 }}>
                      {isEn ? item.descEn : item.descRu}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

      </div>

      <style>{`@keyframes pulseDot{0%,100%{box-shadow:0 0 6px var(--cyan);}50%{box-shadow:0 0 20px var(--cyan),0 0 40px var(--cyan);}}`}</style>
    </div>
  )
}
