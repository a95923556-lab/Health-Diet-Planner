import { json } from '../../_shared/runtime';

export function onRequestPost(): Response {
  return json({
    error: 'Secure checkout is not enabled yet. No payment has been taken.',
    code: 'BILLING_NOT_CONFIGURED',
  }, 503);
}
