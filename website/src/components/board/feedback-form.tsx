'use client';

import { trackEvent } from '@/analytics';
import type { FormEvent } from 'react';
import { useFeedbackDraft } from './feedback-draft';

export function FeedbackForm() {
  const [draft, setDraft] = useFeedbackDraft();
  const { message, email, status } = draft;
  const sending = status === 'sending';

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending || !message.trim()) return;

    setDraft({ ...draft, status: 'sending' });
    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: message.trim(), email: email.trim() }),
      });
      if (!response.ok || (await response.json()).statusCode !== 204) {
        throw new Error('Unable to send feedback');
      }
      setDraft({ message: '', email: '', status: 'sent' });
      trackEvent(['feedback'], { result: 'sent' });
    } catch {
      setDraft({ ...draft, status: 'error' });
      trackEvent(['feedback'], { result: 'error' });
    }
  }

  return (
    <form className="panel feedback-form" method="post" onSubmit={submit}>
      <label htmlFor="feedback-message">Message</label>
      <textarea
        id="feedback-message"
        name="message"
        required
        rows={6}
        readOnly={sending}
        value={message}
        onChange={(e) =>
          setDraft({ ...draft, message: e.target.value, status: 'editing' })
        }
      />
      <label htmlFor="feedback-email">
        Email <small>Optional, if you’d like a reply</small>
      </label>
      <input
        id="feedback-email"
        name="email"
        type="email"
        autoComplete="email"
        readOnly={sending}
        value={email}
        onChange={(e) =>
          setDraft({ ...draft, email: e.target.value, status: 'editing' })
        }
      />
      <div className="feedback-actions">
        <button
          className="primary"
          type="submit"
          disabled={sending || !message.trim()}
        >
          {sending ? 'Sending...' : 'Send feedback'}
        </button>
        <span role="status">
          {status === 'sent' && 'Thank you for your feedback!'}
          {status === 'error' &&
            'Couldn’t send your feedback. Please try again.'}
        </span>
      </div>
    </form>
  );
}
