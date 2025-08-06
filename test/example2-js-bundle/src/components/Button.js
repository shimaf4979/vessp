// ボタンコンポーネントクラス

export class Button {
  /**
   * ボタンコンポーネントを作成
   * @param {string} text - ボタンに表示するテキスト
   * @param {string} type - ボタンのタイプ ('primary', 'secondary', 'danger')
   */
  constructor(text, type = 'primary') {
    this.text = text
    this.type = type
    this.element = this.createElement()
    this.attachEvents()
  }

  /**
   * ボタンのDOM要素を作成
   * @returns {HTMLButtonElement} 作成されたボタン要素
   */
  createElement() {
    const button = document.createElement('button')
    button.textContent = this.text
    button.className = `btn btn-${this.type}`
    
    // 基本スタイルを適用
    const baseStyles = {
      padding: '8px 16px',
      border: 'none',
      borderRadius: '4px',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '500',
      transition: 'all 0.2s ease'
    }
    
    // タイプ別のスタイル
    const typeStyles = {
      primary: {
        backgroundColor: '#007bff',
        color: 'white'
      },
      secondary: {
        backgroundColor: '#6c757d',
        color: 'white'
      },
      danger: {
        backgroundColor: '#dc3545',
        color: 'white'
      }
    }
    
    // スタイルを適用
    Object.assign(button.style, baseStyles, typeStyles[this.type])
    
    return button
  }

  /**
   * イベントリスナーをアタッチ
   */
  attachEvents() {
    // クリックイベント
    this.element.addEventListener('click', (e) => {
      this.onClick(e)
    })
    
    // ホバーエフェクト
    this.element.addEventListener('mouseenter', () => {
      this.element.style.opacity = '0.8'
    })
    
    this.element.addEventListener('mouseleave', () => {
      this.element.style.opacity = '1'
    })
  }

  /**
   * クリック時の処理（オーバーライド可能）
   * @param {Event} event - クリックイベント
   */
  onClick(event) {
    console.log(`ボタン "${this.text}" がクリックされました`)
    
    // クリック時のアニメーション
    this.element.style.transform = 'scale(0.95)'
    setTimeout(() => {
      this.element.style.transform = 'scale(1)'
    }, 100)
  }

  /**
   * ボタンのテキストを更新
   * @param {string} newText - 新しいテキスト
   */
  setText(newText) {
    this.text = newText
    this.element.textContent = newText
  }

  /**
   * ボタンを無効化/有効化
   * @param {boolean} disabled - 無効化するかどうか
   */
  setDisabled(disabled) {
    this.element.disabled = disabled
    this.element.style.opacity = disabled ? '0.5' : '1'
    this.element.style.cursor = disabled ? 'not-allowed' : 'pointer'
  }
}