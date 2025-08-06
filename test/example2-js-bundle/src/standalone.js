// 単体で動作するJavaScriptファイル
// import/export を使わない従来のJavaScript

// このファイルは他のファイルに依存しない
// build.jsでバンドルされずに単体で変換される

(function() {
  'use strict'
  
  console.log('🔧 単体スクリプトが実行されました')
  
  // 即座に実行される関数（IIFE: Immediately Invoked Function Expression）
  // グローバルスコープを汚染しないようにする
  
  // build.jsで定義された定数が置換される
  const ENVIRONMENT = process.env.NODE_ENV
  const BUILD_TIME = process.env.BUILD_TIME
  
  console.log(`環境: ${ENVIRONMENT}`)
  console.log(`ビルド時間: ${BUILD_TIME}`)
  
  // ユーティリティ関数群
  const utils = {
    /**
     * 要素を作成してスタイルを適用
     */
    createElement: function(tag, text, styles) {
      const element = document.createElement(tag)
      if (text) element.textContent = text
      
      if (styles) {
        Object.keys(styles).forEach(function(key) {
          element.style[key] = styles[key]
        })
      }
      
      return element
    },
    
    /**
     * 簡単なログ関数
     */
    log: function(message, type) {
      type = type || 'info'
      const timestamp = new Date().toLocaleTimeString()
      const prefix = {
        info: 'ℹ️',
        success: '✅',
        warning: '⚠️',
        error: '❌'
      }[type] || 'ℹ️'
      
      console.log(`${prefix} [${timestamp}] ${message}`)
    },
    
    /**
     * 待機用の関数
     */
    sleep: function(ms) {
      return new Promise(function(resolve) {
        setTimeout(resolve, ms)
      })
    }
  }
  
  // メイン処理
  async function main() {
    utils.log('単体スクリプトのメイン処理を開始')
    
    // 画面に情報を表示
    const container = utils.createElement('div', '', {
      position: 'fixed',
      bottom: '20px',
      left: '20px',
      backgroundColor: '#333',
      color: 'white',
      padding: '15px',
      borderRadius: '8px',
      fontFamily: 'monospace',
      fontSize: '12px',
      zIndex: '9999',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
    })
    
    const title = utils.createElement('div', '🔧 単体スクリプト', {
      fontWeight: 'bold',
      marginBottom: '8px'
    })
    
    const info = utils.createElement('div', '', {
      lineHeight: '1.5'
    })
    
    info.innerHTML = [
      `環境: ${ENVIRONMENT}`,
      `ビルド時間: ${BUILD_TIME}`,
      `実行時間: ${new Date().toLocaleString()}`
    ].join('<br>')
    
    container.appendChild(title)
    container.appendChild(info)
    
    // 3秒後にページに追加
    await utils.sleep(3000)
    document.body.appendChild(container)
    utils.log('情報パネルを表示しました', 'success')
    
    // さらに5秒後に非表示
    await utils.sleep(5000)
    container.style.opacity = '0'
    container.style.transition = 'opacity 0.5s ease'
    
    setTimeout(function() {
      if (container.parentNode) {
        container.parentNode.removeChild(container)
        utils.log('情報パネルを非表示にしました', 'info')
      }
    }, 500)
  }
  
  // DOM読み込み完了後に実行
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', main)
  } else {
    main()
  }
  
})() // IIFE の終了