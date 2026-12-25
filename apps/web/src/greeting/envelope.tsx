import type { GreetingView } from '@sendwish/shared';
import { drawTile, getPalette } from '@sendwish/templates';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { useId, useMemo } from 'react';
import { EarlyButton } from '@/components/early-button';
import { useT } from '@/lib/i18n';

/** A closed letter. One tap opens it. */
export function Envelope({ g, closed, onOpen }: { g: GreetingView; closed: boolean; onOpen: () => void }) {
  const t = useT();
  const p = getPalette(g.design.palette);
  const id = useId().replace(/[^\w]/g, '');
  const seal = useMemo(() => drawTile(g.design.scene, g.design.palette, 200, 200, `e${id}`), [g.design.scene, g.design.palette, id]);
  return (
    <MotionConfig reducedMotion="user"><AnimatePresence initial={false}>
      {closed && (
        <motion.div key="envelope" exit={{ opacity: 0 }} transition={{ duration: 0.45, delay: 0.65 }} className="no-print absolute inset-0 z-10 grid place-items-center overflow-hidden p-6 text-center text-white" style={{ background: `linear-gradient(${p.bg[0]}, ${p.bg[1]})` }}>
          <div className="w-full max-w-sm">
            <p className="mb-7 text-xl">{t('greeting.sentBy', { name: g.senderName })}</p>
            <EarlyButton hash="open" onPress={onOpen} className="group mx-auto block w-full rounded-2xl outline-offset-8 focus-visible:outline-white" aria-label={t('greeting.open')}>
              <span className="relative block aspect-[3/2] [perspective:900px]">
                <span className="absolute inset-0 rounded-xl shadow-2xl" style={{ background: p.paper }} />
                <motion.span exit={{ y: '-46%' }} transition={{ duration: 0.6, delay: 0.28, ease: [0.2, 0.7, 0.2, 1] }} className="absolute inset-x-[7%] top-[8%] bottom-[8%] rounded-lg" style={{ background: `linear-gradient(${p.bg[1]}, ${p.bg[2]})` }} />
                <span className="absolute inset-0 rounded-xl [clip-path:polygon(0_0,50%_56%,100%_0,100%_100%,0_100%)]" style={{ background: `color-mix(in oklab, ${p.paper} 88%, ${p.a})` }} />
                <span className="absolute inset-0 rounded-xl [clip-path:polygon(0_100%,50%_48%,100%_100%)]" style={{ background: `color-mix(in oklab, ${p.paper} 95%, ${p.a})` }} />
                <motion.span exit={{ rotateX: 178 }} transition={{ duration: 0.45, ease: 'easeIn' }} className="absolute inset-x-0 top-0 h-[62%] origin-top [clip-path:polygon(0_0,100%_0,50%_100%)]" style={{ background: `color-mix(in oklab, ${p.paper} 78%, ${p.a})` }} />
                <motion.span exit={{ scale: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="absolute top-[56%] left-1/2 size-[24%] -translate-x-1/2 -translate-y-1/2">
                  <svg viewBox="0 0 200 200" className="size-full rounded-full border-4 shadow-lg transition-transform group-hover:scale-110" style={{ borderColor: p.a }} aria-hidden dangerouslySetInnerHTML={{ __html: seal }} />
                </motion.span>
              </span>
              <span className="mt-8 inline-block rounded-full bg-white px-7 py-3 text-lg font-semibold" style={{ color: '#2a1033' }}>{t('greeting.open')}</span>
            </EarlyButton>
          </div>
        </motion.div>
      )}
    </AnimatePresence></MotionConfig>
  );
}
