---
name: uni-app-vite-pack-shell
description: >-
  Scaffold an empty Uni-app Vue3+Vite mobile shell (no business pages) from
  Breeding_Platform_Cattle_Mobile template: login, behavior-verify, minimal
  home, CAS, uni-request, multi-env .env, Android pack script. Use when user
  asks to create a new mobile project in an empty folder, copy pack shell, or
  run pack:android / build:app-plus.
---

# Uni-app Vite 打包壳（快速复用）

参考模板仓库（默认路径）：`D:\zyDownloads\project\Breeding_Platform_Cattle_Mobile`

---

## 用户需提供的信息（Agent 必问清单）

搭壳前，Agent **不得**沿用模板默认值（如 `肉牛育种`、`__UNI__367EC02`）。未提供的项须 **AskQuestion / 在对话中追问**；用户可在一条消息里按下方模板粘贴。

**安全约定（强制）**

- 证书密码、keystore 路径、指纹等 **只用于本机配置**，**禁止**写入 SKILL、`shell-file-tree.md`、git 仓库或示例占位以外的文档。
- Agent 可将用户提供的 `.keystore` / `.jks` **复制**到 `HBuilder-Integrate-AS/simpleDemo/build.jks`（已在 `.gitignore`），并改 `build.gradle` 的 `storePassword` / `keyPassword`；**勿**把密码提交 git。
- `MD5` / `SHA1` / `SHA256` 供 **DCloud 开发者中心、微信开放平台、地图 SDK** 等后台填写；Agent 仅需在交付说明里提醒用户自行粘贴，**不必**写进工程文件。

### 分阶段：缺什么问什么

| 阶段 | 用户目标 | Agent 必须收集的项 |
|------|----------|-------------------|
| **A. 空壳 + H5** | `dev:h5`、登录联调 | A1–A8（见下表） |
| **B. 打 APK** | `pack:android` | A 全部 + **B1–B4** |
| **C. 平台备案** | DCloud / 微信等填指纹 | **C1–C3**（可选；用户已提供则记入交付说明，不落库） |
| **D. 本机环境** | Gradle 首次构建 | **D1–D2**（可后补；失败再问） |

### A. 应用与网关（搭壳 / H5 必填）

| 字段 | 说明 | 落在哪里 |
|------|------|----------|
| **A1 应用显示名** | 桌面名、导航标题 | `manifest.json` `name`；`package.json` `name`；`pages.json` `globalStyle.navigationBarTitleText`；`strings.xml` `app_name` |
| **A2 manifest appid** | DCloud 申请的 `__UNI__*` | `manifest.json` → `appid`；须与 **B3 keyAlias** 一致 |
| **A3 Android applicationId** | 包名，如 `com.xxx.app` | `HBuilder-Integrate-AS/simpleDemo/build.gradle` → `applicationId`、`namespace` |
| **A4 APK 文件名**（可选） | release 包名，如 `myapp.apk` | `build.gradle` → `outputFileName` |
| **A5 CAS / API 域名** | 各环境一套 | 四套 `.env.*`：`VITE_SZW_CAS`、`VITE_API_MEASURE`、`VITE_SZW_ORG_API_BASE`、`VUE_APP_BP_BASE_API` 等 |
| **A6 menuId** | 与 PC Web、后端网关一致 | `constants/cas-gateway-app.ts` → `CAS_DEFAULT_MENU_ID` |
| **A7 open_req_src** | 各环境 open_req_src | `constants/cas-gateway-app.ts` → `CAS_OPEN_REQ_SRC_*` |
| **A8 登录 app 名** | `accountLogin` 的 `app` 字段 | `pages/login/index.vue` |

### B. Android 签名（仅 `pack:android` 需要）

| 字段 | 说明 | Agent 动作 |
|------|------|------------|
| **B1 keystore 文件路径** | 用户本机 `.jks` / `.keystore` 绝对路径 | 复制为 `HBuilder-Integrate-AS/simpleDemo/build.jks`（勿提交 git） |
| **B2 storePassword** | 证书库密码 | `build.gradle` → `signingConfigs.config.storePassword` |
| **B3 keyAlias** | 须与 **A2 appid** 相同（DCloud 约定） | `build.gradle` → `keyAlias`（脚本已用 `manifest.appid` 时可只核对） |
| **B4 keyPassword** | 密钥密码；多数与 B2 相同 | `build.gradle` → `keyPassword`；未单独提供则与 B2 相同 |

### C. 证书指纹（平台后台用，可选）

用户从 DCloud / keytool / Android Studio 拿到后可在对话中提供；**不打 APK 也可能需要**（例如先配微信 SDK）。

| 字段 | 用途 |
|------|------|
| **C1 MD5** | DCloud 等后台「应用签名」 |
| **C2 SHA1** | 微信、高德等 |
| **C3 SHA256** | 部分平台 / Play 相关 |

Agent：**不要**写入仓库；在交付清单中列出「请自行粘贴到 DCloud → 应用信息 → 证书指纹」即可。

### D. 本机环境（打 APK 失败时再问）

| 字段 | 说明 |
|------|------|
| **D1 JDK 路径** | 如 Android Studio `jbr`；可写 `scripts/pack-android.java.home`（gitignore） |
| **D2 Android SDK** | `ANDROID_HOME` 或 `HBuilder-Integrate-AS/local.properties` 的 `sdk.dir` |

### 用户复制模板（填好后发给 Agent）

**方式一：结构化（推荐 Agent 解析）**

```text
【A 应用与网关 — 搭壳必填】
应用显示名：
manifest appid（__UNI__*）：
Android applicationId：
APK 文件名（可选）：
CAS / API（development）：VITE_SZW_CAS= / VITE_API_MEASURE= / …
menuId：
open_req_src（dev/test/pre/prod 按需）：
登录 accountLogin.app：

【B Android 签名 — 仅打 APK 时填】
keystore 本机路径（.jks 或 .keystore）：
storePassword：
keyPassword：（与 store 相同可写「同 storePassword」）
keyAlias：（须与 appid 一致，一般填 __UNI__*）

【C 证书指纹 — 填 DCloud/微信后台用，可选】
MD5：
SHA1：
SHA256：

【D 本机环境 — 可选，Gradle 报错再补】
JDK 路径：
Android SDK 路径：
```

**方式二：自然语言一条消息（用户常用，Agent 须逐项映射到 A/B/C/D）**

用户可能按 DCloud 申请页/证书导出格式直接粘贴，Agent 应识别并映射：

```text
使用 uni-app-vite-pack-shell 技能，在当前目录搭壳。

应用名称：uniapp-test2
AppID：__UNI__5E128A9
Android applicationId：com.uniapp.test2

证书 @D:\path\to\xxx.keystore
证书密码：<对话中提供，勿写入 git>
MD5：E3:3C:E9:...
SHA1：B6:21:E5:...
SHA256：F6:D5:58:...

（可选）CAS/API、menuId、open_req_src：与 XX Web 测试环境一致 / 或粘贴具体 .env 值
```

| 用户说法 | 对应字段 | Agent 动作 |
|----------|----------|------------|
| 应用名称 / 应用显示名 | **A1** | 改 manifest、package.json、pages.json、strings.xml |
| AppID / manifest appid | **A2** | 改 `manifest.json` → `appid` |
| Android applicationId / 包名 | **A3** | 改 `build.gradle` → `applicationId`、`namespace` |
| `@…keystore` / `@…jks` 附件路径 | **B1** | 复制 → `simpleDemo/build.jks` |
| 证书密码 / storePassword | **B2** | 改 `build.gradle` → `storePassword`（勿提交 git） |
| （未单独说明 keyPassword） | **B4** | 默认与 B2 相同 |
| （未说明 keyAlias） | **B3** | 默认 = **A2 appid** |
| MD5 / SHA1 / SHA256 | **C1–C3** | **不落库**；交付时提醒用户粘贴到 DCloud 后台 |

**示例字段格式（勿把真实密码写进 Skill 仓库）**

```text
应用显示名：uniapp-test2
manifest appid：__UNI__5E128A9
keystore 路径：D:\path\to\xxx.keystore
storePassword：<由用户在对话中提供，勿提交 git>
MD5：E3:3C:E9:...
SHA1：B6:21:E5:...
SHA256：F6:D5:58:...
```

---

## 在新空文件夹里能用吗？（一句话生成空壳）

**可以。** 在**新的空目录**打开 Cursor，对 Agent 说使用本 Skill，Agent 应：

1. 从模板仓库**复制壳子文件**到当前目录（不是 `uni create` 从零搭 Gradle）
2. **删除全部肉牛业务**（见下方「不复制」列表）
3. 把 `pages/index/index.vue` **改成最小占位首页**（无业务菜单、无 cattle API）
4. 把 `pages.json` **收成 3 个页面**：login、behavior-verify、index
5. 按 **[用户需提供的信息](#用户需提供的信息agent-必问清单)** 完成 **P0/P1 必改**；若提供 keystore，复制到 `simpleDemo/build.jks` 并改 `build.gradle` 密码
6. 执行 `npm install`，并说明如何 `dev:h5` / `pack:android`；指纹类（C）仅提醒用户填 DCloud 后台

**Skill 不会**凭空生成代码：必须能访问模板路径（本机 `Breeding_Platform_Cattle_Mobile` 或你指定的 fork）。

### 推荐提示词（复制到新文件夹对话里）

```text
使用 uni-app-vite-pack-shell 技能。

模板路径：D:\zyDownloads\project\Breeding_Platform_Cattle_Mobile
目标：在当前空文件夹生成「无业务代码」的 Uni-app 打包空壳。

【A 应用与网关】
- 应用显示名：XXX
- manifest appid：__UNI__XXXXXXX
- Android applicationId：com.xxx.app
- CAS / API（development）：VITE_SZW_CAS=...、VITE_API_MEASURE=...
- menuId / open_req_src：（与 PC Web 一致）
- 登录 accountLogin.app：XXX

【B 打 APK 时再填】
- keystore 路径：D:\path\to\xxx.keystore
- storePassword / keyPassword：（对话提供，勿写入 git）
- keyAlias：（= appid）

【C 可选 — DCloud/微信后台】
- MD5 / SHA1 / SHA256：（Agent 提醒我到 DCloud 填写，勿写入仓库）

要求：
1. 只保留壳子，删除所有 cattle/semen 等业务页与 api
2. index 改为空白占位首页（仅展示应用名 + 退出登录）
3. 完成 P0 必改并 npm install
4. 若提供 B：复制 keystore 并配置 build.gradle；列出 D（JDK/SDK）待办
```

若未提供 **A1–A8**，Agent **必须先 AskQuestion / 追问**；若用户要 `pack:android` 却未提供 **B1–B4**，须追问签名信息。禁止沿用模板里的「肉牛育种」「__UNI__367EC02」等默认值。

### 空壳里有什么 / 没有什么

| 类别 | 空壳包含 | 空壳不包含 |
|------|----------|------------|
| 工程 | `package.json`、**`index.html`**、Vite、TS、wot-ui、patch、`HBuilder-Integrate-AS`、`.gitignore` | — |
| 页面 | `login`、`behavior-verify`、**极简 `index` 占位** | `cattle-*`、`semen-verify`、`policy-notice` 等 |
| 接口 | `api/auth`、`cas-slider-captcha`、`public`；`utils/uni-request` | `api/cattle-*`、`api/home`、`api/upload` |
| 组件 | `AppPageShell`、`Empty`、`FooterButton`、`BehaviorVerification` | `Genealogy`、`Card`、图表组件 |
| 类型 | `types/api.ts`、`types/common.ts` | `types/modules/cattle*` |
| 配置 | 四套 `.env.*`（域名需改成你的） | 肉牛 `home-breeding-apps` 等常量 |

### 空壳 `index` 占位页约定（Agent 生成时）

替换肉牛首页后，`pages/index/index.vue` 至少满足：

- 展示应用名（来自 `package.json` 或 props）
- 未登录时 `reLaunch` 到 `/pages/login/index`
- 已登录时仅保留占位文案（如「首页待开发」），**不要**引用 `api/home`、育种场 appId、菜单配置
- 可选：退出登录按钮（调 `api/auth` 已有方法）

`pages.json` 首项仍为 `pages/index/index`（启动页），路由仅 3 条，见下文「pages.json 最小壳」。

### Agent 从空文件夹搭壳的标准步骤（必须按序）

```
1. 确认目标目录为空或仅含 .git
2. 从 TEMPLATE_ROOT 复制「应复制」列表中的文件/目录（排除 node_modules、dist、unpackage/build、HBuilder build/.gradle）
3. 删除「不要复制」中的业务路径（若误拷）
4. 写入极简 pages/index/index.vue；精简 pages.json 为 3 页
4b. **确认根目录 `index.html` 已从模板复制**（见下文「H5 与 index.html」；缺则 `dev:h5` 访问根路径 HTTP 404）
5. 清理 constants/page-paths.ts 中已删路由（若有）
6. 应用用户提供的 P0/P1（manifest、.env、cas-gateway-app、build.gradle、login.app、strings.xml）；若有 B1–B4，复制 keystore → `simpleDemo/build.jks` 并改签名密码
7. npm install
8. 输出：目录树摘要、必改项核对表、C 指纹「请到 DCloud 填写」、D 本机待办（SDK、JDK）
9. 若用户要求：`npm run dev:h5`，用终端打印的 **Local** 端口打开；根路径应 200，非 404
```

**禁止**：把肉牛 `pages/index` 原样当作空壳交付；禁止保留 `pages/cattle-*` 任一文件。

### 你需要自己准备什么（Skill 做不了）

以下事项 **Agent / Skill 不会自动生成或代填**，需在搭壳前或搭壳后由开发者在本机/后台完成。详细对照表见 [shell-file-tree.md — 开发者自备清单](shell-file-tree.md#开发者自备清单skill-做不了)。

| 序号 | 准备项 | 说明 | 落在哪里 |
|------|--------|------|----------|
| 1 | 新 `__UNI__*` **appid** | 在 DCloud 开发者中心申请；须与 Android 签名 **`keyAlias` 一致** | `manifest.json` → `appid`；`build.gradle` → `signingConfigs.keyAlias` |
| 2 | 各环境 **CAS / API 域名** | 测试、预发、生产各一套；含 CAS、业务 API、组织 API 等 | 四套 `.env.development` / `.env.test` / `.env.preproduction` / `.env.production` 中的 `VITE_SZW_CAS`、`VITE_API_MEASURE`、`VITE_SZW_ORG_API_BASE`、`VUE_APP_BP_BASE_API` 等 |
| 3 | **menuId** / **open_req_src** | 与 **PC Web、后端网关** 约定一致，否则登录换票失败 | `constants/cas-gateway-app.ts` |
| 4 | **keystore** + **签名密码** | 对话提供 **B1–B4**（见 [用户需提供的信息](#用户需提供的信息agent-必问清单)）；Agent 复制为 `build.jks`，**勿提交 git**；`keyAlias` = `manifest.appid` | `HBuilder-Integrate-AS/simpleDemo/build.jks`、`build.gradle` → `signingConfigs` |
| 4b | **MD5 / SHA1 / SHA256**（可选） | DCloud、微信等后台用（**C1–C3**）；不落库 | 开发者中心手动粘贴 |
| 5 | **JDK**、**Android SDK** | 打 APK 必备；JDK 建议 11+（推荐 Android Studio 自带 jbr） | 环境变量 `JAVA_HOME`、`ANDROID_HOME`；或 `scripts/pack-android.java.home`、`HBuilder-Integrate-AS/local.properties`（本机，gitignore） |
| 6 | **图标**、**登录背景图** | 应用图标各尺寸 + 登录页 logo/背景；可 **先用模板占位**，上线前再换 | `unpackage/res/icons/**`；`assets/`（如 login 引用的图片） |

**完成以上后的建议验证顺序：**

1. `npm install`（若 Agent 已执行可跳过）
2. **`npm run dev:h5`** — 先测登录页、CAS、接口域名是否正常（**不依赖 jks / SDK**）
3. 配置好 jks、JDK、Android SDK 后，再 **`npm run pack:android`**（或 `:test` / `:preproduction`）打 APK

> **H5 联调** 通常只需 appid、四套 `.env`、`menuId`/`open_req_src` 和登录相关文案/图片。  
> **打 APK** 还必须具备第 4、5 项，否则 `pack-android.ps1` / Gradle 会失败。

---

## 必改项速查（复制后必须手动替换）

Agent 复制壳子后**不得跳过**下表；文件级说明与图例见 [shell-file-tree.md](shell-file-tree.md)。

| 优先级 | 位置 | 改什么 |
|--------|------|--------|
| P0 | `manifest.json` | `name`、`appid`（新 `__UNI__*`）、`versionName`/`versionCode`、图标路径 |
| P0 | 四套 `.env.*` | `VITE_SZW_CAS`、`VITE_API_MEASURE`、`VITE_SZW_ORG_API_BASE` 等（各环境域名） |
| P0 | `constants/cas-gateway-app.ts` | `CAS_DEFAULT_MENU_ID`、`CAS_OPEN_REQ_SRC_*`（与 PC Web / 后端一致） |
| P0 | `HBuilder-Integrate-AS/simpleDemo/build.gradle` | `applicationId`、`namespace`、APK `outputFileName`、签名 `keyAlias`（= appid）与 jks |
| P0 | `pages/login/index.vue` | `accountLogin` 的 `app` 字段、登录 logo/背景图路径 |
| P1 | `package.json` `name`、`pages.json` 标题、`strings.xml` `app_name` | 应用显示名 |
| P1 | `unpackage/res/icons/**`、`assets/` 登录图 | 品牌资源 |
| P1 | `pages/index/index.vue` + `pages.json` 路由 | **整页/路由按新业务重写**（当前为肉牛首页） |
| P2 | `manifest` 小程序 appid、鸿蒙 bundle/签名、页脚协议链接 | 按需 |

**本机-only（勿提交 git）**：`build.jks`、签名密码、`local.properties`、`scripts/pack-android.java.home`、`manifest` 内鸿蒙本机证书路径。

## 壳子 vs 业务（复制边界）

### 应复制（基础设施 / 打包壳）

| 路径 | 作用 |
|------|------|
| `package.json` | 脚本：`dev:*` / `build:*` / `pack:android*`；依赖 uni + wot-ui + vite |
| `vite.config.js` | `@` 别名、wot-ui PostCSS 图标 https 修复、组件自动引入 |
| `resolvers/wot-ui-resolver.js` | Wd* 组件解析 |
| **`index.html`** | **Vite H5 入口页**（`<script type="module" src="/main.ts">`）；**缺则 `dev:h5` 根路径 404** |
| `tsconfig.json`、`shims-*.d.ts`、`main.ts`、`App.vue` | TS + 入口 |
| `pages.json`（仅保留壳页面条目） | easycom + `navigationStyle: custom` 约定 |
| `manifest.json`（改 appid/包名/图标） | uni-app 应用配置；`appid` 与 Android 资源目录一致 |
| `.env.development` / `.env.test` / `.env.preproduction` / `.env.production` | 多环境 API/CAS（**勿提交生产密钥**） |
| `.gitignore` | dist、unpackage 构建物、AS build、local.properties、*.apk |
| `scripts/pack-android.ps1` | CLI/HBuilder 资源 → AS → 签名 release APK |
| `HBuilder-Integrate-AS/`（整目录，排除 build/.gradle） | 离线 Android 原生壳 + Gradle 工程 |
| `patches/@wot-ui+ui+*.patch` | wot-ui App 端补丁（若有） |
| `utils/env.ts` | `VITE_*` / `VUE_APP_*` 读取与环境标签 |
| `utils/uni-request.ts` | 业务请求 + OData + 直连 CAS |
| `utils/jwt.ts`、`utils/session-storage.ts`、`utils/device.ts`、`utils/sm2-password.ts` | 鉴权与设备 |
| `types/api.ts`、`types/common.ts` | ApiEnvelope、错误码 |
| `constants/storage-keys.ts`、`constants/page-paths.ts` | 存储键与路由常量 |
| `constants/cas-gateway-app.ts` | **复制后改** `CAS_DEFAULT_MENU_ID`、`CAS_OPEN_REQ_SRC_*` |
| `api/auth.ts`、`api/cas-slider-captcha.ts`、`api/public.ts`、`api/index.ts` | CAS 登录链（按产品改 gateway 参数） |
| `components/AppPageShell.vue`、`Empty.vue`、`FooterButton.vue`、`BehaviorVerification.vue` | 通用 UI 壳 |
| `pages/login/index.vue`、`pages/behavior-verify/index.vue` | 登录 + 滑块（可精简） |
| `pages/index/index.vue` | **仅作首页菜单模板**，新业务应重写 |
| `unpackage/res/icons/**` | 应用图标（替换为新品牌） |
| `harmony-configs/`（若需要鸿蒙） | 鸿蒙 bundleName / 签名（本机路径，勿提交密码） |

### 不要复制（肉牛业务）

- `pages/cattle-*`、`pages/semen-verify`、`pages/policy-notice` 等业务页
- `api/cattle-*.ts`、`api/home.ts`、`api/upload.ts`（按新业务重写）
- `types/modules/cattle*.ts`、`constants/home-*.ts`
- `components/Genealogy.vue`、`Card.vue`、`qiun-data-charts`（除非新项目需要图表）

## 新项目初始化清单

按顺序执行；**步骤 2–8 对应 [shell-file-tree.md](shell-file-tree.md) 中 🔧 必改项**。

```
- [ ] 1. 复制壳子并删除肉牛业务（见 shell-file-tree「不要复制」）；**含根目录 `index.html`**
- [ ] 2. manifest.json：name、appid、version、图标（P0）
- [ ] 3. 四套 .env.*：CAS / 业务 API / 组织 API 域名（P0）
- [ ] 4. constants/cas-gateway-app.ts：menuId、open_req_src（P0，对齐 Web）
- [ ] 5. build.gradle：applicationId、namespace、APK 名；build.jks + keyAlias=appid（P0，密码勿提交）
- [ ] 6. login：accountLogin.app、logo/bg 资源；package.json name；strings.xml app_name（P0/P1）
- [ ] 7. pages.json 标题 + 路由；重写 pages/index；替换 unpackage/res/icons（P1）
- [ ] 8. 按需：mp-weixin appid、鸿蒙签名、协议链接（P2）
- [ ] 9. npm install（patch-package）
- [ ] 10. 本机：JAVA_HOME / pack-android.java.home、ANDROID_HOME / local.properties
- [ ] 11. 验证：dev:h5 → build:app-plus → pack:android
```

## H5 开发（`dev:h5`）与 `index.html`

Vite/uni-app **H5 模式**依赖项目根目录的 **`index.html`** 作为浏览器入口（挂载 `#app`，加载 `/main.ts`）。与 `pages.json` 里的 `pages/index` **不是同一个文件**。

| 现象 | 常见原因 | 处理 |
|------|----------|------|
| 终端显示 `ready`，但浏览器访问 `http://localhost:5173/` 为 **HTTP 404** | **缺少根目录 `index.html`**（搭壳复制时易漏） | 从模板 `TEMPLATE_ROOT/index.html` 复制到项目根；重启 `npm run dev:h5` |
| 端口能连但页面空白 | `main.ts` / `App.vue` 报错 | 看终端与浏览器控制台 |
| 打开的端口不对 | 5173 已被占用，Vite 自动换 **5174、5175…** | 以终端 **Local:** 行为准，不要死盯 5173 |

**Agent 搭壳后必核对：** `Test-Path index.html` 或目录列表中存在 `index.html`；交付前可选请求根路径应为 **200**（非 404）。

**最小 `index.html`（与模板一致，勿改 `src`）：**

```html
<!DOCTYPE html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <!-- viewport 脚本见模板完整版 -->
    <title></title>
  </head>
  <body>
    <div id="app"><!--app-html--></div>
    <script type="module" src="/main.ts"></script>
  </body>
</html>
```

完整版（含 `viewport-fit`）直接从 `Breeding_Platform_Cattle_Mobile/index.html` 复制。

---

## 环境与打包命令

| 环境 | 开发 | 构建 App | 打 APK |
|------|------|----------|--------|
| 本地 dev | `npm run dev` / `dev:h5` | `dev:app-plus` | — |
| 测试 | `dev:*:test` | `build:app-plus:test` | `npm run pack:android:test` |
| 预发 | `dev:*:preproduction` | `build:app-plus:preproduction` | `pack:android:preproduction` |
| 生产 | — | `build:app-plus` | `npm run pack:android` |

**pack-android 流程**（`scripts/pack-android.ps1`）：

1. `npm run build:app-plus -- --mode <mode>` → `dist/build/app`
2. 拷贝到 `HBuilder-Integrate-AS/simpleDemo/src/main/assets/apps/<appid>/www`
3. `gradlew :simpleDemo:assembleRelease`
4. 输出：`HBuilder-Integrate-AS/simpleDemo/build/outputs/apk/release/*.apk`

**HBuilder 资源路径**（不跑 CLI 构建时）：

```powershell
npm run pack:android:hbuilder
# 等价 -Source hbuilder -SkipBuild；需先在 HBuilder 生成 unpackage/resources/<appid>/www
```

**JDK/SDK 排错**：脚本支持 `-JavaHome`、`-AndroidSdk`、`PACK_ANDROID_JAVA_HOME`、`scripts/pack-android.java.home`（gitignore）。

## 请求与登录约定（壳子内置）

- 业务 API：`utils/uni-request` → `VITE_API_MEASURE` + Bearer JWT；自动 refresh（`api/auth` gen-token）
- CAS：`VITE_SZW_CAS`，`skipAuthorization: true`
- OData：`odataGet` + `odata-query`
- 存储键：`constants/storage-keys.ts`；菜单 token：`<menuId>token`

新业务 API 放 `api/<module>.ts`，类型放 `types/modules/`，页面用 `AppPageShell` + wot-ui。

## pages.json 最小壳

```json
{
  "easycom": {
    "autoscan": true,
    "custom": { "^wd-(.*)": "@wot-ui/ui/components/wd-$1/wd-$1.vue" }
  },
  "pages": [
    { "path": "pages/index/index", "style": { "navigationStyle": "custom" } },
    { "path": "pages/login/index", "style": { "navigationStyle": "custom" } },
    { "path": "pages/behavior-verify/index", "style": { "navigationStyle": "custom" } }
  ],
  "globalStyle": {
    "navigationBarTitleText": "应用名",
    "backgroundColor": "#F4F7FC"
  }
}
```

## Agent 创建新项目时的默认策略

1. **优先复制壳子文件**，不要从零 `uni create` 再手拼 Gradle（易漏 AS 工程）。
2. 开工前按 **[用户需提供的信息](#用户需提供的信息agent-必问清单)** 收集：至少 **A1–A8**；要打 APK 再要 **B1–B4**（含 `@…keystore` 附件与证书密码）；指纹 **C** 可选且不落库。
3. 复制完成后**先完成 P0 必改表**，并确认 **`index.html` 存在**，再跑 `dev:h5`；未完成 P0 或缺 `index.html` 不要声称「壳子已就绪」。
4. **最小可运行**：login → index 占位；`pack:android` 通过后再加业务页。
5. **不要**把 keystore、证书密码、指纹、鸿蒙本机路径、生产 `.env` 提交到 git；**不要**把用户真实密码写进 Skill 文档。
6. 与 PC Web 共 CAS 时，**必须**对照 Web 项目的 menuId / open_req_src / 环境域名。

## 详细文件树与逐项替换表

见 [shell-file-tree.md](shell-file-tree.md)（含 🔧/⚙️/✅/🖥️ 标注与按文件明细表）。
