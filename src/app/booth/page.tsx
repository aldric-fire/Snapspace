'use client';

import React, { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import PhotoboothExperience from '@/components/booth/PhotoboothExperience';
import { useSession } from '@/store/sessionContext';
import { ThemeId } from '@/types';
import { THEMES } from '@/engines/themes/themes';

function BoothContent() {
  const params = useSearchParams();
  const { applyTheme, applyEventContext } = useSession();

  useEffect(() => {
    applyEventContext(null);
    const themeParam = params.get('theme') as ThemeId | null;
    if (themeParam && THEMES[themeParam]) {
      applyTheme(themeParam);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  return <PhotoboothExperience />;
}

export default function BoothPage() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center text-sm font-mono opacity-60">
          Loading Photobooth Engine...
        </div>
      }
    >
      <BoothContent />
    </React.Suspense>
  );
}
