import { describe, expect, it } from 'vitest';
import { resolvePhotoStrip } from '../../src/lib/photostrip';

const img = { alt: 'Crew', asset: { _id: 'image-abc-800x600-jpg', url: 'https://cdn.sanity.io/x.jpg' } } as never;

describe('resolvePhotoStrip', () => {
  it('renders nothing without items', () => {
    expect(resolvePhotoStrip(null)).toBeNull();
    expect(resolvePhotoStrip([])).toBeNull();
    expect(resolvePhotoStrip([null])).toBeNull();
  });
  it('skips items missing the image or the caption (no empty frames)', () => {
    expect(resolvePhotoStrip([{ caption: 'No image' }, { image: img }, { image: img, caption: '  ' }])).toBeNull();
  });
  it('keeps complete items in order and trims captions', () => {
    const r = resolvePhotoStrip([{ _key: 'a', image: img, caption: ' Weekly lawn care ' }, { image: img }, { _key: 'c', image: img, caption: 'Seasonal cleanup' }]);
    expect(r?.map((i) => [i.key, i.caption])).toEqual([['a', 'Weekly lawn care'], ['c', 'Seasonal cleanup']]);
  });
});
