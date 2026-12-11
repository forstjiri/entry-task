import {TextEncoder} from 'node:util';

// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';

// React Router expects TextEncoder, which jsdom does not expose.
Object.assign(globalThis, {TextEncoder});
