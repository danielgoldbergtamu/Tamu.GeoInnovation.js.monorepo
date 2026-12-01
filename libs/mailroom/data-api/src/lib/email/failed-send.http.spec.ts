import { AddressInfo } from 'node:net';

import { BadRequestException, INestApplication } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';

import { MailroomAttachment, MailroomEmail, MailroomReject } from '@tamu-gisc/mailroom/common';

import { CallerGuard } from '../callers/caller.guard';
import { Mailer } from '../mailer/mailer.util';
import { EmailController } from './email.controller';
import { EmailService } from './email.service';

/**
 * A send that fails is answered as a failure (#4034): it was answered with a success and an `exception` in the body, and
 * a caller that read only the status told the visitor the message was sent. No mail is sent: the transport is replaced.
 */
describe('a send that fails, over HTTP', () => {
  let app: INestApplication;
  let base: string;

  const sendMail = vi.fn();
  const create = vi.fn(() => ({ save: vi.fn().mockResolvedValue({}) }));

  beforeAll(async () => {
    (Mailer as unknown as { transporter: unknown }).transporter = { sendMail };

    const module = await Test.createTestingModule({
      controllers: [EmailController],
      providers: [
        { provide: EmailService, useValue: {} },
        { provide: CallerGuard, useFactory: () => new CallerGuard(new Reflector()) },
        ...[MailroomEmail, MailroomAttachment, MailroomReject].map((entity) => ({
          provide: getRepositoryToken(entity),
          useValue: { create }
        }))
      ]
    })
      .overrideGuard(CallerGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = module.createNestApplication({ logger: false });
    await app.listen(0, '127.0.0.1');
    base = `http://127.0.0.1:${(app.getHttpServer().address() as AddressInfo).port}`;
  });

  afterAll(() => app?.close());

  beforeEach(() => vi.clearAllMocks());

  const mail = { from: 'site@example.edu', to: 'someone@example.edu', subject: 'Hello', text: 'Plain' };

  const send = async (path: string) => {
    const form = new FormData();

    Object.entries(mail).forEach(([key, value]) => form.append(key, value));

    const answer = await fetch(
      `${base}${path}`,
      path === '/'
        ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(mail) }
        : { method: 'POST', body: form }
    );

    return { status: answer.status, body: await answer.json() };
  };

  it.each(['/', '/form'])('%s answers 500 when the relay fails, with the reason still in "exception"', async (path) => {
    sendMail.mockRejectedValue(new Error('relay refused it'));

    const { status, body } = await send(path);

    expect(status).toBe(500);
    expect(body).toMatchObject({ exception: 'relay refused it', timestamp: expect.any(String) });
    expect(create).toHaveBeenCalledWith({ reason: 'relay refused it' });
  });

  it.each(['/', '/form'])("%s answers with an exception's own status when it has one", async (path) => {
    sendMail.mockRejectedValue(new BadRequestException('not an address'));

    const { status, body } = await send(path);

    expect(status).toBe(400);
    expect(body).toMatchObject({ exception: 'not an address' });
  });

  it.each(['/', '/form'])('%s still answers a success when the mail goes', async (path) => {
    sendMail.mockResolvedValue({ accepted: ['someone@example.edu'], rejected: [] });

    const { status, body } = await send(path);

    expect(status).toBe(201);
    expect(body.exception).toBeUndefined();
  });
});
