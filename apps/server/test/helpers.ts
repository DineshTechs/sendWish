import request from 'supertest';
import { createApp, finish } from '../src/app';

export const app = finish(createApp());
export const http = () => request(app);
export const design = { scene: 'lights', palette: 'marigold', layout: 'spread', tone: 'dark', font: 'rozha', animation: 'rise', effect: 'fireworks', opening: 'none', textColour: null, background: null, music: false };
export const card = (over: object = {}) => ({ festival: 'diwali', template: 'diwali-traditional', title: 'Happy Diwali', message: 'May every lamp bring you peace.', senderName: 'Anita', lang: 'en', design, ...over });

export async function signedIn(email: string, password: string) {
  const agent = request.agent(app);
  await agent.post('/api/v1/auth/signin').send({ email, password }).expect(200);
  return agent;
}
export const owner = () => signedIn('owner@sendwish.test', 'owner-password-for-tests');
