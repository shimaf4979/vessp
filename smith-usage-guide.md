# Smith ライブラリ 使用ガイド

## 概要

@vessp/smithは、モダンなJavaScriptプロジェクト向けのビルドツールライブラリです。開発環境と本番環境の両方で動作し、ファイルの監視、バンドル、変換、サーバー起動などの機能を提供します。

## 基本セットアップ

### 1. インストール

```bash
npm install -D @vessp/smith
```

### 2. package.jsonのスクリプト設定

```json
{
  "scripts": {
    "start": "nodemon build.js -dev --watch build.js",
    "build": "node build.js"
  }
}
```

## 基本的な使用方法

### build.jsファイルの作成

プロジェクトのルートディレクトリに`build.js`ファイルを作成します：

```javascript
(async () => {
  const PATH = require('path')
  const isDev = process.argv.includes('-dev')

  // Smithインスタンスの初期化
  const smith = require('@vessp/smith')({
    watch: isDev,                                    // 開発モードでファイル監視
    srcDir: PATH.join(__dirname, 'src'),            // ソースディレクトリ
    distDir: PATH.join(__dirname, 'dist'),          // 出力ディレクトリ

    // バナー設定（ビルドファイルの先頭に追加される情報）
    banner: async () => ``
      + `[${process.env.npm_package_name}]`
      + `[${process.env.npm_package_version}]`
      + `[${await smith.getGitCommit()}]`
      + `[${smith.nowTs()}]`,

    // 環境変数の定義
    define: {
      'process.env.NODE_ENV': `'${isDev ? 'development' : 'production'}'`,
    },

    // パスエイリアスの設定
    alias: {
      core: PATH.resolve(__dirname, 'src', 'core'),
      components: PATH.resolve(__dirname, 'src', 'components'),
      styles: PATH.join(__dirname, 'src', 'styles'),
    },
  })

  // 開発モードでターミナルクリア
  if(isDev) smith.clearTerminal()
  
  console.log(`Build starting...`)
  
  // distディレクトリのクリーンアップ
  await smith.cleanDist()

  // ここに各種ビルドタスクを記述
})()
```

## 主要な機能と使用例

### 1. JavaScript/TypeScriptバンドル

```javascript
// JSX/TSXファイルのバンドル
await smith.bundle({
  tag: 'bundle',                    // ログ表示用のタグ
  srcPath: './App.jsx',             // エントリーポイント
  distPath: './bundle.js',          // 出力ファイル
  assets: {
    'scss': './styles.css',         // SCSSファイルをCSSに変換
    '(woff|woff2|otf)': ({ name }) => `./fonts/${name}`,    // フォントファイルの処理
    '(jpg|jpeg|png|svg)': ({ name }) => `./img/${name}`,    // 画像ファイルの処理
  },
  define: {
    'process.env.__b': `'pass'`,    // バンドル固有の環境変数
  },
})
```

### 2. TypeScript単体ファイルの変換

```javascript
// TypeScriptファイルをJavaScriptに変換
await smith.ts({
  srcPath: './ts/Cat.ts',
  distPath: './ts-cat.js',
})
```

### 3. JavaScript単体ファイルの処理

```javascript
// JavaScriptファイルの変換・最適化
await smith.js({
  tag: 'widget',
  srcPath: './widget.js',
  distPath: './widget.js',
})
```

### 4. SCSS/CSS処理

```javascript
// SCSSファイルをCSSに変換
await smith.scss({
  tag: 'widget',
  srcPath: './styles/widget.scss',
  distPath: './widget.css',
})
```

### 5. EJSテンプレートの処理

```javascript
// EJSファイルをHTMLに変換
await smith.ejs({
  tag: 'index',
  srcPath: './index.ejs',
  distPath: './index.html',
  locals: async () => ({
    STYLES_HREF: '/styles.css',
    BUNDLE_HREF: '/bundle.js',
    // 他のファイルを変換して内容を取得
    SEED_JS: await smith.babelify({ srcPath: './seed.js' }),
    SPLASH_CSS: await smith.scssify({ srcPath: './styles/splash.scss' }),
  }),
  watchFiles: [
    smith.srcPath('./seed.js'),
    smith.srcPath('./styles/splash.scss'),
  ],
})
```

### 6. ファイルコピー

```javascript
// 単純なファイルコピー
await smith({
  tag: 'mock',
  srcPath: '../mock/foo.json',
  distPath: './foo.json',
  transformer: (text) => {
    const json = JSON.parse(text)
    json['foo'] = 'custom transformer'
    return JSON.stringify(json)
  },
})

// フォルダ全体のコピー
await smith({
  srcPath: './styles/img',
  distPath: './img',
})

// インラインコードの出力
await smith({
  tag: 'inline',
  code: JSON.stringify({ foo: 'inline code' }),
  distPath: './inlinefoo.json',
})
```

### 7. React SSR（サーバーサイドレンダリング）

```javascript
// React SSRの実行
await smith.reactSSR({
  srcPath: './ssr/SSRPage.jsx',
  distPath: './ssr/index.html',
  assets: {
    'scss': './ssr/styles.css',
    '(woff|woff2|otf)': ({ name }) => `./ssr/fonts/${name}`,
    '(jpg|jpeg|png|svg)': ({ name }) => `./ssr/img/${name}`,
  },
  define: {
    'process.env.__b': `'pass'`,
  },
  initialState: {
    label: 'foo2',
  },
})
```

### 8. 開発サーバーの起動

```javascript
// 開発モードでサーバー起動
if(isDev) {
  const { app } = await smith.serve({ port: 8080 })
  
  // 静的ファイルの提供
  app.use('/mock', require('express').static(PATH.join(__dirname, 'mock')))
  
  // カスタムルートの追加
  app.get('/custom', (req, res) => {
    res.json({ message: 'Custom route' })
  })
}
```

## 高度な設定

### Service Workerの設定

```javascript
const smith = require('@vessp/smith')({
  // ... 他の設定
  serviceWorker: {
    routes: [
      {
        url: /https?\:\/\/www\.example\.com\/.*/,
        data: { fakeResult: 1 },
      },
      {
        url: /\/movies\.json/,
        data: [ { title: 'movie1' }, { title: 'movie2' } ],
        delay: 2000,
      },
    ],
  },
})
```

### フィンガープリント（ファイル名にハッシュ追加）

```javascript
const smith = require('@vessp/smith')({
  // ... 他の設定
  fingerprint: true,    // ファイル名にハッシュを追加
})
```

### ブラウザターゲット指定

```javascript
const smith = require('@vessp/smith')({
  // ... 他の設定
  specialBrowserTargets: [ 'chrome56' ],
})
```

## 便利なユーティリティ関数

```javascript
// Gitコミットハッシュの取得
const commitHash = await smith.getGitCommit()

// 現在のタイムスタンプの取得
const timestamp = smith.nowTs()

// ソースパスの解決
const fullPath = smith.srcPath('./components/Button.jsx')

// 単体でのファイル変換
const babelCode = await smith.babelify({ srcPath: './seed.js' })
const scssCode = await smith.scssify({ srcPath: './styles/main.scss' })
const ejsCode = await smith.ejsify({ 
  srcPath: './template.ejs',
  locals: { title: 'My Page' }
})
```

## 実行方法

```bash
# 開発モード（ファイル監視あり）
npm start

# 本番ビルド
npm run build
```

## トラブルシューティング

### よくある問題

1. **ファイルが見つからないエラー**
   - `srcDir`と`distDir`の設定を確認
   - 相対パスが正しいか確認

2. **バンドルエラー**
   - `alias`設定でパスエイリアスが正しく設定されているか確認
   - `define`での環境変数定義を確認

3. **開発サーバーが起動しない**
   - ポート番号が他のプロセスと競合していないか確認
   - `isDev`フラグが正しく設定されているか確認

### デバッグ設定

```javascript
const smith = require('@vessp/smith')({
  debug: true,    // デバッグ情報を表示
  // ... 他の設定
})
```

## まとめ

@vessp/smithは、モダンなWeb開発に必要な機能を統合したビルドツールです。設定は柔軟で、小さなプロジェクトから大規模なアプリケーションまで対応できます。このガイドの例を参考に、プロジェクトに合わせてカスタマイズしてください。