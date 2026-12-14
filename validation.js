
export function validateRegistration(data = {}) {
  const fullName = data.fullName?.trim() || "";
  const gameUsername = data.gameUsername?.trim() || "";
  const websiteUsername = data.websiteUsername?.trim() || "";
  const phone = data.phone?.trim() || "";
  const email = data.email?.trim().toLowerCase() || "";
  const password = data.password || "";
  const confirmPassword = data.confirmPassword || "";

  if (
    !fullName ||
    !websiteUsername ||
    !phone ||
    !email ||
    !password ||
    !confirmPassword
  ) {
    return "Please complete all required fields.";
  }

  if (data.accountType !== "real-life" && !gameUsername) {
    return "Please enter your Lagos Life username.";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return "Please enter a valid email address.";
  }

  if (!/^\+?[0-9\s()-]{7,20}$/.test(phone)) {
    return "Please enter a valid phone number.";
  }

  if (password.length < 8) {
    return "Password must contain at least 8 characters.";
  }

  if (password !== confirmPassword) {
    return "Your passwords do not match.";
  }

  return null;
}

export function validateLogin(email, password) {
  const cleanEmail = email?.trim().toLowerCase() || "";

  if (!cleanEmail || !password) {
    return "Please enter your email and password.";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return "Please enter a valid email address.";
  }

  return null;
}
