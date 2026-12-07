# 3D 展示廳原始碼

`hall3d.src.js` 是 `assets/hall3d.js` 的原始碼（Three.js r170，esbuild 打包）。

```bash
npm i three@0.170.0 esbuild@0.24.0
npx esbuild src/hall3d.src.js --bundle --minify --format=esm --target=es2020 --outfile=assets/hall3d.js
```
