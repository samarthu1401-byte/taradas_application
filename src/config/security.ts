export const MIN_PASSWORD_LENGTH = 8;

export const isValidPassword = (value: string) =>
  value.length >= MIN_PASSWORD_LENGTH &&
  /[A-Z]/.test(value) &&
  /[a-z]/.test(value) &&
  /\d/.test(value) &&
  /[^A-Za-z0-9]/.test(value);
