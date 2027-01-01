// Vercel runs this file as a serverless function. vercel.json sends /graphql here.
import { yoga } from '../server/yoga.js';

export default {
  fetch: (request) => yoga.fetch(request),
};
