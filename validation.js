
const VALID_ACCOUNT_TYPES = [
  "lagos-life",
  "real-life",
  "both"
];

// VALIDATE REGISTRATION
export function validateRegistration(data = {}) {
  const fullName = String(data.fullName || "").trim();
  const websiteUsername = String(data.websiteUsername || "").trim();
  const gameUsername = String(data.gameUsername || "").trim();
  const phone = String(data.phone || "").trim();
  const email = String(data.email || "").trim().toLowerCase();
  const password = String(data.password || "");
  const confirmPassword = String(data.confirmPassword || "");
  const accountType = data.accountType;

  // Required fields
  if (!fullName) {
    return "Please enter your full name.";
  }

  if (!websiteUsername) {
    return "Please choose a PRIME VATAR username.";
  }

  if (!phone) {
    return "Please enter your phone number.";
  }

  if (!email) {
    return "Please enter your email address.";
  }

  if (!password) {
    return "Please create a password.";
  }

  if (!confirmPassword) {
    return "Please confirm your password.";
  }

  // Account type
  if (!VALID_ACCOUNT_TYPES.includes(accountType)) {
    return "Please select a valid account type.";
  }

  // Lagos Life username
  if (accountType !== "real-life" && !gameUsername) {
    return "Please enter your Lagos Life username.";
  }

  // Email validation
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(email)) {
    return "Please enter a valid email address.";
  }

  // Phone validation
  const phoneDigits = phone.replace(/\D/g, "");

  if (phoneDigits.length < 7 || phoneDigits.length > 15) {
    return "Please enter a valid phone number.";
  }

  // Password validation
  if (password.length < 8) {
    return "Your password must contain at least 8 characters.";
  }

  if (password !== confirmPassword) {
    return "Your passwords do not match.";
  }

  // Required policy acceptance
  if (data.acceptedPolicies !== true) {
    return "Please accept the Terms & Conditions, Privacy Policy, and Community Guidelines.";
  }

  return null;
}

// VALIDATE LOGIN
export function validateLogin(email, password) {
  const cleanEmail = String(email || "").trim().toLowerCase();
  const cleanPassword = String(password || "");

  if (!cleanEmail) {
    return "Please enter your email address.";
  }

  if (!cleanPassword) {
    return "Please enter your password.";
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(cleanEmail)) {
    return "Please enter a valid email address.";
  }

  return null;
}
