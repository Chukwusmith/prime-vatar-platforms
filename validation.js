
const VALID_ACCOUNT_TYPES = [
  "lagos-life",
  "real-life",
  "both"
];

// Letters, numbers, spaces and underscores.
// Numbers are NOT compulsory.
const USERNAME_PATTERN = /^(?=.*[a-zA-Z0-9])[a-zA-Z0-9_ ]{3,20}$/;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// International phone numbers in E.164 format.
const PHONE_PATTERN = /^\+[1-9]\d{7,14}$/;

function cleanText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizePhone(value) {
  return cleanText(value).replace(/[\s()-]/g, "");
}

export function validateEmail(email) {
  const cleanEmail = cleanText(email).toLowerCase();

  if (!EMAIL_PATTERN.test(cleanEmail)) {
    return "Please enter a valid email address.";
  }

  return null;
}

export function validateRegistration(data = {}) {
  if (
    !data ||
    typeof data !== "object" ||
    Array.isArray(data)
  ) {
    return "Invalid registration details.";
  }

  const accountType = cleanText(data.accountType);
  const fullName = cleanText(data.fullName);
  const websiteUsername = cleanText(data.websiteUsername);
  const gameUsername = cleanText(data.gameUsername);
  const phone = normalizePhone(data.phone);
  const email = cleanText(data.email).toLowerCase();

  if (!VALID_ACCOUNT_TYPES.includes(accountType)) {
    return "Please select a valid account type.";
  }

  if (accountType === "real-life") {
    if (fullName || gameUsername) {
      return "Please check your Real Life registration details.";
    }
  } else {
    if (fullName.length < 2 || fullName.length > 80) {
      return "Your full name must be between 2 and 80 characters.";
    }
  }

  if (!USERNAME_PATTERN.test(websiteUsername)) {
    return "Your PRIME VATAR username must contain 3–20 characters. Use letters, numbers, spaces or underscores.";
  }

  if (
    accountType !== "real-life" &&
    !USERNAME_PATTERN.test(gameUsername)
  ) {
    return "Please enter a valid Lagos Life username.";
  }

  if (!PHONE_PATTERN.test(phone)) {
    return "Please enter a valid international phone number, including your country code.";
  }

  if (!EMAIL_PATTERN.test(email)) {
    return "Please enter a valid email address.";
  }

  if (
    typeof data.password !== "string" ||
    data.password.length < 8 ||
    data.password.length > 4096
  ) {
    return "Your password must contain at least 8 characters.";
  }

  if (data.password !== data.confirmPassword) {
    return "Your passwords do not match.";
  }

  if (data.acceptedPolicies !== true) {
    return "Please accept the Terms, Privacy Policy and Community Guidelines.";
  }

  return null;
}

export function validateLogin(email, password) {
  const emailError = validateEmail(email);

  if (emailError) {
    return emailError;
  }

  if (typeof password !== "string" || !password) {
    return "Please enter your password.";
  }

  return null;
}
