# 测算码说明
- 验证码：`BZ` + 4 位，每码 3 次，跨设备计数；同一标签页会话内「再测一次」不重复扣次。仍走 Mantle 集合 `bz/`，不走订单号这条显示次数
- 小红书订单号：整段贴上来，只接受 `P` + 18 位数字，并拒绝重复块和逐位 ±1。不是 18 位（含 19 位）、重复块或逐位 ±1 都提示「订单号格式不对」，不会开始，也不会发出请求。格式通过后页面直接开始，不请求 `*.vercel.app`，也不读写 Mantle `orders/`。第一次开始提示「验证成功，还可以测 2 次」；「再测一次」再记一次（「还可以测 1 次」，然后「这是最后一次」）。刷新、继续这一次、结果恢复不改变这次显示。显示满 3 次之后仍可进入，提示「验证成功」。显示次数按订单号记在 `bazi_love_order_uses`。格式示例（非真实订单）：`P202611280256000219`
- 存储：MantleDB namespace `catquiz-zph420-codes`，集合 `bz/`（与猫咪测试的 `c/` 互不通用）。订单号不写入此集合
- 造码：`MANTLE_CREDS=/path/mantle.json ./tools/mint.sh 20`
- 查余量：`MANTLE_CREDS=... ./tools/list-codes.sh BZXXXX`
- 链接直达：`https://zengpenghui420-glitch.github.io/bazi-love/?code=BZXXXX`
