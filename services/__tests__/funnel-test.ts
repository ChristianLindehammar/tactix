import { createFunnel } from '@/services/funnel';

const setup = (fetch = jest.fn(async () => new Response(null, { status: 204 }))) => ({
  fetch,
  funnel: createFunnel({ baseUrl: 'https://api.test', fetch, platform: 'ios', version: '2.4.1' }),
});

test('sends the step with the platform and app version, and nothing else', async () => {
  const { fetch, funnel } = setup();

  funnel.count('buyTapped');

  await new Promise(process.nextTick);
  expect(fetch).toHaveBeenCalledWith('https://api.test/events', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ event: 'buyTapped', platform: 'ios', version: '2.4.1' }),
  });
});

test('a count that cannot be sent is dropped without troubling the coach', async () => {
  const { funnel } = setup(jest.fn(async () => Promise.reject(new Error('offline'))));

  expect(() => funnel.count('salesPageShown')).not.toThrow();
  await new Promise(process.nextTick);
});

test('counts nothing when it is turned off, as in development builds', async () => {
  const fetch = jest.fn(async () => new Response(null, { status: 204 }));
  const funnel = createFunnel({ baseUrl: 'https://api.test', fetch, platform: 'ios', version: '2.4.1', enabled: false });

  funnel.count('buyTapped');

  await new Promise(process.nextTick);
  expect(fetch).not.toHaveBeenCalled();
});
