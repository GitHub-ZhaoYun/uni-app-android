import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'
import Components from '@uni-helper/vite-plugin-uni-components'
import { WotUiResolver } from './resolvers/wot-ui-resolver.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const alicdnFontUrl = /url\(\s*(['"]?)(\/\/)at\.alicdn\.com/g

/** PostCSS：将 wot-ui 图标的 `url(//at.alicdn.com` 改为 `https://`，App WebView 中协议相对地址会解析失败 */
function postcssWotIconfontHttps() {
  return {
    postcssPlugin: 'postcss-wot-iconfont-https',
    Declaration(decl) {
      if (decl.value?.includes('//at.alicdn.com')) {
        decl.value = decl.value.replace(alicdnFontUrl, 'url($1https://at.alicdn.com')
      }
    },
  }
}
postcssWotIconfontHttps.postcss = true

export default defineConfig(({ command }) => {
  const isDev = command === 'serve'

  return {
    // 与 Vue CLI 一致：允许在 .env.* 中使用 VUE_APP_* 并在客户端通过 import.meta.env 读取
    envPrefix: ['VITE_', 'VUE_APP_'],
    // dev 开启 sourcemap，build 关闭
    build: {
      sourcemap: isDev,
    },
    css: {
      devSourcemap: isDev,
      postcss: {
        plugins: [postcssWotIconfontHttps()],
      },
    },
    esbuild: {
      sourcemap: isDev,
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname),
      },
    },
    plugins: [
      Components({
        resolvers: [WotUiResolver()],
      }),
      uni(),
    ],
  }
})
