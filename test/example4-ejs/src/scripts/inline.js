// インライン用のJavaScriptファイル
// HTMLに直接埋め込まれるスクリプト

console.log('🚀 EJS Example - Inline Script Loaded')

// 共通のユーティリティ関数
const utils = {
  // 要素の取得
  $: (selector) => document.querySelector(selector),
  $$: (selector) => document.querySelectorAll(selector),
  
  // ローカルストレージの操作
  storage: {
    get: (key) => {
      try {
        return JSON.parse(localStorage.getItem(key))
      } catch (e) {
        return localStorage.getItem(key)
      }
    },
    set: (key, value) => {
      try {
        localStorage.setItem(key, JSON.stringify(value))
      } catch (e) {
        localStorage.setItem(key, value)
      }
    },
    remove: (key) => localStorage.removeItem(key)
  },
  
  // 簡単な通知表示
  notify: (message, type = 'info') => {
    const notification = document.createElement('div')
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 15px 20px;
      background: ${type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#007bff'};
      color: white;
      border-radius: 5px;
      z-index: 10000;
      font-weight: 500;
      box-shadow: 0 2px 10px rgba(0,0,0,0.2);
      transform: translateX(100%);
      transition: transform 0.3s ease;
    `
    notification.textContent = message
    document.body.appendChild(notification)
    
    // アニメーションで表示
    setTimeout(() => {
      notification.style.transform = 'translateX(0)'
    }, 100)
    
    // 3秒後に自動削除
    setTimeout(() => {
      notification.style.transform = 'translateX(100%)'
      setTimeout(() => {
        document.body.removeChild(notification)
      }, 300)
    }, 3000)
  },
  
  // 簡単なHTTPリクエスト
  request: async (url, options = {}) => {
    try {
      const response = await fetch(url, options)
      return await response.json()
    } catch (error) {
      console.error('Request failed:', error)
      return null
    }
  },
  
  // デバウンス関数
  debounce: (func, wait) => {
    let timeout
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout)
        func(...args)
      }
      clearTimeout(timeout)
      timeout = setTimeout(later, wait)
    }
  }
}

// ページ共通の初期化処理
document.addEventListener('DOMContentLoaded', function() {
  console.log('📄 Page loaded and initialized')
  
  // ダークモードの状態を復元
  if (utils.storage.get('darkMode')) {
    document.body.classList.add('dark-mode')
  }
  
  // スムーズスクロールの設定
  const links = utils.$$('a[href^="#"]')
  links.forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault()
      const target = utils.$(this.getAttribute('href'))
      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        })
      }
    })
  })
  
  // フォームの基本検証
  const forms = utils.$$('form')
  forms.forEach(form => {
    form.addEventListener('submit', function(e) {
      const requiredFields = form.querySelectorAll('[required]')
      let isValid = true
      
      requiredFields.forEach(field => {
        if (!field.value.trim()) {
          field.style.borderColor = '#dc3545'
          isValid = false
        } else {
          field.style.borderColor = '#28a745'
        }
      })
      
      if (!isValid) {
        e.preventDefault()
        utils.notify('必須項目を入力してください', 'error')
      }
    })
  })
  
  // 画像の遅延読み込み
  const images = utils.$$('img[data-src]')
  const imageObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target
        img.src = img.dataset.src
        img.classList.add('loaded')
        imageObserver.unobserve(img)
      }
    })
  })
  
  images.forEach(img => imageObserver.observe(img))
  
  // パフォーマンス情報のログ
  if (performance && performance.timing) {
    const loadTime = performance.timing.loadEventEnd - performance.timing.navigationStart
    console.log(`⚡ Page load time: ${loadTime}ms`)
  }
})

// ダークモード切り替え関数（グローバルに定義）
function toggleDarkMode() {
  document.body.classList.toggle('dark-mode')
  const isDark = document.body.classList.contains('dark-mode')
  utils.storage.set('darkMode', isDark)
  utils.notify(isDark ? 'ダークモードを有効にしました' : 'ライトモードに切り替えました', 'success')
  console.log('🌗 Dark mode toggled:', isDark)
}

// スクロール位置の監視
let ticking = false
function updateScrollPosition() {
  const scrolled = window.pageYOffset
  const rate = scrolled * -0.5
  
  // パララックス効果（ヒーローセクションがある場合）
  const hero = utils.$('.hero')
  if (hero) {
    hero.style.transform = `translateY(${rate}px)`
  }
  
  ticking = false
}

window.addEventListener('scroll', function() {
  if (!ticking) {
    requestAnimationFrame(updateScrollPosition)
    ticking = true
  }
})

// ページ表示時のフェードインアニメーション
const animateElements = utils.$$('.feature-card, .product-card')
const animationObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '0'
      entry.target.style.transform = 'translateY(20px)'
      entry.target.style.transition = 'all 0.6s ease'
      
      setTimeout(() => {
        entry.target.style.opacity = '1'
        entry.target.style.transform = 'translateY(0)'
      }, Math.random() * 200)
      
      animationObserver.unobserve(entry.target)
    }
  })
}, { threshold: 0.1 })

animateElements.forEach(el => animationObserver.observe(el))

// エラーハンドリング
window.addEventListener('error', function(e) {
  console.error('⚠️ JavaScript Error:', e.error)
  // 本番環境では実際のエラー報告サービスに送信
})

// ブラウザのオフライン/オンライン状態の監視
window.addEventListener('online', () => {
  utils.notify('インターネット接続が復旧しました', 'success')
})

window.addEventListener('offline', () => {
  utils.notify('インターネット接続が切断されました', 'error')
})

console.log('✅ Inline script initialization completed')