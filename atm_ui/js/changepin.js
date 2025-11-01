document.addEventListener("DOMContentLoaded", function () {
  const pinBoxes = document.querySelectorAll(".pin-box");
  const keys = document.querySelectorAll(".key");
  const clearBtn = document.querySelector(".linecolor2");
  const enterBtn = document.querySelector(".linecolor3");
  const cancelBtn = document.querySelector(".linecolor1");

  let currentBox = 0;
  const correctPin = "1234";

  // Focus first box
  pinBoxes[currentBox].focus();

  // Handle keypad clicks
  keys.forEach((key) => {
    key.addEventListener("click", () => {
      if (!isNaN(key.textContent) && currentBox < pinBoxes.length) {
        pinBoxes[currentBox].value = key.textContent;
        currentBox++;
        if (currentBox < pinBoxes.length) {
          pinBoxes[currentBox].focus();
        }
      }
    });
  });

  // Handle Clear
  clearBtn.addEventListener("click", () => {
    pinBoxes.forEach((box) => (box.value = ""));
    currentBox = 0;
    pinBoxes[currentBox].focus();
  });

  // Handle Enter
  enterBtn.addEventListener("click", () => {
    const enteredPin = Array.from(pinBoxes).map((box) => box.value).join("");

    if (enteredPin === correctPin) {
      alert("PIN correct! Redirecting to Main Menu.");
      window.location.href = "screen3.html"; // navigate to main menu
    } else {
      // If incorrect, just clear boxes silently
      pinBoxes.forEach((box) => (box.value = ""));
      currentBox = 0;
      pinBoxes[currentBox].focus();
    }
  });

  // Handle Cancel
  cancelBtn.addEventListener("click", () => {
    alert("Canceled! Redirecting to Main Menu.");
    window.location.href = "screen3.html";
  });

  // Automatically move between boxes when typing manually
  pinBoxes.forEach((box, index) => {
    box.addEventListener("input", () => {
      if (box.value && index < pinBoxes.length - 1) {
        pinBoxes[index + 1].focus();
        currentBox = index + 1;
      }
    });

    box.addEventListener("keydown", (e) => {
      if (e.key === "Backspace" && !box.value && index > 0) {
        pinBoxes[index - 1].focus();
        currentBox = index - 1;
      }
    });
  });
});
