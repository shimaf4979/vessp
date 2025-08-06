// アプリケーション設定

// build.jsで定義された定数を使用
// process.env.NODE_ENV は実際の値に置換される
export const API_CONFIG = {
  // 環境に応じてAPIのベースURLを切り替え
  baseURL: process.env.NODE_ENV === 'production' 
    ? 'https://api.example.com'
    : 'http://localhost:3000',
  
  // タイムアウト設定
  timeout: 5000,
  
  // 認証設定
  auth: {
    enabled: true,
    tokenKey: 'authToken'
  },
  
  // その他の設定
  features: {
    notifications: true,
    logging: process.env.NODE_ENV === 'development',
    analytics: process.env.NODE_ENV === 'production'
  }
}

// アプリケーション定数
export const APP_CONSTANTS = {
  VERSION: __VERSION__, // build.jsで定義された定数
  BUILD_TIME: process.env.BUILD_TIME, // ビルド時間
  
  // ページネーション設定
  PAGINATION: {
    DEFAULT_PAGE_SIZE: 20,
    MAX_PAGE_SIZE: 100
  },
  
  // UI設定
  UI: {
    ANIMATION_DURATION: 300,
    NOTIFICATION_DURATION: 3000,
    DEBOUNCE_DELAY: 500
  }
}

// デバッグ用ログ関数
export function debugLog(message, data = null) {
  if (process.env.NODE_ENV === 'development') {
    console.log(`🐛 [DEBUG] ${message}`, data || '')
  }
}

// 設定情報をコンソールに出力（開発時のみ）
if (process.env.NODE_ENV === 'development') {
  console.group('📋 アプリケーション設定')
  console.log('API設定:', API_CONFIG)
  console.log('定数:', APP_CONSTANTS)
  console.groupEnd()
}