// 日付関連のユーティリティ関数

/**
 * 日付をフォーマットして返す
 * @param {Date} date - フォーマットする日付
 * @returns {string} フォーマットされた日付文字列
 */
export function formatDate(date) {
  const options = {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  }
  
  return new Intl.DateTimeFormat('ja-JP', options).format(date)
}

/**
 * 相対時間を取得（例: "2分前"）
 * @param {Date} date - 基準となる日付
 * @returns {string} 相対時間の文字列
 */
export function getRelativeTime(date) {
  const now = new Date()
  const diffInSeconds = Math.floor((now - date) / 1000)
  
  if (diffInSeconds < 60) {
    return `${diffInSeconds}秒前`
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60)
    return `${minutes}分前`
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600)
    return `${hours}時間前`
  } else {
    const days = Math.floor(diffInSeconds / 86400)
    return `${days}日前`
  }
}