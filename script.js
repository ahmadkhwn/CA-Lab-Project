// script.js - Member 02 (Hammad Haider, Fa-2024/BS CS/147)
//   Lab 7: draw()        Lab 8: checkInput()        Lab 9: flipAt()  (feature 2)
let bits = ["0","0","0","0","0","0","0","0","0"];
let generated = false;
let parityType = "";

const boxes = [];
for (let i = 0; i < 9; i++) boxes.push(document.getElementById("b" + i));
const message = document.getElementById("message");
const stepsList = document.getElementById("steps");
const hint = document.getElementById("hint");

function draw() {
  for (let i = 0; i < 9; i++) {
    boxes[i].textContent = bits[i];
    boxes[i].classList.toggle("one", bits[i] === "1");
  }
}

function showMessage(text, cls) {
  message.textContent = text;
  message.className = "message " + (cls || "");
}

function showSteps(steps) {
  stepsList.innerHTML = "";
  steps.forEach(function (s) {
    const li = document.createElement("li");
    li.textContent = s;
    stepsList.appendChild(li);
  });
}

// ---------- LAB 8: Input checks for feature 1 (parity generator) ----------
// Returns an error message (string) if the input is bad, or "" if it is OK.
// Order of checks: 1) empty box  2) wrong value  3) wrong length
function checkInput(text) {
  const data = (typeof text === "string") ? text.trim() : "";

  // 1. Empty box
  if (data === "") {
    return "Please enter 8 bits. The box is empty.";
  }

  // 2. Wrong value (anything other than 0 or 1)
  for (let i = 0; i < data.length; i++) {
    if (data[i] !== "0" && data[i] !== "1") {
      return "Only 0 and 1 are allowed (invalid character: '" + data[i] + "').";
    }
  }

  // 3. Wrong length (must be exactly 8 bits)
  if (data.length !== 8) {
    return "Please enter exactly 8 bits (you entered " + data.length + ").";
  }

  return "";
}

// ---------- LAB 9: FEATURE 2 - Click a bit to flip it ----------
// Flips bit number i (0 to 8) and updates the page.
// Before the codeword is generated the parity box (i = 8) is hidden, so it is ignored.
// After generating, a flipped bit is marked red as a simulated error.
// Returns true if a bit was flipped, false if the click was ignored.
function flipAt(i) {
  if (!generated && i === 8) return false;
  bits = flipBit(bits.join(""), i).split("");   // flipBit() is in parity.js
  if (generated) {
    boxes[i].classList.toggle("error");
    showMessage("Bit " + (i + 1) + " flipped. Press Check.", "");
  }
  draw();
  return true;
}

// Click a bit
boxes.forEach(function (box, i) {
  box.addEventListener("click", function () { flipAt(i); });
});

function generate(type) {
  // If the page has a text box with id="dataInput", read the data from it.
  // Otherwise use the 8 clicked bit boxes.
  const inputBox = document.getElementById("dataInput");
  const data = inputBox ? inputBox.value.trim() : bits.slice(0, 8).join("");

  // Lab 8: check the input first
  const problem = checkInput(data);
  if (problem) {
    showMessage(problem, "bad");
    showSteps([]);
    return;
  }

  const result = generateCodeword(data, type);
  if (result.error) { showMessage(result.error, "bad"); return; }
  bits = result.codeword.split("");
  generated = true;
  parityType = type;
  boxes[8].classList.remove("hidden");
  boxes.forEach(function (b) { b.classList.remove("error"); });
  hint.textContent = "Now click any bit to make an error, then press Check.";
  showMessage("Parity bit = " + result.parityBit + "  |  Codeword = " + result.codeword, "");
  showSteps(result.steps);
  draw();
}

document.getElementById("evenBtn").addEventListener("click", function () { generate("even"); });
document.getElementById("oddBtn").addEventListener("click", function () { generate("odd"); });

document.getElementById("checkBtn").addEventListener("click", function () {
  if (!generated) { showMessage("First press Even or Odd Parity.", "bad"); return; }
  const result = checkParity(bits.join(""), parityType);
  if (result.error) { showMessage(result.error, "bad"); return; }
  showMessage(result.message, result.hasError ? "bad" : "ok");
  showSteps(result.steps);
});

document.getElementById("resetBtn").addEventListener("click", function () {
  bits = ["0","0","0","0","0","0","0","0","0"];
  generated = false;
  parityType = "";
  boxes[8].classList.add("hidden");
  boxes.forEach(function (b) { b.classList.remove("error"); });
  hint.textContent = "Click the boxes to set your 8 data bits, then press Even or Odd Parity.";
  showMessage("Message will show here", "");
  stepsList.innerHTML = "";
  draw();
});

draw();
