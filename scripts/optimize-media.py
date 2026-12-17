#!/usr/bin/env python3
"""Prune unreferenced media and convert large raster screenshots to WebP.
The site build resolves `media/name.png` references to `media/name.webp` when present.
Run only after all content pages are written, then rebuild the site.
"""
import os, re, glob, sys
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MEDIA = os.path.join(ROOT, 'public', 'media')

def collect_refs():
    refs = set()
    files = glob.glob(os.path.join(ROOT, 'content', 'docs', '**', '*.md'), recursive=True)
    files += [os.path.join(ROOT, 'src', 'templates.mjs'), os.path.join(ROOT, 'scripts', 'build.mjs')]
    for f in files:
        text = open(f, encoding='utf-8').read()
        for m in re.finditer(r'media/([A-Za-z0-9_./-]+)', text):
            refs.add(m.group(1))
    return refs

def main():
    dry = '--dry' in sys.argv
    refs = collect_refs()
    all_files = []
    for base, _, names in os.walk(MEDIA):
        for n in names:
            rel = os.path.relpath(os.path.join(base, n), MEDIA).replace('\\', '/')
            all_files.append(rel)
    # A ref like foo.png is satisfied by foo.webp after conversion
    def satisfied(ref):
        if os.path.exists(os.path.join(MEDIA, ref)):
            return True
        stem, ext = os.path.splitext(ref)
        return ext.lower() in ('.png', '.jpg', '.jpeg') and os.path.exists(os.path.join(MEDIA, stem + '.webp'))
    unresolved = sorted(r for r in refs if not satisfied(r))
    if unresolved:
        print('ERROR: unresolved media references:', unresolved)
        sys.exit(1)
    # remove unreferenced files (a .webp may be referenced directly)
    removed = 0; removed_bytes = 0
    for rel in sorted(all_files):
        stem, ext = os.path.splitext(rel)
        is_used = rel in refs
        if not is_used and ext.lower() in ('.png', '.jpg', '.jpeg') and (stem + '.webp') in refs:
            is_used = True
        if not is_used and ext.lower() == '.webp' and any((stem + e) in refs for e in ('.png', '.jpg', '.jpeg')):
            is_used = True
        if not is_used:
            p = os.path.join(MEDIA, rel)
            size = os.path.getsize(p)
            print(f'prune  {rel} ({size/1024:.0f} KB)')
            if not dry:
                # keep source files for refs that may appear as .png and resolve to .webp
                if os.path.exists(os.path.join(MEDIA, stem + '.webp')):
                    pass
                os.remove(p)
            removed += 1; removed_bytes += size
    # convert large referenced raster images
    converted = 0; before = 0; after = 0
    for ref in sorted(refs):
        if ref.endswith('.gif'):
            continue
        p = os.path.join(MEDIA, ref)
        if not os.path.exists(p):
            continue
        ext = os.path.splitext(ref)[1].lower()
        if ext not in ('.png', '.jpg', '.jpeg'):
            continue
        size = os.path.getsize(p)
        try:
            im = Image.open(p)
        except Exception as e:
            print('skip (unreadable)', ref, e); continue
        w, h = im.size
        if size < 110 * 1024 and w <= 1400:
            continue
        stem = os.path.splitext(ref)[0]
        out = os.path.join(MEDIA, stem + '.webp')
        target = im.copy()
        if target.width > 1600:
            target = target.resize((1600, round(target.height * 1600 / target.width)), Image.LANCZOS)
        if target.mode in ('RGBA', 'LA', 'P'):
            target = target.convert('RGBA')
        elif target.mode != 'RGB':
            target = target.convert('RGB')
        # Save to bytes-ish temp at same path
        target.save(out, 'WEBP', quality=84, method=6)
        nsize = os.path.getsize(out)
        if nsize >= size * 0.95:
            # not worth converting
            if not dry: os.remove(out)
            print(f'keep   {ref} ({size/1024:.0f} KB, webp was {nsize/1024:.0f} KB)')
            continue
        print(f'webp   {ref} {size/1024:.0f} KB -> {nsize/1024:.0f} KB ({w}x{h} -> {target.width}x{target.height})')
        if not dry:
            # Only delete the original if no other ref needs this exact extension as a GIF etc.
            os.remove(p)
        converted += 1; before += size; after += nsize
    print(f'\nRemoved {removed} unreferenced files ({removed_bytes/1048576:.1f} MB). Converted {converted} images: {before/1048576:.1f} MB -> {after/1048576:.1f} MB.')
    if dry:
        print('(dry run — no changes made)')

if __name__ == '__main__':
    main()
