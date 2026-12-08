/* 站点配置（发布到 GitHub Pages 等静态托管时在这里填写）
 * feedbackUrl：家长反馈与订阅预约提交到哪里。
 *   · 留空：如果页面由 server.js 提供，自动提交到 /api/feedback（后台查看：/api/admin/feedback?token=ADMIN_TOKEN）
 *   · 静态托管：填任意接收 JSON POST 的地址，例如自己部署的 server.js 的 https://你的域名/api/feedback，或 Formspree 表单地址
 * paywall：会员内容是否上锁。支付渠道接通前保持 false（全部内容免费开放）。 */
window.MOMO_CONFIG = {
  feedbackUrl: "",
  paywall: false,
  version: "3.0"
};
