import type { ArtworkStatus } from '@/src/data/artworks';
import type { EnquiryType } from '@/src/lib/enquiry';

/**
 * Centralised UI microcopy for Gallery OIC.
 * Voice: calm, concrete, gallery-grade — short, precise, no exclamation marks,
 * no "Oops", no marketing clichés, and no invented facts.
 */
export const copy = {
  common: {
    skipToMain: 'Skip to main content',
    close: 'Close',
    enquire: 'Enquire',
    whatsapp: 'WhatsApp',
    view: 'View',
    drag: 'Drag',
    tryAgain: 'Try again',
    returnHome: 'Return home',
    browseArtworks: 'Browse artworks',
    viewArtworks: 'View artworks',
    allArtworks: 'All artworks',
    previous: 'Previous',
    next: 'Next',
    copyLink: 'Copy link',
    linkCopied: 'Link copied',
    priceOnRequest: 'Price on request',
    photographPending: 'Photograph to be added',
    requiredMark: '*',
    status: {
      available: 'Available',
      reserved: 'Reserved',
      sold: 'Sold',
    } satisfies Record<ArtworkStatus, string>,
    minRead: (minutes: number) => `${minutes} min read`,
    accessionNumber: (index: number) =>
      `No. ${String(index + 1).padStart(3, '0')}`,
  },

  nav: {
    primaryAriaLabel: 'Primary navigation',
    mobileAriaLabel: 'Mobile navigation',
    mobileDialogAriaLabel: 'Site navigation',
    themesRegionAriaLabel: 'Artwork themes',
    themesHeading: 'Themes in Patachitra',
    featuredFromTheme: 'Featured from theme',
    menu: 'Menu',
    close: 'Close',
    enquire: 'Enquire',
    items: {
      artworks: 'Artworks',
      patachitra: 'Patachitra',
      about: 'About',
      journal: 'Journal',
      contact: 'Contact',
    },
    shortlistBadgeAriaLabel: (count: number) =>
      `Open shortlist (${count} ${count === 1 ? 'work' : 'works'} saved)`,
    mobileWhatsappMessage: (galleryName: string) =>
      `Hello ${galleryName}, I would like to enquire about your Patachitra collection.`,
  },

  intro: {
    skipHint: 'Tap or scroll to enter',
  },

  routeAnnouncer: {
    navigatedTo: (title: string) => `${title}`,
  },

  footer: {
    closingCtaWhatsapp: 'Message on WhatsApp',
    closingCtaContact: 'Enquire',
    exploreHeading: 'Explore',
    enquireHeading: 'Enquire',
    visitHeading: 'Visit',
    directions: 'Directions',
    copyright: (year: number, name: string) => `Copyright © ${year} ${name}.`,
    allRightsReserved: 'All rights reserved.',
    madeByPrefix: 'Made by -',
    enquireLinks: {
      buy: 'Buy an artwork',
      commission: 'Commission a piece',
      gifting: 'Corporate gifting',
      visit: 'Gallery visit',
    },
    socials: {
      instagram: 'Instagram',
      facebook: 'Facebook',
      youtube: 'YouTube',
    },
    whatsappMessage: (galleryName: string) =>
      `Hello ${galleryName}, I would like to enquire about a Patachitra work.`,
  },

  sections: {
    hero: {
      viewArtworks: 'View artworks',
      visitGallery: 'Visit the gallery',
      featuredAriaLabel: (title: string, dimensions: string) =>
        `Featured work: ${title}, ${dimensions}`,
    },
    featuredWorks: {
      eyebrow: 'Selected works',
      allArtworks: 'All artworks',
      carouselAriaLabel: 'Featured artworks',
      swipeHint: 'Swipe across to view selected works',
    },
    categories: {
      eyebrow: 'Themes & epics',
    },
    craftProcess: {
      eyebrow: 'The craft',
      cta: 'The art of Patachitra',
    },
    commissions: {
      eyebrow: 'Commissions & gifting',
      cta: 'Commission a piece',
    },
    latestJournal: {
      eyebrow: 'Journal',
      allEssays: 'All essays',
      readNote: 'Read note',
    },
    visit: {
      eyebrow: 'Visit the gallery',
      addressLabel: 'Address',
      hoursLabel: 'Hours',
      phoneLabel: 'Phone',
      emailLabel: 'Email',
      getDirections: 'Get directions',
      planVisit: 'Plan a gallery visit',
    },
    patachitraUnroll: {
      sectionAriaLabel: 'How a Patachitra is made',
      eyebrow: 'Unrolling the process',
      stageCounter: (activeStage: number, total: number) =>
        `Stage ${String(activeStage).padStart(2, '0')} of ${String(total).padStart(2, '0')} · Scroll to unroll`,
      stageLabel: (index: string) => `Stage ${index}`,
    },
  },

  catalog: {
    eyebrow: 'The collection',
    allThemes: 'All themes',
    filterButton: 'Filter',
    statusLabel: 'Status',
    availabilityLabel: 'Availability',
    sizeLabel: 'Size',
    sortLabel: 'Sort',
    clearFilters: 'Clear filters',
    clearAllFilters: 'Clear all filters',
    resetFilters: 'Reset filters',
    themeFilterAriaLabel: 'Filter by theme',
    availabilityFilterAriaLabel: 'Filter by availability',
    sizeFilterAriaLabel: 'Filter by size',
    sortAriaLabel: 'Sort artworks',
    statusOptions: {
      all: 'All',
      available: 'Available',
      reserved: 'Reserved',
      sold: 'Sold',
    },
    sizeOptions: {
      all: 'All sizes',
      small: 'Small',
      medium: 'Medium',
      large: 'Large',
    },
    sortOptions: {
      featured: 'Featured',
      newest: 'Newest',
    },
    resultSummary: (count: number, categoryName: string | null) =>
      `Showing ${count} ${count === 1 ? 'artwork' : 'artworks'}${
        categoryName ? ` in ${categoryName}` : ''
      }`,
    emptyEyebrow: 'No matching works',
    emptyHeading: 'No works match these filters.',
    emptyBody:
      'Adjust availability or size, or reset filters to view the full collection.',
    cardAriaLabel: (title: string, dimensions: string, priceText: string) =>
      `${title} — ${dimensions}, ${priceText}`,
  },

  artworkDetail: {
    breadcrumbAriaLabel: 'Breadcrumb',
    allArtworks: 'All artworks',
    viewsGroupAriaLabel: 'Artwork views',
    inspectAriaLabel: (title: string) => `Inspect ${title} full screen`,
    viewImageAriaLabel: (index: number, total: number) =>
      `View image ${index} of ${total}`,
    seeInRoom: 'See it in a room',
    inspectFullScreen: 'Inspect full screen',
    enquireAboutPiece: 'Enquire about this piece',
    printArtworkSheet: 'Print artwork sheet',
    appointmentNote: (city: string) => `Viewings by appointment in ${city}.`,
    fields: {
      medium: 'Medium',
      dimensions: 'Dimensions',
      artist: 'Artist',
      year: 'Year',
      price: 'Price',
      status: 'Status',
      story: 'The story',
      notes: 'Notes',
    },
    relatedEyebrow: 'Same theme',
    relatedHeading: (categoryName: string) => `More from ${categoryName}`,
    viewTheme: 'View theme',
    mobileBarAriaLabel: 'Artwork actions',
    whatsappMessage: (title: string, shareUrl: string) =>
      `Hello, I am interested in '${title}' ${shareUrl}`,
  },

  lightbox: {
    dialogAriaLabel: (title: string) => `Full-screen view: ${title}`,
    imageCounter: (current: number, total: number) =>
      `Image ${current} of ${total}`,
    zoomOutAriaLabel: 'Zoom out',
    zoomInAriaLabel: 'Zoom in',
    resetZoomAriaLabel: 'Reset zoom',
    closeAriaLabel: 'Close full-screen view',
    prevImageAriaLabel: 'Previous image',
    nextImageAriaLabel: 'Next image',
    hint: 'Pinch or use + / − to zoom · Double-click for 200% · Esc to close',
  },

  roomViewer: {
    eyebrow: 'True-to-scale wall study',
    closeAriaLabel: 'Close room viewer',
    sliderAriaLabel: (title: string, sceneLabel: string) =>
      `Horizontal position of ${title} on the ${sceneLabel}. Use Left and Right arrow keys to move, or Home to centre.`,
    centredValueText: 'Centred above furniture',
    offsetValueText: (offsetPct: number) => `${offsetPct}% from centre`,
    scaleCaption: (
      dimensionsText: string,
      furnitureWidthCm: number,
      furnitureName: string
    ) => `${dimensionsText} · above ${furnitureWidthCm} cm ${furnitureName}`,
    centredBadge: 'Centred',
    settingLabel: 'Setting',
    settingGroupAriaLabel: 'Room scene',
    wallLabel: 'Wall',
    wallGroupAriaLabel: 'Wall colour',
    wallOptionAriaLabel: (toneLabel: string) => `${toneLabel} wall`,
    centreButton: 'Centre',
    instructions: (dimensionsText: string) =>
      `Drag horizontally or use arrow keys to judge scale. Proportions are calculated from ${dimensionsText}.`,
  },

  shortlist: {
    eyebrow: 'Your shortlist',
    shortlistLabel: 'Shortlist',
    shortlistedLabel: 'Shortlisted',
    saveAriaLabel: (title: string) => `Save ${title} to shortlist`,
    removeAriaLabel: (title: string) => `Remove ${title} from shortlist`,
    closeAriaLabel: 'Close shortlist',
    emptyHeading: 'No saved pieces',
    countHeading: (count: number) =>
      `${count} ${count === 1 ? 'piece' : 'pieces'} saved`,
    emptyBody:
      'Save works while browsing to compare them or enquire about several pieces together.',
    enquireSingle: 'Enquire about this piece',
    enquireMultiple: (count: number) => `Enquire about these ${count} pieces`,
    shareWhatsapp: 'Share shortlist on WhatsApp',
    clearShortlist: 'Clear shortlist',
    shortlistedDimensionsLabel: (count: number) => `${count} shortlisted pieces`,
    whatsappMessage: (galleryName: string, lines: string) =>
      `Hello ${galleryName}, I would like to enquire about these shortlisted Patachitra works:\n${lines}`,
  },

  journal: {
    publicationEyebrow: (count: number) =>
      `Publication · ${count} ${count === 1 ? 'entry' : 'entries'}`,
    categoriesNavAriaLabel: 'Journal categories',
    categoryGroupAriaLabel: 'Filter journal entries by category',
    searchAriaLabel: 'Search journal stories',
    searchPlaceholder: 'Search…',
    clearSearchAriaLabel: 'Clear search',
    viewSwitchAriaLabel: 'Archive layout view',
    viewGrid: 'Grid',
    viewIndex: 'Index',
    noMatchingStories: 'No matching stories',
    showingCount: (visible: number, total: number) =>
      `Showing ${visible} of ${total} ${total === 1 ? 'story' : 'stories'}`,
    resetFilters: 'Reset filters',
    emptyEyebrow: 'No stories found',
    emptyHeading: (term: string) => `No entries match “${term}”.`,
    emptyBody:
      'Try a broader term or reset filters to view the full journal archive.',
    viewAllStories: 'View all stories',
    featuredBadge: 'Featured',
    featuredImageLabel: 'Featured story',
    readStory: 'Read the story',
    archiveAriaLabel: 'Journal archive',
    moreInArchive: (remaining: number) =>
      `${remaining} more ${remaining === 1 ? 'story' : 'stories'} in this archive`,
    loadMore: 'Load more stories',
    breadcrumbAriaLabel: 'Breadcrumb',
    allJournalStories: 'All journal stories',
    byAuthor: 'By',
    inThisStory: 'In this story',
    tocAriaLabel: 'Table of contents',
    inspect: 'Inspect',
    inspectLeadAriaLabel: (alt: string) => `Inspect lead image: ${alt}`,
    inspectImageAriaLabel: (alt: string) => `Inspect image: ${alt}`,
    archivalStudy: 'Archival study',
    plateOne: 'Plate I',
    plateTwo: 'Plate II',
    artworkInFocus: 'Artwork in focus',
    artworkInFocusAriaLabel: (title: string) => `Artwork in focus: ${title}`,
    viewWork: 'View work',
    shareLabel: 'Share',
    shareThisStory: 'Share this story',
    linkCopiedToast: 'Link copied to clipboard.',
    printSourceFooter: (galleryName: string, url: string) =>
      `Published in the ${galleryName} Journal — ${url}`,
    fromTheGalleryEyebrow: 'Related paintings',
    fromTheGalleryHeading: 'From the gallery',
    browseAllArtworks: 'Browse all artworks',
    continueReading: 'Continue reading',
    allStories: 'All stories',
    previousStory: 'Previous story',
    nextStory: 'Next story',
    closingCtaHeading: 'Interested in this theme?',
    closingCtaButton: 'Enquire',
  },

  contact: {
    eyebrowPrefix: 'Contact & Visit',
    browseCollection: 'Browse the collection',
    galleryPlateEyebrow: 'The gallery',
    messageOnWhatsapp: 'Message on WhatsApp',
    getDirections: 'Get directions',
    followHeading: 'Follow',
    locationMapHeading: 'Location map',
    locationMapTitle: (galleryName: string) => `${galleryName} location map`,
    pathwayGroupAriaLabel: 'Choose an enquiry pathway',
    correspondenceEyebrow: 'Correspondence',
    sendAnEnquiry: 'Send an enquiry',
    savedShortlistEyebrow: 'Saved shortlist',
    shortlistReadyHeading: (count: number) =>
      `${count} ${count === 1 ? 'piece' : 'pieces'} ready to reference`,
    shortlistAttached: 'Attached to this enquiry',
    attachShortlist: (count: number) =>
      `Attach ${count === 1 ? 'this piece' : `all ${count} pieces`} to enquiry`,
    correspondenceNoteEyebrow: 'Correspondence note',
    helpfulDetailsHeading: 'Helpful details to include',
    beforeYouWriteEyebrow: 'Before you write',
    whatsappMessage: (galleryName: string) =>
      `Hello ${galleryName}, I would like to enquire about a Patachitra painting.`,
  },

  enquirySheet: {
    eyebrow: 'Gallery enquiry',
    fallbackHeading: 'Enquire about an artwork',
    closeAriaLabel: 'Close enquiry panel',
  },

  enquiryForm: {
    websiteHoneypotLabel: 'Website',
    enquiryTypeLabel: 'Enquiry type',
    purposeLegend: 'Purpose of enquiry',
    nameLabel: 'Your name',
    namePlaceholder: 'Full name',
    contactLegend: 'Provide a phone number or an email address',
    phoneLabel: 'Phone / WhatsApp',
    phonePlaceholder: '+91',
    emailLabel: 'Email',
    emailPlaceholder: 'name@example.com',
    artworkLabel: 'Artwork or theme (optional)',
    artworkPlaceholder: 'Select from the collection or enter a theme',
    worksReferenced: (count: number) =>
      `${count} ${count === 1 ? 'work' : 'works'} referenced`,
    messageLabel: 'Your note',
    consentText: (galleryName: string) =>
      `I agree to be contacted by ${galleryName} regarding this enquiry.`,
    submitIdle: 'Send enquiry',
    submitPending: 'Sending enquiry…',
    requiredHintPrefix: 'Fields marked',
    requiredHintSuffix: 'are required.',
    recordedEyebrow: 'Enquiry recorded',
    recordedHeading: 'Your note has been received.',
    recordedBody: (galleryName: string) =>
      `${galleryName} has recorded your enquiry and will respond using the contact details provided.`,
    referencePrefix: 'Ref.',
    continueOnWhatsapp: 'Continue on WhatsApp',
    copyNote: 'Copy note',
    copied: 'Copied',
    copyEnquiryNote: 'Copy enquiry note',
    copiedNote: 'Copied note',
    sendAnother: 'Send another enquiry',
    blockedMessage:
      'The form could not be submitted. Review the highlighted fields and try again.',
    messagePlaceholders: {
      'Buy an artwork':
        'Ask about availability, framing options, or viewing this painting in person.',
      'Commission a piece':
        'Share the theme or story, approximate wall dimensions, and preferred colour mood.',
      'Corporate gifting':
        'Share approximate quantity, occasion, and preference for framed panels or rolled scrolls.',
      'Visit the gallery':
        'Share preferred dates and any paintings or themes you would like set aside.',
      Other: 'Share your question or project notes.',
    } satisfies Record<EnquiryType, string>,
    validation: {
      nameTooShort: 'Enter your name (at least 2 characters).',
      nameTooLong: 'Name must be under 120 characters.',
      phoneTooLong: 'Phone number is too long.',
      phoneInvalid: 'Enter a valid phone number.',
      emailTooLong: 'Email address is too long.',
      emailInvalid: 'Enter a valid email address.',
      consentRequired:
        'Confirm that we may contact you regarding this enquiry.',
      contactRequiredPhone: 'Enter a phone number or an email address.',
      contactRequiredEmail: 'Enter an email address or a phone number.',
    },
    errors: {
      saveFailed: 'The enquiry could not be saved right now. Please try again.',
      networkFailed:
        'A connection issue prevented the enquiry from being saved. Please try again.',
    },
  },

  loading: {
    collectionAriaLabel: 'Loading collection',
    journalAriaLabel: 'Loading journal entries',
    formAriaLabel: 'Loading enquiry form',
  },

  errors: {
    globalEyebrow: 'Display error',
    globalHeading: 'This page could not be opened.',
    globalBody:
      'An interruption occurred while preparing this view. Try loading it again or return home.',
    journalEyebrow: 'Journal unavailable',
    journalHeading: 'This story could not be opened.',
    journalBody:
      'An interruption occurred while loading the journal. Try again or browse the collection.',
  },

  notFound: {
    eyebrow: 'Page not found · 404',
    heading: 'This page could not be found.',
    body: 'The address may have moved or is not part of this catalogue. Return home or view the Patachitra collection.',
  },
} as const;
