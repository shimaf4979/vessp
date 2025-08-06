import React, { useRef, useState, useEffect } from 'react'
import s from './SSRStyles.scss'

export default function Page({ label }) {
  return (
    <>
      <link rel="stylesheet" type="text/css" href="/ssr/styles.css"/>
      <div className={s.root}>
        <div>SSRPage.jsx (loads in iframe)</div>
        <div className={s.state}>
          <span> initial State </span>
          <span> { JSON.stringify({ label }) } </span>
        </div>
        <div className={s.bgImg}/>
        <img src={require('./jsCat.jpeg')}/>
      </div>
    </>
  )
}

// Page = require('react-redux').connect(
//   (state) => ({
//     ...state,
//   })
// )(Page)

/****************************************************************************************************
** Prepare SSR
// ****************************************************************************************************/
// const { Provider } = require('react-redux')
// export default function ssr(initialState={}) {
//   return (
//     <Page {...initialState} />
//   )
//   // const store = require('redux').createStore(state => state, initialState)
//   // return (
//   //   <Provider store={store}>
//   //     <Page/>
//   //   </Provider>
//   // )
// }