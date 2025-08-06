// 管理画面用のエントリーポイント
// admin-bundle.js として別途バンドルされる

import { formatDate } from 'utils/dateHelper'
import { showNotification } from './notifications'

console.log('⚙️  管理画面モード')

// build.jsで定義された管理画面専用の定数
console.log('管理モード:', __ADMIN_MODE__)
console.log('バンドル名:', __BUNDLE_NAME__)
console.log('環境:', process.env.NODE_ENV)

// 管理画面の初期化
function initAdminPanel() {
  console.log('🔧 管理画面を初期化しています...')
  
  // 管理画面専用のスタイル
  const adminStyles = document.createElement('style')
  adminStyles.textContent = `
    body {
      font-family: 'Monaco', 'Menlo', monospace;
      background-color: #1e1e1e;
      color: #ffffff;
      margin: 0;
      padding: 20px;
    }
    .admin-header {
      background: linear-gradient(45deg, #667eea 0%, #764ba2 100%);
      padding: 20px;
      border-radius: 8px;
      margin-bottom: 20px;
    }
    .admin-section {
      background-color: #2d2d2d;
      padding: 15px;
      border-radius: 6px;
      margin-bottom: 15px;
      border-left: 4px solid #667eea;
    }
  `
  document.head.appendChild(adminStyles)
  
  // 管理画面のHTML構造を作成
  document.body.innerHTML = `
    <div class="admin-header">
      <h1>🛠️ 管理画面</h1>
      <p>最終更新: ${formatDate(new Date())}</p>
    </div>
    
    <div class="admin-section">
      <h2>システム情報</h2>
      <p>バンドル: ${__BUNDLE_NAME__}</p>
      <p>環境: ${process.env.NODE_ENV}</p>
      <p>管理モード: ${__ADMIN_MODE__ ? '有効' : '無効'}</p>
    </div>
    
    <div class="admin-section">
      <h2>管理機能</h2>
      <button id="clearCache">キャッシュクリア</button>
      <button id="exportData">データエクスポート</button>
      <button id="systemCheck">システムチェック</button>
    </div>
    
    <div class="admin-section">
      <h2>ログ</h2>
      <div id="logContainer" style="background: #1a1a1a; padding: 10px; border-radius: 4px; font-family: monospace; height: 200px; overflow-y: auto;">
        <div>管理画面が起動しました</div>
      </div>
    </div>
  `
  
  // ボタンイベントの設定
  setupAdminButtons()
  
  showNotification('管理画面が正常に起動しました', 'success')
}

// 管理画面のボタンイベントを設定
function setupAdminButtons() {
  const logContainer = document.getElementById('logContainer')
  
  // ログを追加するヘルパー関数
  const addLog = (message) => {
    const logEntry = document.createElement('div')
    logEntry.textContent = `[${formatDate(new Date())}] ${message}`
    logEntry.style.marginBottom = '5px'
    logContainer.appendChild(logEntry)
    logContainer.scrollTop = logContainer.scrollHeight
  }
  
  // キャッシュクリアボタン
  document.getElementById('clearCache').addEventListener('click', () => {
    addLog('キャッシュをクリアしています...')
    setTimeout(() => {
      addLog('✅ キャッシュクリア完了')
      showNotification('キャッシュをクリアしました', 'success')
    }, 1000)
  })
  
  // データエクスポートボタン
  document.getElementById('exportData').addEventListener('click', () => {
    addLog('データをエクスポートしています...')
    const exportData = {
      timestamp: new Date().toISOString(),
      system: {
        bundle: __BUNDLE_NAME__,
        environment: process.env.NODE_ENV,
        adminMode: __ADMIN_MODE__
      }
    }
    
    setTimeout(() => {
      addLog(`✅ データエクスポート完了: ${JSON.stringify(exportData)}`)
      showNotification('データをエクスポートしました', 'success')
    }, 1500)
  })
  
  // システムチェックボタン
  document.getElementById('systemCheck').addEventListener('click', () => {
    addLog('システムをチェックしています...')
    setTimeout(() => {
      addLog('✅ システムチェック完了 - 全て正常')
      showNotification('システムは正常に動作しています', 'info')
    }, 2000)
  })
}

// DOM読み込み完了後に管理画面を初期化
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAdminPanel)
} else {
  initAdminPanel()
}