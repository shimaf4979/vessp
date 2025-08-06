// Example 5: 完全なプロジェクト例
// Smith のすべての機能を組み合わせた本格的なWebアプリケーション

(async () => {
  const PATH = require('path')
  const fs = require('fs').promises
  const isDev = process.argv.includes('-dev')

  const smith = require('@vessp/smith')({
    watch: isDev,
    srcDir: PATH.join(__dirname, 'src'),
    distDir: PATH.join(__dirname, 'dist'),
    debug: true,
    
    // フィンガープリント（ファイル名にハッシュを追加）
    fingerprint: !isDev, // 本番環境でのみ有効
    
    // バナー設定（全ファイルの先頭に追加）
    banner: async () => {
      const packageInfo = JSON.parse(
        await fs.readFile(PATH.join(__dirname, 'package.json'), 'utf8')
      )
      return [
        `/*`,
        ` * ${packageInfo.name} v${packageInfo.version}`,
        ` * Build: ${new Date().toISOString()}`,
        ` * Environment: ${isDev ? 'development' : 'production'}`,
        ` * Git: ${await smith.getGitCommit()}`,
        ` */`,
        ''
      ].join('\n')
    },

    // グローバル定数定義
    define: {
      'process.env.NODE_ENV': `'${isDev ? 'development' : 'production'}'`,
      'process.env.BUILD_TIME': `'${new Date().toISOString()}'`,
      '__DEV__': isDev,
      '__PROD__': !isDev,
    },

    // パスエイリアス設定
    alias: {
      '@': PATH.resolve(__dirname, 'src'),
      '@components': PATH.resolve(__dirname, 'src', 'components'),
      '@utils': PATH.resolve(__dirname, 'src', 'utils'),
      '@styles': PATH.resolve(__dirname, 'src', 'styles'),
      '@api': PATH.resolve(__dirname, 'src', 'api'),
      '@assets': PATH.resolve(__dirname, 'src', 'assets'),
    },

    // Service Worker設定（本番環境でのみ）
    serviceWorker: !isDev ? {
      routes: [
        {
          url: /\/api\/products/,
          data: { message: 'API Mock Response' },
          delay: 500,
        },
        {
          url: /\.json$/,
          data: { cached: true, timestamp: new Date().toISOString() },
        },
      ],
    } : undefined,
  })

  if(isDev) smith.clearTerminal()
  console.log('=== Example 5: 完全なプロジェクト例 ===')
  
  await smith.cleanDist()

  // 1. メインアプリケーションバンドル
  await smith.bundle({
    tag: 'main-app',
    srcPath: './app/main.js',
    distPath: './js/app.js',
    assets: {
      // SCSS -> CSS
      'scss': './css/styles.css',
      // 画像ファイルの処理
      '(jpg|jpeg|png|gif|webp)': ({ name, hash }) => 
        isDev ? `./images/${name}` : `./images/${name}?v=${hash}`,
      // SVGファイルをインライン化
      'svg': 'inline',
      // フォントファイル
      '(woff|woff2|ttf|otf|eot)': ({ name }) => `./fonts/${name}`,
    },
    define: {
      '__BUNDLE_NAME__': `'main-app'`,
      '__VERSION__': `'1.0.0'`,
    },
  })

  // 2. 管理画面バンドル（別エントリーポイント）
  await smith.bundle({
    tag: 'admin-app',
    srcPath: './app/admin.js',
    distPath: './js/admin.js',
    assets: {
      'scss': './css/admin.css',
      '(jpg|jpeg|png|gif|webp)': ({ name }) => `./images/${name}`,
      'svg': 'inline',
    },
    define: {
      '__BUNDLE_NAME__': `'admin-app'`,
      '__ADMIN_MODE__': 'true',
    },
  })

  // 3. TypeScriptバンドル（最新のJS機能を使用）
  await smith.bundle({
    tag: 'modern-app',
    srcPath: './app/modern.ts',
    distPath: './js/modern.js',
    assets: {
      'scss': './css/modern.css',
    },
  })

  // 4. React SSR（サーバーサイドレンダリング）
  const ssrResult = await smith.reactSSR({
    tag: 'react-ssr',
    srcPath: './react/App.jsx',
    distPath: './react/index.html',
    assets: {
      'scss': './css/react.css',
      '(jpg|jpeg|png|gif)': ({ name }) => `./images/${name}`,
    },
    initialState: {
      user: { name: '田中太郎', role: 'admin' },
      theme: 'light',
      products: [],
    },
  })

  // 5. メインHTMLページ（EJS）
  await smith.ejs({
    tag: 'main-page',
    srcPath: './pages/index.ejs',
    distPath: './index.html',
    locals: async () => {
      // データベース代わりのJSONファイルを読み込み
      const productsData = await loadJsonData('products.json')
      const configData = await loadJsonData('config.json')
      
      return {
        title: 'Complete Smith Example',
        description: 'Smith ライブラリの全機能を使用した完全な例',
        config: configData,
        products: productsData.products || [],
        buildInfo: {
          time: new Date().toISOString(),
          environment: isDev ? 'development' : 'production',
          version: '1.0.0',
          commit: await smith.getGitCommit(),
        },
        // 他のファイルの内容を埋め込み
        criticalCSS: await smith.scssify({ srcPath: './styles/critical.scss' }),
        analyticsScript: await smith.babelify({ srcPath: './scripts/analytics.js' }),
        // アセットパス（フィンガープリント対応）
        assets: {
          mainJS: '/js/app.js',
          mainCSS: '/css/styles.css',
          modernJS: '/js/modern.js',
        },
      }
    },
    watchFiles: [
      smith.srcPath('./data/products.json'),
      smith.srcPath('./data/config.json'),
      smith.srcPath('./styles/critical.scss'),
      smith.srcPath('./scripts/analytics.js'),
    ],
  })

  // 6. 管理画面HTML
  await smith.ejs({
    tag: 'admin-page',
    srcPath: './pages/admin.ejs',
    distPath: './admin/index.html',
    locals: async () => ({
      title: 'Admin Dashboard',
      user: { name: 'Administrator', permissions: ['read', 'write', 'delete'] },
      stats: await generateAdminStats(),
      buildInfo: {
        time: new Date().toISOString(),
        environment: isDev ? 'development' : 'production',
      },
    }),
  })

  // 7. API用の静的JSONファイル生成
  await smith({
    tag: 'api-products',
    srcPath: './data/products.json',
    distPath: './api/products.json',
    transformer: (text) => {
      const data = JSON.parse(text)
      // 本番環境では機密情報を除去
      if (!isDev) {
        data.products.forEach(product => {
          delete product.internalNotes
          delete product.costPrice
        })
      }
      return JSON.stringify(data, null, isDev ? 2 : 0)
    },
  })

  // 8. サイトマップ生成
  await smith({
    tag: 'sitemap',
    code: generateSitemap([
      '/',
      '/admin',
      '/about',
      '/contact',
      // 製品ページ
      ...(await loadJsonData('products.json')).products.map(p => `/products/${p.slug}`)
    ]),
    distPath: './sitemap.xml',
  })

  // 9. Service Worker生成（本番環境のみ）
  if (!isDev) {
    await smith({
      tag: 'service-worker',
      srcPath: './service-worker.js',
      distPath: './sw.js',
    })
  }

  // 10. 個別のユーティリティファイル
  await smith.js({
    tag: 'utils',
    srcPath: './utils/helpers.js',
    distPath: './js/utils.js',
  })

  console.log('✅ 完全プロジェクトのビルド完了!')
  console.log(`📁 結果: ${PATH.join(__dirname, 'dist')}`)
  console.log('📋 生成されたファイル:')
  console.log('   - index.html (メインページ)')
  console.log('   - admin/index.html (管理画面)')
  console.log('   - js/app.js (メインアプリ)')
  console.log('   - js/admin.js (管理画面アプリ)')
  console.log('   - js/modern.js (TypeScriptアプリ)')
  console.log('   - css/*.css (スタイルシート)')
  console.log('   - api/products.json (API用データ)')
  console.log('   - sitemap.xml (サイトマップ)')
  if (!isDev) {
    console.log('   - sw.js (Service Worker)')
  }
  
  // 開発サーバーの起動
  if (isDev) {
    console.log('🌐 開発サーバーを起動中...')
    
    const { app } = await smith.serve({ port: 8080 })
    
    // 静的ファイルの提供
    app.use('/uploads', require('express').static(PATH.join(__dirname, 'src', 'assets', 'uploads')))
    app.use('/mock', require('express').static(PATH.join(__dirname, 'src', 'mock')))
    
    // APIルート
    app.get('/api/products', async (req, res) => {
      const productsData = await loadJsonData('products.json')
      const { category, search, limit } = req.query
      
      let products = productsData.products || []
      
      // フィルタリング
      if (category) {
        products = products.filter(p => p.category.toLowerCase() === category.toLowerCase())
      }
      
      if (search) {
        products = products.filter(p => 
          p.name.toLowerCase().includes(search.toLowerCase()) ||
          p.description.toLowerCase().includes(search.toLowerCase())
        )
      }
      
      // 制限
      if (limit) {
        products = products.slice(0, parseInt(limit))
      }
      
      res.json({
        products,
        total: products.length,
        timestamp: new Date().toISOString(),
      })
    })
    
    app.get('/api/config', async (req, res) => {
      const configData = await loadJsonData('config.json')
      res.json(configData)
    })
    
    // 管理画面API
    app.get('/api/admin/stats', async (req, res) => {
      const stats = await generateAdminStats()
      res.json(stats)
    })
    
    // 動的ページ生成
    app.get('/products/:slug', async (req, res) => {
      const productsData = await loadJsonData('products.json')
      const product = productsData.products.find(p => p.slug === req.params.slug)
      
      if (!product) {
        return res.status(404).send('Product not found')
      }
      
      const productPage = await smith.ejsify({
        srcPath: './pages/product-detail.ejs',
        locals: {
          product,
          relatedProducts: productsData.products
            .filter(p => p.id !== product.id && p.category === product.category)
            .slice(0, 3),
          title: `${product.name} - Product Details`,
        }
      })
      
      res.send(productPage)
    })
    
    // SSRテスト
    app.get('/ssr-test', async (req, res) => {
      const ssrContent = await smith.reactSSR({
        srcPath: './react/TestPage.jsx',
        initialState: {
          message: 'Hello from SSR!',
          timestamp: new Date().toISOString(),
          userAgent: req.headers['user-agent'],
        }
      })
      res.send(ssrContent)
    })
    
    // WebSocketサポート（ホットリロード用）
    app.get('/dev/reload', (req, res) => {
      res.json({ 
        status: 'ok', 
        buildTime: new Date().toISOString(),
        watching: true 
      })
    })
    
    console.log('📍 利用可能なルート:')
    console.log('   http://localhost:8080/ - メインページ')
    console.log('   http://localhost:8080/admin - 管理画面')
    console.log('   http://localhost:8080/api/products - 製品API')
    console.log('   http://localhost:8080/api/config - 設定API')
    console.log('   http://localhost:8080/products/[slug] - 製品詳細')
    console.log('   http://localhost:8080/ssr-test - SSRテスト')
    console.log('🔄 ファイル監視中... 変更を検出すると自動再ビルドされます')
  }

  // ヘルパー関数
  async function loadJsonData(filename) {
    try {
      const data = await fs.readFile(PATH.join(__dirname, 'src', 'data', filename), 'utf8')
      return JSON.parse(data)
    } catch (error) {
      console.warn(`⚠️ Failed to load ${filename}:`, error.message)
      return {}
    }
  }

  async function generateAdminStats() {
    const productsData = await loadJsonData('products.json')
    const products = productsData.products || []
    
    return {
      totalProducts: products.length,
      totalValue: products.reduce((sum, p) => sum + p.price, 0),
      categories: [...new Set(products.map(p => p.category))].length,
      inStock: products.filter(p => p.inStock).length,
      lowStock: products.filter(p => p.stock && p.stock < 10).length,
      avgRating: products.reduce((sum, p) => sum + (p.rating || 0), 0) / products.length,
      lastUpdate: new Date().toISOString(),
    }
  }

  function generateSitemap(urls) {
    const xmlUrls = urls.map(url => 
      `  <url>
    <loc>https://example.com${url}</loc>
    <lastmod>${new Date().toISOString().split('T')[0]}</lastmod>
  </url>`
    ).join('\n')
    
    return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${xmlUrls}
</urlset>`
  }
})()