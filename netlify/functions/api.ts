import { connectLambda } from '@netlify/blobs';
import serverless from 'serverless-http';
import { createApiApp } from '../../src/server/createApp';

const app = createApiApp();
const serverlessHandler = serverless(app, {
  basePath: '/.netlify/functions/api',
  binary: ['image/*'],
});

export const handler = async (
  event: Record<string, unknown>,
  context: Record<string, unknown>,
) => {
  if (typeof event?.blobs === 'string') {
    connectLambda(event as unknown as { blobs: string; headers: Record<string, string> });
  }
  return serverlessHandler(event, context);
};
