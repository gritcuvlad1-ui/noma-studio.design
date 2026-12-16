import { useRef, type ReactNode } from 'react';
import { useCardReveal } from '../utils/useCardReveal';
import './FallPhoto.css';

/* Cutie pentru poze/clipuri cu efectul „cade frumos” (vezi FallPhoto.css). `right` = intră din dreapta.  `side` = rotația din colț (cele 2 clipuri „side” de pe /work). */
const FallPhoto = ({ className = '', right = false, side = false, children }: { className?: string; right?: boolean; side?: boolean; children: ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null);
  const { on, fast, up } = useCardReveal(ref);
  return (
    <div ref={ref} className={`${className} fall-box${right ? ' fall-right' : ''}${side ? ' fall-side' : ''}${on ? ' is-in' : ''}${fast ? ' is-fast' : ''}${up ? ' is-up' : ''}`}>
      {children}
    </div>
  );
};

export default FallPhoto;
