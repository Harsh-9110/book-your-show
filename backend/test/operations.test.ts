import { api } from './helpers';
it('exposes a public health endpoint and OpenAPI UI', async () => {
  const health = await api.get('/api/health');
  expect(health.status).toBe(200);
  expect(health.body.status).toBe('ok');
  const docs = await api.get('/api/docs/');
  expect(docs.status).toBe(200);
  expect(docs.text).toMatch(/swagger/i);
});
it('uses the common error shape for unknown endpoints', async () => {
  const r = await api.get('/api/missing');
  expect(r.status).toBe(404);
  expect(r.body.error.code).toBe('NOT_FOUND');
});
