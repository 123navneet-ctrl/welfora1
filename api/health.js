import { handleHealthRequest } from '../server/geminiService.js';

export default async function handler(req, res) {
  return handleHealthRequest(req, res);
}
