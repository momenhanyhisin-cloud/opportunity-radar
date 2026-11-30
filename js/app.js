// 学术机会雷达 · 主站逻辑（中英双语，依赖 i18n.js / cloud.js / auth.js）
var App = (function () {
  var state = { list: [], favIds: new Set(), disc: '全部', type: '全部', q: '', view: 'all' }
  var TYPES = ['全部', '国际会议', '夏校', '线上课程']

  function toast(msg) {
    var t = document.createElement('div')
    t.textContent = msg
    t.style.cssText = 'position:fixed;bottom:30px;left:50%;transform:translateX(-50%);' +
      'background:#1f2937;color:#fff;padding:10px 22px;border-radius:10px;font-size:13.5px;' +
      'z-index:200;box-shadow:0 6px 20px rgba(0,0,0,.25)'
    document.body.appendChild(t)
    setTimeout(function () { t.remove() }, 2600)
  }

  // —— 数据加载 ——
  async function load() {
    var res = await cloud.database.from('opportunities').select('*').order('deadline_sort', { ascending: true })
    var el = document.getElementById('list')
    if (res.error) {
      state.list = []
      document.getElementById('subtitle').textContent = T('load_fail_prefix') + res.error.message
      el.innerHTML = '<div class="empty">' + escHtml(T('empty_fail')) + '</div>'
      return
    }
    state.list = res.data || []
    renderDiscTabs()
    renderStats()
    render()
  }

  async function loadFavs() {
    if (!Auth.uid()) { state.favIds = new Set(); return }
    var res = await cloud.database.from('favorites').select('opportunity_id')
    state.favIds = new Set((res.data || []).map(function (f) { return f.opportunity_id }))
  }

  // —— 筛选与排序 ——
  function filtered() {
    var arr = state.list.slice()
    if (state.view === 'mine') {
      arr = arr.filter(function (x) { return state.favIds.has(x.id) })
    } else {
      if (state.disc !== '全部') arr = arr.filter(function (x) { return x.discipline === state.disc })
      if (state.type !== '全部') arr = arr.filter(function (x) { return x.type === state.type })
    }
    var q = state.q.toLowerCase()
    if (q) {
      arr = arr.filter(function (x) {
        var hay = [x.name_cn, x.name_en, x.org, x.highlight, x.ccf, x.social, x.discipline].join(' ')
        return hay.toLowerCase().indexOf(q) >= 0
      })
    }
    arr.sort(function (a, b) {
      var sa = STATUS_ORDER[calcStatus(a.deadline_sort)] || 9
      var sb = STATUS_ORDER[calcStatus(b.deadline_sort)] || 9
      if (sa !== sb) return sa - sb
      return String(a.deadline_sort || '').localeCompare(String(b.deadline_sort || ''))
    })
    return arr
  }

  // —— 渲染 ——
  function renderDiscTabs() {
    var discs = ['全部'].concat(
      Array.from(new Set(state.list.map(function (x) { return x.discipline }))).sort()
    )
    var el = document.getElementById('discTabs')
    el.innerHTML = discs.map(function (d) {
      return '<div class="tab ' + (d === state.disc ? 'active' : '') + '" data-d="' + escHtml(d) + '">' +
        escHtml(T('disc_' + d)) + '</div>'
    }).join('')
    el.querySelectorAll('.tab').forEach(function (t) {
      t.onclick = function () { state.disc = t.dataset.d; state.view = 'all'; renderTabs(); render() }
    })
  }

  function renderTabs() {
    renderDiscTabs()
    var el = document.getElementById('typeTabs')
    el.innerHTML = TYPES.map(function (t) {
      return '<div class="tab ' + (t === state.type ? 'active' : '') + '" data-t="' + t + '">' + escHtml(T('type_' + t)) + '</div>'
    }).join('')
    el.querySelectorAll('.tab').forEach(function (t) {
      t.onclick = function () { state.type = t.dataset.t; state.view = 'all'; renderTabs(); render() }
    })
    var mine = document.getElementById('mineToggle')
    mine.classList.toggle('active', state.view === 'mine')
  }

  function renderStats() {
    var all = state.list
    var urgent = all.filter(function (x) { return calcStatus(x.deadline_sort) === '紧急' }).length
    var discs = new Set(all.map(function (x) { return x.discipline })).size
    var stats = [
      { n: all.length, l: T('stat_total'), c: '' },
      { n: all.filter(function (x) { return x.type === '国际会议' }).length, l: T('stat_conf'), c: '' },
      { n: all.filter(function (x) { return x.type === '夏校' }).length, l: T('stat_school'), c: '' },
      { n: all.filter(function (x) { return x.type === '线上课程' }).length, l: T('stat_course'), c: '' },
      { n: urgent, l: T('stat_urgent'), c: 'urgent' },
      { n: discs, l: T('stat_disc'), c: '' },
    ]
    document.getElementById('stats').innerHTML = stats.map(function (s) {
      return '<div class="stat ' + s.c + '"><div class="n">' + s.n + '</div><div class="l">' + s.l + '</div></div>'
    }).join('')
    document.getElementById('subtitle').textContent = TP('subtitle_loaded', { n: all.length })
  }

  function daysBadge(x) {
    var st = calcStatus(x.deadline_sort)
    if (st === '常年开放') return '<span class="days off">' + escHtml(T('days_open')) + '</span>'
    var dl = daysLeft(x.deadline_sort)
    if (dl === null) return ''
    if (dl < 0) return '<span class="days off">' + escHtml(TP('days_ago', { n: -dl })) + '</span>'
    if (dl === 0) return '<span class="days">' + escHtml(T('days_today')) + '</span>'
    if (dl <= 7) return '<span class="days">' + escHtml(TP('days_left', { n: dl })) + '</span>'
    if (dl <= 30) return '<span class="days warn">' + escHtml(TP('days_left', { n: dl })) + '</span>'
    return '<span class="days ok">' + escHtml(TP('days_left', { n: dl })) + '</span>'
  }

  function cardHtml(x) {
    var st = calcStatus(x.deadline_sort)
    var faved = state.favIds.has(x.id)
    var en = I18N.lang() === 'en'
    var title = (en && x.name_en) ? x.name_en : x.name_cn
    var sub = (en && x.name_en) ? x.name_cn : x.name_en
    return '<div class="item">' +
      '<div class="item-head"><div>' +
      '<div class="title">' + escHtml(title) + (sub ? '<span class="en">' + escHtml(sub) + '</span>' : '') + '</div>' +
      '<div class="chips">' +
        '<span class="chip type-' + escHtml(x.type) + '">' + escHtml(T('type_' + x.type)) + '</span>' +
        '<span class="chip disc">' + escHtml(T('disc_' + (x.discipline || ''))) + '</span>' +
        (x.ccf ? '<span class="chip lv">' + escHtml(x.ccf) + '</span>' : '') +
      '</div></div>' +
      '<div class="chips"><span class="st st-' + st + '">' + escHtml(T('st_' + st)) + '</span>' + daysBadge(x) + '</div></div>' +
      '<div class="grid">' +
        '<div class="f org"><span class="k">' + escHtml(T('org_label')) + '</span>' + escHtml(x.org || '') + '</div>' +
        '<div class="f"><span class="k">' + escHtml(T('deadline_label')) + '</span>' + escHtml(x.deadline || '') + '</div>' +
        '<div class="f"><span class="k">' + escHtml(T('event_label')) + '</span>' + escHtml(x.event_time || '') + '</div>' +
        '<div class="f full"><span class="k">' + escHtml(T('highlight_label')) + '</span><span class="hl">' + escHtml(x.highlight || '') + '</span></div>' +
        '<div class="f full"><span class="k">' + escHtml(T('links_label')) + '</span><span class="links">' +
          (x.url ? '<a class="link" href="' + escHtml(x.url) + '" target="_blank" rel="noopener">' + escHtml(T('link_home')) + '</a>' : '') +
          (x.url2 ? '<a class="link" href="' + escHtml(x.url2) + '" target="_blank" rel="noopener">' + escHtml(T('link_alt')) + '</a>' : '') +
        '</span></div>' +
        (x.verify ? '<div class="f full"><span class="k">' + escHtml(T('verify_label')) + '</span><div class="verify">✓ ' + escHtml(x.verify) + '</div></div>' : '') +
        (x.social ? '<div class="f full"><span class="k">' + escHtml(T('social_label')) + '</span><div class="social">' + escHtml(x.social) +
          (x.social_src ? '<span class="src">' + escHtml(T('src_label')) + escHtml(x.social_src) + '</span>' : '') + '</div></div>' : '') +
      '</div>' +
      '<div style="margin-top:14px;text-align:right">' +
        '<button class="star ' + (faved ? 'on' : '') + '" data-fav="' + x.id + '">' + escHtml(faved ? T('fav_on') : T('fav_add')) + '</button>' +
      '</div>' +
    '</div>'
  }

  function render() {
    renderTabs()
    var el = document.getElementById('list')
    var arr = filtered()
    if (state.view === 'mine' && !Auth.uid()) {
      el.innerHTML = '<div class="empty">' + escHtml(T('empty_mine_login')) + '</div>'
      return
    }
    if (!arr.length) {
      el.innerHTML = '<div class="empty">' + escHtml(state.view === 'mine' ? T('empty_mine') : T('empty_search')) + '</div>'
      return
    }
    el.innerHTML = arr.map(cardHtml).join('')
    el.querySelectorAll('[data-fav]').forEach(function (b) {
      b.onclick = function () { toggleFav(parseInt(b.dataset.fav, 10)) }
    })
  }

  // —— 收藏 ——
  async function toggleFav(id) {
    if (!Auth.uid()) { Auth.openLogin(); return }
    if (state.favIds.has(id)) {
      var res = await cloud.database.from('favorites').delete().eq('opportunity_id', id).select()
      if (res.error) { toast(res.error.message); return }
      if ((res.data || []).length) { state.favIds.delete(id); toast(T('fav_removed')) }
      else toast(T('fav_fail'))
    } else {
      var ins = await cloud.database.from('favorites')
        .insert({ opportunity_id: id, owner_name: Auth.userName() }).select()
      if (ins.error) { toast(ins.error.message); return }
      state.favIds.add(id)
      toast(T('fav_added'))
    }
    render()
  }

  // —— 订阅 ——
  async function subscribe(ev) {
    ev.preventDefault()
    var input = document.getElementById('subEmail')
    var msg = document.getElementById('subMsg')
    var email = input.value.trim()
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      msg.className = 'ferr'; msg.textContent = T('email_invalid'); return
    }
    var res = await cloud.database.from('subscribers').insert({ email: email })
    if (res.error) {
      if (res.error.code === '23505') { msg.className = 'ferr ok'; msg.textContent = T('sub_dup') }
      else { msg.className = 'ferr'; msg.textContent = res.error.message }
      return
    }
    input.value = ''
    msg.className = 'ferr ok'
    msg.textContent = T('sub_ok')
  }

  // —— 顶部登录态 ——
  function renderAuthArea() {
    var el = document.getElementById('authArea')
    if (Auth.uid()) {
      el.innerHTML = '<div class="userchip">' + escHtml(TP('greet', { name: Auth.userName() })) +
        '<button id="logoutBtn">' + escHtml(T('logout')) + '</button></div>'
      document.getElementById('logoutBtn').onclick = Auth.logout
    } else {
      el.innerHTML = '<button class="btn-login" id="loginBtn">' + escHtml(T('login')) + '</button>'
      document.getElementById('loginBtn').onclick = Auth.openLogin
    }
  }

  function onAuthChange() {
    renderAuthArea()
    loadFavs().then(render)
  }

  function onLangChange() {
    document.title = T('doc_title')
    if (state.list.length) renderStats()
    renderAuthArea()
    loadFavs().then(render)
  }

  // —— 初始化 ——
  function init() {
    document.title = T('doc_title')
    document.addEventListener('authchange', onAuthChange)
    document.addEventListener('langchange', onLangChange)
    I18N.bindToggle('langToggle')
    I18N.applyStatic()
    document.getElementById('q').addEventListener('input', function (e) {
      state.q = e.target.value.trim(); render()
    })
    document.getElementById('mineToggle').onclick = function () {
      state.view = state.view === 'mine' ? 'all' : 'mine'; render()
    }
    document.getElementById('subForm').addEventListener('submit', subscribe)
    Auth.init()
    renderAuthArea()
    load()
  }

  return { init: init }
})()

App.init()
