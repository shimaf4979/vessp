/* TODO make ts object struct
  PseudoCode:

  struct Cat {
    name: String,
    age: Integer,
    cute: Boolean,
  }
*/ 
const cat = {
  name: 'snowball',
  age: 2,
  cute: true,
}

 // TODO add type to parameter
function init(cat) {
  document.querySelector('#ts-widget').innerText = JSON.stringify(cat)
}

init(cat)


