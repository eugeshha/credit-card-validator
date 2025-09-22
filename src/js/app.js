import CardValidator from "./cardValidator.js";

function initApp() {
  new CardValidator();
}

document.addEventListener("DOMContentLoaded", initApp);

console.log("Credit Card Validator loaded");
