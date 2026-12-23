# CNB 主仓 + 官方 npm 一键双发布教程

> 适用：`agent-coding-kit` 制品已托管 CNB 制品库（`https://npm.cnb.cool/puffseed/ai-coding-kit/-/packages/`），需要**以 CNB 为主仓库**，并通过**一个网页按钮一键同步发布到 npm 官方源**（`https://registry.npmjs.org`）。
> 调研结论先行：CNB **没有**「发布到 CNB 后自动镜像转发 npmjs」的官方开关——同步发布必须由流水线**显式再执行一次 `npm publish`**（本教程即用 `tencentcom/npm` 插件第二个 stage + `web_trigger` 按钮实现）。

---

## 一、方案对比与选型

| 方案 | 说明 | 结论 |
|------|------|------|
| tag 推送双发 | 打 tag 一条流水线两个 publish stage（CNB → npmjs） | ✅ **主线**：发版即双源同步 |
| web_trigger 按钮 | 分支详情页按钮一键触发双发（可传版本号） | ✅ **主线/补线**：手动发版、半失败补发 |
| CNB 制品库代理转发 | CNB 代理上游仅用于**拉取**公共包（pull-through），无 push 转发能力 | ❌ 不满足「发布同步」 |
| Trusted Publishing（OIDC） | npm 官方无 Token 发布，仅支持 GitHub Actions / GitLab CI / CircleCI | ❌ **CNB 不在 OIDC 白名单**，暂不可用（未来若走 GitHub Actions 可迁） |

**推荐组合**：`tag_push` 双发为主线（自动）+ 网页按钮双发为手动入口 + 一个「仅补发 npmjs」按钮用于半失败补救。

---

## 二、前置准备（一次性）

### 1. CNB 侧（已完成 ✅）

- npm 制品库 `puffseed/ai-coding-kit` 已创建；发布用访问令牌已存密钥仓库 `npm-publish.yml`（见根 `README.md`「制品发布」）。
- 制品库地址**必须以 `/` 结尾**（`tencentcom/npm` 插件要求），且**不能**由 `$CNB_REPO_SLUG` 推导——npm 制品库名独立于 git 仓名。

### 2. npm 官方侧（关键，2025–2026 新规）

1. npmjs.com 注册账号并**开启 2FA**。
2. 创建 **Granular Access Token**（经典 classic publish token 已于 2025-11 停发、存量已吊销；**只能网页创建**，CLI 不支持）——逐步操作：
   1. 登录 https://www.npmjs.com → 右上角头像 → **Access Tokens**（直达 https://www.npmjs.com/settings/<用户名>/tokens ）；
   2. **Generate New Token → Granular Access Token**（⚠️ 不要选 "Publish token" 快捷方式——它默认不勾 Bypass，发布仍会 403）；
   3. **Token name**：`agent-coding-kit-publish`；Description 选填；
   4. ✅ **勾选「Bypass two-factor authentication (2FA)」**（Description 下方、Allowed IP ranges 上方，默认不勾）——CI 无法交互输入 OTP，必须 bypass；或改走 npmjs 网页手动发布。注：Bypass 仅豁免发布动作，账号登录/网页治理操作仍需 2FA，属预期；
   5. **Allowed IP Ranges**：CNB 流水线出口 IP 不固定，留空；
   6. **Packages and scopes**：Permissions 选 **Read and write (publish and stage)**（选 *stage only* 会进暂存区等人工审核，与全自动流水线不匹配）；Select Packages 选 **Only select packages and scopes** → 搜索选中 `agent-coding-kit`（最小权限；包首次发布前尚不存在，过渡策略见详细教程第三章）；
   7. **Organizations**：No access；**Expiration**：**90 days**（最长档）——**建立轮换机制**，到期未换会 401/403；
   8. Summary 核对 → **Generate Token** → **立即复制**（`npm_xxxx...`，只在创建后显示一次）。

   > 完整教程（含首包过渡、本地验证、轮换、报错速查）：[`npm官方源Bypass2FA令牌申请教程.md`](./npm官方源Bypass2FA令牌申请教程.md)
3. 存入密钥仓库 `puffseed/secrets` 根目录 `npmjs-token.yml`：

   ```yaml
   NPMJS_USER: <npm 用户名>
   NPMJS_TOKEN: <Granular Access Token>
   NPMJS_EMAIL: <维护者邮箱>
   ```

4. 包名 `agent-coding-kit` 非 scoped，**无需** `--access public`；npm 官方源**不支持密码鉴权，只能 Token**。
5. 注意：npm 官方源 2026 年起对部分包启用 **Staged Publishing**（先入隔离暂存区、维护者网页/CLI 人工 2FA 审核后才公开）——若命中需到 npmjs.com 包设置里确认并留意构建日志；官方构建镜像内默认 registry 可能指向 npmmirror，因此**每一步必须显式 `registry` 参数**。

---

## 三、配置步骤

### 1. `.cnb/web_trigger.yml` 增加两个按钮

> `.cnb/web_trigger.yml` **不支持 imports**；按钮触发的事件须在 `.cnb.yml` 配置；仅显示在「代码 → 分支详情页」。在现有 `reg: ^main$` 组内追加：

```yaml
branch:
  - reg: ^main$
    buttons:
      # …… 既有「发布 npm 制品」（CNB 单源）……
      - name: 双发布到 npm
        description: CNB 制品库 + npmjs 官方源一键同步发布（输入版本号，与 package.json 一致）
        event: web_trigger_dual_publish
        groupName: 制品发布
        permissions:
          roles: [master]
        inputs:
          version:
            name: 版本号
            type: input
            required: true
            default: "0.3.1"

      - name: 补发 npmjs 官方源
        description: 仅当 CNB 已发布成功、npmjs 失败时补发（不重发 CNB）
        event: web_trigger_npmjs_retry
        groupName: 制品发布
        permissions:
          roles: [master]
        inputs:
          version:
            name: 版本号
            type: input
            required: true
```

### 2. `.cnb.yml` 增加对应事件

> 关键规则：插件任务的 `settings` 里可用 `$VAR` 引用 `imports` 注入的变量，但 **`env` / `imports` 声明的变量不会传进插件**；`fail_on_version_conflict: true` 防重复/半成功；发 npmjs 时如遇 `npm whoami` 对 Granular Token 报错，可显式 `skip_whoami: true`。

```yaml
main:
  # …… 既有 web_trigger_publish（CNB 单源）……
  web_trigger_dual_publish:
    - stages:
        - name: 版本对齐（不提交代码）
          script: npm version $version --no-git-tag-version
        - name: 发布到 CNB 制品库（主仓库）
          image: tencentcom/npm
          settings:
            username: $NPM_TOKEN_USER_NAME
            token: $NPM_TOKEN
            email: $CNB_COMMITTER_EMAIL
            registry: https://npm.cnb.cool/puffseed/ai-coding-kit/-/packages/
            folder: ./
            fail_on_version_conflict: true
          imports:
            - "https://cnb.cool/puffseed/secrets/-/blob/main/npm-publish.yml"
        - name: 发布到 npm 官方源
          image: tencentcom/npm
          settings:
            username: $NPMJS_USER
            token: $NPMJS_TOKEN
            email: $NPMJS_EMAIL
            registry: https://registry.npmjs.org/
            folder: ./
            fail_on_version_conflict: true
            skip_whoami: true
          imports:
            - "https://cnb.cool/puffseed/secrets/-/blob/main/npmjs-token.yml"
      imports:
        - "https://cnb.cool/puffseed/secrets/-/blob/main/npm-publish.yml"
        - "https://cnb.cool/puffseed/secrets/-/blob/main/npmjs-token.yml"

  web_trigger_npmjs_retry:
    - stages:
        - name: 版本对齐（不提交代码）
          script: npm version $version --no-git-tag-version
        - name: 补发到 npm 官方源
          image: tencentcom/npm
          settings:
            username: $NPMJS_USER
            token: $NPMJS_TOKEN
            email: $NPMJS_EMAIL
            registry: https://registry.npmjs.org/
            folder: ./
            fail_on_version_conflict: true
            skip_whoami: true
          imports:
            - "https://cnb.cool/puffseed/secrets/-/blob/main/npmjs-token.yml"
```

### 3. （可选）tag 双发主线

打 `v0.x.y` tag 自动双发——在现有 `tag_push` 的 publish stage 后追加 npmjs stage 即可（写法同上 `web_trigger_dual_publish` 的第 2、3 个 stage，`npm version $CNB_BRANCH` 对齐 tag）。**顺序：先 CNB 后 npmjs**——CNB 是主仓与内部消费源，npmjs 失败可用「补发」按钮补救，反向则不可。

---

## 四、一键发布操作流程（维护者）

1. 确认根 `package.json` `version`（或按钮输入框填一致版本号）；
2. CNB 仓库 →「代码」→「分支」→ **main 分支详情页** → 按钮「**双发布到 npm**」→ 填版本号 → 运行；
3. 构建日志两段 publish 均 Done；
4. 验证：
   - CNB：刷新 https://cnb.cool/puffseed/ai-coding-kit 看到 `agent-coding-kit@<版本>`；
   - npmjs：`npm view agents-agent-coding-kit@<版本> version --registry https://registry.npmjs.org/` 返回版本号；包页 https://www.npmjs.com/package/agent-coding-kit 可见；
5. 半失败补救：仅 npmjs 失败时，用「**补发 npmjs 官方源**」按钮重跑（CNB 已存在同版本会因 `fail_on_version_conflict` 报错属预期，补发按钮不含 CNB stage）。

---

## 五、FAQ 与风险清单

| 现象 / 风险 | 原因与处置 |
|------|------|
| npmjs 401/403 | Granular Token 过期（最长 90 天）/ 未勾 Bypass 2FA / 权限不含该包——重新生成并更新 `npmjs-token.yml` |
| 要求 OTP | 账号 2FA 未 bypass——CI 无法交互输 OTP，使用 **Bypass 2FA 的 Granular Token**（申请教程：[`npm官方源Bypass2FA令牌申请教程.md`](./npm官方源Bypass2FA令牌申请教程.md)），或去 npmjs.com 网页手动发布 |
| 版本冲突 | 该版本已发布（npm 版本不可重发）——递增 `version` 后重跑；手工发过的版本 tag 推送也不会再发 |
| 发错源 | 构建镜像默认 registry 可能指向 npmmirror——所有 publish stage **必须显式 `registry`**；官方源地址写 `https://registry.npmjs.org/`（带尾斜杠） |
| `env` 变量传不进插件 | 插件任务只能读系统变量与 `settings` 内 `$VAR` 引用，`env`/`imports` 变量不直达插件 |
| 双源版本分叉 | 两边版本必须一致；可在流水线加 `npm view agent-coding-kit@$version version` 前置校验 |
| Staged Publishing | npm 2026 新机制：包可能先进隔离暂存区，需维护者 npmjs.com 网页 2FA 审核转公开——留意构建日志与包页状态 |
| Token 安全 | 令牌只存密钥仓库经 `imports` 注入，不落本仓 / 本地 / 日志；90 天到期即轮换 |
| 未来免 Token | npm OIDC（Trusted Publishing）仅支持 GitHub Actions / GitLab CI / CircleCI——若引入 GitHub Actions 镜像仓（本仓已同步 GitHub），可迁 `npm trust` 可信发布并移除长 Token |

---

## 六、参考

- CNB npm 插件：https://cnb.cool/cnb/plugins/tencentcom/npm （参数：registry / folder / fail_on_version_conflict / tag / access / skip_whoami）
- CNB 手动触发按钮：https://docs.cnb.cool/zh/build/web-trigger.html
- CNB npm 制品库：https://docs.cnb.cool/zh/artifact/npm.html
- npm Granular Access Token / Trusted Publishing / Staged Publishing：npm 官方文档（docs.npmjs.com）
