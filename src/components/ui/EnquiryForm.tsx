'use client';

import { useId, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import {
  ENQUIRY_TYPES,
  enquirySchema,
  submitEnquiry,
  type EnquiryFormValues,
  type EnquiryType,
  type SubmitEnquiryResult,
} from '@/src/lib/enquiry';
import { cn } from '@/lib/utils';

interface EnquiryFormProps {
  defaultEnquiryType?: EnquiryType;
  defaultArtwork?: string;
  compact?: boolean;
}

export function EnquiryForm({
  defaultEnquiryType = 'Buy an artwork',
  defaultArtwork = '',
  compact = false,
}: EnquiryFormProps) {
  const formId = useId();
  const [result, setResult] = useState<SubmitEnquiryResult | null>(null);
  const [copied, setCopied] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryFormValues>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      enquiryType: defaultEnquiryType,
      artwork: defaultArtwork,
      message: '',
      consent: false,
      website: '',
    },
  });

  const onSubmit = async (values: EnquiryFormValues) => {
    setCopied(false);
    const outcome = await submitEnquiry(values);
    setResult(outcome);
  };

  const handleCopy = async (text: string) => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard may be blocked in restricted contexts; user can still select text
    }
  };

  if (result && result.status === 'handoff') {
    const isWhatsApp = result.channel === 'whatsapp';
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-[2px] border border-hairline bg-paper-deep p-6 space-y-5"
      >
        <div>
          <p className="gallery-label text-ink-soft">Ready to send</p>
          <h3 className="mt-2 font-serif text-2xl font-normal text-ink">
            {isWhatsApp
              ? 'Continue your enquiry on WhatsApp'
              : 'Send your enquiry by email'}
          </h3>
          <p className="mt-2 text-sm text-ink-soft leading-relaxed">
            Your message has been prepared below. Select the button to open{' '}
            {isWhatsApp ? 'WhatsApp' : 'your email app'} and send it directly to
            the gallery.
          </p>
        </div>

        <pre className="whitespace-pre-wrap rounded-[2px] border border-hairline bg-paper p-4 font-sans text-xs leading-relaxed text-ink">
          {result.summary}
        </pre>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={result.url}
            target={isWhatsApp ? '_blank' : undefined}
            rel={isWhatsApp ? 'noopener noreferrer' : undefined}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-[2px] bg-vermilion text-paper text-sm font-medium hover:bg-ink transition-colors whitespace-nowrap"
          >
            {isWhatsApp ? 'Open WhatsApp' : 'Open email app'}
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => handleCopy(result.summary)}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-[2px] border border-hairline bg-paper text-sm text-ink hover:border-ink transition-colors cursor-pointer whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-vermilion" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                Copy message
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setResult(null)}
            className="inline-flex items-center min-h-[44px] px-2 text-sm text-ink-soft hover:text-ink underline underline-offset-4 cursor-pointer"
          >
            Edit enquiry
          </button>
        </div>
      </div>
    );
  }

  if (result && result.status === 'unavailable') {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-[2px] border border-hairline bg-paper-deep p-6 space-y-5"
      >
        <div>
          <p className="gallery-label text-ink-soft">Direct channels pending</p>
          <h3 className="mt-2 font-serif text-2xl font-normal text-ink">
            Contact details coming soon
          </h3>
          <p className="mt-2 text-sm text-ink-soft leading-relaxed">
            Your enquiry has not been sent yet because Gallery OCI’s direct
            WhatsApp and email contact details are still being finalised. You
            can copy your formatted note below to keep it ready.
          </p>
        </div>

        <pre className="whitespace-pre-wrap rounded-[2px] border border-hairline bg-paper p-4 font-sans text-xs leading-relaxed text-ink">
          {result.summary}
        </pre>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => handleCopy(result.summary)}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-[2px] bg-ink text-paper text-sm font-medium hover:bg-vermilion transition-colors cursor-pointer whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                Copied note
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                Copy enquiry note
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setResult(null)}
            className="inline-flex items-center min-h-[44px] px-3 text-sm text-ink-soft hover:text-ink underline underline-offset-4 cursor-pointer"
          >
            Edit enquiry
          </button>
        </div>
      </div>
    );
  }

  const inputBase =
    'w-full min-h-[44px] rounded-[2px] border border-hairline bg-paper px-3.5 py-2.5 text-[0.9375rem] text-ink placeholder:text-ink-soft/60 focus:border-vermilion focus:outline-none transition-colors';

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className={cn('space-y-5', compact && 'space-y-4')}
    >
      {/* Hidden honeypot field */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor={`${formId}-website`}>Website</label>
        <input
          id={`${formId}-website`}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          {...register('website')}
        />
      </div>

      {/* Name */}
      <div>
        <label
          htmlFor={`${formId}-name`}
          className="block gallery-label text-ink-soft mb-2"
        >
          Your name <span className="text-vermilion">*</span>
        </label>
        <input
          id={`${formId}-name`}
          type="text"
          autoComplete="name"
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? `${formId}-name-error` : undefined}
          className={cn(inputBase, errors.name && 'border-vermilion')}
          {...register('name')}
        />
        {errors.name && (
          <p
            id={`${formId}-name-error`}
            role="alert"
            className="mt-1.5 text-xs text-vermilion"
          >
            {errors.name.message}
          </p>
        )}
      </div>

      {/* Phone & Email (at least one required) */}
      <fieldset className="space-y-4">
        <legend className="text-xs text-ink-soft">
          Provide at least a phone number or an email address{' '}
          <span className="text-vermilion">*</span>
        </legend>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor={`${formId}-phone`}
              className="block gallery-label text-ink-soft mb-2"
            >
              Phone / WhatsApp
            </label>
            <input
              id={`${formId}-phone`}
              type="tel"
              autoComplete="tel"
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={
                errors.phone ? `${formId}-phone-error` : undefined
              }
              className={cn(inputBase, errors.phone && 'border-vermilion')}
              {...register('phone')}
            />
            {errors.phone && (
              <p
                id={`${formId}-phone-error`}
                role="alert"
                className="mt-1.5 text-xs text-vermilion"
              >
                {errors.phone.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor={`${formId}-email`}
              className="block gallery-label text-ink-soft mb-2"
            >
              Email
            </label>
            <input
              id={`${formId}-email`}
              type="email"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={
                errors.email ? `${formId}-email-error` : undefined
              }
              className={cn(inputBase, errors.email && 'border-vermilion')}
              {...register('email')}
            />
            {errors.email && (
              <p
                id={`${formId}-email-error`}
                role="alert"
                className="mt-1.5 text-xs text-vermilion"
              >
                {errors.email.message}
              </p>
            )}
          </div>
        </div>
      </fieldset>

      {/* Enquiry type */}
      <div>
        <label
          htmlFor={`${formId}-type`}
          className="block gallery-label text-ink-soft mb-2"
        >
          Enquiry type
        </label>
        <select
          id={`${formId}-type`}
          className={inputBase}
          {...register('enquiryType')}
        >
          {ENQUIRY_TYPES.map((typeOption) => (
            <option key={typeOption} value={typeOption}>
              {typeOption}
            </option>
          ))}
        </select>
      </div>

      {/* Artwork */}
      <div>
        <label
          htmlFor={`${formId}-artwork`}
          className="block gallery-label text-ink-soft mb-2"
        >
          Artwork (optional)
        </label>
        <input
          id={`${formId}-artwork`}
          type="text"
          placeholder="Artwork title or theme"
          className={inputBase}
          {...register('artwork')}
        />
      </div>

      {/* Message */}
      <div>
        <label
          htmlFor={`${formId}-message`}
          className="block gallery-label text-ink-soft mb-2"
        >
          Message
        </label>
        <textarea
          id={`${formId}-message`}
          rows={compact ? 3 : 4}
          placeholder="Share wall dimensions, framing questions, or preferred visiting dates."
          className={cn(inputBase, 'min-h-[96px] resize-y')}
          {...register('message')}
        />
      </div>

      {/* Consent */}
      <div>
        <label
          htmlFor={`${formId}-consent`}
          className="flex items-start gap-3 cursor-pointer py-1"
        >
          <input
            id={`${formId}-consent`}
            type="checkbox"
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={
              errors.consent ? `${formId}-consent-error` : undefined
            }
            className="mt-1 h-4 w-4 shrink-0 rounded-[2px] border border-hairline accent-vermilion cursor-pointer"
            {...register('consent')}
          />
          <span className="text-sm text-ink-soft leading-snug">
            I agree to be contacted by Gallery OCI regarding this enquiry.{' '}
            <span className="text-vermilion">*</span>
          </span>
        </label>
        {errors.consent && (
          <p
            id={`${formId}-consent-error`}
            role="alert"
            className="mt-1 text-xs text-vermilion"
          >
            {errors.consent.message}
          </p>
        )}
      </div>

      {result && result.status === 'blocked' && (
        <p role="alert" className="text-xs text-vermilion">
          Your submission could not be processed. Please review the form and try
          again.
        </p>
      )}

      <div className="pt-1">
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full sm:w-auto inline-flex items-center justify-center min-h-[46px] px-7 py-2.5 rounded-[2px] bg-vermilion text-paper text-sm font-medium tracking-[0.03em] hover:bg-ink disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
        >
          {isSubmitting ? 'Preparing enquiry…' : 'Send enquiry'}
        </button>
      </div>
    </form>
  );
}
