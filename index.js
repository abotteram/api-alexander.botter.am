import Fastify from 'fastify';
import formbody from '@fastify/formbody';
import sendmail from './sendmail.js';

const fastify = Fastify({ logger: true, trustProxy: true });
await fastify.register(formbody);

const schema = {
  body: {
    type: 'object',
    required: ['email', 'message', 'name'],
    properties: {
      name: { type: 'string', minLength: 1, maxLength: 254 },
      email: { type: 'string', format: 'email', maxLength: 254 },
      message: { type: 'string', minLength: 1, maxLength: 5000 },
    },
  },
};

fastify.post('/api/contact', { schema }, async (request, reply) => {
  const res = await fetch('https://www.google.com/recaptcha/api/siteverify', {
    method: 'POST',
    body: new URLSearchParams({
      secret: process.env.RECAPTCHA_SECRET,
      response: request.body['g-recaptcha-response'] ?? '',
      remoteip: request.ip,
    }),
  });
  const data = await res.json();

  if (!data.success) {
    request.log.error(res.data);
    return reply.redirect('/contact?error=captcha');
  }

  try {
    await sendmail(request.body.email, request.body.message, request.body.name);
  } catch (err) {
    request.log.error(err);
    return reply.redirect('/contact?error=mail');
  }
  return reply.redirect('/contact?sent=1');
});

fastify.listen({ port: 3000, host: '127.0.0.1' }, (err) => {
  if (err) {
    fastify.log.error(err);
    process.exit(1);
  }
});
