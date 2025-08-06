// Example 4: EJSテンプレート処理
// EJSテンプレートエンジンを使ってHTMLを動的生成する例

(async () => {
  const PATH = require('path')
  const isDev = process.argv.includes('-dev')

  const smith = require('@vessp/smith')({
    watch: isDev,
    srcDir: PATH.join(__dirname, 'src'),
    distDir: PATH.join(__dirname, 'dist'),
    debug: true,
    
    define: {
      'process.env.NODE_ENV': `'${isDev ? 'development' : 'production'}'`,
    },
  })

  if(isDev) smith.clearTerminal()
  console.log('=== Example 4: EJSテンプレート処理 ===')
  
  await smith.cleanDist()

  // 1. 基本的なEJSテンプレートの処理
  await smith.ejs({
    tag: 'index',
    
    // EJSテンプレートファイル
    srcPath: './templates/index.ejs',
    
    // 出力されるHTMLファイル
    distPath: './index.html',
    
    // テンプレートに渡すデータ（locals）
    locals: async () => ({
      // 基本的なデータ
      title: 'EJS Template Example',
      description: 'SmithライブラリでEJSテンプレートを処理する例',
      buildTime: new Date().toISOString(),
      environment: isDev ? 'development' : 'production',
      
      // ナビゲーションメニューのデータ
      navigation: [
        { name: 'Home', url: '/', active: true },
        { name: 'About', url: '/about' },
        { name: 'Products', url: '/products' },
        { name: 'Contact', url: '/contact' },
      ],
      
      // 製品リストのデータ
      products: [
        { id: 1, name: 'Product A', price: 1000, category: 'Electronics' },
        { id: 2, name: 'Product B', price: 2000, category: 'Clothing' },
        { id: 3, name: 'Product C', price: 1500, category: 'Books' },
      ],
      
      // 他のファイルを変換した結果をインライン化
      // SCSSファイルをCSSに変換してHTMLに埋め込む
      inlineStyles: await smith.scssify({ srcPath: './styles/inline.scss' }),
      
      // JavaScriptファイルをバベル変換してHTMLに埋め込む
      inlineScript: await smith.babelify({ srcPath: './scripts/inline.js' }),
      
      // 設定ファイルの内容を読み込み
      config: {
        siteName: 'My Website',
        version: '1.0.0',
        features: {
          darkMode: true,
          notifications: isDev
        }
      }
    }),
    
    // 監視対象ファイル（これらのファイルが変更されると再ビルドされる）
    watchFiles: [
      smith.srcPath('./styles/inline.scss'),
      smith.srcPath('./scripts/inline.js'),
      smith.srcPath('./data/products.json'), // データファイルも監視
    ],
  })

  // 2. 別ページのEJSテンプレート
  await smith.ejs({
    tag: 'about',
    srcPath: './templates/about.ejs',
    distPath: './about.html',
    locals: async () => ({
      title: 'About Us - EJS Template Example',
      description: '私たちについてのページ',
      buildTime: new Date().toISOString(),
      
      // 会社情報
      company: {
        name: 'Example Company',
        founded: '2020',
        employees: 50,
        description: 'We are a technology company focused on web development.'
      },
      
      // チームメンバー
      team: [
        { name: '田中太郎', role: 'CEO', image: '/images/tanaka.jpg' },
        { name: '佐藤花子', role: 'CTO', image: '/images/sato.jpg' },
        { name: '鈴木次郎', role: 'Designer', image: '/images/suzuki.jpg' },
      ],
      
      // 共通スタイル
      commonStyles: await smith.scssify({ srcPath: './styles/common.scss' }),
    }),
  })

  // 3. SSI（Server Side Include）用のヘッダー/フッター
  await smith.ejs({
    tag: 'header-component',
    srcPath: './templates/components/header.ejs',
    distPath: './components/header.html',
    locals: async () => ({
      siteName: 'My Website',
      currentYear: new Date().getFullYear(),
    }),
  })

  await smith.ejs({
    tag: 'footer-component', 
    srcPath: './templates/components/footer.ejs',
    distPath: './components/footer.html',
    locals: async () => ({
      currentYear: new Date().getFullYear(),
      version: '1.0.0',
    }),
  })

  // 4. データファイルベースの動的ページ生成
  // データファイルを読み込んで複数のページを生成する例
  const fs = require('fs').promises
  try {
    const productsData = JSON.parse(
      await fs.readFile(PATH.join(__dirname, 'src', 'data', 'products.json'), 'utf8')
    )
    
    // 各製品ページを生成
    for (const product of productsData.products) {
      await smith.ejs({
        tag: `product-${product.id}`,
        srcPath: './templates/product-detail.ejs',
        distPath: `./products/${product.slug}.html`,
        locals: async () => ({
          title: `${product.name} - Product Details`,
          product: product,
          relatedProducts: productsData.products
            .filter(p => p.id !== product.id && p.category === product.category)
            .slice(0, 3),
          breadcrumb: [
            { name: 'Home', url: '/' },
            { name: 'Products', url: '/products' },
            { name: product.name, url: `/products/${product.slug}` }
          ]
        }),
      })
    }
  } catch (error) {
    console.log('⚠️ データファイルの読み込みに失敗:', error.message)
  }

  console.log('✅ EJSテンプレート処理完了!')
  console.log(`📁 結果: ${PATH.join(__dirname, 'dist')}`)
  console.log('📋 生成されたファイル:')
  console.log('   - index.html (メインページ)')
  console.log('   - about.html (アバウトページ)')
  console.log('   - components/header.html (ヘッダーコンポーネント)')
  console.log('   - components/footer.html (フッターコンポーネント)')
  console.log('   - products/*.html (製品詳細ページ)')
  
  // 開発サーバーの起動
  if (isDev) {
    console.log('🔄 ファイル監視中...')
    console.log('🌐 開発サーバーを起動します...')
    
    const { app } = await smith.serve({ port: 8080 })
    
    // 静的ファイル（画像など）の提供
    app.use('/images', require('express').static(PATH.join(__dirname, 'src', 'assets', 'images')))
    app.use('/data', require('express').static(PATH.join(__dirname, 'src', 'data')))
    
    // API風のルート
    app.get('/api/products', async (req, res) => {
      try {
        const productsData = JSON.parse(
          await fs.readFile(PATH.join(__dirname, 'src', 'data', 'products.json'), 'utf8')
        )
        res.json(productsData)
      } catch (error) {
        res.status(500).json({ error: 'データの読み込みに失敗しました' })
      }
    })
    
    // 動的なEJSレンダリングのテスト
    app.get('/dynamic', async (req, res) => {
      const dynamicContent = await smith.ejsify({
        srcPath: './templates/dynamic.ejs',
        locals: {
          title: '動的生成ページ',
          timestamp: new Date().toLocaleString('ja-JP'),
          randomNumber: Math.floor(Math.random() * 1000),
          userAgent: req.headers['user-agent'],
          query: req.query,
        }
      })
      res.send(dynamicContent)
    })
    
    // テンプレートのテスト用ルート
    app.get('/test-template', async (req, res) => {
      const testContent = await smith.ejsify({
        srcPath: './templates/test.ejs',
        locals: {
          message: req.query.message || 'デフォルトメッセージ',
          items: ['アイテム1', 'アイテム2', 'アイテム3'],
          showDetails: req.query.details === 'true',
        }
      })
      res.send(testContent)
    })
    
    console.log('📍 利用可能なルート:')
    console.log('   http://localhost:8080/ - メインページ')
    console.log('   http://localhost:8080/about.html - アバウトページ')
    console.log('   http://localhost:8080/api/products - 製品API')
    console.log('   http://localhost:8080/dynamic - 動的生成ページ')
    console.log('   http://localhost:8080/test-template?message=Hello - テンプレートテスト')
  }
})()