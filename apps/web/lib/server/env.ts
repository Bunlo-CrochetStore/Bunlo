import 'server-only';
import { z } from 'zod';

const serverEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  SUPABASE_URL: z.string().url().default('https://mock.supabase.co'),
  SUPABASE_SERVICE_ROLE_KEY: z.string().default('mock-service-role-key-for-local-dev'),
  DATABASE_URL: z.string().default('postgresql://postgres:postgres@localhost:5432/bunlo'),
  RAZORPAY_KEY_ID: z.string().default('rzp_test_mock_key_id'),
  RAZORPAY_KEY_SECRET: z.string().default('mock_razorpay_key_secret_for_tests'),
  RAZORPAY_WEBHOOK_SECRET: z.string().default('mock_razorpay_webhook_secret_for_tests'),
  RESEND_API_KEY: z.string().default('re_mock_resend_api_key'),
  EMAIL_FROM_ADDRESS: z.string().email().default('orders@bunlo.com'),
  UPSTASH_REDIS_REST_URL: z.string().url().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().optional(),
});

const parsed = serverEnvSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('CRITICAL: Server environment variables validation failed:', parsed.error.format());
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Invalid server environment configuration');
  }
}

export const serverEnv = parsed.success ? parsed.data : serverEnvSchema.parse({});
