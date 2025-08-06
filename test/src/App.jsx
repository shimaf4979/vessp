/****************************************************************************************************
** Polyfill                                                                                        **
****************************************************************************************************/
import 'core-js/stable'
// import 'regenerator-runtime/runtime'

/****************************************************************************************************
** App Component                                                                                   **
****************************************************************************************************/
import React, { useRef, useState, useEffect } from 'react'
import axios from 'axios'
import Cat from 'components/Cat' // alias test
import { Store, initApp } from 'core/actions'
import s from 'styles/app.scss'
import jsCat from 'styles/img/jsCat.jpeg'
import jsFlag from 'styles/img/jsFlag.svg?inline'
// import font from 'styles/fonts/Tagesschrift.ttf'

function App({ cats, error }) {
  useEffect(() => initApp(), [])

  const show = cats || error
  return (
    <div className={s(s.root, { show })}>
      App.jsx
      <table>
        <tbody>
          <tr>
            <td> jsCat </td>
            <td> { jsCat.slice(0,40) } </td>
            <td> <img className={s.jsCat} src={jsCat}/> </td>
          </tr>
          <tr>
            <td> jsFlag </td>
            <td> { jsFlag.slice(0,40) } </td>
            <td dangerouslySetInnerHTML={{ __html: jsFlag }}/>
          </tr>
          <tr>
            <td> cssCat </td>
            <td> n/a </td>
            <td> <div className={s.cssCat}/> </td>
          </tr>
          <tr>
            <td> cssCatAbsolute </td>
            <td> n/a </td>
            <td> <div className={s.cssCatAbsolute}/> </td>
          </tr>
          <tr>
            <td> cssCatAbsolute2 </td>
            <td> /some/random/absolute </td>
            <td> <div className={s.cssCatAbsolute2}/> </td>
          </tr>
          <tr>
            <td> cssFlag </td>
            <td> n/a </td>
            <td> <div className={s.cssFlag}/> </td>
          </tr>
          <tr>
            <td> cssFlagB64 </td>
            <td> n/a </td>
            <td> <div className={s.cssFlagB64}/> </td>
          </tr>
          <tr>
            <td> process.env.NODE_ENV: {process.env.NODE_ENV} </td>
            <td> process.env.__a: {process.env.__a} <br/> process.env.__b: {process.env.__b} </td>
            {/* <td> process.env.npm_package_dependencies__vessp_smith: {process.env.npm_package_dependencies__vessp_smith} </td> */}
          </tr>
        </tbody>
      </table>
      { error && <div>Failed to load cats</div> }
      { cats && (
        <ul className={s.cats}>
          { cats.map((cat,i) => (
            <Cat key={i} cat={cat}/>
          ))}
        </ul>
      )}
    </div>
  )
}

App = require('react-redux').connect(
  (state) => ({
    error: state.error,
    cats: state.cats,
  })
)(App)

/****************************************************************************************************
** Attach to dom
****************************************************************************************************/
import ReactDOM from 'react-dom/client'
import { Provider } from 'react-redux'

const reduxStore = Store.getStore()
const root = ReactDOM.createRoot(
  document.getElementById('virtual-body')
)
root.render(
  <Provider store={reduxStore}>
    <App/>
  </Provider>
)






/****************************************************************************************************
** Service Worker App Component
****************************************************************************************************/
function SWApp() {
  const [ results, setResults ] = useState([])
  const addResult = (...cells) => setResults([ ...results, cells ])
  
  useEffect(() => {
    // also testing async/await support
    async function asyncFetch(url) {
      try {
        const res = await axios.get(url)
        addResult(url, res.data)
      } catch(e) {
        addResult(url, e.toString())
      }
    }

    if(results.length == 0)
      asyncFetch('/movies.json')

    if(results.length == 1)
      asyncFetch('https://www.example.com')

    if(results.length == 2)
      asyncFetch('http://localhost:9123')
  }, [ results ])

  return (
    <div>
      <div className='well'>
        <table>
          <tbody>
            {results.map((row,i) => (
              <tr key={i}>
                <td>{ row[0] }</td>
                <td style={{ whiteSpace: 'pre' }}>{ JSON.stringify(row[1], null, 2) }</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

/****************************************************************************************************
** Attach to dom
****************************************************************************************************/
ReactDOM
  .createRoot(document.getElementById('virtual-body-sw'))
  .render(
    <Provider store={Store.newInstance({}).getStore()}>
      <SWApp/>
    </Provider>
  )