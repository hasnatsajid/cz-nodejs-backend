export const sanitizeInput = async (input) => {
  if (typeof input === "string") {
    return input
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;")
      .trim();
  }
  return input;
};

export const sanitizeObject = async (obj) => {
  const sanitizedObj = {};
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      sanitizedObj[key] = sanitizeInput(obj[key]);
    }
  }
  return sanitizedObj;
};

export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export const validatePassword = (password) => {
  const re = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/; // At least one letter, one number, and minimum 8 characters
  return re.test(password);
};

export const validateString = (input, options = {}) => {
  const { minLength = 1, maxLength = 255, regex = /^[\s\S]*$/ } = options;

  if (input?.length < minLength || input?.length > maxLength) {
    return false;
  }

  return regex.test(input);
};

export const sanitizeString = (input, options = {}) => {
  const { escapeHTML = true, stripTags = false } = options;

  if (escapeHTML) {
    input = input.replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  if (stripTags) {
    input = input.replace(/<\/?[^>]+>/gi, ""); // Strip HTML tags
  }

  return input.trim(); // Optionally trim whitespace
};
