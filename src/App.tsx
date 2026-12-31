import { useEffect, useState } from 'react';
import { ALL_BLUEPRINTS, BlueprintMeta } from './engine';
import { GalleryView } from './components/GalleryView';
import { BuilderWorkspace } from './components/BuilderWorkspace';

export function App() {
  const [activeBuild, setActiveBuild] = useState<BlueprintMeta | null>(null);
  const [initialEnvId, setInitialEnvId] = useState<string>('auto');
  const [bookmarks, setBookmarks] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem('cb3d:bookmarks');
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('cb3d:bookmarks', JSON.stringify(bookmarks));
    } catch {
      // ignore storage errors
    }
  }, [bookmarks]);

  const toggleBookmark = (id: string) => {
    setBookmarks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSelectBuild = (meta: BlueprintMeta, envId?: string) => {
    setInitialEnvId(envId || 'auto');
    setActiveBuild(meta);
  };

  const handleNavigateBuild = (dir: -1 | 1) => {
    if (!activeBuild) return;
    const idx = ALL_BLUEPRINTS.findIndex((b) => b.id === activeBuild.id);
    if (idx < 0) return;
    const nextIdx = (idx + dir + ALL_BLUEPRINTS.length) % ALL_BLUEPRINTS.length;
    setInitialEnvId('auto');
    setActiveBuild(ALL_BLUEPRINTS[nextIdx]);
  };

  return (
    <div className="min-h-screen bg-[#F8F3E7] text-[#4B2D36]">
      {activeBuild ? (
        <BuilderWorkspace
          meta={activeBuild}
          initialEnvId={initialEnvId}
          onBack={() => setActiveBuild(null)}
          onNavigateBuild={handleNavigateBuild}
          bookmarked={Boolean(bookmarks[activeBuild.id])}
          onToggleBookmark={() => toggleBookmark(activeBuild.id)}
        />
      ) : (
        <GalleryView
          onSelectBuild={handleSelectBuild}
          bookmarks={bookmarks}
          onToggleBookmark={toggleBookmark}
        />
      )}
    </div>
  );
}

export default App;
