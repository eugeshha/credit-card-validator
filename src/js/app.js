import CardValidator from './cardValidator.js';

let validator;

function initApp() {
  validator = new CardValidator();
}

document.addEventListener('DOMContentLoaded', initApp);

console.log('Credit Card Validator loaded');
