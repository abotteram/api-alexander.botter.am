import Fastify from 'fastify';
import formbody from '@fastify/formbody';
import sendmail from './sendmail.js';

const fastify = Fastify({ logger: true, trustProxy: true });
await fastify.register(formbody);

const schema = {
  body: {
    type: 'object',
    required: ['email', 'message', 'name', 'recaptchaToken'],
    properties: {
      name: { type: 'string', minLength: 1, maxLength: 254 },
      email: { type: 'string', format: 'email', maxLength: 254 },
      message: { type: 'string', minLength: 1, maxLength: 5000 },
      recaptchaToken: { type: 'string', minLength: 1 },
    },
  },
};

fastify.post('/api/contact', { schema }, async (request, reply) => {
  const { name, email, message, recaptchaToken } = request.body;

  const res = await fetch('https://www.google.com/recaptcha/api/siteverify', {
    method: 'POST',
    body: new URLSearchParams({
      secret: process.env.RECAPTCHA_SECRET,
      response: recaptchaToken,
      remoteip: request.ip,
    }),
  });
  const data = await res.json();

  if (!data.success || data.action !== 'contact_submit' || data.score < 0.5) {
    request.log.error({ captcha: data }, 'captcha failed');
    return reply.code(400).send({ error: 'captcha' });
  }

  try {
    await sendmail(email, message, name);
  } catch (err) {
    request.log.error(err);
    return reply.code(502).send({ error: 'mail' });
  }
  return { ok: true };
});

fastify.listen({ port: 3000, host: '127.0.0.1' }, (err) => {
  if (err) {
    fastify.log.error(err);
    process.exit(1);
  }
});
