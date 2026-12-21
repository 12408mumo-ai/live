import { motion } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import { useMusic } from '../lib/music';

export default function MusicToggle() {
  const { muted, toggle, playing } = useMusic();
  return (
    <motion.button
      type="button"
      onClick={toggle}
      aria-label={muted ? 'Unmute background music' : 'Mute background music'}
      aria-pressed={!muted}
      title={muted ? 'Music off — tap to play' : 'Music on — tap to mute'}
      className="gold-ring-focus fixed right-4 top-4 z-50 flex h-11 w-11 items-center justify-center rounded-full border border-gold/40 bg-ink/75 text-gold-light shadow-goldsm backdrop-blur transition-colors hover:border-gold hover:bg-gold/10 sm:right-6 sm:top-6"
      whileTap={{ scale: 0.92 }}
    >
      {muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
      {!muted && playing ? (
        <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-gold shadow-goldsm" aria-hidden="true" />
      ) : null}
    </motion.button>
  );
}
