'use client';

import React from 'react';
import CreativeStudio from '@/components/studio/CreativeStudio';
import { useSession } from '@/store/sessionContext';

export default function StudioPage() {
  const { activeEvent } = useSession();
  return (
    <CreativeStudio
      event={activeEvent}
      backHref={activeEvent ? `/event/${activeEvent.slug}` : '/booth'}
    />
  );
}
