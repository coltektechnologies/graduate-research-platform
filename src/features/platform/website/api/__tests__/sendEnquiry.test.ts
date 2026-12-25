import { describe, expect, it, vi } from 'vitest';
import { sendEnquiry, type Enquiry } from '../sendEnquiry';

const ENQUIRY: Enquiry = {
  name: 'Ama Mensah',
  institution: 'Example University',
  email: 'ama@example.edu',
  role: 'Graduate School',
  message: 'We would like a demo.',
};

const reply = (status: number, body: unknown) =>
  vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify(body), { status }));

describe('sendEnquiry', () => {
  it('posts the enquiry with the access key and reports success', async () => {
    const fetchImpl = reply(200, { success: true, message: 'Email sent successfully!' });
    await expect(sendEnquiry(ENQUIRY, { accessKey: 'key-123', fetchImpl })).resolves.toEqual({ ok: true });

    const [url, init] = fetchImpl.mock.calls[0]!;
    expect(url).toBe('https://api.web3forms.com/submit');
    const body: Record<string, unknown> = {};
    (init?.body as FormData).forEach((value, key) => {
      body[key] = value;
    });
    expect(body).toMatchObject({ access_key: 'key-123', email: 'ama@example.edu', institution: 'Example University', role: 'Graduate School' });
    expect(body.subject).toBe('New Gale enquiry from Example University');
    expect(init?.headers).toBeUndefined();
  });

  it("passes on the service's own reason when it refuses", async () => {
    const fetchImpl = reply(400, { success: false, message: 'Invalid access key' });
    await expect(sendEnquiry(ENQUIRY, { accessKey: 'bad', fetchImpl })).resolves.toEqual({ ok: false, reason: 'rejected', message: 'Invalid access key' });
  });

  it('reports a network failure when the request throws', async () => {
    const fetchImpl = vi.fn<typeof fetch>().mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(sendEnquiry(ENQUIRY, { accessKey: 'key-123', fetchImpl })).resolves.toEqual({ ok: false, reason: 'network' });
  });

  it('sends nothing without an access key', async () => {
    const fetchImpl = vi.fn<typeof fetch>();
    await expect(sendEnquiry(ENQUIRY, { accessKey: '', fetchImpl })).resolves.toEqual({ ok: false, reason: 'not-configured' });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('pretends to succeed for bots and sends nothing', async () => {
    const fetchImpl = vi.fn<typeof fetch>();
    await expect(sendEnquiry(ENQUIRY, { accessKey: 'key-123', isBot: true, fetchImpl })).resolves.toEqual({ ok: true });
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});
