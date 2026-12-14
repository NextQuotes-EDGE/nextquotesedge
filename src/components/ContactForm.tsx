import React, { useState } from 'react';
import { Loader2, Send, CheckCircle2, XCircle } from 'lucide-react';

type Status = 'idle' | 'sending' | 'success' | 'error';

const PROJECT_TYPES = [
  'Web Platform / SaaS',
  'Trading / FinTech System',
  'Backend & API Architecture',
  'Database & Infrastructure',
  'AI / RAG System',
  'Other',
];

const BUDGET_OPTIONS = [
  '< $5k',
  '$5k - $15k',
  '$15k - $35k',
  '$35k+',
  'Not sure yet',
];

const TIMELINE_OPTIONS = [
  'Urgent (< 1 month)',
  '1 - 3 months',
  '3+ months',
  'Flexible',
];

const inputClasses =
  'w-full px-3.5 py-2.5 rounded-lg bg-white/5 border border-white/10 focus:border-brand focus:outline-none text-sm text-white placeholder-gray-500 transition-colors';

const labelClasses = 'block text-xs font-mono uppercase tracking-wider text-gray-400 mb-1.5';

export default function ContactForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [projectType, setProjectType] = useState('');
  const [budget, setBudget] = useState('');
  const [timeline, setTimeline] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [company, setCompany] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'sending') return;

    setStatus('sending');
    setError('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          organization,
          projectType,
          budget,
          timeline,
          subject,
          message,
          company,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to send your message. Please try again.');
        setStatus('error');
        return;
      }

      setStatus('success');
      setName('');
      setEmail('');
      setOrganization('');
      setProjectType('');
      setBudget('');
      setTimeline('');
      setSubject('');
      setMessage('');
      setCompany('');
    } catch {
      setError('Network error. Please check your connection and try again.');
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <div className="text-center py-12" role="status" aria-live="polite">
        <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-4" aria-hidden="true" />
        <h3 className="text-xl font-bold text-white mb-2">Inquiry Received</h3>
        <p className="text-sm text-gray-400 mb-6 max-w-sm mx-auto">
          Thanks for sharing your project details. We'll review your scope and get back to you shortly.
        </p>
        <button
          type="button"
          onClick={() => setStatus('idle')}
          className="px-6 py-2.5 bg-brand text-white rounded-lg text-sm font-semibold hover:bg-brand/90 transition-colors"
        >
          Send Another Inquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-company">Company</label>
        <input
          id="contact-company"
          name="company"
          type="text"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="contact-name" className={labelClasses}>
            Name *
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoComplete="name"
            placeholder="Your name"
            className={inputClasses}
          />
        </div>
        <div>
          <label htmlFor="contact-email" className={labelClasses}>
            Email *
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            spellCheck={false}
            placeholder="you@company.com"
            className={inputClasses}
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="contact-organization" className={labelClasses}>
            Company / Role <span className="normal-case text-gray-500">(optional)</span>
          </label>
          <input
            id="contact-organization"
            name="organization"
            type="text"
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            placeholder="e.g. Acme Corp, CTO"
            className={inputClasses}
          />
        </div>
        <div>
          <label htmlFor="contact-subject" className={labelClasses}>
            Project Title <span className="normal-case text-gray-500">(optional)</span>
          </label>
          <input
            id="contact-subject"
            name="subject"
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            autoComplete="off"
            placeholder="e.g. Order Engine Rebuild"
            className={inputClasses}
          />
        </div>
      </div>

      <div>
        <span className={labelClasses}>System / Project Type</span>
        <div className="flex flex-wrap gap-2">
          {PROJECT_TYPES.map((type) => {
            const active = projectType === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => setProjectType(active ? '' : type)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition-colors ${
                  active
                    ? 'bg-brand text-white border-brand'
                    : 'bg-white/5 text-gray-300 border-white/10 hover:border-brand/40 hover:text-white'
                }`}
              >
                {type}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="contact-budget" className={labelClasses}>
            Estimated Budget
          </label>
          <select
            id="contact-budget"
            name="budget"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className={inputClasses}
          >
            <option value="" className="bg-bg-dark">
              Select budget range...
            </option>
            {BUDGET_OPTIONS.map((opt) => (
              <option key={opt} value={opt} className="bg-bg-dark">
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="contact-timeline" className={labelClasses}>
            Target Timeline
          </label>
          <select
            id="contact-timeline"
            name="timeline"
            value={timeline}
            onChange={(e) => setTimeline(e.target.value)}
            className={inputClasses}
          >
            <option value="" className="bg-bg-dark">
              Select timeline...
            </option>
            {TIMELINE_OPTIONS.map((opt) => (
              <option key={opt} value={opt} className="bg-bg-dark">
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="contact-message" className={labelClasses}>
          Project Scope & Technical Details *
        </label>
        <textarea
          id="contact-message"
          name="message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          rows={5}
          placeholder="Describe what you're building, current bottlenecks or existing stack, expected scale, and key deliverables..."
          className={inputClasses}
        />
      </div>

      {status === 'error' && (
        <div
          className="flex items-start gap-2 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 text-sm"
          role="alert"
          aria-live="polite"
        >
          <XCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={status === 'sending'}
        className="w-full inline-flex items-center justify-center gap-2 px-8 py-3.5 bg-brand text-white rounded-xl font-bold hover:bg-brand/90 active:scale-[0.99] transition-all shadow-[0_0_20px_rgba(108,92,231,0.25)] disabled:opacity-60 disabled:cursor-not-allowed"
        id="send-message-button"
      >
        {status === 'sending' ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" /> Sending Inquiry...
          </>
        ) : (
          <>
            <Send className="w-5 h-5" aria-hidden="true" /> Send Project Inquiry
          </>
        )}
      </button>
    </form>
  );
}
