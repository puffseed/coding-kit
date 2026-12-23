# npm 官方源发布令牌申请教程（Granular Access Token · Bypass 2FA）

> 适用：`agent-coding-kit` 通过 CNB 流水线发布到 npm 官方源（`https://registry.npmjs.org`）时所需的发布令牌。
> 背景：npm 经典（Classic）publish token 已于 **2025-11 停止签发、存量陆续吊销**；npm 官方现行的自动化发布方式是 **Granular Access Token（细粒度访问令牌）+ 勾选「Bypass two-factor authentication (2FA)」**。CI 流水线无人输入 6 位验证码，**必须**勾选 Bypass，否则发布报 403。
> 配套教程：[`CNB主仓与npm官方一键双发布教程.md`](./CNB主仓与npm官方一键双发布教程.md)（流水线 YAML 与密钥注入写法）。

---

## 一、前提

1. **npm 账号已开启 2FA**（TOTP 验证器）：`npmjs.com` → 右上角头像 → **Account Settings → Two-Factor Authentication** → 启用 *Auth and writes*。
   - 说明：Bypass 2FA 令牌只对「用该令牌执行发布动作」免 2FA；账号登录与网页操作仍受 2FA 保护，两者互补不冲突。
2. 账号已是 `agent-coding-kit` 包的维护者（首次发布前包不存在，见步骤三第 7 步的过渡策略）。
3. 权限：仅维护者本人操作；令牌等同于发布密码，全程不进 git / 聊天 / 截图。

---

## 二、创建令牌（npmjs.com 网页，逐项对照）

> Granular Token **只能网页创建**（CLI 暂不支持）；整表单在页面 *New Granular Access Token* 下完成。

1. 登录 https://www.npmjs.com → 右上角头像 → **Access Tokens**（或直达 https://www.npmjs.com/settings/<用户名>/tokens ）。
2. 点 **Generate New Token** → 选 **Granular Access Token**（⚠️ 不要选 "Publish token" 快捷方式——它默认不勾 Bypass，发布仍会 403）。
3. **Token name**：`agent-coding-kit-publish`（便于识别用途）。
4. **Description**（可选）：`CNB CI 发布令牌（agent-coding-kit）`。
5. ✅ **勾选「Bypass two-factor authentication (2FA)」**——本教程的关键项：
   - 位置：Description 下方、Allowed IP ranges 上方；默认不勾选；
   - 勾选后即使账号 / 包级别开了 2FA，该令牌发布时也不要求 OTP；
   - ⚠️ 2026-08 起 Bypass **不适用于账户身份 / 治理类操作**（改设置、建组织等）——这些仍需登录时交互式 2FA，属预期行为；
6. **Allowed IP Ranges**（可选）：CNB 流水线出口 IP 不固定，**留空**；若 CNB 能提供固定出口 IP 段，可按 CIDR 填写收紧。
7. **Packages and scopes**：
   - **Permissions**：选 **Read and write (publish and stage)**（直发新版本；保守可选 *stage only*——但那要求发布后人工到 npmjs 网页审核转公开，与我们全自动流水线不匹配）；
   - **Select Packages**：选 **Only select packages and scopes** → 搜索并选中 `agent-coding-kit`（最小权限，泄露时爆炸半径只有一个包）。
8. **Organizations**：**No access**（本仓无 npm 组织）。
9. **Expiration**：**90 days**（npm 最长档；选 Custom 也可，但建议不超过 90 天并配合轮换）。
10. 检查底部 Summary（应显示：read and write 访问 `agent-coding-kit` · 到期日）→ 点 **Generate Token**。
11. **立即复制令牌**（`npm_xxxx...` 一长串）——**只在创建后显示一次**，刷新即不可见。

---

## 三、首次发包的过渡策略

包在 npm 官方源**首次发布前不存在**，第 7 步的包下拉里搜不到 `agent-coding-kit`。两种做法：

- **方案 A（推荐）**：首包用 `All packages` 权限的令牌先发一次 → 包创建成功后，立刻按上表重建一个「仅 `agent-coding-kit`」的最小权限令牌替换密钥仓库里的值，并吊销宽权限令牌。
- **方案 B**：先在 npmjs.com 网页手动发布首版（走 `npm publish --otp=<6 位验证码>` 或网页 Publish 流程），再创建最小权限令牌交给 CI。

---

## 四、注入 CNB 密钥仓库（流水线用）

在 `puffseed/secrets` 仓根新增 / 更新 `npmjs-token.yml`（经 CNB `imports` 注入流水线，不落本仓、不落本地）：

```yaml
NPMJS_USER: <npm 用户名>
NPMJS_TOKEN: <上一步复制的 npm_xxxx...>
NPMJS_EMAIL: <维护者邮箱>
```

流水线侧消费写法见 [`CNB主仓与npm官方一键双发布教程.md`](./CNB主仓与npm官方一键双发布教程.md) 第三章（`tencentcom/npm` 插件 `settings.username/token/email` + `registry: https://registry.npmjs.org/` + `skip_whoami: true`）。

---

## 五、本地验证令牌（可选，验证后清除）

```bash
# 写入本机 npm 配置（仅验证用；不要提交到任何仓库）
npm config set //registry.npmjs.org/:_authToken=npm_你的令牌

# 验证身份（应输出 npm 用户名）
npm whoami --registry https://registry.npmjs.org/

# 试探发布权限（Dry Run，不真实发布）
npm publish --dry-run --registry https://registry.npmjs.org/

# 验证完立即从本机清除
npm config delete //registry.npmjs.org/:_authToken
```

---

## 六、轮换（90 天到期前）

1. npmjs.com → Access Tokens → **Generate New Token**，按第二章重建（建议生成新令牌先入库，再吊销旧的，实现零停机切换）；
2. 更新密钥仓库 `npmjs-token.yml` 的 `NPMJS_TOKEN`；
3. npmjs.com 页面 **Delete** 旧令牌（下次流水线用新令牌自动生效）；
4. 建议同步在日历 / 待办建 90 天提醒；离职或令牌疑似泄露时**立即吊销**。

---

## 七、常见报错速查

| 报错 | 原因 | 处置 |
|------|------|------|
| `403 Forbidden - Two-factor authentication or granular access token with bypass 2fa enabled is required to publish packages` | 令牌未勾 Bypass 2FA（常见于误选 "Publish token" 快捷方式），或用的是 session token | 按第二章重建并勾选 Bypass |
| `401 Unable to authenticate ... invalid token` | 令牌被删除 / 已过期 / 复制不完整 | 重建令牌并更新密钥仓库 |
| `403 You do not have permission to publish "agent-coding-kit"` | Packages 权限未包含该包，或账号不是维护者 | 重建令牌选中该包；或先把账号加为包维护者 |
| `EPUBLISHCONFLICT ... cannot publish over the previously published versions` | 版本号已发布（npm 不可覆盖） | 递增 `package.json` version 后重跑 |
| 发布成功但包页 404 / 镜像看不到 | npm 页面 / 镜像同步延迟（1–5 分钟）；或包进入 **Staged Publishing** 审核区 | 直接查 registry：`npm view agent-coding-kit@<版本> version --registry https://registry.npmjs.org/`；若被 staged，到 npmjs.com 包设置页人工 2FA 审核转公开 |
| `ENEEDAUTH` | 构建镜像默认 registry 指向 npmmirror，未带鉴权 | publish stage 必须显式 `registry: https://registry.npmjs.org/`（带尾斜杠） |

---

## 八、安全清单

- [ ] 令牌只存密钥仓库 `puffseed/secrets`（经 `imports` 注入 CI），不落本仓 / 本地 `.npmrc`（验证后即删）/ 聊天 / 截图
- [ ] 最小权限：仅 `agent-coding-kit` 一个包 + Read and write (publish and stage)，不选 All packages（首包过渡期除外）
- [ ] 勾选了 Bypass 2FA（CI 发布刚需），账号本身 2FA 保持开启
- [ ] 有效期 ≤ 90 天，已建轮换提醒；过期令牌在网页吊销
- [ ] `agent-coding-kit` 已加入包维护者账号，令牌与账号一一对应（可审计）
