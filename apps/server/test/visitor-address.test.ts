import request from 'supertest';
import { afterAll, describe, expect, it } from 'vitest';
import { createApp, finish } from '../src/app';
import { config } from '../src/lib/config';

const before = config.CLIENT_IP_HEADER;
afterAll(() => { config.CLIENT_IP_HEADER = before; });

const left = async (app: ReturnType<typeof createApp>, ip: string) =>
  Number((await request(app).get('/api/v1/health').set('x-real-ip', ip).set('x-test-limits', 'on')).headers['ratelimit']?.match(/remaining=(\d+)/)?.[1]);

describe('address of the visitor', () => {
  it('counts visitors apart by the header that the host sets', async () => {
    config.CLIENT_IP_HEADER = 'x-real-ip';
    const app = finish(createApp());
    const first = await left(app, '203.0.113.1');
    expect(await left(app, '203.0.113.1')).toBe(first - 1);
    expect(await left(app, '203.0.113.2')).toBe(first);
  });
  it('ignores the header when it is not configured', async () => {
    config.CLIENT_IP_HEADER = undefined;
    const app = finish(createApp());
    const first = await left(app, '203.0.113.1');
    expect(await left(app, '203.0.113.2')).toBe(first - 1);
  });
});
