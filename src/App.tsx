import { useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ALL_BLUEPRINTS, BlueprintMeta } from './engine';
import { GalleryView } from './components/GalleryView';
import { BuilderWorkspace } from './components/BuilderWorkspace';
import { EASE_ATELIER } from './components/motionPrimitives';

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
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F8F3E7] text-[#4B2D36]">
        <AnimatePresence mode="wait" initial={false}>
          {activeBuild ? (
            <motion.div
              key="builder-workspace"
              initial={{ opacity: 0, scale: 0.992 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.994 }}
              transition={EASE_ATELIER}
              className="h-screen w-full overflow-hidden"
            >
              <BuilderWorkspace
                meta={activeBuild}
                initialEnvId={initialEnvId}
                onBack={() => setActiveBuild(null)}
                onNavigateBuild={handleNavigateBuild}
                bookmarked={Boolean(bookmarks[activeBuild.id])}
                onToggleBookmark={() => toggleBookmark(activeBuild.id)}
              />
            </motion.div>
          ) : (
            <motion.div
              key="gallery-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="min-h-screen w-full"
            >
              <GalleryView
                onSelectBuild={handleSelectBuild}
                bookmarks={bookmarks}
                onToggleBookmark={toggleBookmark}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

export default App;
