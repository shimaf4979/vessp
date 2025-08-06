(function() {
  document.querySelector('#seed').value = Date.now()

  // exec({ name: 'car', wheels: 4 })
  // exec({ name: 'truck', wheels: 6 })
  // async function exec(options) {
  //   const context = createContext(options)
  //   const name = await context.getName()
  //   const wheels = await context.getWheels()
  //   console.log({ name, wheels })
  // }

  // function createContext(options) {
  //   const context = { ...options }
  //   context.getName = getName.bind(context)
  //   context.getWheels = getWheels.bind(context)
  //   async function getName() {
  //     return new Promise((res) => setTimeout(() => res(this.name), 100))
  //   }
  //   async function getWheels() {
  //     return new Promise((res) => setTimeout(() => res(this.wheels), 100))
  //   }
  //   return context
  // }
})();