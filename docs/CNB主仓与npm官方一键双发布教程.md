# CNB 主仓 + 官方 npm 一键双发布教程（Staged Publishing 合规版）

> 适用：`agent-coding-kit` 制品已托管 CNB 制品库（`https://npm.cnb.cool/puffseed/ai-coding-kit/-/packages/`），需要**以 CNB 为主仓库**，并通过**一个网页按钮一键同步发布到 npm 官方源**（`https://registry.npmjs.org`）。
>
> ⚠️ **2026 政策更新（本版重构原因）**：npm 官方已确认「允许免 2FA 直发的 Bypass Token 将于 **2027 年 1 月强制吊销**（届时读 / 暂存 / 发布全部失效）」，且创建界面直接警告 `There are security risks with this option. For automation or CI/CD uses, please use Trusted Publishing instead.`——**旧版「Bypass 2FA + Read and write 直发」方案不再合规**。本版改为官方推荐的合规组合：**CI 用 stage-only 令牌把新版本送入 npm 暂存区（Staged Publishing），维护者在 npmjs.com 网页 2FA 审核一键转公开**。
>
> 调研结论不变：CNB **没有**「发布到 CNB 后自动镜像转发 npmjs」的官方开关——同步发布必须由流水线**显式再执行一次 `npm publish`**（本教程即用 `tencentcom/npm` 插件第二个 stage + `web_trigger` 按钮实现）。

---

## 一、方案对比与选型

| 方案 | 说明 | 结论 |
|------|------|------|
| tag 推送双发 | 打 tag 一条流水线两个 publish stage（CNB 直发 → npmjs 暂存） | ✅ **主线**：发版即双源同步（npmjs 落暂存区） |
| web_trigger 按钮 | 分支详情页按钮一键触发双发（可传版本号） | ✅ **主线/补线**：手动发版、半失败补发 |
| 暂存审核转公开 | 维护者在 npmjs.com 包页对暂存版本 2FA 审核转公开 | ✅ **必经环节**：官方合规要求，仅一次网页点击 |
| Bypass 2FA 直发 | CI 用 Bypass Token 直接发布公开版 | ❌ **2027-01 强制吊销**，创建界面已警告不合规 |
| CNB 制品库代理转发 | CNB 代理上游仅用于**拉取**公共包（pull-through），无 push 转发能力 | ❌ 不满足「发布同步」 |
| Trusted Publishing（OIDC） | npm 官方无 Token 发布，仅支持 GitHub Actions / GitLab CI / CircleCI | ⭕ **备选路线**：本仓已镜像 GitHub（只读），未来可在 GitHub Actions 侧实现免 Token 发布（见附录 B） |

**推荐组合**：`tag_push` 双发为主线（自动：CNB 直发 + npmjs 暂存）+ 网页按钮双发为手动入口 + 一个「仅补发 npmjs」按钮用于半失败补救 + **维护者网页 2FA 审核转公开**（官方合规的最后一次人工确认）。

---

## 二、前置准备（一次性）

### 1. CNB 侧（已完成 ✅）

- npm 制品库 `puffseed/ai-coding-kit` 已创建；发布用访问令牌已存密钥仓库 `npm-publish.yml`（见根 `README.md`「制品发布」）。
- 制品库地址**必须以 `/` 结尾**（`tencentcom/npm` 插件要求），且**不能**由 `$CNB_REPO_SLUG` 推导——npm 制品库名独立于 git 仓名。

### 2. npm 官方侧（关键，2026–2027 新规）

1. npmjs.com 注册账号并**开启 2FA**（2FA 是本方案的根基：CI 不碰 2FA，人工审核时用）。
2. 创建 **Granular Access Token（stage-only 档）**——⚠️ **不要勾选「Bypass two-factor authentication (2FA)」**（勾了会在 2027-01 被官方强制吊销，创建页已有明确警告）；**只能网页创建**，CLI 不支持。逐步操作：
   1. 登录 https://www.npmjs.com → 右上角头像 → **Access Tokens**（直达 https://www.npmjs.com/settings/<用户名>/tokens ）；
   2. **Generate New Token → Granular Access Token**（⚠️ 不要选 "Publish token" 快捷方式）；
   3. **Token name**：`agent-coding-kit-stage`；Description 选填；
   4. **Bypass two-factor authentication (2FA)**：**保持不勾**（默认不勾；勾选会出现「将被 2027-01 吊销」的红字警告）；
   5. **Allowed IP Ranges**：CNB 流水线出口 IP 不固定，留空；
   6. **Packages and scopes**：Permissions 选 **Read and write (stage only)**——CI 把新版本送入 npm 隔离暂存区（Staged Publishing），不做公开直发；Select Packages 选 **Only select packages and scopes** → 搜索选中 `agent-coding-kit`（最小权限；包首次发布前尚不存在，过渡策略见下第 4 条）；
   7. **Organizations**：No access；**Expiration**：**90 days**（最长档）——**建立轮换机制**，到期未换会 401/403；
   8. Summary 核对（应显示 *stage only* + 90 天 + 目标包）→ **Generate Token** → **立即复制**（`npm_xxxx...`，只在创建后显示一次）。
3. 存入密钥仓库 `puffseed/secrets` 根目录 `npmjs-token.yml`：

   ```yaml
   NPMJS_USER: <npm 用户名>
   NPMJS_TOKEN: <stage-only Granular Access Token>
   NPMJS_EMAIL: <维护者邮箱>
   ```

4. **首包过渡**：`agent-coding-kit` 在 npmjs 尚不存在时，stage-only 令牌的「Only select packages」选不到它——首次发布前先把 Select Packages 暂设为 **All packages**（或先在 npmjs.com 网页手动发布一次首包），首包落地后回来收紧为 Only select。
5. 包名 `agent-coding-kit` 非 scoped，**无需** `--access public`；npm 官方源**不支持密码鉴权，只能 Token**。
6. 官方构建镜像内默认 registry 可能指向 npmmirror，因此**每一步必须显式 `registry` 参数**。

---

## 三、配置步骤

> 已随本教程重构落地到仓库配置（`.cnb/web_trigger.yml` / `.cnb.yml`），此处保留关键配置供核对与迁移。

### 1. `.cnb/web_trigger.yml` 两个按钮（`reg: ^main$` 组内）

- **双发布到 npm**（`web_trigger_dual_publish`）：CNB 直发 + npmjs 暂存，输入版本号；
- **补发 npmjs 官方源**（`web_trigger_npmjs_retry`）：仅当 CNB 已成功、npmjs 半失败时补发暂存（不含 CNB stage）。

### 2. `.cnb.yml` 事件要点

- **tag 双发主线**（`publish-npm-artifact`）：CNB 直发 stage（tencentcom/npm 插件）→ **npmjs 暂存 stage（脚本式 `npm stage publish`）**；顺序先 CNB 后 npmjs，npmjs 失败用补发按钮补救；
- **`web_trigger_dual_publish` / `web_trigger_npmjs_retry`**：npmjs stage 为脚本式 ``npm stage publish``（`tencentcom/npm` 插件执行的是普通 publish，会被 stage-only 令牌拒绝），版本号经按钮输入 `$version` 对齐；`npm stage publish` 为较新 CLI 能力，流水线内先 ``npm install -g npm@latest`` 升级；令牌经临时 `~/.npmrc`` 注入、用后即删；
- 关键规则：插件任务的 `settings` 里可用 `$VAR` 引用 `imports` 注入的变量，但 **`env` / `imports` 声明的变量不会传进插件**；npm 官方源每一步**显式 registry**（镜像内缺省可能指向 npmmirror）。

---

## 四、一键发布操作流程（维护者）

1. 确认根 `package.json` `version`（或按钮输入框填一致版本号）；
2. CNB 仓库 →「代码」→「分支」→ **main 分支详情页** → 按钮「**双发布到 npm**」→ 填版本号 → 运行；
3. 构建日志：CNB publish Done；npmjs publish Done（**此时版本进入 npm 官方源隔离暂存区，尚不可公网安装**——这是合规设计的预期状态）；
4. **暂存审核转公开（一次性网页操作）**：
   - npmjs.com → 登录（2FA）→ 包页 https://www.npmjs.com/package/agent-coding-kit → **Versions / Staged** 区块（或 Settings → Staged versions）；
   - 对刚暂存的 `<版本>` 点击 **Review & approve**（完成 2FA 校验）→ 状态转 **Published**；
   - 至此 npmjs 公网可安装；**CNB 侧已在流水线直发完成，无需操作**；
5. 验证：
   - CNB：刷新 https://cnb.cool/puffseed/ai-coding-kit 看到 `agent-coding-kit@<版本>`；
   - npmjs：`npm view agent-coding-kit@<版本> version --registry https://registry.npmjs.org/` 返回版本号（审核转公开后）；
6. 半失败补救：仅 npmjs 暂存失败时，用「**补发 npmjs 官方源**」按钮重跑（CNB 已存在同版本会因 `fail_on_version_conflict` 报错属预期，补发按钮不含 CNB stage）。

> 💡 日常节奏参考：CI 双发（≈1 分钟）→ 网页审核转公开（≈10 秒）——用一次 2FA 点击换取令牌永久合规，无需 90 天轮换焦虑之外的管理负担。

---

## 五、FAQ 与风险清单

| 现象 / 风险 | 原因与处置 |
|------|------|
| npmjs 401/403 | stage-only 令牌过期（最长 90 天）/ 权限不含该包——重新生成并更新 `npmjs-token.yml` |
| 「Token will be revoked in January 2027」警告 | 创建令牌时勾了 **Bypass 2FA**——该类令牌 2027-01 强制吊销；**重建为不勾 Bypass 的 stage-only 令牌**并更新 `npmjs-token.yml`（旧 Bypass 令牌立即手动删除） |
| 发布进了暂存区没公开 | **预期行为**（Staged Publishing）——按第四章第 4 步在 npmjs.com 包页 2FA 审核转公开 |
| stage-only 令牌 publish 报错 / 无法直发 | **预期行为**：stage-only 令牌被禁止普通 `npm publish`——必须用 **`npm stage publish`** 暂存（配置已内置；CLI 版本过旧先 `npm install -g npm@latest`） |
| 暂存命令找不到（npm stage 不是命令） | 镜像内 npm 版本过旧——流水线脚本已内置 `npm install -g npm@latest` 升级后再执行 |
| 要求 OTP | CI 无法交互输 OTP——本方案 CI 只做暂存（无需 OTP）；公开动作由维护者在网页 2FA 完成 |
| 版本冲突 | 该版本已发布 / 已暂存未审核（暂存占位也会冲突）——先在 npmjs 包页处理暂存版本，再递增 `version` 重跑 |
| 发错源 | 构建镜像默认 registry 可能指向 npmmirror——所有 publish stage **必须显式 `registry`**；官方源地址写 `https://registry.npmjs.org/`（带尾斜杠） |
| `env` 变量传不进插件 | 插件任务只能读系统变量与 `settings` 内 `$VAR` 引用，`env`/`imports` 变量不直达插件 |
| 双源版本分叉 | 两边版本必须一致；可在流水线加 `npm view agent-coding-kit@$version version` 前置校验 |
| Token 安全 | 令牌只存密钥仓库经 `imports` 注入，不落本仓 / 本地 / 日志；90 天到期即轮换；stage-only 权限最小化（仅该包、无组织） |
| 暂存区长期无人审核 | 团队约定：发版当日完成网页审核；可在维护者群 / 日历提醒（npm 暂存版本长时间未审核会被清理） |
| 未来免 Token 免审核 | Trusted Publishing（OIDC）仅支持 GitHub Actions / GitLab CI / CircleCI——本仓 GitHub 为只读镜像；若未来在 GitHub Actions 侧开发布工作流，可迁 `npm trust` 可信发布，暂存审核也可由策略放宽（见附录 B） |

---

## 附录 A：与旧版（Bypass 2FA 直发）的差异速查

| 维度 | 旧版（已废弃） | 本版（合规） |
|------|------|------|
| 令牌类型 | Granular + **Bypass 2FA** | Granular + **stage only**（不勾 Bypass） |
| 权限 | Read and write (publish and stage) | Read and write (stage only) |
| CI 产出 | 公开可安装版本 | 隔离暂存版本（`npm stage publish`） |
| 人工环节 | 无 | npmjs 网页 2FA 审核转公开（约 10 秒） |
| 令牌寿命 | 2027-01 强制吊销 | 长期有效（90 天轮换） |
| 仓库配置 | `.cnb.yml` / `web_trigger.yml` | **无需改动**（stage 名与注释已更新） |

## 附录 B：备选演进——GitHub Actions Trusted Publishing（免 Token）

本仓已同步 GitHub 镜像（https://github.com/puffseed/coding-kit，当前只读）。若未来希望完全免令牌：

1. GitHub 仓开启 Actions + 配置 npm Trusted Publishing（OIDC，绑定 workflow 文件名与环境）；
2. 打 tag 时 GitHub Actions 以 OIDC 免令牌发布 npmjs（Trusted Publishing 路线，无需暂存审核）；
3. CNB 侧保留 tag 双发主线中的 CNB stage（内部消费源），npmjs stage 可移除；
4. 注意 GitHub 仓「严禁直接改码」的镜像纪律——发布工作流仅消费 tag，不产生代码变更。

---

## 六、参考

- CNB npm 插件：https://cnb.cool/cnb/plugins/tencentcom/npm （参数：registry / folder / fail_on_version_conflict / tag / access / skip_whoami）
- CNB 手动触发按钮：https://docs.cnb.cool/zh/build/web-trigger.html
- CNB npm 制品库：https://docs.cnb.cool/zh/artifact/npm.html
- npm Staged Publishing / Granular Access Token / Trusted Publishing / Bypass 废止公告：npm 官方文档（docs.npmjs.com）与 npmjs.com 创建页警告文案
