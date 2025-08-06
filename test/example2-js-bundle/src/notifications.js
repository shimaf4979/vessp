// 通知システム

/**
 * 通知を表示する
 * @param {string} message - 表示するメッセージ
 * @param {string} type - 通知のタイプ ('success', 'error', 'warning', 'info')
 * @param {number} duration - 表示時間（ミリ秒、0で自動消去なし）
 */
export function showNotification(message, type = 'info', duration = 3000) {
  console.log(`📢 通知 [${type}]: ${message}`)
  
  // 通知要素を作成
  const notification = createNotificationElement(message, type)
  
  // ページに追加
  document.body.appendChild(notification)
  
  // アニメーションで表示
  setTimeout(() => {
    notification.classList.add('show')
  }, 10)
  
  // 自動で消去
  if (duration > 0) {
    setTimeout(() => {
      hideNotification(notification)
    }, duration)
  }
  
  return notification
}

/**
 * 通知のDOM要素を作成
 * @param {string} message - メッセージ
 * @param {string} type - タイプ
 * @returns {HTMLDivElement} 通知要素
 */
function createNotificationElement(message, type) {
  const notification = document.createElement('div')
  notification.className = `notification notification-${type}`
  notification.textContent = message
  
  // 基本スタイル
  const baseStyles = {
    position: 'fixed',
    top: '20px',
    right: '20px',
    padding: '12px 20px',
    borderRadius: '6px',
    color: 'white',
    fontSize: '14px',
    fontWeight: '500',
    zIndex: '10000',
    transform: 'translateX(100%)',
    transition: 'all 0.3s ease',
    cursor: 'pointer',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
  }
  
  // タイプ別のスタイル
  const typeStyles = {
    success: { backgroundColor: '#28a745' },
    error: { backgroundColor: '#dc3545' },
    warning: { backgroundColor: '#ffc107', color: '#212529' },
    info: { backgroundColor: '#17a2b8' }
  }
  
  Object.assign(notification.style, baseStyles, typeStyles[type])
  
  // クリックで閉じる
  notification.addEventListener('click', () => {
    hideNotification(notification)
  })
  
  return notification
}

/**
 * 通知を非表示にする
 * @param {HTMLElement} notification - 通知要素
 */
function hideNotification(notification) {
  notification.classList.remove('show')
  notification.style.transform = 'translateX(100%)'
  
  setTimeout(() => {
    if (notification.parentNode) {
      notification.parentNode.removeChild(notification)
    }
  }, 300)
}

// 表示時のスタイルクラス
const showStyle = document.createElement('style')
showStyle.textContent = `
  .notification.show {
    transform: translateX(0) !important;
  }
`
document.head.appendChild(showStyle)