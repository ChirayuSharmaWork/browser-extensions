const lowerCHARSET = "abcdefghijklmnopqrstuvwxyz";
const capitalCHARSET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const numbersCHARSET = "0123456789";
const specialCHARSET = "!@#$%^&*";

const output = document.getElementById("password");
const lengthInput = document.getElementById("passwordLength");
const capitalInput = document.getElementById("noOfCapitalLetters");
const digitsInput = document.getElementById("noOfDigits");
const specialInput = document.getElementById("noOfSpecialCharacters");

// pick `count` random characters from `charset`
function pick(charset, count) {
  const numbers = crypto.getRandomValues(new Uint32Array(count));
  let result = "";
  for (const n of numbers) {
    result += charset[n % charset.length];
  }
  return result;
}

// shuffle a string securely (Fisher-Yates)
function shuffle(text) {
  const chars = text.split("");
  const randoms = crypto.getRandomValues(new Uint32Array(chars.length));
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randoms[i] % (i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}

function generatePassword() {
  const length = Number(lengthInput.value) || 16;
  const capitals = Number(capitalInput.value) || 0;
  const digits = Number(digitsInput.value) || 0;
  const specials = Number(specialInput.value) || 0;

  const lowers = length - capitals - digits - specials;

  if (lowers < 0) {
    return "Counts exceed length";
  }

  const password =
    pick(lowerCHARSET, lowers) +
    pick(capitalCHARSET, capitals) +
    pick(numbersCHARSET, digits) +
    pick(specialCHARSET, specials);

  return shuffle(password);
}

document.getElementById("generate").addEventListener("click", () => {
  output.value = generatePassword();
});

document.getElementById("copy").addEventListener("click", () => {
  if (output.value !== "" && output.value !== "Counts exceed length") {
    navigator.clipboard.writeText(output.value);
  }
});