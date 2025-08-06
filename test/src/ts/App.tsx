import React, { useState, useEffect } from 'react'
import Cat from './Cat'
import s from './App.scss'

const initialState = {
  error: null,
  cats: null,
}

function init() {
  setTimeout(() => {
    Store.set('cats', [
      new Cat({ name: 'snowball', age: 1, cute: true }),
      new Cat({ name: 'mittens', age: 2, cute: true })
    ])
  }, 2500)
}

let App = ({ error, cats }: { error: object, cats: Array<Cat> }) => {
  useEffect(() => {
    init()
    return () => {}
  }, [])

  if(!cats)
    return <div>fetching..</div>

  return (
    <div className={s.root}>{ 'App.tsx\n' + JSON.stringify(cats, null, 2) }</div>
  )
}
App = require('react-redux').connect(
  (state) => ({
    error: state.error,
    cats: state.cats,
  })
)(App)

// /****************************************************************************************************
// ** Attach to dom
// ****************************************************************************************************/
import ReactDOM from 'react-dom/client'
import { Provider } from 'react-redux'

const Store = require('@vessp/store').newInstance(initialState)
const reduxStore = Store.getStore()
const root = ReactDOM.createRoot(
  document.querySelector('#ts-bundle')
)
root.render(
  <Provider store={reduxStore}>
    <App/>
  </Provider>
)