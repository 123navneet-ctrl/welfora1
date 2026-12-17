
export function required(value, label = 'This field') {
    if (value === undefined || value === null) {
        return `${label} is required.`;
    }
    if (typeof value === 'string' && value.trim() === '') {
        return `${label} is required.`;
    }
    if (Array.isArray(value) && value.length === 0) {
        return `Please select at least one ${label.toLowerCase()}.`;
    }
    return '';
}

export function isEmail(value) {
    if (!value || typeof value !== 'string') {
        return 'Please enter a valid email address.';
    }
    const trimmed = value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(trimmed)) {
        return 'Please enter a valid email address (e.g. user@example.com).';
    }
    return '';
}

export function minLength(value, n, label = 'Field') {
    if (!value || typeof value !== 'string' || value.trim().length < n) {
        return `${label} must be at least ${n} characters.`;
    }
    return '';
}

export function isStrongPassword(value) {
    if (!value || typeof value !== 'string' || value.length < 8) {
        return 'Password must be at least 8 characters long.';
    }
    const hasLetter = /[A-Za-z]/.test(value);
    const hasNumber = /[0-9]/.test(value);
    if (!hasLetter || !hasNumber) {
        return 'Password must contain at least one letter and one number.';
    }
    return '';
}

export function isAgeValid(value) {
    if (value === undefined || value === null || String(value).trim() === '') {
        return 'Age is required.';
    }
    const num = Number(value);
    if (!Number.isInteger(num) || num < 1 || num > 120) {
        return 'Age must be a whole number between 1 and 120.';
    }
    return '';
}

export function matches(a, b, message = 'Fields do not match.') {
    if (a !== b) {
        return message;
    }
    return '';
}
