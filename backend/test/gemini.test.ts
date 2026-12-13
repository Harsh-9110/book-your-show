const generateContent = jest.fn();
jest.mock('@google/genai', () => ({
  GoogleGenAI: jest.fn().mockImplementation(() => ({ models: { generateContent } })),
}));
import { GeminiClient } from '../src/repositories/gemini';
import { GoogleGenAI } from '@google/genai';
it('uses the official SDK with JSON output, configured model and UTC context', async () => {
  generateContent.mockResolvedValue({ text: '{"category":"concert"}' });
  const client = new GeminiClient('fake-key', 'test-flash-lite');
  expect(await client.parse('concerts this weekend', new Date('2030-01-01'))).toEqual({
    category: 'concert',
  });
  expect(GoogleGenAI).toHaveBeenCalledWith(
    expect.objectContaining({ apiKey: 'fake-key', httpOptions: { timeout: 15000 } }),
  );
  expect(generateContent).toHaveBeenCalledWith(
    expect.objectContaining({
      model: 'test-flash-lite',
      config: expect.objectContaining({ responseMimeType: 'application/json' }),
      contents: expect.stringContaining('concerts this weekend'),
    }),
  );
});
it('rejects a missing key, missing text and invalid JSON for the caller to fall back', async () => {
  await expect(new GeminiClient('').parse('music', new Date())).rejects.toThrow();
  generateContent.mockResolvedValue({});
  await expect(new GeminiClient('key').parse('music', new Date())).rejects.toThrow();
  generateContent.mockResolvedValue({ text: 'not JSON' });
  await expect(new GeminiClient('key').parse('music', new Date())).rejects.toThrow();
});
it('reports provider status and redacts the API key', async () => {
  generateContent.mockRejectedValueOnce(
    Object.assign(new Error('invalid fake-key'), { status: 429 }),
  );
  await expect(
    new GeminiClient('fake-key', 'test-model').parse('music', new Date()),
  ).rejects.toThrow('Gemini test-model failed (status 429): invalid [redacted]');
  generateContent.mockRejectedValueOnce('offline');
  await expect(new GeminiClient('fake-key').parse('music', new Date())).rejects.toThrow(
    'status unknown): offline',
  );
});
