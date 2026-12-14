import {
  BookOpenText,
  Compass,
  Feather,
  Flame,
  HandsPraying,
  Scales,
  Scroll,
  Sparkle,
  Stack,
} from '@phosphor-icons/react';
import { TrackId } from '../data/tracks';

export function TrackIcon({
  id,
  size = 20,
  className = '',
}: {
  id: TrackId;
  size?: number;
  className?: string;
}) {
  const props = { size, weight: 'duotone' as const, className };
  switch (id) {
    case 'tehilim':
      return <BookOpenText {...props} />;
    case 'mikra':
      return <Stack {...props} />;
    case 'halakha':
      return <Scales {...props} />;
    case 'nach':
      return <Scroll {...props} />;
    case 'mishlei':
      return <Compass {...props} />;
    case 'midot':
      return <Sparkle {...props} />;
    case 'moharan':
      return <Flame {...props} />;
    case 'tefilot':
      return <HandsPraying {...props} />;
    case 'tikkun':
      return <Feather {...props} />;
  }
}
