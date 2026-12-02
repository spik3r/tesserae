// Only diagnostics created here may cross the CLI's otherwise generic error boundary.
// Paths are assembled from fixed contract keys and bounded array indices, never input text.
const diagnostics = new WeakMap();

export function invalid(ErrorType, message, path) {
  const error = new ErrorType(message);
  Object.defineProperties(error, {
    code: {value: 'ERR_TESSERAE_VALIDATION', enumerable: true},
    path: {value: path, enumerable: true}
  });
  diagnostics.set(error, `${path}: ${message}`);
  throw error;
}

export function validationDiagnostic(error) {
  return diagnostics.get(error);
}

const MAX_TEXT = 8000;

export function text(value, path) {
  if (typeof value !== 'string' || value.length > MAX_TEXT || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u.test(value)) {
    invalid(TypeError, 'Expected bounded plain text', path);
  }
  return value;
}

export function choice(value, values, path) {
  if (!values.includes(value)) invalid(TypeError, `Unsupported option; expected ${values.join('|')}`, path);
  return value;
}

export function language(value, path) {
  if (typeof value !== 'string' || value.length > 128) invalid(TypeError, 'Expected bounded language tag', path);
  try { Intl.getCanonicalLocales(value); }
  catch { invalid(TypeError, 'Expected Unicode language tag', path); }
  // Validate syntax without changing the caller's spelling through ICU aliases.
  return value;
}

export function list(value, max, path) {
  if (!Array.isArray(value) || value.length > max) invalid(TypeError, 'Expected bounded list', path);
  for (let index = 0; index < value.length; index++) {
    if (!Object.hasOwn(value, index)) invalid(TypeError, 'Expected dense list', `${path}[${index}]`);
  }
  return value;
}

export function heading(value, path) {
  if (typeof value !== 'string' || !value.trim()) invalid(TypeError, 'Heading cannot be empty', path);
  return text(value, path);
}
