import { handleChatRequest } from '../server/geminiService.js';

// Disable Vercel's automatic body parsing so handleChatRequest parses the body once
export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  return handleChatRequest(req, res);
}
