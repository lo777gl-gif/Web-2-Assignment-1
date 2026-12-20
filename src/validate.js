const isNonEmptyString = (value) => typeof value === 'string' && value.trim().length > 0;

const FIELDS = {
  title: { required: true, valid: isNonEmptyString, message: 'title must be a non-empty string' },
  artist: { required: true, valid: isNonEmptyString, message: 'artist must be a non-empty string' },
  genre: { required: false, valid: isNonEmptyString, message: 'genre must be a non-empty string' },
  durationSec: {
    required: false,
    valid: (value) => Number.isInteger(value) && value > 0,
    message: 'durationSec must be an integer greater than 0',
  },
};

// partial = true for PATCH: only the fields that were sent are checked
function validateSong(body, { partial = false } = {}) {
  const errors = [];
  const data = {};

  for (const [name, rule] of Object.entries(FIELDS)) {
    const value = body[name];
    if (value === undefined) {
      if (rule.required && !partial) {
        errors.push(`${name} is required`);
      }
    } else if (!rule.valid(value)) {
      errors.push(rule.message);
    } else {
      data[name] = value;
    }
  }

  return { errors, data };
}

module.exports = { validateSong };
