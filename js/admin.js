// 学术机会雷达 · 管理后台逻辑（中英双语，依赖 i18n.js / cloud.js / auth.js）
var Admin = (function () {
  var rows = []
  var editingId = null // null = 新增

  function toast(msg) {
    var t = document.createElement('div')
    t.textContent = msg
    t.style.cssText = 'position:fixed;bottom:30px;left:50%;transform:translateX(-50%);' +
      'background:#1f2937;color:#fff;padding:10px 22px;border-radius:10px;font-size:13.5px;' +
      'z-index:200;box-shadow:0 6px 20px rgba(0,0,0,.25)'
    document.body.appendChild(t)
    setTimeout(function () { t.remove() }, 2600)
  }

  // —— 管理员校验（admins 表 owner_id 与当前登录 uid 匹配）——
  async function checkAdmin() {
    var uid = Auth.uid()
    if (!uid) return false
    var res = await cloud.database.from('admins').select('owner_id, owner_name')
    if (res.error) return false
    return (res.data || []).some(function (a) { return a.owner_id === uid })
  }

  async function guard() {
    var ok = await checkAdmin()
    document.getElementById('gate').hidden = ok
    document.getElementById('adminArea').hidden = !ok
    if (!ok) {
      var gTitle = document.getElementById('gateTitle')
      var gText = document.getElementById('gateText')
      if (Auth.uid()) {
        gTitle.textContent = T('gate_title_no')
        gText.textContent = T('gate_text_no')
      } else {
        gTitle.textContent = T('gate_title_need')
        gText.textContent = T('gate_text_need')
        // 未登录时提供登录入口
        var old = document.getElementById('gateLoginBtn')
        if (old) old.remove()
        var btn = document.createElement('button')
        btn.id = 'gateLoginBtn'
        btn.className = 'btn-sub'
        btn.style.cssText = 'margin-top:6px;border:none;border-radius:9px;padding:10px 26px;cursor:pointer;font-weight:700;color:#fff;background:#2f5496'
        btn.textContent = T('login')
        btn.onclick = Auth.openLogin
        document.getElementById('gate').querySelector('a').before(btn)
      }
    }
    return ok
  }

  // —— 列表 ——
  async function load() {
    var res = await cloud.database.from('opportunities').select('*').order('id', { ascending: true })
    if (res.error) { toast(T('load_fail') + res.error.message); return }
    rows = res.data || []
    render()
  }

  function render() {
    var tb = document.getElementById('adminRows')
    if (!rows.length) { tb.innerHTML = '<tr><td colspan="7" class="empty">' + escHtml(T('no_data')) + '</td></tr>'; return }
    tb.innerHTML = rows.map(function (x) {
      var st = calcStatus(x.deadline_sort)
      return '<tr>' +
        '<td>' + x.id + '</td>' +
        '<td><b>' + escHtml(x.name_cn) + '</b>' +
          (x.name_en ? '<div style="color:var(--sub);font-size:12px">' + escHtml(x.name_en) + '</div>' : '') + '</td>' +
        '<td><span class="chip disc">' + escHtml(T('disc_' + (x.discipline || ''))) + '</span> ' +
          '<span class="chip type-' + escHtml(x.type) + '">' + escHtml(T('type_' + x.type)) + '</span></td>' +
        '<td>' + escHtml(x.ccf || '—') + '</td>' +
        '<td>' + escHtml(x.deadline_sort || '—') + '</td>' +
        '<td><span class="st st-' + st + '">' + escHtml(T('st_' + st)) + '</span></td>' +
        '<td class="admin-actions">' +
          '<button data-edit="' + x.id + '">' + escHtml(T('act_edit')) + '</button>' +
          '<button class="danger" data-del="' + x.id + '">' + escHtml(T('act_del')) + '</button>' +
        '</td></tr>'
    }).join('')
    tb.querySelectorAll('[data-edit]').forEach(function (b) {
      b.onclick = function () { openEdit(parseInt(b.dataset.edit, 10)) }
    })
    tb.querySelectorAll('[data-del]').forEach(function (b) {
      b.onclick = function () { del(parseInt(b.dataset.del, 10)) }
    })
  }

  // —— 新增 / 编辑 ——
  function formEl() { return document.getElementById('editForm') }

  function openEdit(id) {
    editingId = id || null
    var x = id ? rows.find(function (r) { return r.id === id }) : null
    document.getElementById('editTitle').textContent = id ? TP('edit_edit', { id: id }) : T('edit_new')
    var f = formEl()
    f.reset()
    if (x) {
      for (var k in f.elements) {
        if (f.elements[k] && f.elements[k].name && x[k] != null) f.elements[k].value = x[k]
      }
    }
    document.getElementById('editErr').textContent = ''
    document.getElementById('editModal').hidden = false
  }

  function closeEdit() { document.getElementById('editModal').hidden = true }

  function readForm() {
    var f = formEl()
    var o = {}
    ;['name_cn', 'name_en', 'type', 'discipline', 'org', 'ccf', 'deadline', 'deadline_sort',
      'event_time', 'url', 'url2', 'highlight', 'verify', 'social', 'social_src'].forEach(function (k) {
      var v = (f.elements[k] ? f.elements[k].value : '').trim()
      o[k] = v === '' ? null : v
    })
    return o
  }

  function validate(o) {
    if (!o.name_cn) return T('v_name')
    if (!o.type) return T('v_type')
    if (!o.discipline) return T('v_disc')
    if (!o.deadline_sort) return T('v_date')
    if (!/^\d{4}-\d{2}-\d{2}$/.test(o.deadline_sort)) return T('v_date_fmt')
    return ''
  }

  async function save(ev) {
    ev.preventDefault()
    var o = readForm()
    var err = validate(o)
    if (err) { document.getElementById('editErr').textContent = err; return }
    var res
    if (editingId) {
      o.updated_at = new Date().toISOString()
      res = await cloud.database.from('opportunities').update(o).eq('id', editingId).select()
    } else {
      res = await cloud.database.from('opportunities').insert(o).select()
    }
    if (res.error) { document.getElementById('editErr').textContent = res.error.message; return }
    if ((res.data || []).length === 0) {
      document.getElementById('editErr').textContent = T('save_no_perm')
      return
    }
    closeEdit()
    toast(editingId ? T('t_saved') : T('t_added'))
    load()
  }

  async function del(id) {
    var x = rows.find(function (r) { return r.id === id })
    if (!confirm(TP('confirm_del', { n: x ? x.name_cn : id }))) return
    var res = await cloud.database.from('opportunities').delete().eq('id', id).select()
    if (res.error) { toast(T('del_fail') + res.error.message); return }
    if ((res.data || []).length === 0) { toast(T('del_no_perm')); return }
    toast(T('t_deleted'))
    load()
  }

  // —— 批量导入 ——
  async function batchRun() {
    var msg = document.getElementById('batchMsg')
    var text = document.getElementById('batchText').value.trim()
    if (!text) { msg.className = 'ferr'; msg.textContent = T('b_empty'); return }
    var arr
    try { arr = JSON.parse(text) } catch (e) { msg.className = 'ferr'; msg.textContent = T('b_json') + e.message; return }
    if (!Array.isArray(arr) || !arr.length) { msg.className = 'ferr'; msg.textContent = T('b_arr'); return }
    var bad = []
    var valid = arr.filter(function (o, i) {
      var err = validate({ name_cn: o.name_cn, type: o.type, discipline: o.discipline, deadline_sort: o.deadline_sort })
      if (err) bad.push('#' + (i + 1) + ' ' + err + '（' + (o.name_cn || '—') + '）')
      return !err
    })
    if (!valid.length) { msg.className = 'ferr'; msg.textContent = T('b_allbad') + bad.join('；'); return }
    valid.forEach(function (o) {
      ;['name_cn', 'name_en', 'type', 'discipline', 'org', 'ccf', 'deadline', 'deadline_sort',
        'event_time', 'url', 'url2', 'highlight', 'verify', 'social', 'social_src'].forEach(function (k) {
        if (o[k] === undefined) o[k] = null
      })
    })
    var res = await cloud.database.from('opportunities').insert(valid).select('id')
    if (res.error) { msg.className = 'ferr'; msg.textContent = T('b_json') + res.error.message; return }
    var n = (res.data || []).length
    if (n === 0) { msg.className = 'ferr'; msg.textContent = T('save_no_perm'); return }
    document.getElementById('batchText').value = ''
    msg.className = 'ferr ok'
    msg.textContent = TP('b_ok', { n: n }) + (bad.length ? TP('b_skip_prefix', { n: bad.length }) + bad.join('；') : '')
    load()
  }

  // —— 顶部登录态 ——
  function renderAuthArea() {
    var el = document.getElementById('authArea')
    if (Auth.uid()) {
      el.innerHTML = '<div class="userchip">' + escHtml(TP('greet', { name: Auth.userName() })) +
        '<button id="logoutBtn">' + escHtml(T('logout')) + '</button></div>'
      document.getElementById('logoutBtn').onclick = function () { Auth.logout() }
    } else {
      el.innerHTML = '<button class="btn-login" id="loginBtn">' + escHtml(T('login')) + '</button>'
      document.getElementById('loginBtn').onclick = Auth.openLogin
    }
  }

  function onAuthChange() {
    renderAuthArea()
    guard().then(function (ok) { if (ok) load() })
  }

  function onLangChange() {
    document.title = T('a_doc_title')
    renderAuthArea()
    guard().then(function (ok) { if (ok) render() })
  }

  function init() {
    document.title = T('a_doc_title')
    document.addEventListener('authchange', onAuthChange)
    document.addEventListener('langchange', onLangChange)
    I18N.bindToggle('langToggle')
    I18N.applyStatic()
    document.getElementById('btnNew').onclick = function () { openEdit(null) }
    document.getElementById('btnRefresh').onclick = load
    document.getElementById('btnBatchToggle').onclick = function () {
      var p = document.getElementById('batchPanel')
      p.hidden = !p.hidden
    }
    document.getElementById('btnBatchRun').onclick = batchRun
    document.getElementById('editClose').onclick = closeEdit
    document.getElementById('editModal').addEventListener('click', function (e) {
      if (e.target === this) closeEdit()
    })
    formEl().addEventListener('submit', save)
    Auth.init()
    renderAuthArea()
  }

  return { init: init }
})()

Admin.init()
