import axios from 'axios'

import API from 'api/**/*'

const initialState = {
  error: null,
  cats: null,
}

export const Store = require('@vessp/store').newInstance(initialState)

export function initApp() {
  setTimeout(() => {
    fetchCats()
      .then(({ cats, error }) => {
        Store.merge({ error, cats })
        const splashEle = document.querySelector('#virtual-body + #splash')
        splashEle.parentElement.removeChild(splashEle)
      })
  }, 1500)
}

function fetchCats() {
  return axios({
    method: 'get',
    url: '/mock/cats.json',
  }).then(
    res => {
      const { cats } = res.data
      return { cats }
    },
    error => {
      return { error }
    }
  )
}