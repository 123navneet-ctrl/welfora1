import { handleChatRequest } from '../server/geminiService.js';

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  return handleChatRequest(req, res);
}
