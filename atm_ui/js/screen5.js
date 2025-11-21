import { setupPopup } from './confirmwithdraw.js';

const input = document.querySelector(".amount-box");
const keys = document.querySelectorAll(".key");
const clearBtn = document.querySelector(".clear");
const cancelBtn = document.querySelector(".cancel");
const enterBtn = document.querySelector(".enter");

// Setup the popup for Enter button
const showPopup = setupPopup(input, (amount) => {
  alert("Withdrawal successful: PHP " + amount);
  input.value = "";
});

// Number keys
keys.forEach(key => {
  key.addEventListener("click", () => {
    if (!isNaN(key.textContent)) input.value += key.textContent;
  });
});

// Clear button
clearBtn.addEventListener("click", () => input.value = "");

// Cancel button
cancelBtn.addEventListener("click", () => {
  input.value = "";
  window.location.href = "lastscreen.html";
});

// Enter button → only show popup
enterBtn.addEventListener("click", () => {
  const value = parseInt(input.value);
  if (!value || value < 100 || value > 20000 || value % 100 !== 0) {
    alert("Enter a valid amount: ₱100–₱20,000 in multiples of ₱100.");
  } else {
    showPopup(); // show confirmation popup
  }
});
