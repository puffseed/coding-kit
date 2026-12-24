# CNB 主仓 & npm 官方源双发布教程（从 0 到 1）

> 目标：`agent-coding-kit` 以 **CNB 制品库为主仓库**（`https://npm.cnb.cool/puffseed/agent-coding-kit/-/packages/`），并通过 **main 分支详情页一个按钮**或**打 tag** 一键同步发布到 npm 官方源（`https://registry.npmjs.org`）。
> 本教程整合了从零配置到首次发布、日常发版的完整链路，并覆盖 npm 2026–2027 的 **Staged Publishing（暂存发布）合规要求**——旧的「Bypass 2FA 直发」令牌将于 2027-01 被官方强制吊销，**不可再使用**（本仓库 docs 下的旧 Bypass 教程已随本教程下线）。
> 仓库配置（`.cnb.yml` / `.cnb/web_trigger.yml`）已按本教程落地；本文是操作与原理的唯一权威说明。

---

## 一、整体方案（先看懂再动手）

**发布拓扑**：CNB = 主仓库（内部消费源，流水线直发）+ npm 官方源 = 公开源（流水线**暂存**，维护者网页 2FA 审核转公开）。

| 方案 | 说明 | 结论 |
|------|------|------|
| tag 推送双发 | 打 `v*` tag 一条流水线两个 stage（CNB 直发 → npmjs 暂存） | ✅ **主线**：发版即双源同步 |
| web_trigger 按钮 | main 分支详情页按钮一键触发双发（可传版本号） | ✅ **手动入口 / 半失败补发** |
| 暂存审核转公开 | 维护者在 npmjs.com 包页对暂存版本做一次 2FA 审核 | ✅ **必经环节**：官方合规要求，约 10 秒网页点击 |
| Bypass 2FA 直发 | CI 用 Bypass Token 直接发布公开版 | ❌ **2027-01 强制吊销**（创建页有红字警告），已废弃 |
| CNB 代理转发 | CNB 代理仅支持拉取（pull-through），无 push 转发 | ❌ 不满足「发布同步」 |
| Trusted Publishing（OIDC） | 免 Token，仅 GitHub Actions / GitLab CI / CircleCI | ⭕ 备选：本仓 GitHub 为只读镜像，未来可迁（文末附录 B） |

**为什么 npmjs 要走「暂存 + 人工审核」**：npm 2026 新规禁止 CI 令牌免 2FA 直发公开版本。合规解法是 CI 用 **stage-only 令牌**执行 `npm stage publish` 把新版本送入隔离暂存区，再由维护者在 npmjs.com 完成一次 2FA 审核转公开——CI 不碰 2FA，人工只点一次确认。

**日常发版节奏**：改版本号 → CI 双发（≈1 分钟）→ npmjs 网页审核转公开（≈10 秒）→ 完成。

> 💡 **暂存占位版本（0.0.0-stage）**：npm 在包尚无公开版本时会自动创建一个 `0.0.0-stage` 占位版本（包页显示 Temporary Holding Version / awaiting a staged release）——它是暂存机制的一部分，审核通过后真实版本即取代其语义，无需手动删除。

---

## 二、从 0 到 1：前置准备（一次性）

### 1. CNB 侧（本仓已完成 ✅）

- npm 制品库 `puffseed/agent-coding-kit` 已创建；CNB 发布令牌存于密钥仓库 `puffseed/secrets` 根目录 `npm-publish.yml`（`NPM_TOKEN / NPM_TOKEN_USER_NAME`）。
- 制品库地址**必须以 `/` 结尾**（`tencentcom/npm` 插件要求），且**不能**由 `$CNB_REPO_SLUG` 推导——npm 制品库名独立于 git 仓名。

### 2. npmjs 账号与 stage-only 令牌（关键，逐步操作）

1. npmjs.com 注册账号并**开启 2FA**（2FA 是本方案根基：CI 不碰 2FA，人工审核时用）。
2. 创建 **Granular Access Token（stage-only 档）**——只能网页创建，CLI 不支持：
   1. 登录 https://www.npmjs.com → 右上角头像 → **Access Tokens**（直达 https://www.npmjs.com/settings/<用户名>/tokens ）；
   2. **Generate New Token → Granular Access Token**（不要选 "Publish token" 快捷方式）；
   3. **Token name**：`agent-coding-kit-stage`；Description 选填；
   4. **Bypass two-factor authentication (2FA)**：**保持不勾**（默认不勾；勾选会出现「2027-01 吊销」红字警告，且 Summary 会提示 direct publishing without 2FA 不可用）；
   5. **Allowed IP Ranges**：CNB 流水线出口 IP 不固定，留空；
   6. **Packages and scopes**：Permissions 选 **Read and write (stage only)**；Select Packages 选 **Only select packages and scopes** → 搜索选中 `agent-coding-kit`（首包发布前搜不到，过渡策略见第 4 条）；
   7. **Organizations**：No access；**Expiration**：**90 days**（最长档，到期轮换）；
   8. Summary 核对（stage only + 90 天 + 目标包）→ **Generate Token** → **立即复制**（`npm_xxxx...` 只显示一次）。
3. 存入密钥仓库 `puffseed/secrets` 根目录 `npmjs-token.yml`：

   ```yaml
   NPMJS_USER: <npm 用户名>
   NPMJS_TOKEN: <stage-only Granular Access Token>
   NPMJS_EMAIL: <维护者邮箱>
   ```

4. **首包过渡策略**：npmjs 上还没有 `agent-coding-kit` 时，"Only select packages" 搜不到它——先把 Select Packages 暂设为 **All packages** 发布首包，首包转公开后再回来收紧为 Only select。
5. 其他要点：包名非 scoped 无需 `--access public`；npm 官方源只认 Token；构建镜像内缺省 registry 可能指向 npmmirror，**每一步必须显式 `registry` 参数**。

### 3. 仓库配置（已落地 ✅，此处说明对应关系）

| 入口 | 触发事件 | 行为 |
|------|------|------|
| 按钮「双发布到 npm」 | `web_trigger_dual_publish` | 版本对齐 → CNB 直发 → npmjs 暂存 |
| 按钮「补发 npmjs 官方源」 | `web_trigger_npmjs_retry` | 版本对齐 → 仅 npmjs 暂存（不重发 CNB） |
| 打 `v*` tag | `tag_push · publish-npm-artifact` | 版本对齐 tag → CNB 直发 → npmjs 暂存 |

**npmjs 暂存 stage 实现（脚本式，非插件）**——官方规则：stage-only 令牌被禁止普通 `npm publish`，必须用 `npm stage publish`：

```yaml
- name: 暂存到 npm 官方源（Staged Publishing，网页 2FA 审核转公开）
  image: node:22-alpine        # 需要自带 npm 的镜像（缺省构建镜像无 node）
  script: |
    npm install -g npm@latest   # npm stage publish 是较新 CLI 能力，先升级
    echo "//registry.npmjs.org/:_authToken=${NPMJS_TOKEN}" >> ~/.npmrc
    npm whoami --registry=https://registry.npmjs.org/
    npm stage publish --tag latest --registry=https://registry.npmjs.org/
    rm -f ~/.npmrc              # 令牌用后即删，不落日志
  imports:
    - "https://cnb.cool/puffseed/secrets/-/blob/main/npmjs-token.yml"
```

**CNB 直发 stage 实现（插件式）**——`tencentcom/npm` 插件 + `registry: https://npm.cnb.cool/...` + `fail_on_version_conflict: true`（详见 `.cnb.yml`）。

**CNB 流水线三条铁律**（踩坑实录）：
1. 用到 npm 的脚本 stage **必须显式 `image`**（缺省镜像无 node，报 `npm: command not found`）；
2. 多行脚本用 YAML 字面量 `|`（折叠标量 `>` 会把注释与命令合并成一行，整行被 `#` 注释掉）；
3. 版本对齐脚本「一致则跳过」（`npm version` 对相同版本报 `Version not changed`）：
   `[ "$(node -p "require('./package.json').version")" = "$version" ] || npm version $version --no-git-tag-version`

---

## 三、从 0 到 1：首次发布实操（以 0.0.1 为例）

> 前提：`package.json` `version` 已改为初始版本（如 `0.0.1`），且上述令牌 / 密钥就绪。

1. **提交推送**到 main（改动含 `package.json`、`.cnb.yml`、`.cnb/web_trigger.yml`）；
2. **触发双发**：CNB 仓库 →「代码」→「分支」→ main 分支详情页 → 按钮「**双发布到 npm**」→ 版本号填 `0.0.1` → 运行；
3. **看日志**：
   - 「发布到 CNB npm 制品库（主仓库）」Done → CNB 直发完成；
   - 「暂存到 npm 官方源」出现 `npm whoami`（你的用户名）与 stage publish 成功输出 → 版本进入 npm **暂存区**（此时公网 `npm view` 报 404 属正常）；
4. **暂存审核转公开（首包必做，实测 UI 路径）**：
   - 浏览器登录 https://www.npmjs.com （2FA 验证）→ 包页 https://www.npmjs.com/package/agent-coding-kit → 打开 **「1 Versions」标签页**；
   - Version History 上方可见提示 **「Staged: Maintainer approval is required. **Review it in Staged Packages**.」**——点击 **Review it in Staged Packages** 链接；
   - 进入 **Staged Packages** 审核页（左侧导航 Staged Packages 亦可直达），卡片列出暂存的 `0.0.1`（含 SHA 与暂存时间）；可先点 **Inspect** 核对 tarball 摘要；
   - 点绿色 **「✓ Approve」** → 弹出 **2FA 验证**（输入验证器 App 6 位 OTP）→ 版本转 **Published**；⚠️ 红色 **Reject** 是拒绝并丢弃暂存版本，勿误点；
   - 回包页刷新：Current Tags 的 `latest` 应指向 `0.0.1`（占位 0.0.0-stage 不再是 latest）；
   - 找不到入口的备选：头像 → **Staged Packages**（左侧导航）按包名过滤；或 Versions 标签页的 Review 链接；实在没有时走 Contact Us 工单（说明维护者身份与 npm stage publish 已暂存，请求协助转公开）；
5. **验证双源**：
   - CNB：https://cnb.cool/puffseed/agent-coding-kit 出现 `agent-coding-kit@0.0.1`；
   - npmjs：`npm view agent-coding-kit@0.0.1 version --registry https://registry.npmjs.org/` 返回 `0.0.1`；
6. **首包后收尾（令牌收紧）**：Select Packages 创建后不可编辑——收紧 = 重建 + 替换 + 删除：
   1. Access Tokens → **Generate New Token** → Granular Access Token（name 如 `agent-coding-kit-stage-2`；Bypass 不勾；**stage only**；Select Packages = **Only select: agent-coding-kit**（此时已能搜到）；90 days）→ 复制新令牌；
   2. 更新密钥仓库 `npmjs-token.yml` 的 `NPMJS_TOKEN` 为新令牌（提交）；
   3. 回 Access Tokens → 勾选旧令牌 → **Delete Selected Tokens** 删除；
   4. 验证：下次双发流水线「暂存」stage 出现 `npm whoami` + stage publish 成功即新令牌生效。

✅ **至此 0 → 1 全流程完成**：两源均有 `0.0.1`，令牌合规且最小权限，后续发版按第四章 SOP 循环。

---

## 四、日常发版 SOP

1. 递增 `package.json` `version`（0.0.2 / 0.1.0…；npm 版本不可重发，已暂存未审核的版本也会占位冲突）→ 提交推送；
2. 打 `v<版本>` tag（自动双发主线）**或** 按钮填一致版本号手动双发；
3. 流水线绿后，npmjs 包页对新暂存版本 **Review & approve**（2FA）转公开；
4. 验证双源 → 完毕。

**半失败补救**：CNB 成功而 npmjs 暂存失败时，用「**补发 npmjs 官方源**」按钮重跑（不含 CNB stage；CNB 同版本会因版本冲突报错属预期）。

---

## 五、FAQ 与风险清单

| 现象 / 风险 | 原因与处置 |
|------|------|
| `npm: command not found` | 脚本 stage 未指定镜像（缺省构建镜像无 node）——已统一 `image: node:22-alpine` |
| `npm error Version not changed` | 按钮版本号与 `package.json` 相同——版本对齐已改为一致则跳过；递增版本号再发新版 |
| 脚本整行被注释 / 没执行 | YAML 折叠标量 `>` 把 `#` 注释与命令合并——多行脚本一律用字面量 `\|` |
| stage-only 令牌 publish 报错 / 无法直发 | **预期行为**：必须用 `npm stage publish` 暂存（配置已内置） |
| `npm stage` 不是命令 | 镜像 npm 版本过旧——脚本已内置 `npm install -g npm@latest` |
| 「Token will be revoked in January 2027」 | 创建令牌时勾了 Bypass 2FA——重建不勾 Bypass 的 stage-only 令牌，旧的立即删除 |
| npmjs 401/403 | 令牌过期（90 天）/ 包范围不含该包——重新生成并更新 `npmjs-token.yml` |
| 发布进了暂存区没公开 | **预期行为**——按第三章第 4 步网页 2FA 审核转公开 |
| 要求 OTP | CI 无法交互输 OTP——CI 只做暂存；转公开由维护者网页 2FA 完成 |
| 版本冲突 | 已发布 / 已暂存未审核——先处理暂存版本，再递增重跑 |
| 发错源 | 镜像缺省 registry 可能指向 npmmirror——所有发布步骤显式 `registry`（官方源带尾斜杠） |
| `env` 变量传不进插件 | 插件只读系统变量与 `settings` 内 `$VAR` 引用 |
| 双源版本分叉 | 两边版本必须一致；可加 `npm view` 前置校验 |
| 暂存区长期无人审核 | 团队约定发版当日审核（暂存版本长期未审核会被清理） |
| Token 安全 | 令牌只存密钥仓库经 `imports` 注入；90 天轮换；stage-only 权限最小化 |

---

## 附录 A：与旧版（Bypass 2FA 直发）的差异速查

| 维度 | 旧版（已废弃） | 本版（合规） |
|------|------|------|
| 令牌类型 | Granular + **Bypass 2FA** | Granular + **stage only**（不勾 Bypass） |
| 权限 | Read and write (publish and stage) | Read and write (stage only) |
| CI 产出 | 公开可安装版本 | 隔离暂存版本（`npm stage publish`） |
| 人工环节 | 无 | npmjs 网页 2FA 审核转公开（约 10 秒） |
| 令牌寿命 | 2027-01 强制吊销 | 长期有效（90 天轮换） |

## 附录 B：备选演进——GitHub Actions Trusted Publishing（免 Token 免审核）

本仓已同步 GitHub 镜像（https://github.com/puffseed/coding-kit，只读）。未来若要完全免令牌：GitHub 仓开启 Actions 并绑定 npm Trusted Publishing（OIDC）→ 打 tag 时由 GitHub Actions 免令牌发布 npmjs（无需暂存审核）→ CNB 侧保留直发 stage、移除 npmjs 暂存 stage。注意 GitHub 仓「严禁直接改码」纪律——工作流仅消费 tag。

---

## 六、参考

- CNB npm 插件：https://cnb.cool/cnb/plugins/tencentcom/npm
- CNB 手动触发按钮：https://docs.cnb.cool/zh/build/web-trigger.html
- CNB npm 制品库：https://docs.cnb.cool/zh/artifact/npm.html
- npm Staged Publishing / `npm stage publish` / Granular Access Token / Trusted Publishing / Bypass 废止公告：docs.npmjs.com 与 npmjs.com 创建页警告文案
