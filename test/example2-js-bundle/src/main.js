// メインエントリーポイント
// このファイルが bundle.js のエントリーポイントになる

// パスエイリアスを使ったimport（build.jsで定義したaliasを使用）
import { formatDate } from 'utils/dateHelper'
import { Button } from 'components/Button'
import { showNotification } from './notifications'

// 通常のimport
import { API_CONFIG } from './config'

console.log('🚀 メインアプリケーション開始')

// build.jsで定義した定数が実際の値に置換される
console.log('環境:', process.env.NODE_ENV)
console.log('ビルド時間:', process.env.BUILD_TIME)
console.log('バージョン:', __VERSION__)
console.log('バンドル名:', __BUNDLE_NAME__)

// アプリケーションの初期化
function initApp() {
  console.log('📱 アプリケーション初期化中...')
  
  // 日付フォーマットのテスト
  const formattedDate = formatDate(new Date())
  console.log('現在時刻:', formattedDate)
  
  // ボタンコンポーネントのテスト
  const button = new Button('Click me!')
  document.body.appendChild(button.element)
  
  // 通知の表示
  showNotification('アプリケーションが正常に起動しました', 'success')
  
  // API設定の確認
  console.log('API設定:', API_CONFIG)
}

// DOM読み込み完了後にアプリを初期化
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp)
} else {
  initApp()
}