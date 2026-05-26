# One-time scaffold: copy shell from Breeding_Platform_Cattle_Mobile
$ErrorActionPreference = 'Stop'
$src = 'D:\zyDownloads\project\Breeding_Platform_Cattle_Mobile'
$dst = 'D:\zyDownloads\demo\uni-mobile-androidTest'
$keystoreSrc = 'D:\zyDownloads\谷歌下载\下载\5d7615474cf5236ba29fa22bebc8aed9.keystore'

$rootFiles = @(
  'package.json','vite.config.js','manifest.json','tsconfig.json','main.ts','App.vue',
  'shims-uni.d.ts','shims-vue.d.ts','.gitignore',
  '.env.development','.env.test','.env.preproduction','.env.production'
)
foreach ($f in $rootFiles) { Copy-Item (Join-Path $src $f) (Join-Path $dst $f) -Force }

$dirs = @('patches','resolvers','scripts','utils','components','pages\login','pages\behavior-verify','harmony-configs')
foreach ($d in $dirs) {
  $from = Join-Path $src $d
  $to = Join-Path $dst $d
  if (Test-Path $from) {
    New-Item -ItemType Directory -Force -Path $to | Out-Null
    robocopy $from $to /E /NFL /NDL /NJH /NJS /nc /ns /np | Out-Null
  }
}

robocopy (Join-Path $src 'HBuilder-Integrate-AS') (Join-Path $dst 'HBuilder-Integrate-AS') /E /XD build .gradle "src\main\assets\apps" /NFL /NDL /NJH /NJS /nc /ns /np | Out-Null

$iconFrom = Join-Path $src 'unpackage\res\icons'
if (Test-Path $iconFrom) {
  robocopy $iconFrom (Join-Path $dst 'unpackage\res\icons') /E /NFL /NDL /NJH /NJS /nc /ns /np | Out-Null
}
if (Test-Path (Join-Path $src 'assets')) {
  robocopy (Join-Path $src 'assets') (Join-Path $dst 'assets') /E /NFL /NDL /NJH /NJS /nc /ns /np | Out-Null
}

New-Item -ItemType Directory -Force -Path (Join-Path $dst 'api') | Out-Null
@('auth.ts','cas-slider-captcha.ts','public.ts') | ForEach-Object {
  Copy-Item (Join-Path $src "api\$_") (Join-Path $dst "api\$_") -Force
}
New-Item -ItemType Directory -Force -Path (Join-Path $dst 'types') | Out-Null
@('api.ts','common.ts') | ForEach-Object {
  Copy-Item (Join-Path $src "types\$_") (Join-Path $dst "types\$_") -Force
}
New-Item -ItemType Directory -Force -Path (Join-Path $dst 'constants') | Out-Null
@('storage-keys.ts','cas-gateway-app.ts') | ForEach-Object {
  Copy-Item (Join-Path $src "constants\$_") (Join-Path $dst "constants\$_") -Force
}

@('Genealogy.vue','Card.vue','Status.vue','HeaderSearch.vue') | ForEach-Object {
  $p = Join-Path $dst "components\$_"
  if (Test-Path $p) { Remove-Item $p -Force }
}

Copy-Item $keystoreSrc (Join-Path $dst 'HBuilder-Integrate-AS\simpleDemo\build.jks') -Force
Write-Host 'Scaffold copy complete.'
