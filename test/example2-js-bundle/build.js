// Example 2: JavaScript バンドリング
// 複数のJavaScriptファイルを1つにまとめる例

(async () => {
  const PATH = require('path')
  const isDev = process.argv.includes('-dev')

  // Smithライブラリの設定
  const smith = require('@vessp/smith')({
    watch: isDev,
    srcDir: PATH.join(__dirname, 'src'),
    distDir: PATH.join(__dirname, 'dist'),
    debug: true,
    
    // バンドルファイルの先頭に追加されるバナー
    // ライブラリ情報やバージョンを含めることができる
    banner: async () => {
      return [
        `// Example 2: JavaScript Bundle`,
        `// Build time: ${new Date().toISOString()}`,
        `// Mode: ${isDev ? 'development' : 'production'}`,
        ''
      ].join('\n')
    },

    // コード内で置換される定数を定義
    // バンドル時に文字列として置き換えられる
    define: {
      // process.env.NODE_ENV を文字列 'development' または 'production' に置換
      'process.env.NODE_ENV': `'${isDev ? 'development' : 'production'}'`,
      
      // カスタム定数の定義
      'process.env.BUILD_TIME': `'${new Date().toISOString()}'`,
      '__VERSION__': `'1.0.0'`,
    },

    // パスエイリアスの設定
    // import時に長いパスを短縮できる
    alias: {
      // import utils from 'utils/helper' のように書ける
      utils: PATH.resolve(__dirname, 'src', 'utils'),
      
      // import { Button } from 'components/Button' のように書ける
      components: PATH.resolve(__dirname, 'src', 'components'),
    },
  })

  if(isDev) smith.clearTerminal()
  console.log('=== Example 2: JavaScript バンドリング ===')
  
  await smith.cleanDist()

  // JavaScriptファイルのバンドリング
  await smith.bundle({
    // ログ表示用のタグ
    tag: 'main-bundle',
    
    // エントリーポイント（メインとなるJavaScriptファイル）
    // このファイルから import されている全てのファイルがバンドルに含まれる
    srcPath: './main.js',
    
    // 出力されるバンドルファイル
    distPath: './bundle.js',
    
    // バンドル固有の定数定義（グローバル定義に追加）
    define: {
      '__BUNDLE_NAME__': `'main-bundle'`,
    },
  })

  // 別のエントリーポイントから別のバンドルを作成
  await smith.bundle({
    tag: 'admin-bundle',
    srcPath: './admin.js',
    distPath: './admin-bundle.js',
    
    define: {
      '__BUNDLE_NAME__': `'admin-bundle'`,
      // 管理画面専用の設定
      '__ADMIN_MODE__': 'true',
    },
  })

  // 単一のJavaScriptファイルの変換（バンドルしない）
  // import/export を使わない単体ファイルの処理
  await smith.js({
    tag: 'standalone',
    srcPath: './standalone.js',
    distPath: './standalone.js',
  })

  console.log('✅ JavaScript バンドリング完了!')
  console.log(`📁 結果: ${PATH.join(__dirname, 'dist')}`)
  console.log('📋 生成されたファイル:')
  console.log('   - bundle.js (メインアプリケーション)')
  console.log('   - admin-bundle.js (管理画面)')
  console.log('   - standalone.js (単体スクリプト)')
  
  if (isDev) {
    console.log('🔄 ファイル監視中...')
    console.log('🌐 開発サーバーを起動します...')
    
    const { app } = await smith.serve({ port: 8080 })
    
    // 静的ファイルの提供
    app.use('/js', require('express').static(PATH.join(__dirname, 'dist')))
    
    // メインアプリケーション用のHTML
    app.get('/', (req, res) => {
      res.send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>JavaScript Bundle Example</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 40px; background: #f5f5f5; }
            .container { max-width: 800px; margin: 0 auto; background: white; padding: 40px; border-radius: 8px; }
            .nav { margin-bottom: 30px; }
            .nav a { margin-right: 20px; padding: 10px 20px; background: #007bff; color: white; text-decoration: none; border-radius: 4px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="nav">
              <a href="/">Main App</a>
              <a href="/admin">Admin</a>
              <a href="/api/info">API Info</a>
            </div>
            <h1>メインアプリケーション</h1>
            <p>このページはJavaScriptバンドルの例です。</p>
            <div id="app-content"></div>
          </div>
          <script src="/js/bundle.js"></script>
          <script src="/js/standalone.js"></script>
        </body>
        </html>
      `)
    })
    
    // 管理画面用のHTML
    app.get('/admin', (req, res) => {
      res.send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Admin Panel</title>
          <style>
            body { font-family: monospace; margin: 40px; background: #1a1a1a; color: white; }
            .container { max-width: 800px; margin: 0 auto; }
            .nav a { margin-right: 20px; padding: 10px 20px; background: #667eea; color: white; text-decoration: none; border-radius: 4px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="nav">
              <a href="/">Main App</a>
              <a href="/admin">Admin</a>
              <a href="/api/info">API Info</a>
            </div>
            <div id="admin-content"></div>
          </div>
          <script src="/js/admin-bundle.js"></script>
        </body>
        </html>
      `)
    })
    
    // API情報
    app.get('/api/info', (req, res) => {
      res.json({
        example: 'Example 2',
        description: 'JavaScript バンドリング',
        bundles: ['bundle.js', 'admin-bundle.js', 'standalone.js'],
        buildTime: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development'
      })
    })
    
    console.log('📍 利用可能なルート:')
    console.log('   http://localhost:8080/ - メインアプリ')
    console.log('   http://localhost:8080/admin - 管理画面')
    console.log('   http://localhost:8080/api/info - API情報')
  }
})()