interface CatOptions {
  name: string
  age: number
  cute: boolean
}

export default class Cat {
  name: string
  age: number
  cute: boolean

  constructor({ name, age, cute }: CatOptions) {
    this.name = name
    this.age = age
    this.cute = cute
  }
}