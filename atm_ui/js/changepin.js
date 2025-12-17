document.addEventListener("DOMContentLoaded", function () {
    const pinBoxes = document.querySelectorAll(".pin-box");
    const keys = document.querySelectorAll(".key");
    const clearBtn = document.querySelector(".linecolor2");
    const enterBtn = document.querySelector(".linecolor3");
    const cancelBtn = document.querySelector(".linecolor1");
    const errorMsg = document.getElementById("errorMsg");
    // Assuming you have an element to display the stage title
    const titleHeader = document.querySelector(".h2-position"); 
    
    let currentBox = 0;
    let newPinStage1 = ""; // Stores the PIN entered in the first step
    let stage = 1; // 1: Enter New PIN, 2: Confirm New PIN

    // Set initial state
    pinBoxes[0].focus();
    if (titleHeader) titleHeader.textContent = "Enter New 4-Digit PIN";


    function resetInput() {
        pinBoxes.forEach(box => box.value = "");
        currentBox = 0;
        pinBoxes[0].focus();
        errorMsg.style.display = "none";
    }

    function updatePinDisplay() {
        pinBoxes.forEach(box => {
            if (box.value !== "") box.type = "password";
        });
    }

    function showSnackbar(message, color = "green", duration = 2000, callback = null) {
        // 
        errorMsg.textContent = message;
        errorMsg.style.backgroundColor = color;
        errorMsg.style.color = "#fff";
        // ... (rest of your style setting)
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

    // Number keys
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

    // Clear button
    clearBtn.addEventListener("click", resetInput);

    // Cancel button
    cancelBtn.addEventListener("click", function () {
        window.location.href = "lastscreen.html"; // your welcome screen
    });

    // --- ENTER BUTTON LOGIC (TWO-STEP PROCESS) ---
    enterBtn.addEventListener("click", function () {
        const pinAttempt = Array.from(pinBoxes).map(box => box.value).join("");

        if (pinAttempt.length !== 4) {
            showSnackbar("PIN must be 4 digits.", "red");
            return;
        }
        
        if (stage === 1) {
            // --- STEP 1: Capture New PIN and Move to Confirmation ---
            newPinStage1 = pinAttempt;
            stage = 2;
            
            if (titleHeader) titleHeader.textContent = "Confirm New PIN";
            showSnackbar("New PIN entered. Please confirm.", "blue");
            resetInput();
            
        } else if (stage === 2) {
            // --- STEP 2: Compare and Send to Backend ---
            if (pinAttempt !== newPinStage1) {
                showSnackbar("PINs do not match. Start over.", "red");
                
                // Reset to start
                stage = 1; 
                newPinStage1 = "";
                if (titleHeader) titleHeader.textContent = "Enter New 4-Digit PIN";
                resetInput();
                return;
            }

            // --- Final Action: Send to Backend ---
            // NOTE: For simulation, we still assume the CURRENT PIN is "1234" 
            // for the first time, as the server expects it for validation.
            const currentPin = localStorage.getItem("lastSuccessfulPin") || "1234";

            fetch("http://localhost:3000/api/change-pin", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                // Sending the assumed current PIN and the confirmed new PIN
                body: JSON.stringify({ currentPin: currentPin, newPin: pinAttempt }) 
            })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    // Success! Store the new PIN locally for subsequent PIN changes/logins
                    localStorage.setItem("lastSuccessfulPin", pinAttempt); 
                    showSnackbar(data.message, "green", 2000, () => {
                        window.location.href = "screen3.html"; // Redirect to main menu
                    });
                } else {
                    // Failure: Invalid current PIN or server error
                    showSnackbar(data.error || "Failed to change PIN. Please try again.", "red");
                    
                    // Reset stage
                    stage = 1; 
                    newPinStage1 = "";
                    if (titleHeader) titleHeader.textContent = "Enter New 4-Digit PIN";
                    resetInput();
                }
            })
            .catch(err => {
                console.error(err);
                showSnackbar("Server connection error.", "red");
                
                // Reset stage on fatal error
                stage = 1; 
                newPinStage1 = "";
                if (titleHeader) titleHeader.textContent = "Enter New 4-Digit PIN";
                resetInput();
            });
        }
    });

    // Auto-move & backspace (Your existing logic)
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
            if (e.key === "Backspace" && box.value === "" && index > 0) {
                pinBoxes[index - 1].focus();
                currentBox = index - 1;
            }
        });
    });
});