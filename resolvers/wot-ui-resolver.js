import { kebabCase } from '@uni-helper/vite-plugin-uni-components'

/** Wot UI v2：为 @wot-ui/ui 提供 Wd* 自动引入 */
export function WotUiResolver() {
  return {
    type: 'component',
    resolve: (name) => {
      if (name.match(/^Wd[A-Z]/)) {
        const compName = kebabCase(name)
        return {
          name,
          from: `@wot-ui/ui/components/${compName}/${compName}.vue`,
        }
      }
    },
  }
}
