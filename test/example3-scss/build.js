// Example 3: SCSS処理
// SCSS/Sassファイルをコンパイルしてバンドルに含める例

(async () => {
  const PATH = require('path')
  const isDev = process.argv.includes('-dev')

  const smith = require('@vessp/smith')({
    watch: isDev,
    srcDir: PATH.join(__dirname, 'src'),
    distDir: PATH.join(__dirname, 'dist'),
    debug: true,
    
    // SCSSコンパイル時のオプションを設定可能
    // (内部的にDart Sassが使用される)
    
    banner: async () => {
      return [
        `/* Example 3: SCSS Processing */`,
        `/* Build time: ${new Date().toISOString()} */`,
        `/* Environment: ${isDev ? 'development' : 'production'} */`,
        ''
      ].join('\n')
    },

    define: {
      'process.env.NODE_ENV': `'${isDev ? 'development' : 'production'}'`,
    },
  })

  if(isDev) smith.clearTerminal()
  console.log('=== Example 3: SCSS処理 ===')
  
  await smith.cleanDist()

  // 1. 単体のSCSSファイルをCSSにコンパイル
  await smith.scss({
    tag: 'main-styles',
    
    // メインのSCSSファイル
    srcPath: './styles/main.scss',
    
    // 出力先のCSSファイル
    distPath: './main.css',
  })

  // 2. コンポーネント用のSCSSをコンパイル
  await smith.scss({
    tag: 'components',
    srcPath: './styles/components.scss',
    distPath: './components.css',
  })

  // 3. 管理画面用の別スタイル
  await smith.scss({
    tag: 'admin',
    srcPath: './styles/admin.scss',
    distPath: './admin.css',
  })

  // 4. JavaScriptバンドルにSCSSを含める例
  // JavaScriptファイル内で import './style.scss' のようにimportされた
  // SCSSファイルが自動的にコンパイルされる
  await smith.bundle({
    tag: 'app-bundle',
    srcPath: './app.js',
    distPath: './app-bundle.js',
    
    // assets設定でSCSSファイルの処理方法を指定
    assets: {
      // .scssファイルをCSSファイルとして出力
      'scss': './bundled-styles.css',
      
      // 画像ファイルも一緒に処理（SCSSから参照される可能性がある）
      '(jpg|jpeg|png|gif|svg)': ({ name }) => `./images/${name}`,
      
      // フォントファイルの処理
      '(woff|woff2|ttf|otf)': ({ name }) => `./fonts/${name}`,
    },
  })

  console.log('✅ SCSS処理完了!')
  console.log(`📁 結果: ${PATH.join(__dirname, 'dist')}`)
  console.log('📋 生成されたファイル:')
  console.log('   - main.css (メインスタイル)')
  console.log('   - components.css (コンポーネント用スタイル)')
  console.log('   - admin.css (管理画面用スタイル)')
  console.log('   - app-bundle.js (アプリケーション)')
  console.log('   - bundled-styles.css (バンドル内のスタイル)')
  
  if (isDev) {
    console.log('🔄 ファイル監視中... SCSSファイルを変更すると自動再コンパイルされます')
    console.log('🌐 開発サーバーを起動します...')
    
    const { app } = await smith.serve({ port: 8080 })
    
    // 静的ファイルの提供
    app.use('/css', require('express').static(PATH.join(__dirname, 'dist')))
    app.use('/js', require('express').static(PATH.join(__dirname, 'dist')))
    
    // 静的HTMLファイルの提供
    app.use('/', require('express').static(PATH.join(__dirname, 'dist')))
    
    // メインページ（main.cssを使用） - デモ用の動的生成HTML
    app.get('/demo/main', (req, res) => {
      res.send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>SCSS Processing Example</title>
          <link rel="stylesheet" href="/main.css">
        </head>
        <body>
          <div class="container">
            <h1>SCSS Processing Example</h1>
            <nav class="navbar">
              <div class="navbar-brand">My Website</div>
              <ul class="navbar-nav">
                <li class="nav-item"><a href="/demo/main" class="nav-link active">Main Styles</a></li>
                <li class="nav-item"><a href="/demo/components" class="nav-link">Components</a></li>
                <li class="nav-item"><a href="/demo/admin" class="nav-link">Admin</a></li>
                <li class="nav-item"><a href="/demo/bundle" class="nav-link">Bundle Demo</a></li>
              </ul>
            </nav>
            <main class="main-content">
              <div class="card">
                <div class="card-header">メインスタイルテスト</div>
                <div class="card-body">
                  <p>このページはmain.scssでスタイルが適用されています。</p>
                  <button class="btn btn-primary">Primary Button</button>
                  <button class="btn btn-secondary">Secondary Button</button>
                  <button class="btn btn-success">Success Button</button>
                </div>
              </div>
            </main>
          </div>
        </body>
        </html>
      `)
    })
    
    // コンポーネントページ（components.cssを使用）
    app.get('/demo/components', (req, res) => {
      res.send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Components - SCSS Example</title>
          <link rel="stylesheet" href="/components.css">
        </head>
        <body>
          <div class="container">
            <h1>UIコンポーネント</h1>
            <p><a href="/demo/main">← メインに戻る</a></p>
            
            <div class="toast toast-success show">
              <div class="toast-header">
                <div class="toast-icon"></div>
                <div class="toast-title">成功</div>
              </div>
              <div class="toast-body">コンポーネントスタイルが適用されています</div>
            </div>
            
            <div class="progress" style="margin: 20px 0;">
              <div class="progress-bar" style="width: 75%"></div>
            </div>
            
            <div class="dropdown">
              <button class="dropdown-toggle">ドロップダウン</button>
              <div class="dropdown-menu show">
                <a href="#" class="dropdown-item">アイテム1</a>
                <a href="#" class="dropdown-item">アイテム2</a>
                <div class="dropdown-divider"></div>
                <a href="#" class="dropdown-item">アイテム3</a>
              </div>
            </div>
          </div>
        </body>
        </html>
      `)
    })
    
    // 管理画面（admin.cssを使用）
    app.get('/demo/admin', (req, res) => {
      res.send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Admin - SCSS Example</title>
          <link rel="stylesheet" href="/admin.css">
        </head>
        <body class="admin-layout">
          <div class="admin-header">
            <div class="admin-title">
              <span class="admin-icon">🛠️</span>
              管理画面
            </div>
          </div>
          
          <div class="admin-card">
            <div class="admin-card-header">
              <div class="admin-card-title">ダークテーマ管理画面</div>
            </div>
            <div class="admin-card-body">
              <p>admin.scssで作られたダークテーマの管理画面です。</p>
              <button class="admin-btn">Primary Button</button>
              <button class="admin-btn admin-btn-danger">Danger Button</button>
            </div>
          </div>
          
          <p><a href="/demo/main" style="color: #667eea;">← メインに戻る</a></p>
        </body>
        </html>
      `)
    })
    
    // バンドルデモページ
    app.get('/demo/bundle', (req, res) => {
      res.send(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Bundle Demo - SCSS Example</title>
          <link rel="stylesheet" href="/bundled-styles.css">
        </head>
        <body>
          <div id="app-content"></div>
          <script src="/app-bundle.js"></script>
        </body>
        </html>
      `)
    })
    
    // API
    app.get('/api/styles', (req, res) => {
      res.json({
        example: 'Example 3',
        description: 'SCSS処理',
        stylesheets: ['main.css', 'components.css', 'admin.css', 'bundled-styles.css'],
        features: ['Variables', 'Mixins', 'Nesting', 'Components', 'Dark Theme']
      })
    })
    
    console.log('📍 利用可能なルート:')
    console.log('   http://localhost:8080/ - 静的ファイル (dist フォルダ)')
    console.log('   http://localhost:8080/demo/main - メインスタイルデモ')
    console.log('   http://localhost:8080/demo/components - コンポーネントデモ')
    console.log('   http://localhost:8080/demo/admin - 管理画面デモ')
    console.log('   http://localhost:8080/demo/bundle - バンドルデモ')
    console.log('   http://localhost:8080/api/styles - API情報')
  }
})()