let currentInput = '0';
let previousInput = '';
let operator = null;
let shouldResetDisplay = false;

const display = document.getElementById('display');
const expression = document.getElementById('expression');
const themeToggle = document.getElementById('themeToggle');

// Initialize theme from localStorage
const savedTheme = localStorage.getItem('theme') || 'light';
document.documentElement.setAttribute('data-theme', savedTheme);
updateThemeIcon(savedTheme);

// Theme toggle functionality
themeToggle.addEventListener('click', () => {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const newTheme = currentTheme === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('theme', newTheme);
  updateThemeIcon(newTheme);
});

function updateThemeIcon(theme) {
  const icon = themeToggle.querySelector('.theme-icon');
  icon.textContent = theme === 'light' ? '🌙' : '☀️';
}

function updateDisplay() {
  display.textContent = formatNumber(currentInput);
  if (previousInput && operator) {
    expression.textContent = `${formatNumber(previousInput)} ${operator}`;
  } else {
    expression.textContent = '';
  }
}

function formatNumber(num) {
  if (num === '') return '0';
  
  // Handle very large numbers
  if (num.length > 12) {
    const numValue = parseFloat(num);
    if (numValue > 1e12 || numValue < -1e12) {
      return numValue.toExponential(6);
    }
  }
  
  // Format with commas for thousands
  const parts = num.toString().split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return parts.join('.');
}

function appendNumber(number) {
  if (shouldResetDisplay) {
    currentInput = '0';
    shouldResetDisplay = false;
  }
  
  if (number === '.' && currentInput.includes('.')) {
    return;
  }
  
  if (currentInput === '0' && number !== '.') {
    currentInput = number;
  } else {
    currentInput += number;
  }
  
  updateDisplay();
  if (window.event && window.event.target && window.event.type === 'click') {
    animateButton(window.event.target);
  }
}

function appendOperator(op) {
  if (previousInput === '') {
    previousInput = currentInput;
  } else if (operator) {
    const result = calculateResult();
    currentInput = String(result);
    previousInput = currentInput;
    display.textContent = formatNumber(currentInput);
  }
  
  shouldResetDisplay = true;
  operator = op;
  updateDisplay();
  if (window.event && window.event.target && window.event.type === 'click') {
    animateButton(window.event.target);
  }
}

function calculate() {
  if (previousInput === '' || operator === null) {
    return;
  }
  
  const result = calculateResult();
  expression.textContent = `${formatNumber(previousInput)} ${operator} ${formatNumber(currentInput)} =`;
  currentInput = String(result);
  previousInput = '';
  operator = null;
  shouldResetDisplay = true;
  updateDisplay();
  if (window.event && window.event.target && window.event.type === 'click') {
    animateButton(window.event.target);
  }
}

function calculateResult() {
  const prev = parseFloat(previousInput);
  const current = parseFloat(currentInput);
  
  if (isNaN(prev) || isNaN(current)) {
    return currentInput;
  }
  
  let result;
  
  switch (operator) {
    case '+':
      result = prev + current;
      break;
    case '−':
    case '-':
      result = prev - current;
      break;
    case '×':
    case '*':
      result = prev * current;
      break;
    case '÷':
    case '/':
      if (current === 0) {
        alert('Cannot divide by zero!');
        return currentInput;
      }
      result = prev / current;
      break;
    case '%':
      result = prev % current;
      break;
    default:
      return currentInput;
  }
  
  // Round to avoid floating point errors
  result = Math.round(result * 100000000) / 100000000;
  
  return result;
}

function clearAll() {
  currentInput = '0';
  previousInput = '';
  operator = null;
  shouldResetDisplay = false;
  updateDisplay();
  if (window.event && window.event.target) {
    animateButton(window.event.target);
  }
}

function clearEntry() {
  currentInput = '0';
  shouldResetDisplay = false;
  updateDisplay();
  if (window.event && window.event.target) {
    animateButton(window.event.target);
  }
}

function animateButton(button) {
  if (button && button.classList) {
    button.classList.add('pressed');
    setTimeout(() => {
      button.classList.remove('pressed');
    }, 200);
  }
}

// Keyboard support
document.addEventListener('keydown', (event) => {
  const key = event.key;
  
  if (key >= '0' && key <= '9' || key === '.') {
    appendNumber(key);
  } else if (key === '+') {
    appendOperator('+');
  } else if (key === '-') {
    appendOperator('-');
  } else if (key === '*') {
    appendOperator('*');
  } else if (key === '/') {
    event.preventDefault();
    appendOperator('/');
  } else if (key === 'Enter' || key === '=') {
    event.preventDefault();
    calculate();
  } else if (key === 'Escape' || key.toLowerCase() === 'c') {
    clearAll();
  } else if (key === 'Backspace') {
    event.preventDefault();
    if (currentInput.length > 1) {
      currentInput = currentInput.slice(0, -1);
    } else {
      currentInput = '0';
    }
    updateDisplay();
  } else if (key === '%') {
    appendOperator('%');
  }
});

// Initialize display
updateDisplay();