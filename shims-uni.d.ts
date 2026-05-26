/// <reference types="@dcloudio/types" />
/// <reference types="@wot-ui/ui/global" />

/** sm-crypto 无官方类型，仅声明登录用到的 sm2 */
declare module 'sm-crypto' {
  interface Sm2 {
    doEncrypt(msg: string, publicKey: string, cipherMode?: 0 | 1): string
  }
  export const sm2: Sm2
  export const sm3: unknown
  export const sm4: unknown
}
