# Smith ライブラリ 初心者向け完全ガイド

## Smith とは何か？

**Smith** は、モダンなWebアプリケーション開発のためのビルドツールライブラリです。WebpackやViteなどの複雑な設定が不要で、シンプルな設定で強力な機能を提供します。

### なぜ Smith が作られたのか？

現代のWeb開発では、以下のような課題があります：

1. **設定の複雑さ**: WebpackやRollupは強力ですが、設定が複雑で学習コストが高い
2. **ツールの乱立**: SCSS、TypeScript、ESLintなど、個別にツールを設定する必要がある
3. **開発とプロダクションの違い**: 環境ごとに異なる設定が必要
4. **パフォーマンス**: 大規模プロジェクトでのビルド速度の問題

**Smith はこれらの問題を解決します**：
- 直感的で最小限の設定
- 必要な機能がオールインワンで提供
- 開発/プロダクション環境の自動切り替え
- 高速なビルドとホットリロード

## Smith の設計哲学

### 1. 設定より慣例 (Convention over Configuration)
```javascript
// Smith では最小限の設定で動作
const smith = require('@vessp/smith')()

// Webpackでは大量の設定が必要
module.exports = {
  entry: './src/index.js',
  mode: 'development',
  module: {
    rules: [
      { test: /\.scss$/, use: ['style-loader', 'css-loader', 'sass-loader'] },
      { test: /\.js$/, use: 'babel-loader', exclude: /node_modules/ },
      // ... 数十行の設定が続く
    ]
  },
  // ... さらに多くの設定
}
```

### 2. 開発者体験の重視
- **即座に始められる**: `npm install` → `node build.js` だけで動作
- **自動判別**: ファイルの拡張子から適切な処理方法を判断
- **明確なログ**: 何が起こっているかが一目でわかる

### 3. 実用性を重視した機能
- よく使われる機能（SCSS、TypeScript、EJS）を最初から内蔵
- 実際のプロジェクトですぐに使える実例
- プロダクションレディな最適化

## Smith が解決する具体的な問題

### 問題1: 「JavaScriptファイルを1つにまとめたい」
**従来の方法**:
```bash
# webpack.config.jsを作成し、複雑な設定を記述
# package.jsonのscriptsに追加
# babel、loaderなどの依存関係を個別に管理
```

**Smith の方法**:
```javascript
await smith.bundle({
  srcPath: './app.js',
  distPath: './bundle.js'
})
```

### 問題2: 「SCSSをCSSに変換したい」
**従来の方法**:
```bash
# sass CLI をインストール
# npm scriptsに設定
# ファイル監視のための追加設定
```

**Smith の方法**:
```javascript
await smith.scss({
  srcPath: './style.scss',
  distPath: './style.css'
})
```

### 問題3: 「HTMLテンプレートを動的に生成したい」
**従来の方法**:
```bash
# ejs CLI + 複雑なビルドスクリプト
# データ管理のための仕組み構築
# 開発サーバーとの連携
```

**Smith の方法**:
```javascript
await smith.ejs({
  srcPath: './template.ejs',
  distPath: './index.html',
  locals: { title: 'My App' }
})
```

## Smith の実装時の設計方針

### 1. レイヤー構造の設計
```
アプリケーション層    - ビジネスロジック
    ↓
Smith 抽象化層       - 共通インターフェース
    ↓  
ツール層            - esbuild, Dart Sass, EJS
    ↓
ファイルシステム層    - 実際のファイル操作
```

### 2. 設定の階層化
```javascript
const smith = require('@vessp/smith')({
  // グローバル設定
  watch: isDev,
  srcDir: './src',
  distDir: './dist',
  
  // 全ファイル共通の設定
  define: {
    'process.env.NODE_ENV': '"production"'
  }
})

// 個別タスクの設定
await smith.bundle({
  // このタスク専用の設定
  srcPath: './app.js',
  distPath: './bundle.js',
  define: {
    '__VERSION__': '"1.0.0"'
  }
})
```

### 3. 拡張性を考慮した設計

#### プラグインシステム（内部的）
```javascript
// 内部的には各機能がプラグインとして実装
smith.registerPlugin('scss', SCSSProcessor)
smith.registerPlugin('typescript', TypeScriptProcessor)
smith.registerPlugin('ejs', EJSProcessor)
```

#### 変換パイプライン
```javascript
// ファイル処理の流れ
Source File → Parser → Transformer → Optimizer → Output File
    ↓           ↓         ↓           ↓          ↓
   .scss    → AST  →   CSS AST   → Minify  →  .css
```

## Smith の内部実装の特徴

### 1. 依存関係管理
```javascript
// 内部でグラフ構造を管理
const dependencyGraph = {
  'app.js': ['utils.js', 'config.js'],
  'utils.js': ['helpers.js'],
  'style.scss': ['_variables.scss', '_mixins.scss']
}

// 変更検出時に関連ファイルも再ビルド
if (changed === '_variables.scss') {
  rebuild(['style.scss', 'admin.scss']) // 依存するファイルも再ビルド
}
```

### 2. キャッシュ戦略
```javascript
// ファイルハッシュベースのキャッシュ
const cache = {
  'app.js#a1b2c3': { result: '...', timestamp: 1640995200000 },
  'style.scss#d4e5f6': { result: '...', timestamp: 1640995300000 }
}

// 変更があった場合のみ再処理
if (currentHash !== cachedHash) {
  rebuild()
}
```

### 3. エラーハンドリング
```javascript
try {
  await smith.bundle({...})
} catch (error) {
  // 開発者にとって理解しやすいエラーメッセージ
  console.error(`❌ Bundle failed in ${error.file}:${error.line}`)
  console.error(`   ${error.message}`)
  console.error(`   ${error.suggestion}`) // 解決方法の提案
}
```

## 実用的な開発パターン

### 1. 段階的な複雑化
```javascript
// Step 1: 最小構成
const smith = require('@vessp/smith')()
await smith.bundle({ srcPath: './app.js', distPath: './bundle.js' })

// Step 2: スタイル追加
await smith.scss({ srcPath: './style.scss', distPath: './style.css' })

// Step 3: テンプレート追加
await smith.ejs({ 
  srcPath: './index.ejs', 
  distPath: './index.html',
  locals: { title: 'My App' }
})

// Step 4: 統合（assetsでスタイルをJSバンドルに含める）
await smith.bundle({
  srcPath: './app.js',
  distPath: './bundle.js',
  assets: {
    'scss': './styles.css'
  }
})
```

### 2. 環境別設定パターン
```javascript
const isDev = process.argv.includes('-dev')

const smith = require('@vessp/smith')({
  watch: isDev,                    // 開発時のみファイル監視
  debug: isDev,                    // 開発時のみデバッグ情報
  fingerprint: !isDev,             // 本番時のみファイル名にハッシュ
  
  define: {
    'process.env.NODE_ENV': isDev ? '"development"' : '"production"',
    '__API_URL__': isDev 
      ? '"http://localhost:3000"' 
      : '"https://api.example.com"'
  }
})
```

### 3. 大規模プロジェクトパターン
```javascript
// 複数エントリーポイント
await Promise.all([
  smith.bundle({ 
    tag: 'main-app',
    srcPath: './app/main.js', 
    distPath: './js/app.js' 
  }),
  smith.bundle({ 
    tag: 'admin-app',
    srcPath: './app/admin.js', 
    distPath: './js/admin.js' 
  }),
  smith.bundle({ 
    tag: 'worker',
    srcPath: './workers/main.js', 
    distPath: './js/worker.js' 
  })
])
```

## パフォーマンス最適化の仕組み

### 1. 並列処理
```javascript
// 複数のタスクを並列実行
await Promise.all([
  smith.bundle({...}),
  smith.scss({...}),
  smith.ejs({...})
])
```

### 2. インクリメンタルビルド
```javascript
// 変更されたファイルのみ再処理
smith.watch((changes) => {
  changes.forEach(async (file) => {
    if (file.endsWith('.scss')) {
      await smith.scss({...})
    } else if (file.endsWith('.js')) {
      await smith.bundle({...})
    }
  })
})
```

### 3. 最適化戦略
```javascript
const optimization = {
  development: {
    minify: false,
    sourcemap: true,
    splitting: false
  },
  production: {
    minify: true,           // コードの圧縮
    sourcemap: false,       // ソースマップ無効
    splitting: true,        // コード分割
    treeshaking: true,      // 未使用コード除去
    fingerprint: true       // キャッシュ無効化用ハッシュ
  }
}
```

## トラブルシューティングとベストプラクティス

### よくある問題と解決方法

#### 1. ファイルが見つからない
```javascript
// 問題: パスの指定ミス
await smith.bundle({
  srcPath: 'app.js',  // ❌ 相対パス
  distPath: 'bundle.js'
})

// 解決: srcDir からの相対パスで指定
await smith.bundle({
  srcPath: './app.js',  // ✅ 正しい相対パス
  distPath: './bundle.js'
})
```

#### 2. 環境変数が置換されない
```javascript
// 問題: 定義方法の間違い
define: {
  'NODE_ENV': 'production'  // ❌ 文字列として認識されない
}

// 解決: 文字列リテラルとして定義
define: {
  'process.env.NODE_ENV': '"production"'  // ✅ ダブルクォートで囲む
}
```

#### 3. 開発サーバーでファイルが見つからない
```javascript
// 問題: 静的ファイルの設定不足
if (isDev) {
  const { app } = await smith.serve({ port: 8080 })
  // 静的ファイルの設定が必要
  app.use('/assets', express.static('./src/assets'))
}
```

### 推奨プロジェクト構造
```
project/
├── build.js              # ビルドスクリプト
├── package.json
├── src/                   # ソースファイル
│   ├── app/              # JavaScriptファイル
│   ├── styles/           # SCSSファイル
│   ├── templates/        # EJSテンプレート
│   ├── assets/           # 画像・フォントなど
│   └── data/             # JSONデータ
└── dist/                 # ビルド結果（自動生成）
    ├── js/
    ├── css/
    └── images/
```

## まとめ

Smith は「シンプルで強力」という設計思想のもと、現代のWeb開発に必要な機能を統合したビルドツールです。

**主な利点**:
- 学習コストが低い
- 設定が最小限
- 必要な機能がすべて含まれている
- 開発体験が優れている

**適用場面**:
- 中小規模のWebアプリケーション
- プロトタイプ開発
- 複雑なビルド設定を避けたいプロジェクト
- 学習目的でのモダンWeb開発

Smith を使うことで、開発者はビルドツールの複雑な設定に時間を取られることなく、アプリケーションの開発に集中できます。