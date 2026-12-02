export const API_URL =
  typeof location !== 'undefined' && location.hostname === 'localhost'
    ? 'http://localhost:3000'
    : 'https://red-social-backend-z71t.onrender.com';
