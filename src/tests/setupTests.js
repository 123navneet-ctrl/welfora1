import '@testing-library/jest-dom';

// Polyfill scrollIntoView for jsdom
if (typeof Element !== 'undefined' && !Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = function () {};
}

// Polyfill window.scrollTo for jsdom
if (typeof window !== 'undefined') {
  window.scrollTo = jest.fn();
}
