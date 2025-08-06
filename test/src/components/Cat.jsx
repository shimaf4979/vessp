import React from 'react'
import s from 'styles/cat.scss'

export default function Cat({ cat }) {
  return (
    <li className={ s.cat }
      style={{ backgroundImage: `url("${cat.image}")` }}
    />
  )
}