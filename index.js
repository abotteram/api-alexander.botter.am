import Fastify from 'fastify'
import { config } from "dotenv";
import * as formbody from "@fastify/formbody";
import sendmail from './sendmail.js';

config();

const fastify = Fastify({
  logger: true
})
fastify.register(formbody)

// Declare a route
fastify.post('/api/contact', async function (request, reply) {
  await sendmail(request.body.email, request.body.message);
  return reply.redirect(request.body.redirect);
});

// Run the server!
fastify.listen({ port: 3000, host: '127.0.0.1' }, function (err, address) {
  if (err) {
    fastify.log.error(err)
    process.exit(1)
  }
})
