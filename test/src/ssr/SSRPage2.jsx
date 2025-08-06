import React, { useRef, useState, useEffect } from 'react'
import s from './SSRStyles2.scss'

export default function Page({ label }) {
  return (
    <div className={s.root}>
      <div>SSRPage.jsx (loads in iframe)</div>
      <div className={s.state}>
        <span> initial State </span>
        <span> { JSON.stringify({ label }) } </span>
      </div>
      <div className={s.bgImg}/>
      <img src={require('./jsCat.jpeg')}/>
    </div>
  )
}