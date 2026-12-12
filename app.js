const inputSlider = document.querySelector('.input-range');
const sliderValue = document.querySelector('#sliderValue');
const passBox = document.querySelector('.pass-box');

const lowerCase = document.querySelector('#lowercase');
const upperCase = document.querySelector('#uppercase');
const numbers = document.querySelector('#number');
const symbols = document.querySelector('#symbols');

const genBtn = document.querySelector('.genBtn');
const copyBtn = document.querySelector('.copy-btn');
const copyIcon = copyBtn.querySelector('.material-symbols-outlined');
const message = document.querySelector('.message');

// Character sets
const lowerChars = 'abcdefghijklmnopqrstuvwxyz';
const upperChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const allNumbers = '0123456789';
const allSymbols = '!@#$%&*';

// Display initial password length
sliderValue.textContent = inputSlider.value;

// Update slider value
inputSlider.addEventListener('input', () => {
  sliderValue.textContent = inputSlider.value;
});

// Generate password
genBtn.addEventListener('click', () => {
  const password = generatePassword();

  if (!password) {
    passBox.value = '';
    copyBtn.disabled = true;
    message.textContent = 'Please select at least one character type.';
    return;
  }

  passBox.value = password;
  copyBtn.disabled = false;
  message.textContent = 'Password generated successfully!';
});

// Generate secure random integer within a range
function secureRandomIndex(max) {
  if (!Number.isSafeInteger(max) || max < 1) {
    throw new Error('Invalid random range.');
  }

  const range = 0x100000000;
  const limit = Math.floor(range / max) * max;
  const randomValues = new Uint32Array(1);

  do {
    crypto.getRandomValues(randomValues);
  } while (randomValues[0] >= limit);

  return randomValues[0] % max;
}

// Shuffle array using Fisher-Yates algorithm
function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = secureRandomIndex(i + 1);
    [array[i], array[j]] = [array[j], array[i]];
  }

  return array;
}

// Generate password
function generatePassword() {
  if (!window.crypto?.getRandomValues) {
    message.textContent = 'Secure password generation is unavailable.';
    return '';
  }

  const selectedGroups = [];

  if (lowerCase.checked) selectedGroups.push(lowerChars);
  if (upperCase.checked) selectedGroups.push(upperChars);
  if (numbers.checked) selectedGroups.push(allNumbers);
  if (symbols.checked) selectedGroups.push(allSymbols);

  // Check if at least one option is selected
  if (selectedGroups.length === 0) {
    return '';
  }

  const passwordLength = Number(inputSlider.value);

  // A password cannot include every selected group
  // if its length is shorter than the number of groups.
  if (passwordLength < selectedGroups.length) {
    message.textContent = `Select a password length of at least ${selectedGroups.length}.`;
    return '';
  }

  const allChars = selectedGroups.join('');
  const passwordArray = [];

  // Include at least one character from every selected group
  selectedGroups.forEach((group) => {
    passwordArray.push(group[secureRandomIndex(group.length)]);
  });

  // Fill remaining positions
  while (passwordArray.length < passwordLength) {
    passwordArray.push(allChars[secureRandomIndex(allChars.length)]);
  }

  // Randomize character positions
  shuffleArray(passwordArray);

  return passwordArray.join('');
}

// Copy password
copyBtn.addEventListener('click', async () => {
  if (!passBox.value) {
    message.textContent = 'Generate a password first.';
    return;
  }

  try {
    await navigator.clipboard.writeText(passBox.value);

    copyIcon.textContent = 'check';
    copyBtn.title = 'Copied';
    copyBtn.setAttribute('aria-label', 'Password copied');
    message.textContent = 'Password copied to clipboard!';

    setTimeout(() => {
      copyIcon.textContent = 'content_copy';
      copyBtn.title = 'Copy password';
      copyBtn.setAttribute('aria-label', 'Copy password');
    }, 2000);
  } catch (error) {
    message.textContent = 'Unable to copy. Please copy the password manually.';
  }
});
