import { handleChatRequest } from '../server/geminiService.js';

// Disable Vercel's automatic body parsing so handleChatRequest reads the stream consistently
export const config = {
  api: {
    bodyParser: false,
  },
};

export default function handler(req, res) {
  return handleChatRequest(req, res);
}
