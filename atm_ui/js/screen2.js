document.addEventListener("DOMContentLoaded", function () {
  const pinBoxes = document.querySelectorAll(".pin-box");
  const keys = document.querySelectorAll(".key");
  const clearBtn = document.querySelector(".linecolor2");
  const enterBtn = document.querySelector(".linecolor3");
  const cancelBtn = document.querySelector(".linecolor1");
  const errorMsg = document.getElementById("errorMsg");

  let currentBox = 0;

  pinBoxes[0].focus();

  function updatePinDisplay() {
    pinBoxes.forEach(box => {
      if (box.value !== "") box.type = "password";
    });
  }

  function showSnackbar(message, color = "green", duration = 2000, callback = null) {
    errorMsg.textContent = message;
    errorMsg.style.backgroundColor = color;
    errorMsg.style.color = "#fff";
    errorMsg.style.padding = "10px";
    errorMsg.style.borderRadius = "5px";
    errorMsg.style.textAlign = "center";
    errorMsg.style.position = "fixed";
    errorMsg.style.bottom = "20px";
    errorMsg.style.left = "50%";
    errorMsg.style.transform = "translateX(-50%)";
    errorMsg.style.zIndex = "999";
    errorMsg.style.display = "block";
    errorMsg.style.opacity = "1";
    errorMsg.style.transition = "opacity 0.5s ease";

    setTimeout(() => {
      errorMsg.style.opacity = "0";
      setTimeout(() => {
        errorMsg.style.display = "none";
        if (callback) callback();
      }, 500);
    }, duration);
  }

  keys.forEach(key => {
    key.addEventListener("click", function () {
      if (!key.classList.contains("keyWords") && currentBox < pinBoxes.length) {
        pinBoxes[currentBox].value = key.textContent;
        updatePinDisplay();
        currentBox++;
        if (currentBox < pinBoxes.length) pinBoxes[currentBox].focus();
      }
    });
  });

  clearBtn.addEventListener("click", function () {
    pinBoxes.forEach(box => box.value = "");
    currentBox = 0;
    pinBoxes[0].focus();
    errorMsg.style.display = "none";
  });

  cancelBtn.addEventListener("click", function () {
    window.location.href = "lastscreen.html";
  });

  enterBtn.addEventListener("click", function () {
    const enteredPin = Array.from(pinBoxes).map(box => box.value).join("");
    if (enteredPin.length !== 4) {
      showSnackbar("PIN must be 4 digits.", "red");
      return;
    }

    fetch("http://localhost:3000/api/validate-pin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin: enteredPin })
    })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        showSnackbar("PIN correct! Redirecting...", "green", 2000, function () {
          window.location.href = "screen3.html";
        });
      } else {
        showSnackbar("Incorrect PIN. Try again.", "red");
        pinBoxes.forEach(box => box.value = "");
        currentBox = 0;
        pinBoxes[0].focus();
      }
    })
    .catch(err => {
      console.error(err);
      showSnackbar("Server error", "red");
    });
  });

  pinBoxes.forEach((box, index) => {
    box.addEventListener("input", function () {
      if (box.value.length > 0) {
        box.value = box.value[0];
        updatePinDisplay();
        if (index < pinBoxes.length - 1) {
          pinBoxes[index + 1].focus();
          currentBox = index + 1;
        }
      }
    });

    box.addEventListener("keydown", function (e) {
      if (e.key === "Backspace") {
        if (box.value === "" && index > 0) {
          pinBoxes[index - 1].focus();
          currentBox = index - 1;
        }
      }
    });
  });
});
