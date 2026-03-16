import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

const resources = {
  ru: {
    translation: {
      // NAV
      nav_stats:        'Статистика',
      nav_strategies:   'Стратегии',
      nav_rules:        'Правила',
      nav_roadmap:      '◈ ROADMAP',
      nav_leaderboard:  '🏆 ЛИДЕРБОРД',
      nav_game:         '⚔ CRYPTO WARS',
      nav_journal:      '⚡ ЖУРНАЛ',
      nav_login:        '⚡ Войти',
      nav_logout:       'ВЫЙТИ',
      nav_main:         '← ГЛАВНАЯ',

      // AUTH
      auth_login_title:   'ВХОД',
      auth_login_sub:     '// доступ к личному журналу',
      auth_reg_title:     'РЕГИСТРАЦИЯ',
      auth_reg_sub:       '// создать аккаунт',
      auth_reset_title:   'СБРОС ПАРОЛЯ',
      auth_reset_sub:     '// введи email — пришлём ссылку',
      auth_newpw_title:   'НОВЫЙ ПАРОЛЬ',
      auth_newpw_sub:     '// введи и подтверди новый пароль',
      auth_email:         'EMAIL',
      auth_password:      'ПАРОЛЬ',
      auth_confirm_pw:    'ПОДТВЕРДИТЬ ПАРОЛЬ',
      auth_username:      'ИМЯ (никнейм)',
      auth_btn_login:     'ВОЙТИ',
      auth_btn_register:  'СОЗДАТЬ АККАУНТ',
      auth_btn_reset:     'ОТПРАВИТЬ ССЫЛКУ',
      auth_btn_savepw:    'СОХРАНИТЬ ПАРОЛЬ',
      auth_no_account:    'Нет аккаунта?',
      auth_register_link: 'Зарегистрироваться',
      auth_has_account:   'Уже есть аккаунт?',
      auth_login_link:    'Войти',
      auth_back_login:    '← Назад ко входу',
      auth_forgot:        '🔑 СБРОС ПАРОЛЯ',
      auth_err_fill:      '// заполни все поля',
      auth_err_email:     '// введи email',
      auth_err_minpw:     '// минимум 6 символов',
      auth_err_pwmatch:   '// пароли не совпадают',
      auth_err_nick:      '// придумай никнейм',
      auth_ok_sent:       '// письмо отправлено — проверь почту',
      auth_ok_changed:    '// пароль изменён — входишь...',
      auth_ok_confirm:    '// проверь email для подтверждения',

      // HOME
      hero_badge:   'Мем-трейдинг на Solana',
      hero_sub:     '<strong>Реальные сделки</strong> на Solana без фильтров.<br/>Аналитика мем-коинов, <em>защита от бандлов</em><br/>и стратегии которые работают — <strong>не теория</strong>.',
      hero_btn1:    '⚡ Войти в Telegram',
      hero_btn2:    'Смотреть сделки →',

      // STATS
      stats_best:    'Лучшая сделка',
      stats_worst:   'Худшая сделка',
      stats_avg:     'Avg P&L / сделка',
      stats_winrate: 'Винрейт',
      stats_total:   'Всего сделок',
      stats_pnl:     'Total P&L',

      // TRADES
      trades_title:  'Все сделки',
      trades_search: 'Поиск монеты...',
      trades_all:    'Все',
      trades_wins:   'Победы',
      trades_losses: 'Потери',

      // DASHBOARD
      db_title:         'УПРАВЛЕНИЕ СДЕЛКАМИ',
      db_tab_new:       '+ НОВАЯ СДЕЛКА',
      db_tab_all:       'ВСЕ СДЕЛКИ',
      db_tab_notes:     'ЗАМЕТКИ',
      db_tab_watchlist: 'WATCHLIST',
      db_tab_goals:     'ЦЕЛИ',
      db_new_title:     'НОВАЯ СДЕЛКА',
      db_coin:          'МОНЕТА',
      db_date:          'ДАТА',
      db_contract:      'CONTRACT ADDRESS (SOLANA)',
      db_contract_opt:  'необязательно',
      db_mc_entry:      'MC ВХОД ($)',
      db_mc_exit:       'MC ВЫХОД ($)',
      db_position:      'ПОЗИЦИЯ (SOL)',
      db_status:        'СТАТУС',
      db_notes:         'ЗАМЕТКИ',
      db_notes_ph:      'Причина входа, бандл %, нарратив...',
      db_save:          'СОХРАНИТЬ СДЕЛКУ',
      db_synced:        'синхронизировано',
      db_loading:       'загрузка...',

      // LEADERBOARD
      lb_title:        'ЛИДЕРБОРД',
      lb_sub:          '// рейтинг трейдеров комьюнити',
      lb_trader:       'ТРЕЙДЕР',
      lb_pnl:          'TOTAL P&L',
      lb_winrate:      'ВИНРЕЙТ',
      lb_trades:       'СДЕЛОК',
      lb_best:         'ЛУЧШАЯ',
      lb_active:       'АКТИВНЫХ',
      lb_traders:      'Трейдеров',
      lb_total_trades: 'Всего сделок',
      lb_avg_wr:       'Средний Win Rate',
      lb_total_pnl:    'Общий P&L',
      lb_tab_trades:   'Кол-во сделок',
      lb_tab_best:     'Лучшая сделка',
      lb_loading:      '// загрузка данных...',
      lb_empty_msg:    '// пока нет трейдеров · будь первым',
      lb_my_journal:   '⚡ МОЙ ЖУРНАЛ',

      // ROADMAP
      rm_label:       '// план развития',
      rm_sub:         'Полный план развития EAT CRYPTO — от текущих фич до полноценной платформы для мем-трейдеров на Solana.',
      rm_done:        'Готово',
      rm_in_progress: 'В работе',
      rm_planned:     'Запланировано',
      rm_phases:      'Фаз',
      rm_prospect:    'Перспектива',
      rm_longterm:    'Долгосрочно',
    }
  },
  en: {
    translation: {
      // NAV
      nav_stats:        'Stats',
      nav_strategies:   'Strategies',
      nav_rules:        'Rules',
      nav_roadmap:      '◈ ROADMAP',
      nav_leaderboard:  '🏆 LEADERBOARD',
      nav_game:         '⚔ CRYPTO WARS',
      nav_journal:      '⚡ JOURNAL',
      nav_login:        '⚡ Sign In',
      nav_logout:       'SIGN OUT',
      nav_main:         '← MAIN',

      // AUTH
      auth_login_title:   'SIGN IN',
      auth_login_sub:     '// access your trade journal',
      auth_reg_title:     'REGISTER',
      auth_reg_sub:       '// create an account',
      auth_reset_title:   'RESET PASSWORD',
      auth_reset_sub:     '// enter email — we\'ll send a link',
      auth_newpw_title:   'NEW PASSWORD',
      auth_newpw_sub:     '// enter and confirm new password',
      auth_email:         'EMAIL',
      auth_password:      'PASSWORD',
      auth_confirm_pw:    'CONFIRM PASSWORD',
      auth_username:      'USERNAME (nickname)',
      auth_btn_login:     'SIGN IN',
      auth_btn_register:  'CREATE ACCOUNT',
      auth_btn_reset:     'SEND LINK',
      auth_btn_savepw:    'SAVE PASSWORD',
      auth_no_account:    'No account?',
      auth_register_link: 'Register',
      auth_has_account:   'Already have an account?',
      auth_login_link:    'Sign In',
      auth_back_login:    '← Back to sign in',
      auth_forgot:        '🔑 RESET PASSWORD',
      auth_err_fill:      '// fill in all fields',
      auth_err_email:     '// enter your email',
      auth_err_minpw:     '// minimum 6 characters',
      auth_err_pwmatch:   '// passwords do not match',
      auth_err_nick:      '// choose a username',
      auth_ok_sent:       '// email sent — check your inbox',
      auth_ok_changed:    '// password changed — signing in...',
      auth_ok_confirm:    '// check your email to confirm',

      // HOME
      hero_badge:   'Meme Trading on Solana',
      hero_sub:     '<strong>Real trades</strong> on Solana, unfiltered.<br/>Meme coin analytics, <em>bundle protection</em><br/>and strategies that actually work — <strong>not theory</strong>.',
      hero_btn1:    '⚡ Join Telegram',
      hero_btn2:    'View trades →',

      // STATS
      stats_best:    'Best Trade',
      stats_worst:   'Worst Trade',
      stats_avg:     'Avg P&L / trade',
      stats_winrate: 'Win Rate',
      stats_total:   'Total Trades',
      stats_pnl:     'Total P&L',

      // TRADES
      trades_title:  'All Trades',
      trades_search: 'Search coin...',
      trades_all:    'All',
      trades_wins:   'Wins',
      trades_losses: 'Losses',

      // DASHBOARD
      db_title:         'TRADE MANAGEMENT',
      db_tab_new:       '+ NEW TRADE',
      db_tab_all:       'ALL TRADES',
      db_tab_notes:     'NOTES',
      db_tab_watchlist: 'WATCHLIST',
      db_tab_goals:     'GOALS',
      db_new_title:     'NEW TRADE',
      db_coin:          'COIN',
      db_date:          'DATE',
      db_contract:      'CONTRACT ADDRESS (SOLANA)',
      db_contract_opt:  'optional',
      db_mc_entry:      'MC ENTRY ($)',
      db_mc_exit:       'MC EXIT ($)',
      db_position:      'POSITION (SOL)',
      db_status:        'STATUS',
      db_notes:         'NOTES',
      db_notes_ph:      'Entry reason, bundle %, narrative...',
      db_save:          'SAVE TRADE',
      db_synced:        'synced',
      db_loading:       'loading...',

      // LEADERBOARD
      lb_title:        'LEADERBOARD',
      lb_sub:          '// top traders by P&L',
      lb_trader:       'TRADER',
      lb_pnl:          'TOTAL P&L',
      lb_winrate:      'WIN RATE',
      lb_trades:       'TRADES',
      lb_best:         'BEST',
      lb_active:       'ACTIVE',
      lb_traders:      'Traders',
      lb_total_trades: 'Total Trades',
      lb_avg_wr:       'Avg Win Rate',
      lb_total_pnl:    'Total P&L',
      lb_tab_trades:   'Trade Count',
      lb_tab_best:     'Best Trade',
      lb_loading:      '// loading data...',
      lb_empty_msg:    '// no traders yet · be the first',
      lb_my_journal:   '⚡ MY JOURNAL',

      // ROADMAP
      rm_label:       '// development plan',
      rm_sub:         'The full EAT CRYPTO development plan — from current features to a full-scale platform for Solana meme traders.',
      rm_done:        'Done',
      rm_in_progress: 'In Progress',
      rm_planned:     'Planned',
      rm_phases:      'Phases',
      rm_prospect:    'Prospect',
      rm_longterm:    'Long-term',
    }
  }
}

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: localStorage.getItem('eat_lang') || (navigator.language.startsWith('ru') ? 'ru' : 'en'),
    fallbackLng: 'ru',
    interpolation: { escapeValue: false }
  })

export default i18n
