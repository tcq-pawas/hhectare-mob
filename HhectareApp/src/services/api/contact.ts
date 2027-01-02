import { client } from './client';

export async function sendSupportMessage(message: string) {
  await client.post('/contact/', { message });
}
