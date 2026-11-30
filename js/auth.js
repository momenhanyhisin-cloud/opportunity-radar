// 学术机会雷达 · 用户认证（邮箱验证码 / 手机验证码 / 微信登录）
// 依赖：cloud.js（全局 cloud 实例）、i18n.js（T / TP）
var Auth = (function () {
  var session = null          // 当前会话（user: {id/uid, name, avatarUrl...}）
  var pendingEmailOtp = null  // {email, verificationId, isExistingUser}
  var pendingPhoneOtp = null  // {phone, verificationId, isExistingUser}
  var resendTimer = null

  function uid() {
    var u = session && session.user
    return u ? (u.id || u.uid || '') : ''
  }
  function userName() {
    var u = session && session.user
    return (u && u.name) ? u.name : (uid() ? '用户 ' + uid().slice(0, 6) : '已登录')
  }

  function emitChange() {
    document.dispatchEvent(new CustomEvent('authchange', { detail: { session: session } }))
  }

  async function refreshSession() {
    var res = await cloud.auth.getSession()
    session = res.error ? null : (res.data || null)
    emitChange()
    return session
  }

  // —— OAuth 回调分发（微信/WorkBuddy 网页登录回调，须在任何路由守卫之前执行）——
  async function restoreAuth() {
    var url = new URL(location.href)
    if (!url.searchParams.has('code') && !url.searchParams.has('error')) {
      await refreshSession()
      return
    }
    var provider = url.searchParams.get('provider')
    if (provider !== 'workbuddy' && provider !== 'wechat') {
      showLoginError(T('e_oauth_bad'))
      return
    }
    var handleCallback = provider === 'workbuddy'
      ? cloud.auth.handleWorkBuddyCallback
      : cloud.auth.handleWechatWebCallback
    if (typeof handleCallback !== 'function') {
      showLoginError(T('e_oauth_no'))
      return
    }
    var res = await handleCallback.call(cloud.auth)
    if (res.error) {
      showLoginError(res.error.message)
    } else if (res.data) {
      // 回调参数一次性，成功后必须从地址栏清除（保留业务参数）
      for (var k of ['code', 'state', 'provider']) url.searchParams.delete(k)
      history.replaceState(null, '', url.pathname + url.search + url.hash)
    }
    await refreshSession()
  }

  // —— 弹窗 ——
  function modal() { return document.getElementById('loginModal') }
  function openLogin() { if (modal()) modal().hidden = false }
  function closeLogin() { if (modal()) modal().hidden = true }
  function showLoginError(msg) {
    var el = document.getElementById('loginErr')
    if (el) { el.textContent = msg; el.classList.remove('ok') }
  }
  function showLoginOk(msg) {
    var el = document.getElementById('loginErr')
    if (el) { el.textContent = msg; el.classList.add('ok') }
  }

  function setResend(btn, seconds) {
    var left = seconds
    btn.disabled = true
    btn.textContent = left + 's'
    clearInterval(resendTimer)
    resendTimer = setInterval(function () {
      left--
      if (left <= 0) { clearInterval(resendTimer); btn.disabled = false; btn.textContent = T('resend') }
      else btn.textContent = left + 's'
    }, 1000)
  }

  // —— 邮箱验证码 ——
  async function sendEmailCode() {
    var emailEl = document.getElementById('loginEmail')
    var errEl = document.getElementById('emailErr')
    var email = emailEl.value.trim()
    if (!email) { errEl.textContent = T('e_email_empty'); return }
    errEl.textContent = ''
    var btn = document.getElementById('sendEmailCode')
    btn.disabled = true; btn.textContent = T('sending')
    var sent = await cloud.auth.sendOtp({ email: email })
    btn.disabled = false; btn.textContent = T('btn_code')
    if (sent.error) { errEl.textContent = sent.error.message; return }
    pendingEmailOtp = { email: email, verificationId: sent.data.verificationId, isExistingUser: sent.data.isExistingUser }
    setResend(btn, 60)
    errEl.classList.add('ok'); errEl.textContent = T('e_email_sent')
    setTimeout(function () { errEl.classList.remove('ok') }, 4000)
  }

  async function submitEmailOtp(ev) {
    ev.preventDefault()
    var errEl = document.getElementById('emailErr')
    var email = document.getElementById('loginEmail').value.trim()
    var code = document.getElementById('emailCode').value.trim()
    var pending = pendingEmailOtp
    if (!pending || pending.email !== email) { errEl.textContent = T('e_code_first_email'); return }
    if (!code) { errEl.textContent = T('e_code_empty'); return }
    errEl.textContent = ''
    var res = await cloud.auth.verifyOtp({
      email: pending.email, verificationId: pending.verificationId,
      isExistingUser: pending.isExistingUser, token: code,
    })
    if (res.error) { errEl.textContent = res.error.message; return }
    pendingEmailOtp = null
    closeLogin()
    await refreshSession()
  }

  // —— 手机验证码 ——
  function onPhoneInput() {
    document.getElementById('phoneErr').textContent = ''
  }

  async function sendPhoneCode() {
    var phoneEl = document.getElementById('loginPhone')
    var errEl = document.getElementById('phoneErr')
    var phone = phoneEl.value.trim()
    if (!/^1\d{10}$/.test(phone)) { errEl.textContent = T('e_phone_fmt'); return }
    errEl.textContent = ''
    var btn = document.getElementById('sendPhoneCode')
    btn.disabled = true; btn.textContent = T('sending')
    var sent = await cloud.auth.sendOtp({ phone: phone })
    btn.disabled = false; btn.textContent = T('btn_code')
    if (sent.error) { errEl.textContent = sent.error.message; return }
    pendingPhoneOtp = { phone: phone, verificationId: sent.data.verificationId, isExistingUser: sent.data.isExistingUser }
    setResend(btn, 60)
    errEl.classList.add('ok'); errEl.textContent = T('e_phone_sent')
    setTimeout(function () { errEl.classList.remove('ok') }, 4000)
  }

  async function submitPhoneOtp(ev) {
    ev.preventDefault()
    var errEl = document.getElementById('phoneErr')
    var phone = document.getElementById('loginPhone').value.trim()
    var code = document.getElementById('phoneCode').value.trim()
    var pending = pendingPhoneOtp
    if (!pending || pending.phone !== phone) { errEl.textContent = T('e_code_first_phone'); return }
    if (!code) { errEl.textContent = T('e_code_empty'); return }
    errEl.textContent = ''
    var res = await cloud.auth.verifyOtp({
      phone: pending.phone, verificationId: pending.verificationId,
      isExistingUser: pending.isExistingUser, token: code,
    })
    if (res.error) { errEl.textContent = res.error.message; return }
    pendingPhoneOtp = null
    closeLogin()
    await refreshSession()
  }

  // —— 微信登录（发布域名下生效；本地/预览环境为平台限制）——
  async function wechatLogin() {
    var res = await cloud.auth.signInWithOAuth({ provider: 'wechat', redirectTo: location.origin })
    if (res.error) { showLoginError(res.error.message); return }
    location.assign(res.data.url)
  }

  async function logout() {
    await cloud.auth.signOut()
    session = null
    emitChange()
  }

  // —— 绑定 DOM（index.html / admin.html 共用同一结构）——
  function bind() {
    var m = modal(); if (!m) return
    document.getElementById('loginClose').onclick = closeLogin
    m.addEventListener('click', function (e) { if (e.target === m) closeLogin() })

    var segBtns = document.querySelectorAll('#loginSeg .seg-btn')
    segBtns.forEach(function (b) {
      b.onclick = function () {
        segBtns.forEach(function (x) { x.classList.remove('active') })
        b.classList.add('active')
        var emailForm = document.getElementById('loginEmailForm')
        var phoneForm = document.getElementById('loginPhoneForm')
        emailForm.hidden = b.dataset.m !== 'email'
        phoneForm.hidden = b.dataset.m !== 'phone'
      }
    })

    document.getElementById('sendEmailCode').onclick = sendEmailCode
    document.getElementById('loginEmailForm').addEventListener('submit', submitEmailOtp)
    document.getElementById('sendPhoneCode').onclick = sendPhoneCode
    document.getElementById('loginPhoneForm').addEventListener('submit', submitPhoneOtp)
    document.getElementById('loginPhone').addEventListener('input', onPhoneInput)
    document.getElementById('wechatLoginBtn').onclick = wechatLogin

    // 页面上的「登录」入口（class="js-login"）与「退出」（class="js-logout"）
    document.querySelectorAll('.js-login').forEach(function (b) { b.addEventListener('click', openLogin) })
    document.querySelectorAll('.js-logout').forEach(function (b) { b.addEventListener('click', logout) })
  }

  async function init() {
    bind()
    await restoreAuth()
  }

  return {
    init: init,
    refreshSession: refreshSession,
    openLogin: openLogin,
    logout: logout,
    getSession: function () { return session },
    uid: uid,
    userName: userName,
  }
})()
