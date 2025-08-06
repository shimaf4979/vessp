// Example 1: 基本的なファイルコピー
// これはSmithライブラリの最もシンプルな使用例です

(async () => {
  const PATH = require('path')
  
  // コマンドライン引数から開発モードかどうかを判定
  // node build.js -dev で実行すると isDev が true になる
  const isDev = process.argv.includes('-dev')

  // Smithライブラリをインポートして初期設定
  const smith = require('@vessp/smith')({
    // 開発モードでファイル監視を有効にする
    watch: isDev,
    
    // ソースファイルがあるディレクトリを指定
    srcDir: PATH.join(__dirname, 'src'),
    
    // ビルド結果を出力するディレクトリを指定
    distDir: PATH.join(__dirname, 'dist'),
    
    // デバッグ情報を表示（学習用に有効化）
    debug: true,
  })

  // 開発モードの場合、ターミナルをクリアして見やすくする
  if(isDev) {
    smith.clearTerminal()
  }
  
  console.log('=== Example 1: 基本的なファイルコピー ===')
  
  // 既存のdistディレクトリを削除してクリーンな状態にする
  await smith.cleanDist()

  // 基本的なファイルコピー
  // srcディレクトリの data.json を distディレクトリにコピー
  await smith({
    // ログに表示されるタグ名（任意）
    tag: 'copy-data',
    
    // コピー元のファイルパス（srcDirからの相対パス）
    srcPath: './data.json',
    
    // コピー先のファイルパス（distDirからの相対パス）
    distPath: './data.json',
  })

  // ファイルをコピーしながら内容を変換する例
  await smith({
    tag: 'transform-config',
    srcPath: './config.json',
    distPath: './config.json',
    
    // transformer関数でファイル内容を変換できる
    // text: ファイルの元の内容（文字列）
    transformer: (text) => {
      console.log('元のファイル内容:', text)
      
      // JSONを解析
      const config = JSON.parse(text)
      
      // 環境に応じて設定を変更
      config.environment = isDev ? 'development' : 'production'
      config.timestamp = new Date().toISOString()
      
      console.log('変換後の設定:', config)
      
      // 変換後のJSONを文字列として返す
      return JSON.stringify(config, null, 2)
    },
  })

  // インラインでファイルを作成する例
  // srcPathを指定せずに、codeで直接内容を指定
  await smith({
    tag: 'create-info',
    
    // ファイル内容を直接指定
    code: JSON.stringify({
      example: 'Example 1',
      description: '基本的なファイルコピーと変換',
      buildTime: new Date().toISOString(),
      isDevelopment: isDev
    }, null, 2),
    
    // 出力先のファイルパス
    distPath: './build-info.json',
  })

  console.log('✅ ビルド完了!')
  console.log(`📁 結果は ${PATH.join(__dirname, 'dist')} フォルダを確認してください`)
  
  // 開発モードの場合の処理
  if (isDev) {
    console.log('🔄 ファイル監視中... ファイルを変更すると自動的に再ビルドされます')
    console.log('🌐 開発サーバーを起動します...')
    
    const { app } = await smith.serve({ port: 8080 })
    
    // 静的ファイルの提供
    app.use('/data', require('express').static(PATH.join(__dirname, 'src')))
    
    // APIルート - ビルドされたファイルの情報を返す
    app.get('/api/build-info', (req, res) => {
      res.json({
        example: 'Example 1',
        description: '基本的なファイルコピーと変換',
        buildTime: new Date().toISOString(),
        isDevelopment: isDev,
        files: ['data.json', 'config.json', 'build-info.json']
      })
    })
    
    // ファイル内容を表示するルート
    app.get('/view/:filename', (req, res) => {
      const filename = req.params.filename
      res.sendFile(PATH.join(__dirname, 'dist', filename))
    })
    
    console.log('📍 利用可能なルート:')
    console.log('   http://localhost:8080/api/build-info - ビルド情報')
    console.log('   http://localhost:8080/view/data.json - データファイル表示')
    console.log('   http://localhost:8080/view/config.json - 設定ファイル表示')
    console.log('   http://localhost:8080/view/build-info.json - ビルド情報表示')
  }
})()