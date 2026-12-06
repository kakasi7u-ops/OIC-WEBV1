'use client';

import { useSearchParams } from 'next/navigation';
import { artworks } from '@/src/data/artworks';
import { mapQueryTypeToEnquiryType } from '@/src/lib/enquiry';
import { EnquiryForm } from '@/src/components/ui/EnquiryForm';

export function ContactFormSection() {
  const searchParams = useSearchParams();
  const rawType = searchParams.get('type');
  const rawArtwork = searchParams.get('artwork');

  const defaultEnquiryType = mapQueryTypeToEnquiryType(rawType);

  let defaultArtwork = '';
  if (rawArtwork) {
    const trimmed = rawArtwork.trim().slice(0, 180);
    const matched = artworks.find((a) => a.slug === trimmed);
    defaultArtwork = matched ? matched.title : trimmed;
  }

  return (
    <EnquiryForm
      key={`${defaultEnquiryType}::${defaultArtwork}`}
      defaultEnquiryType={defaultEnquiryType}
      defaultArtwork={defaultArtwork}
    />
  );
}
