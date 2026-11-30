// 学术机会雷达 · 中英双语切换（UI 文案层；数据库内容保留原始语言）
var I18N = (function () {
  function store(k, v) { try { localStorage.setItem(k, v) } catch (e) {} }
  function read(k) { try { return localStorage.getItem(k) } catch (e) { return null } }

  var lang = read('or-lang') === 'en' ? 'en' : 'zh'

  var ZH = {
    doc_title: '学术机会雷达 · Opportunity Radar',
    subtitle_loading: '机会数据加载中…',
    subtitle_loaded: '经核实的学术机会数据库 · 共 {n} 个项目 · 截止状态按当日实时计算',
    genbadge: '⏱ 截止状态按当日自动计算',
    stat_total: '收录项目总数', stat_conf: '国际会议', stat_school: '夏校项目',
    stat_course: '线上课程', stat_urgent: '7 天内截止', stat_disc: '覆盖学科',
    mine: '⭐ 我的追踪',
    search_ph: '搜索名称、机构、亮点、等级…',
    note_html: '<b>真实性校验：</b>会议仅收录 CCF 目录在列 / IEEE·ACM·ACL 等权威学会主办、且往届论文可查的项目；已剔除承诺「包检索/包录用」的水会特征。<b>数据说明：</b>截止状态由系统按当天日期自动计算（≤7 天标红为紧急），报名前请以官方页面为准二次核对。',
    org_label: '举办机构 / 主办方',
    deadline_label: '报名截止',
    event_label: '项目举办时间',
    highlight_label: '核心亮点',
    links_label: '官方来源链接',
    link_home: '官网主页 ↗', link_alt: '备用来源 ↗',
    verify_label: '真实性校验',
    social_label: '公开网络评价摘要',
    src_label: '来源：',
    fav_add: '☆ 收藏追踪', fav_on: '★ 已收藏',
    days_open: '常年开放', days_left: '剩 {n} 天', days_today: '今天截止！', days_ago: '已截止 {n} 天',
    'type_国际会议': '国际会议', 'type_夏校': '夏校', 'type_线上课程': '线上课程',
    'disc_全部': '全部', 'disc_计算机/AI': '计算机/AI', 'disc_生物医学': '生物医学', 'disc_工程': '工程', 'disc_社科': '社科',
    'st_紧急': '紧急', 'st_即将': '即将', 'st_关注': '关注', 'st_投稿已截止': '投稿已截止', 'st_常年开放': '常年开放',
    empty_fail: '数据加载失败，请刷新重试；若持续失败请联系管理员。',
    load_fail_prefix: '数据加载失败：',
    empty_mine_login: '「我的追踪」需要先登录，登录后即可收藏机会并按截止时间追踪。',
    empty_mine: '还没有收藏任何项目，点击卡片右下角的「☆ 收藏追踪」加入清单。',
    empty_search: '没有匹配的项目，换个关键词试试。',
    fav_added: '已加入「我的追踪」', fav_removed: '已取消收藏', fav_fail: '取消失败，请重试',
    email_invalid: '请输入有效的邮箱地址',
    sub_dup: '该邮箱已订阅，无需重复提交',
    sub_ok: '订阅成功！每周一将为您推送即将截止的机会摘要。',
    sub_html: '📅 <b>每周截止提醒：</b>订阅后每周一收到「未来 30 天内即将截止」的机会摘要邮件，不再错过关键 deadline。',
    sub_ph: '输入邮箱地址', sub_btn: '订阅',
    footer_html: '学术机会雷达 · 数据经官网核验，所有链接以官方页面为准，报名前请二次核对<br><a href="admin.html">管理入口</a> · 登录后可收藏机会至「我的追踪」',
    login: '登录 / 注册', logout: '退出', greet: '👋 {name}',
    m_title: '登录 / 注册', m_seg_email: '邮箱验证码', m_seg_phone: '手机验证码',
    ph_email: '邮箱地址', ph_phone: '手机号（11 位）', ph_code: '验证码',
    btn_code: '获取验证码', btn_login: '登录 / 注册', m_or: '或', m_wechat: '💬 微信登录',
    m_tip: '未注册的邮箱 / 手机号验证后将自动注册',
    sending: '发送中…', resend: '重新获取',
    e_email_empty: '请输入邮箱地址', e_email_sent: '验证码已发送，请查收邮箱',
    e_code_first_email: '请先获取当前邮箱的验证码', e_code_empty: '请输入验证码',
    e_phone_fmt: '请输入正确的 11 位手机号', e_phone_sent: '验证码已发送，请查收短信',
    e_code_first_phone: '请先获取当前手机号的验证码',
    e_oauth_bad: '授权回调缺少有效的登录方式，请重新登录。',
    e_oauth_no: '暂时无法使用此方式登录，请联系应用管理员。',
    a_doc_title: '学术机会雷达 · 管理后台',
    a_subtitle: '机会条目在线管理',
    a_badge: '仅管理员可用',
    gate_title_need: '需要管理员权限', gate_text_need: '请先登录管理员账号；登录后自动返回本页。',
    gate_title_no: '当前账号不是管理员', gate_text_no: '如需管理权限，请联系站长将您的账号加入管理员名单。',
    back_home: '← 返回主站',
    entries: '📋 机会条目', btn_new: '＋ 新增条目', btn_batch: '📥 批量导入', btn_refresh: '↻ 刷新',
    th_name: '名称', th_disctype: '学科 / 类型', th_level: '等级', th_sortdate: '排序日期', th_status: '当前状态', th_ops: '操作',
    act_edit: '编辑', act_del: '删除', no_data: '暂无数据',
    batch_title: '📥 批量导入（JSON）',
    batch_note: '粘贴 JSON 数组，每项字段与表单一致：<b>name_cn、type、discipline、deadline_sort 必填</b>；deadline_sort 格式 YYYY-MM-DD（常年开放填 9999-12-31）。',
    edit_new: '新增条目', edit_edit: '编辑条目 #{id}',
    f_name_cn: '中文名称 *', f_name_en: '英文名称', f_type: '类型 *', f_discipline: '学科 *（如：计算机/AI、生物医学、工程、社科）',
    f_org: '主办方', f_ccf: '等级 / 标签（如 CCF-A、顶流·全奖）', f_deadline: '截止日期（对外展示）',
    f_deadline_sort: '排序日期 *（YYYY-MM-DD，常年开放填 9999-12-31）', f_event: '举办时间',
    f_url: '官网链接', f_url2: '备用链接', f_highlight: '核心亮点', f_verify: '真实性校验',
    f_social: '公开评价摘要', f_social_src: '评价来源', f_save: '保存',
    v_name: '中文名称必填', v_type: '类型必填', v_disc: '学科必填', v_date: '排序日期必填', v_date_fmt: '排序日期格式应为 YYYY-MM-DD',
    confirm_del: '确认删除「{n}」？该操作不可恢复。',
    t_saved: '已更新', t_added: '已新增', t_deleted: '已删除',
    load_fail: '加载失败：', del_fail: '删除失败：', del_no_perm: '删除未生效：您可能没有管理员权限',
    save_no_perm: '保存未生效：条目不存在或您没有管理员权限',
    b_empty: '请先粘贴 JSON 数组', b_json: 'JSON 解析失败：', b_arr: '请粘贴非空 JSON 数组',
    b_allbad: '全部条目校验失败：', b_ok: '成功导入 {n} 条', b_skip_prefix: '；{n} 条校验失败被跳过：', b_run: '开始导入',
    batch_ph: '[{"name_cn":"示例会议 2027","name_en":"Example Conf 2027","type":"国际会议","discipline":"计算机/AI","deadline_sort":"2027-05-01"}]'
  }

  var EN = {
    doc_title: 'Opportunity Radar · Verified Academic Opportunities',
    subtitle_loading: 'Loading opportunities…',
    subtitle_loaded: 'Verified academic opportunities · {n} entries · deadline status computed daily',
    genbadge: '⏱ Deadline status auto-computed daily',
    stat_total: 'Total Entries', stat_conf: 'Conferences', stat_school: 'Summer Schools',
    stat_course: 'Online Courses', stat_urgent: 'Due ≤ 7 Days', stat_disc: 'Disciplines',
    mine: '⭐ My Watchlist',
    search_ph: 'Search name, organizer, highlights, rank…',
    note_html: '<b>Authenticity check:</b> only conferences listed in the CCF catalog or run by authoritative societies (IEEE / ACM / ACL …) with verifiable proceedings are included; predatory venues promising "guaranteed indexing / acceptance" are excluded. <b>Data note:</b> deadline status is computed from today automatically (red = due within 7 days). Always re-verify on the official page before applying.',
    org_label: 'Organizer',
    deadline_label: 'Application Deadline',
    event_label: 'Program Dates',
    highlight_label: 'Highlights',
    links_label: 'Official Links',
    link_home: 'Official Site ↗', link_alt: 'Alt Source ↗',
    verify_label: 'Verification',
    social_label: 'Public Reception',
    src_label: 'Source: ',
    fav_add: '☆ Track', fav_on: '★ Tracked',
    days_open: 'Year-round', days_left: '{n} days left', days_today: 'Due today!', days_ago: 'Closed {n}d ago',
    'type_国际会议': 'Conference', 'type_夏校': 'Summer School', 'type_线上课程': 'Online Course',
    'disc_全部': 'All', 'disc_计算机/AI': 'CS / AI', 'disc_生物医学': 'Biomedical', 'disc_工程': 'Engineering', 'disc_社科': 'Social Sciences',
    'st_紧急': 'Urgent', 'st_即将': 'Coming Soon', 'st_关注': 'On Watch', 'st_投稿已截止': 'Deadline Passed', 'st_常年开放': 'Year-round',
    empty_fail: 'Failed to load data. Please refresh; contact the admin if it persists.',
    load_fail_prefix: 'Failed to load: ',
    empty_mine_login: 'Log in to use My Watchlist — then you can track opportunities by deadline.',
    empty_mine: 'Nothing tracked yet. Click "☆ Track" on any card to add it here.',
    empty_search: 'No matches. Try another keyword.',
    fav_added: 'Added to My Watchlist', fav_removed: 'Removed from watchlist', fav_fail: 'Remove failed, please retry',
    email_invalid: 'Please enter a valid email address',
    sub_dup: 'This email is already subscribed',
    sub_ok: 'Subscribed! A digest of upcoming deadlines will arrive every Monday.',
    sub_html: '📅 <b>Weekly deadline digest:</b> subscribe to receive every Monday an email summary of opportunities due in the next 30 days — never miss a key deadline.',
    sub_ph: 'Enter your email', sub_btn: 'Subscribe',
    footer_html: 'Opportunity Radar · Data verified against official sites; always re-verify before applying<br><a href="admin.html">Admin</a> · Log in to track opportunities in My Watchlist',
    login: 'Log in / Sign up', logout: 'Log out', greet: '👋 {name}',
    m_title: 'Log in / Sign up', m_seg_email: 'Email Code', m_seg_phone: 'SMS Code',
    ph_email: 'Email address', ph_phone: 'Phone (11 digits)', ph_code: 'Verification code',
    btn_code: 'Get Code', btn_login: 'Log in / Sign up', m_or: 'OR', m_wechat: '💬 WeChat Login',
    m_tip: 'Unregistered emails / phones will be signed up automatically',
    sending: 'Sending…', resend: 'Resend',
    e_email_empty: 'Please enter your email', e_email_sent: 'Code sent. Please check your inbox.',
    e_code_first_email: 'Please request a code for this email first', e_code_empty: 'Please enter the code',
    e_phone_fmt: 'Enter a valid 11-digit phone number', e_phone_sent: 'Code sent via SMS.',
    e_code_first_phone: 'Please request a code for this phone first',
    e_oauth_bad: 'Invalid OAuth callback. Please log in again.',
    e_oauth_no: 'This login method is unavailable. Please contact the admin.',
    a_doc_title: 'Opportunity Radar · Admin',
    a_subtitle: 'Manage opportunity entries',
    a_badge: 'Admin only',
    gate_title_need: 'Admin Access Required', gate_text_need: 'Log in with an admin account to continue.',
    gate_title_no: 'Not an Admin', gate_text_no: 'Contact the site owner to be added to the admin list.',
    back_home: '← Back to site',
    entries: '📋 Entries', btn_new: '＋ New Entry', btn_batch: '📥 Batch Import', btn_refresh: '↻ Refresh',
    th_name: 'Name', th_disctype: 'Discipline / Type', th_level: 'Rank', th_sortdate: 'Sort Date', th_status: 'Status', th_ops: 'Actions',
    act_edit: 'Edit', act_del: 'Delete', no_data: 'No data',
    batch_title: '📥 Batch Import (JSON)',
    batch_note: 'Paste a JSON array; fields match the form. <b>name_cn, type, discipline, deadline_sort are required</b>; deadline_sort format YYYY-MM-DD (use 9999-12-31 for year-round).',
    edit_new: 'New Entry', edit_edit: 'Edit Entry #{id}',
    f_name_cn: 'Chinese Name *', f_name_en: 'English Name', f_type: 'Type *', f_discipline: 'Discipline * (计算机/AI · 生物医学 · 工程 · 社科)',
    f_org: 'Organizer', f_ccf: 'Rank / Tag (e.g. CCF-A)', f_deadline: 'Deadline (public display)',
    f_deadline_sort: 'Sort Date * (YYYY-MM-DD; 9999-12-31 = year-round)', f_event: 'Program Dates',
    f_url: 'Official URL', f_url2: 'Alt URL', f_highlight: 'Highlights', f_verify: 'Verification',
    f_social: 'Public Reception', f_social_src: 'Reception Source', f_save: 'Save',
    v_name: 'Chinese name is required', v_type: 'Type is required', v_disc: 'Discipline is required', v_date: 'Sort date is required', v_date_fmt: 'Sort date must be YYYY-MM-DD',
    confirm_del: 'Delete "{n}"? This cannot be undone.',
    t_saved: 'Updated', t_added: 'Added', t_deleted: 'Deleted',
    load_fail: 'Failed to load: ', del_fail: 'Delete failed: ', del_no_perm: 'Delete had no effect: you may lack admin permission',
    save_no_perm: 'Save had no effect: entry missing or no admin permission',
    b_empty: 'Please paste a JSON array first', b_json: 'JSON parse error: ', b_arr: 'Please paste a non-empty JSON array',
    b_allbad: 'All entries failed validation: ', b_ok: 'Imported {n} entries', b_skip_prefix: '; {n} skipped (validation): ', b_run: 'Import',
    batch_ph: '[{"name_cn":"Example Conf 2027","name_en":"...","type":"国际会议","discipline":"计算机/AI","deadline_sort":"2027-05-01"}]'
  }

  function t(key) {
    var d = lang === 'en' ? EN : ZH
    var v = d[key]
    if (v == null) v = ZH[key]
    return v == null ? key : v
  }
  function tp(key, vars) {
    var s = t(key)
    if (vars) for (var k in vars) s = s.split('{' + k + '}').join(vars[k])
    return s
  }
  function applyStatic(root) {
    var scope = root || document
    scope.querySelectorAll('[data-i18n]').forEach(function (el) { el.textContent = t(el.getAttribute('data-i18n')) })
    scope.querySelectorAll('[data-i18n-html]').forEach(function (el) { el.innerHTML = t(el.getAttribute('data-i18n-html')) })
    scope.querySelectorAll('[data-i18n-ph]').forEach(function (el) { el.placeholder = t(el.getAttribute('data-i18n-ph')) })
  }
  function setLang(l) {
    if (l !== 'zh' && l !== 'en') return
    if (l === lang) return
    lang = l
    store('or-lang', l)
    document.documentElement.lang = l === 'zh' ? 'zh-CN' : 'en'
    applyStatic()
    document.dispatchEvent(new CustomEvent('langchange'))
  }
  function toggle() { setLang(lang === 'zh' ? 'en' : 'zh') }
  function bindToggle(btnId) {
    var btn = document.getElementById(btnId)
    if (!btn) return
    var paint = function () { btn.textContent = lang === 'zh' ? 'EN' : '中文' }
    paint()
    btn.onclick = function () { toggle(); paint() }
  }

  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en'
  return { t: t, tp: tp, setLang: setLang, toggle: toggle, lang: function () { return lang }, applyStatic: applyStatic, bindToggle: bindToggle }
})()
var T = I18N.t
var TP = I18N.tp
