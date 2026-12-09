'use client';

import {
  useEffect,
  useId,
  useState,
  type RefObject,
} from 'react';
import { useForm, useWatch } from 'react-hook-form';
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
import { artworks } from '@/src/data/artworks';
import { formatDimensionsCm } from '@/src/lib/gallery';
import { copy } from '@/src/config/copy';
import { siteConfig } from '@/src/config/site';
import { cn } from '@/lib/utils';

interface EnquiryFormProps {
  defaultEnquiryType?: EnquiryType;
  defaultArtwork?: string;
  artworkSlugs?: string[];
  compact?: boolean;
  /** Optional external sync for the full /contact workspace */
  selectedType?: EnquiryType;
  onTypeChange?: (type: EnquiryType) => void;
  externalArtwork?: string;
  externalSlugs?: string[];
  nameInputRef?: RefObject<HTMLInputElement | null>;
}

/**
 * Validated gallery enquiry form backed by `submitEnquiry()` and PostgreSQL persistence.
 * Renders a tactile segmented selector in full mode and a compact `<select>` inside sheets.
 */
export function EnquiryForm({
  defaultEnquiryType = 'Buy an artwork',
  defaultArtwork = '',
  artworkSlugs,
  compact = false,
  selectedType,
  onTypeChange,
  externalArtwork,
  externalSlugs,
  nameInputRef,
}: EnquiryFormProps) {
  const formId = useId();
  const [result, setResult] = useState<SubmitEnquiryResult | null>(null);
  const [copied, setCopied] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryFormValues>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      enquiryType: selectedType ?? defaultEnquiryType,
      artwork: externalArtwork ?? defaultArtwork,
      artworkSlugs: externalSlugs ?? artworkSlugs,
      message: '',
      consent: false,
      website: '',
    },
  });

  const activeType = useWatch({
    control,
    name: 'enquiryType',
    defaultValue: selectedType ?? defaultEnquiryType,
  });

  // Sync external pathway selection without wiping user's typed fields
  useEffect(() => {
    if (selectedType) {
      setValue('enquiryType', selectedType, { shouldDirty: true });
    }
  }, [selectedType, setValue]);

  // Sync external shortlist attachment without wiping other fields
  useEffect(() => {
    if (externalArtwork !== undefined) {
      setValue('artwork', externalArtwork, { shouldDirty: true });
    }
  }, [externalArtwork, setValue]);

  const effectiveSlugs =
    externalSlugs && externalSlugs.length > 0 ? externalSlugs : artworkSlugs;

  const onSubmit = async (values: EnquiryFormValues) => {
    setCopied(false);
    const payload =
      effectiveSlugs && effectiveSlugs.length > 0
        ? { ...values, artworkSlugs: effectiveSlugs }
        : values;
    const outcome = await submitEnquiry(payload);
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

  const handleReset = () => {
    setResult(null);
    setCopied(false);
    reset({
      name: '',
      phone: '',
      email: '',
      enquiryType: selectedType ?? defaultEnquiryType,
      artwork: defaultArtwork,
      message: '',
      consent: false,
      website: '',
    });
  };

  // Success state is rendered ONLY when PostgreSQL actually persisted the enquiry
  if (result && result.status === 'saved') {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-[2px] border border-hairline-strong bg-paper p-6 sm:p-8 space-y-6"
      >
        <div className="flex items-start justify-between gap-4 border-b border-hairline pb-5">
          <div>
            <p className="gallery-label text-vermilion">
              {copy.enquiryForm.recordedEyebrow}
            </p>
            <h3 className="mt-2 font-serif text-2xl sm:text-3xl font-light text-ink">
              {copy.enquiryForm.recordedHeading}
            </h3>
            <p className="mt-2 text-sm text-ink-soft leading-relaxed max-w-[48ch]">
              {copy.enquiryForm.recordedBody(siteConfig.name)}
            </p>
          </div>
          {result.id && (
            <span className="shrink-0 gallery-label text-ink-soft tabular-nums">
              {copy.enquiryForm.referencePrefix} {result.id.slice(0, 8)}
            </span>
          )}
        </div>

        <pre className="whitespace-pre-wrap rounded-[2px] border border-hairline bg-paper-deep/60 p-4 font-sans text-xs leading-relaxed text-ink">
          {result.summary}
        </pre>

        <div className="flex flex-wrap items-center gap-3">
          {result.whatsappUrl && (
            <a
              href={result.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-[2px] bg-vermilion text-paper text-sm font-medium hover:bg-ink transition-colors whitespace-nowrap"
            >
              {copy.enquiryForm.continueOnWhatsapp}
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          )}

          <button
            type="button"
            onClick={() => handleCopy(result.summary)}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-[2px] border border-hairline bg-paper text-sm text-ink hover:border-ink transition-colors cursor-pointer whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-vermilion" aria-hidden="true" />
                {copy.enquiryForm.copied}
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                {copy.enquiryForm.copyNote}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center min-h-[44px] px-2 text-sm text-ink-soft hover:text-ink underline underline-offset-4 cursor-pointer"
          >
            {copy.enquiryForm.sendAnother}
          </button>
        </div>
      </div>
    );
  }

  const nameRegister = register('name');
  const inputBase =
    'w-full min-h-[46px] rounded-[2px] border border-hairline bg-paper px-3.5 py-2.5 text-[0.9375rem] text-ink placeholder:text-ink-soft/60 hover:border-hairline-strong focus:border-vermilion focus:outline-none transition-colors';

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className={cn('space-y-6', compact && 'space-y-4')}
    >
      {/* Hidden honeypot field */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor={`${formId}-website`}>
          {copy.enquiryForm.websiteHoneypotLabel}
        </label>
        <input
          id={`${formId}-website`}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          {...register('website')}
        />
      </div>

      {/* Enquiry type — tactile segmented selector in full mode, select in compact sheet */}
      {compact ? (
        <div>
          <label
            htmlFor={`${formId}-type`}
            className="block gallery-label text-ink-soft mb-2"
          >
            {copy.enquiryForm.enquiryTypeLabel}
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
      ) : (
        <fieldset className="space-y-2.5">
          <legend className="block gallery-label text-ink-soft">
            {copy.enquiryForm.purposeLegend}
          </legend>
          <div
            role="radiogroup"
            aria-label={copy.enquiryForm.purposeLegend}
            className="flex flex-wrap gap-2"
          >
            {ENQUIRY_TYPES.map((typeOption) => {
              const isSelected = activeType === typeOption;
              return (
                <button
                  key={typeOption}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => {
                    setValue('enquiryType', typeOption, { shouldDirty: true });
                    onTypeChange?.(typeOption);
                  }}
                  className={cn(
                    'inline-flex items-center gap-1.5 min-h-[44px] px-3 py-1.5 rounded-[2px] border text-[0.8125rem] transition-colors duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vermilion',
                    isSelected
                      ? 'border-ink bg-ink text-paper font-medium'
                      : 'border-hairline bg-paper text-ink hover:border-ink'
                  )}
                >
                  {isSelected && (
                    <span
                      aria-hidden="true"
                      className="h-[5px] w-[5px] rotate-45 bg-ochre shrink-0"
                    />
                  )}
                  <span>{typeOption}</span>
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {/* Name */}
      <div>
        <label
          htmlFor={`${formId}-name`}
          className="block gallery-label text-ink-soft mb-2"
        >
          {copy.enquiryForm.nameLabel}{' '}
          <span className="text-vermilion">{copy.common.requiredMark}</span>
        </label>
        <input
          id={`${formId}-name`}
          type="text"
          autoComplete="name"
          placeholder={copy.enquiryForm.namePlaceholder}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? `${formId}-name-error` : undefined}
          className={cn(inputBase, errors.name && 'border-vermilion')}
          {...nameRegister}
          ref={(el) => {
            nameRegister.ref(el);
            if (nameInputRef && 'current' in nameInputRef) {
              nameInputRef.current = el;
            }
          }}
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
      <fieldset className="space-y-3">
        <legend className="text-xs text-ink-soft">
          {copy.enquiryForm.contactLegend}{' '}
          <span className="text-vermilion">{copy.common.requiredMark}</span>
        </legend>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor={`${formId}-phone`}
              className="block gallery-label text-ink-soft mb-2"
            >
              {copy.enquiryForm.phoneLabel}
            </label>
            <input
              id={`${formId}-phone`}
              type="tel"
              autoComplete="tel"
              placeholder={copy.enquiryForm.phonePlaceholder}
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
              {copy.enquiryForm.emailLabel}
            </label>
            <input
              id={`${formId}-email`}
              type="email"
              autoComplete="email"
              placeholder={copy.enquiryForm.emailPlaceholder}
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

      {/* Artwork with collection autocomplete */}
      <div>
        <div className="flex items-baseline justify-between gap-2 mb-2">
          <label
            htmlFor={`${formId}-artwork`}
            className="block gallery-label text-ink-soft"
          >
            {copy.enquiryForm.artworkLabel}
          </label>
          {effectiveSlugs && effectiveSlugs.length > 0 && (
            <span className="text-xs text-vermilion tabular-nums">
              {copy.enquiryForm.worksReferenced(effectiveSlugs.length)}
            </span>
          )}
        </div>
        <input
          id={`${formId}-artwork`}
          type="text"
          list={`${formId}-artworks-list`}
          placeholder={copy.enquiryForm.artworkPlaceholder}
          className={inputBase}
          {...register('artwork')}
        />
        <datalist id={`${formId}-artworks-list`}>
          {artworks.map((piece) => (
            <option
              key={piece.slug}
              value={piece.title}
              label={`${piece.title} · ${formatDimensionsCm(piece.dimensionsCm)}`}
            />
          ))}
        </datalist>
      </div>

      {/* Message with intent-aware placeholder */}
      <div>
        <label
          htmlFor={`${formId}-message`}
          className="block gallery-label text-ink-soft mb-2"
        >
          {copy.enquiryForm.messageLabel}
        </label>
        <textarea
          id={`${formId}-message`}
          rows={compact ? 3 : 5}
          placeholder={
            copy.enquiryForm.messagePlaceholders[activeType ?? 'Buy an artwork']
          }
          className={cn(inputBase, 'min-h-[112px] resize-y leading-relaxed')}
          {...register('message')}
        />
      </div>

      {/* Consent */}
      <div className="pt-1 border-t border-hairline">
        <label
          htmlFor={`${formId}-consent`}
          className="flex items-start gap-3 cursor-pointer pt-4 pb-1"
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
            {copy.enquiryForm.consentText(siteConfig.name)}{' '}
            <span className="text-vermilion">{copy.common.requiredMark}</span>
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

      {result && result.status === 'error' && (
        <div
          role="alert"
          className="rounded-[2px] border border-vermilion/40 bg-paper-deep p-4 space-y-3"
        >
          <p className="text-sm text-vermilion">{result.message}</p>
          <button
            type="button"
            onClick={() => handleCopy(result.summary)}
            className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-1.5 rounded-[2px] border border-hairline bg-paper text-xs text-ink hover:border-ink transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check
                  className="h-3.5 w-3.5 text-vermilion"
                  aria-hidden="true"
                />
                {copy.enquiryForm.copiedNote}
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                {copy.enquiryForm.copyEnquiryNote}
              </>
            )}
          </button>
        </div>
      )}

      {result && result.status === 'blocked' && (
        <p role="alert" className="text-xs text-vermilion">
          {copy.enquiryForm.blockedMessage}
        </p>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-1">
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full sm:w-auto inline-flex items-center justify-center min-h-[48px] px-8 py-3 rounded-[2px] bg-vermilion text-paper text-sm font-medium tracking-[0.03em] hover:bg-ink active:translate-y-px disabled:opacity-60 transition-[background-color,transform] duration-200 cursor-pointer whitespace-nowrap"
        >
          {isSubmitting
            ? copy.enquiryForm.submitPending
            : copy.enquiryForm.submitIdle}
        </button>

        <p className="text-xs text-ink-soft">
          {copy.enquiryForm.requiredHintPrefix}{' '}
          <span className="text-vermilion">{copy.common.requiredMark}</span>{' '}
          {copy.enquiryForm.requiredHintSuffix}
        </p>
      </div>
    </form>
  );
}
