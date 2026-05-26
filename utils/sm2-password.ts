import { sm2 } from 'sm-crypto'

/**
 * 使用 `gen-login-ticket` 返回的 `token`（SM2 公钥，hex）对明文密码做 SM2 加密。
 * 与常见 CAS/后端约定：`04` + `sm2.doEncrypt(密码, 公钥)` 的密文（hex，不含 C1 的 04 由库与业务约定，此处与现有接口保持一致）。
 */
export function encryptPasswordWithSm2(plainPassword: string, publicKeyHexFromToken: string): string {
  const pk = publicKeyHexFromToken?.trim()
  if (!pk) {
    throw new Error('gen-login-ticket 返回的公钥（token）为空，无法加密密码')
  }
  if (!plainPassword) {
    throw new Error('密码为空')
  }
  const cipherHex = sm2.doEncrypt(plainPassword, pk, 1)
  return `04${cipherHex}`
}
