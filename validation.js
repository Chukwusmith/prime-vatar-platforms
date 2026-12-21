
const VALID_ACCOUNT_TYPES = [
  "lagos-life",
  "real-life",
  "both"
];

const USERNAME_PATTERN = /^[a-zA-Z0-9_]{3,20}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const PHONE_PATTERN =
  /^(?:(?:070|080|081|090|091)\d{7}|(?:\+234)(?:70|80|81|90|91)\d{7})$/;

function cleanText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizePhone(value) {
  return cleanText(value).replace(/[\s()-]/g, "");
}

export function validateRegistration(data = {}) {
  const accountType = cleanText(data.accountType);

  const fullName = cleanText(data.fullName);
  const websiteUsername = cleanText(data.websiteUsername);
  const gameUsername = cleanText(data.gameUsername);
  const phone = normalizePhone(data.phone);
  const email = cleanText(data.email).toLowerCase();

  const password = data.password;
  const confirmPassword = data.confirmPassword;

  if (!VALID_ACCOUNT_TYPES.includes(accountType)) {
    return "Please select a valid account type.";
  }

  if (accountType !== "real-life" && !fullName) {
    return "Please enter your full name.";
  }

  if (
    accountType !== "real-life" &&
    fullName.length > 100
  ) {
    return "Your full name is too long.";
  }

  if (!websiteUsername) {
    return "Please enter your PRIME VATAR username.";
  }

  if (!USERNAME_PATTERN.test(websiteUsername)) {
    return "PRIME VATAR username must contain 3–20 letters, numbers or underscores.";
  }

  if (accountType !== "real-life") {
    if (!gameUsername) {
      return "Please enter your Lagos Life username.";
    }

    if (!USERNAME_PATTERN.test(gameUsername)) {
      return "Lagos Life username must contain 3–20 letters, numbers or underscores.";
    }
  }

  if (!phone) {
    return "Please enter your phone number.";
  }

  if (!PHONE_PATTERN.test(phone)) {
    return "Please enter a valid Nigerian phone number.";
  }

  if (!email) {
    return "Please enter your email address.";
  }

  if (!EMAIL_PATTERN.test(email)) {
    return "Please enter a valid email address.";
  }

  if (typeof password !== "string" || password.length < 8) {
    return "Password must contain at least 8 characters.";
  }

  if (password.length > 4096) {
    return "Password is too long.";
  }

  if (password !== confirmPassword) {
    return "Your passwords do not match.";
  }

  if (data.acceptedPolicies !== true) {
    return "Please accept the Terms, Privacy Policy and Community Guidelines.";
  }

  return null;
}

export function validateLogin(email, password) {
  const cleanEmail = cleanText(email).toLowerCase();

  if (!cleanEmail) {
    return "Please enter your email address.";
  }

  if (!EMAIL_PATTERN.test(cleanEmail)) {
    return "Please enter a valid email address.";
  }

  if (typeof password !== "string" || !password) {
    return "Please enter your password.";
  }

  return null;
}
