// アプリケーションメインファイル
// バンドル時にSCSSファイルもインポートされる例

// SCSSファイルをimport（バンドル時に自動的にCSSにコンパイルされる）
import './styles/bundle-styles.scss'

console.log('🎨 SCSS Bundle Example App')
console.log(`環境: ${process.env.NODE_ENV}`)

// アプリケーションの初期化
function initApp() {
  // ページのHTML構造を作成
  document.body.innerHTML = `
    <div class="app-container">
      <header class="app-header">
        <h1 class="app-title">SCSS Bundle Example</h1>
        <div class="app-subtitle">Smithライブラリでスタイルをバンドル</div>
      </header>
      
      <main class="app-main">
        <section class="demo-section">
          <h2>カラーデモ</h2>
          <div class="color-palette">
            <div class="color-box color-primary">Primary</div>
            <div class="color-box color-secondary">Secondary</div>
            <div class="color-box color-success">Success</div>
            <div class="color-box color-warning">Warning</div>
            <div class="color-box color-danger">Danger</div>
          </div>
        </section>
        
        <section class="demo-section">
          <h2>ボタンデモ</h2>
          <div class="button-group">
            <button class="demo-btn demo-btn-primary">Primary</button>
            <button class="demo-btn demo-btn-secondary">Secondary</button>
            <button class="demo-btn demo-btn-success">Success</button>
            <button class="demo-btn demo-btn-warning">Warning</button>
            <button class="demo-btn demo-btn-danger">Danger</button>
          </div>
        </section>
        
        <section class="demo-section">
          <h2>カードデモ</h2>
          <div class="card-grid">
            <div class="demo-card">
              <div class="demo-card-header">カード 1</div>
              <div class="demo-card-body">
                このカードはSCSSで作られています。
                ホバーエフェクトもあります。
              </div>
            </div>
            <div class="demo-card">
              <div class="demo-card-header">カード 2</div>
              <div class="demo-card-body">
                レスポンシブデザインに対応しています。
                画面サイズに応じて調整されます。
              </div>
            </div>
          </div>
        </section>
        
        <section class="demo-section">
          <h2>アニメーションデモ</h2>
          <div class="animation-demo">
            <div class="spinner"></div>
            <div class="pulse-box">Pulse Animation</div>
            <div class="bounce-box">Bounce Animation</div>
          </div>
        </section>
      </main>
      
      <footer class="app-footer">
        <p>SCSS Bundle Example - Built with Smith</p>
      </footer>
    </div>
  `
  
  // ボタンのイベントリスナーを追加
  const buttons = document.querySelectorAll('.demo-btn')
  buttons.forEach(button => {
    button.addEventListener('click', (e) => {
      console.log(`ボタンがクリックされました: ${e.target.textContent}`)
      
      // クリックエフェクトを追加
      e.target.classList.add('clicked')
      setTimeout(() => {
        e.target.classList.remove('clicked')
      }, 200)
    })
  })
  
  // カードのホバーイベント
  const cards = document.querySelectorAll('.demo-card')
  cards.forEach(card => {
    card.addEventListener('mouseenter', () => {
      console.log('カードにマウスオーバー')
    })
  })
  
  console.log('✅ アプリケーション初期化完了')
}

// DOM読み込み完了後にアプリを初期化
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp)
} else {
  initApp()
}