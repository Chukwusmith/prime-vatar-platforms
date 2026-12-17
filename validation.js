
const VALID_ACCOUNT_TYPES = [
  "lagos-life",
  "real-life",
  "both"
];

const USERNAME_PATTERN = /^[a-zA-Z0-9_]{3,20}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// NIGERIAN MOBILE PHONE NUMBERS
const PHONE_PATTERN = /^(?:0[789][01]\d{8}|\+234[789][01]\d{8})$/;

export function validateRegistration(data = {}) {
  const accountType = data.accountType;
  const fullName = String(data.fullName || "").trim();
  const websiteUsername = String(data.websiteUsername || "").trim();
  const gameUsername = String(data.gameUsername || "").trim();
  const phone = String(data.phone || "").trim();
  const email = String(data.email || "").trim().toLowerCase();

  const password = String(data.password || "");
  const confirmPassword = String(data.confirmPassword || "");

  // ACCOUNT TYPE
  if (!VALID_ACCOUNT_TYPES.includes(accountType)) {
    return "Please select a valid account type.";
  }

  // REAL NAME
  if (accountType !== "real-life" && !fullName) {
    return "Please enter your real name.";
  }

  if (fullName.length > 80) {
    return "Your name is too long.";
  }

  // PRIME VATAR USERNAME
  if (!USERNAME_PATTERN.test(websiteUsername)) {
    return "Your PRIME VATAR username must contain 3–20 letters, numbers or underscores.";
  }

  // PHONE
  if (!phone) {
    return "Please enter your phone number.";
  }

  const cleanPhone = phone.replace(/[\s()-]/g, "");

  if (!PHONE_PATTERN.test(cleanPhone)) {
    return "Please enter a valid Nigerian mobile phone number.";
  }

  // EMAIL
  if (!EMAIL_PATTERN.test(email)) {
    return "Please enter a valid email address.";
  }

  // LAGOS LIFE USERNAME
  if (accountType !== "real-life" && !gameUsername) {
    return "Please enter your Lagos Life username.";
  }

  if (gameUsername.length > 40) {
    return "Your Lagos Life username is too long.";
  }

  // PASSWORD
  if (password.length < 8) {
    return "Your password must contain at least 8 characters.";
  }

  if (password.length > 4096) {
    return "Your password is too long.";
  }

  // CONFIRM PASSWORD
  if (!confirmPassword) {
    return "Please confirm your password.";
  }

  if (password !== confirmPassword) {
    return "Your passwords do not match.";
  }

  // POLICY ACCEPTANCE
  if (data.acceptedPolicies !== true) {
    return "Please accept the Terms & Conditions, Privacy Policy, and Community Guidelines.";
  }

  return null;
}

// LOGIN VALIDATION
export function validateLogin(email, password) {
  const cleanEmail = String(email || "").trim().toLowerCase();

  if (!cleanEmail) {
    return "Please enter your email address.";
  }

  if (!EMAIL_PATTERN.test(cleanEmail)) {
    return "Please enter a valid email address.";
  }

  if (!password) {
    return "Please enter your password.";
  }

  return null;
}
