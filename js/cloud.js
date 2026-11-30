// 学术机会雷达 · 云服务客户端
// SDK（CDN Form B，@dev 通道）经 index.html/admin.html 中的 <script> 先行加载，
// 此处在 SDK 加载后初始化唯一 cloud 实例，Auth / Database 共用。
var cloud = WorkBuddyCloud.createWorkBuddyCloud({
  endpoint: 'https://opportunity-radar-07814.app.workbuddy.host',
  oauthRelayBaseUrl: 'https://www.workbuddy.cn/v2/as/genie-baas/oauth',
  publishableKey: 'wbpk_8KtmzK2nHXc9U6Ai9Bob45_p5XWq2WxJYvWFnlejOcy6ddBZXpUekew',
})

// —— 通用小工具 ——
function escHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;')
}

// 截止状态按「今天」自动计算：常年开放 → 截止日期远近 → 已截止
function calcStatus(deadlineSort) {
  if (!deadlineSort) return '关注'
  if (deadlineSort === '9999-12-31') return '常年开放'
  var today = new Date(); today.setHours(0, 0, 0, 0)
  var d = new Date(deadlineSort + 'T00:00:00')
  if (isNaN(d.getTime())) return '关注'
  var diff = Math.round((d - today) / 86400000)
  if (diff < 0) return '投稿已截止'
  if (diff <= 7) return '紧急'
  if (diff <= 30) return '即将'
  return '关注'
}

function daysLeft(deadlineSort) {
  if (!deadlineSort || deadlineSort === '9999-12-31') return null
  var today = new Date(); today.setHours(0, 0, 0, 0)
  var d = new Date(deadlineSort + 'T00:00:00')
  if (isNaN(d.getTime())) return null
  return Math.round((d - today) / 86400000)
}

// 状态排序权重（列表展示顺序）
var STATUS_ORDER = { '紧急': 0, '即将': 1, '关注': 2, '投稿已截止': 3, '常年开放': 4 }
