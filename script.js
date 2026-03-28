const display = document.getElementById("display");
const historyDisplay = document.getElementById("history");
const buttons = document.querySelector(".button-grid");

const state = {
  current: "0",
  previous: null,
  operator: null,
  waitingForOperand: false,
  history: "",
};

function formatNumber(value) {
  if (!Number.isFinite(value)) {
    return "Error";
  }

  const stringValue = String(value);
  if (stringValue.length <= 12) {
    return stringValue;
  }

  return value.toPrecision(10).replace(/\.?0+$/, "");
}

function updateDisplay() {
  display.value = state.current;
  historyDisplay.textContent = state.history;
}

function resetState() {
  state.current = "0";
  state.previous = null;
  state.operator = null;
  state.waitingForOperand = false;
  state.history = "";
  updateDisplay();
}

function inputDigit(digit) {
  if (state.waitingForOperand) {
    state.current = digit;
    state.waitingForOperand = false;
  } else {
    state.current = state.current === "0" ? digit : state.current + digit;
  }
  updateDisplay();
}

function inputDecimal() {
  if (state.waitingForOperand) {
    state.current = "0.";
    state.waitingForOperand = false;
    updateDisplay();
    return;
  }

  if (!state.current.includes(".")) {
    state.current += ".";
    updateDisplay();
  }
}

function deleteLast() {
  if (state.waitingForOperand) {
    return;
  }

  state.current = state.current.length > 1 ? state.current.slice(0, -1) : "0";
  updateDisplay();
}

function calculate(firstValue, secondValue, operator) {
  switch (operator) {
    case "+":
      return firstValue + secondValue;
    case "-":
      return firstValue - secondValue;
    case "*":
      return firstValue * secondValue;
    case "/":
      return secondValue === 0 ? NaN : firstValue / secondValue;
    default:
      return secondValue;
  }
}

function applyPercent() {
  const value = Number.parseFloat(state.current);
  state.current = formatNumber(value / 100);
  updateDisplay();
}

function handleOperator(nextOperator) {
  const inputValue = Number.parseFloat(state.current);

  if (state.operator && !state.waitingForOperand) {
    const result = calculate(state.previous, inputValue, state.operator);
    state.current = formatNumber(result);
    state.previous = result;
  } else {
    state.previous = inputValue;
  }

  state.waitingForOperand = true;
  state.operator = nextOperator;
  state.history = `${formatNumber(state.previous)} ${nextOperator}`;
  updateDisplay();
}

function evaluate() {
  if (state.operator === null || state.waitingForOperand) {
    return;
  }

  const inputValue = Number.parseFloat(state.current);
  const result = calculate(state.previous, inputValue, state.operator);
  const formattedPrevious = formatNumber(state.previous);
  const formattedCurrent = formatNumber(inputValue);

  state.history = `${formattedPrevious} ${state.operator} ${formattedCurrent} =`;
  state.current = formatNumber(result);
  state.previous = result;
  state.operator = null;
  state.waitingForOperand = true;
  updateDisplay();
}

buttons.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) {
    return;
  }

  const { action, value } = button.dataset;

  switch (action) {
    case "digit":
      inputDigit(value);
      break;
    case "decimal":
      inputDecimal();
      break;
    case "operator":
      handleOperator(value);
      break;
    case "equals":
      evaluate();
      break;
    case "clear":
      resetState();
      break;
    case "delete":
      deleteLast();
      break;
    case "percent":
      applyPercent();
      break;
    default:
      break;
  }
});

window.addEventListener("keydown", (event) => {
  if (/^\d$/.test(event.key)) {
    inputDigit(event.key);
    return;
  }

  if (event.key === ".") {
    inputDecimal();
    return;
  }

  if (["+", "-", "*", "/"].includes(event.key)) {
    handleOperator(event.key);
    return;
  }

  if (event.key === "%") {
    applyPercent();
    return;
  }

  if (event.key === "Enter" || event.key === "=") {
    event.preventDefault();
    evaluate();
    return;
  }

  if (event.key === "Backspace") {
    deleteLast();
    return;
  }

  if (event.key === "Escape" || event.key.toLowerCase() === "c") {
    resetState();
  }
});

updateDisplay();
