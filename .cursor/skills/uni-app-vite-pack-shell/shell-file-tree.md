# 壳子文件树与手动替换说明

复制 `Breeding_Platform_Cattle_Mobile` 壳子到新项目时，用本文档对照**每个路径要改什么**。Agent 执行复制后必须逐项核对。

## 空壳交付物清单（无业务代码）

从模板生成**空壳**后，目标目录应满足：

**必须存在的路径**

- 根配置：`package.json`、**`index.html`**（H5 入口，缺则 `dev:h5` 根路径 404）、`vite.config.js`、`manifest.json`、`pages.json`、`tsconfig.json`、`main.ts`、`App.vue`、四套 `.env.*`、`.gitignore`
- 打包：`scripts/pack-android.ps1`、`HBuilder-Integrate-AS/`（无 `build/`、`.gradle/` 缓存）
- 基础设施：`utils/*`（env、uni-request、jwt…）、`types/api.ts`、`types/common.ts`、`constants/storage-keys.ts`、`constants/cas-gateway-app.ts`、`constants/page-paths.ts`（仅壳路由）
- 接口：`api/auth.ts`、`api/cas-slider-captcha.ts`、`api/public.ts`、`api/index.ts`
- 页面：`pages/login/`、`pages/behavior-verify/`、`pages/index/`（**占位版**，非肉牛菜单）
- 组件：`AppPageShell`、`Empty`、`FooterButton`、`BehaviorVerification`
- 其它：`resolvers/`、`patches/`、`unpackage/res/icons/`、`assets/`（至少登录图占位）

**必须不存在的路径（业务）**

- `pages/cattle-*`、`pages/semen-verify`、`pages/policy-notice`
- `api/cattle-*.ts`、`api/home.ts`、`api/upload.ts`
- `types/modules/` 下所有肉牛类型（或整个 `types/modules` 若为空可删）
- `constants/home-breeding-apps.ts`、`constants/home-menu-icons.ts`
- `components/Genealogy.vue`、`Card.vue`、`components/qiun-data-charts/`

**pages.json 空壳仅 3 条路由**

`index` → `login` → `behavior-verify`；无其它 `pages` 项。

## 图例

| 标记 | 含义 |
|------|------|
| 🔧 **必改** | 每个新项目都要改，否则打包/登录/接口会错 |
| ⚙️ **按需** | 视产品能力改（小程序、鸿蒙、权限、UI 文案等） |
| ✅ **可复用** | 一般原样保留，除非你要改技术栈约定 |
| 🖥️ **本机** | 不进 git，每台开发机/CI 单独配置 |

---

## 文件树（含替换标注）

```
项目根/
├── package.json                    🔧 name（显示名，如「XX育种」）
├── index.html                      ✅ **H5 必复制**；`<script type="module" src="/main.ts">`；缺则 localhost 404
├── vite.config.js                  ✅
├── manifest.json                   🔧 name、appid、versionCode/Name、图标路径；⚙️ mp-weixin.appid、app-plus 权限、鸿蒙 bundleName/签名
├── pages.json                      🔧 globalStyle.navigationBarTitleText；⚙️ pages 列表（删业务路由、加新页）
├── tsconfig.json                   ✅
├── main.ts / App.vue               ✅
├── .env.development                🔧 全部 VITE_* / VUE_APP_* 域名（四套 .env 同步改）
├── .env.test                       🔧 同上
├── .env.preproduction              🔧 同上
├── .env.production                 🔧 同上（勿把生产密钥提交仓库）
├── .gitignore                      ✅
├── patches/                        ✅（wot-ui 补丁；换 wot-ui 版本时可能需重做）
├── resolvers/wot-ui-resolver.js    ✅
├── scripts/
│   └── pack-android.ps1            ✅（自动读 manifest.appid；一般不用改脚本）
├── HBuilder-Integrate-AS/
│   ├── build.gradle                ✅
│   ├── settings.gradle             ✅
│   ├── gradle.properties           ✅
│   ├── local.properties            🖥️ sdk.dir（Android Studio 生成，勿提交）
│   └── simpleDemo/
│       ├── build.gradle            🔧 namespace、applicationId、outputFileName（APK 文件名）；🔧 signingConfigs（jks 路径/别名/密码，勿写入 SKILL）
│       ├── build.jks               🖥️ 新证书或新 alias；keyAlias 须与 manifest.appid 一致
│       └── src/main/
│           ├── res/values/strings.xml   🔧 app_name（桌面显示名）
│           └── assets/apps/<appid>/www  🖥️ 由 pack-android 同步，勿手改
├── utils/
│   ├── env.ts                      ✅（只读 .env，不改代码）
│   ├── uni-request.ts              ✅
│   ├── jwt.ts                      ✅
│   ├── device.ts                   ✅
│   ├── session-storage.ts          ✅
│   └── sm2-password.ts             ✅
├── types/                          ✅（api.ts / common.ts）
├── constants/
│   ├── storage-keys.ts             ✅（键名通用；多 App 共库时才考虑前缀）
│   ├── page-paths.ts               ⚙️ 随 pages.json 路由增删
│   └── cas-gateway-app.ts          🔧 CAS_DEFAULT_MENU_ID、CAS_OPEN_REQ_SRC_*（与 PC Web、后端约定一致）
├── api/
│   ├── index.ts                    ✅
│   ├── auth.ts                     ✅（gen-token 已用 constants；一般只改 constants）
│   ├── cas-slider-captcha.ts       ✅
│   └── public.ts                   ⚙️ 按产品公共接口调整
├── components/                     ✅（壳组件）；⚙️ 换品牌色/文案在各自 vue
├── pages/
│   ├── login/index.vue             🔧 accountLogin 的 app 字段；🔧 logo/bg 资源路径；⚙️ 页脚主办单位文案
│   ├── behavior-verify/index.vue   ✅
│   └── index/index.vue             🔧 整页重写（当前为肉牛首页菜单，勿当通用首页）
├── assets/                         🔧 登录图、首页图标等（login 引用的 @/assets/...）
└── unpackage/res/icons/**          🔧 全套应用图标（manifest 已引用路径）
```

**构建产物（不提交）**：`dist/`、`unpackage/resources/`、`HBuilder-Integrate-AS/**/build/`、`*.apk`。

---

## 必改项明细（按文件）

复制完成后，按此表逐项替换。**与 PC Web 共用时，menuId / open_req_src / CAS 域名必须与 Web 项目一致。**

| 文件 | 改什么 | 示例（肉牛壳，仅供对照） |
|------|--------|--------------------------|
| `manifest.json` | `name`、`appid`（新 `__UNI__*`）、`versionName`/`versionCode` | `肉牛育种`、`__UNI__367EC02` |
| `manifest.json` → `distribute.icons` | 指向 `unpackage/res/icons/` 下新图标 | 各 dpi 路径 |
| `package.json` | `name` 字段 | `肉牛育种` |
| `pages.json` | `globalStyle.navigationBarTitleText` | `智慧牧场` |
| 四套 `.env.*` | `VITE_SZW_CAS`、`VITE_API_MEASURE`、`VITE_SZW_ORG_API_BASE`、`VUE_APP_BP_BASE_API` 等 | 测试/预发/生产各一套域名 |
| `constants/cas-gateway-app.ts` | `CAS_DEFAULT_MENU_ID`、`CAS_OPEN_REQ_SRC_*` | 与 cattle.web 菜单/网关一致 |
| `pages/login/index.vue` | `accountLogin({ app: '...' })` 的产品名 | `'肉牛育种'` |
| `pages/login/index.vue` | `@/assets/...` 登录 logo、背景图 | `login_logo.png`、`login_bg.png` |
| `HBuilder-Integrate-AS/simpleDemo/build.gradle` | `namespace`、`applicationId` | `com.beefbreeding.app` |
| `HBuilder-Integrate-AS/simpleDemo/build.gradle` | `outputFileName`（release APK 文件名） | `beefbreeding.apk` |
| `HBuilder-Integrate-AS/simpleDemo/build.gradle` | `signingConfigs`：`storeFile`、`keyAlias`（= appid）、密码 | 本机 `build.jks` |
| `HBuilder-Integrate-AS/.../strings.xml` | `app_name` | `肉牛育种` |
| `pages/index/index.vue` | 标题、菜单、权限 appId 等业务 UI | 整页替换 |
| `unpackage/res/icons/**` | 全部尺寸图标文件 | 替换图片，路径可不变 |

**`pack-android.ps1` 依赖关系**：脚本从根目录 `manifest.json` 读取 `appid`，资源同步到 `assets/apps/<appid>/www`。**只改 manifest.appid 不够时**，还需同步改 Gradle `keyAlias` 与 jks 内别名。

---

## 按需 / 本机配置

| 文件 / 位置 | 何时改 | 说明 |
|-------------|--------|------|
| `manifest.json` → `mp-weixin.appid` | 发微信小程序 | 空则无法真机预览/上传 |
| `manifest.json` → `app-harmony` | 打鸿蒙包 | `bundleName`、签名路径为本机路径，**勿提交密码** |
| `manifest.json` → `app-plus.modules` | 用到扫码/相机等 | 按模块开关 |
| `pages.json` → `pages[]` | 加业务页 | 每增一页注册 path；删肉牛 `cattle-*` 等 |
| `constants/page-paths.ts` | 路由常量多 | 与 pages.json 保持一致 |
| `pages/login/index.vue` | 协议/隐私链接、页脚 | `goAgreement` / `goPrivacy` 目标 URL |
| `scripts/pack-android.java.home` | Windows 打包找不到 JDK | 一行 JDK 根路径，已在 `.gitignore` |
| `HBuilder-Integrate-AS/local.properties` | 首次 Gradle 构建 | `sdk.dir=...`，已在 `.gitignore` |
| 环境变量 | CI / 本机 | `JAVA_HOME`、`ANDROID_HOME`、`PACK_ANDROID_*` |

---

## 不要复制（肉牛业务，新项目应删除或重写）

- `pages/cattle-*`、`pages/semen-verify`、`pages/policy-notice`
- `api/cattle-*.ts`、`api/home.ts`、`api/upload.ts`
- `types/modules/cattle*.ts`、`constants/home-breeding-apps.ts`、`constants/home-menu-icons.ts`
- `components/Genealogy.vue`、`Card.vue`、`qiun-data-charts`（除非新项目需要）

---

## 开发者自备清单（Skill 做不了）

搭壳（复制模板、删业务、改 P0）可由 Agent 完成；**下列内容须用户在对话中提供**（完整字段表与复制模板见 [SKILL.md — 用户需提供的信息](SKILL.md#用户需提供的信息agent-必问清单)）。

| 准备项 | 说明 | Skill 字段 |
|--------|------|------------|
| 新 **`__UNI__*` appid** | DCloud 申请；与 Android **`keyAlias` 一致** | A2 |
| 各环境 **CAS / API 域名** | 四套 `.env` | A5 |
| **menuId** / **open_req_src** | 与 PC Web、后端一致 | A6、A7 |
| **keystore 路径** + **store/key 密码** | Agent 复制为 `simpleDemo/build.jks`；**勿提交 git** | B1–B4 |
| **MD5 / SHA1 / SHA256** | 仅 DCloud / 微信等后台填写；**不落库** | C1–C3 |
| **JDK**、**Android SDK** | 打 APK；可后补 | D1–D2 |
| **图标**、**登录背景图** | 可先用模板占位 | — |

**做完以上之后：**

| 阶段 | 命令 | 前置条件 |
|------|------|----------|
| H5 登录联调 | `npm run dev:h5` | appid、.env、menuId/open_req_src 已配置 |
| 打 APK | `npm run pack:android`（或 `:test` 等） | 另需 jks、JDK、Android SDK |

主流程与 Agent 步骤见 [SKILL.md](SKILL.md)。

---

## 验证顺序（改完后）

1. `npm install`
2. 确认根目录存在 **`index.html`**（再跑 H5）
3. `npm run dev:h5` — 用终端 **Local** 端口；根路径应 **200**（非 404）；登录页、CAS、接口域名是否正常（无需 jks/SDK）
4. `npm run build:app-plus:test` — 是否生成 `dist/build/app`
5. `npm run pack:android:test` — APK 是否产出且能安装打开（需 jks、JDK、SDK）

主流程清单见 [SKILL.md](SKILL.md) 中的「新项目初始化清单」。
