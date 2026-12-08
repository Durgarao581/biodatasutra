# BiodataSutra: free marriage biodata maker

Live at **https://biodata.rupify.co.in** (a Rupify project).

A static site (plain HTML, CSS and JavaScript, no build step). It runs entirely in the browser: no server, no database, and no uploads.

## What's in it
- 21 designs in 78 colourways (`js/templates.js`): Maharani, Jharokha, Blossom, Emerald Jaali, Kovil Bells, Genda Phool, Pichwai Lotus, Regal Monogram, Mayura, Minimal Gold, Rose Damask, Kalamkari Paisley, Kasavu, Noor, Lily & Lace, Lal Paar, Deco Noir, Ivory Classic, Pearl, Blush Line, Linen. All ornaments are original SVG drawn in code, so they're yours to use and they export sharply
- Headings in English, Telugu, Hindi and Tamil (`js/i18n.js`)
- Live preview with a form, a photo upload (kept in the browser only), an accent colour, a blessing line and a symbol
- Downloads: A4 PDF, a WhatsApp JPG, an editable Word (.doc) file and Print
- Blank Word formats in all 4 languages
- Drafts are saved in the visitor's own browser (localStorage)

## Run locally
```
python3 -m http.server 8000
```
Then open http://localhost:8000

## Deploy on GitHub Pages at biodata.rupify.co.in
The `CNAME` file in this folder already says `biodata.rupify.co.in`.

1. **GitHub:** create a new public repo `Durgarao581/biodatasutra` and push this folder to `main`.
2. **GitHub:** repo → Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)` → Save.
3. **GoDaddy:** My Products → rupify.co.in → DNS → Add new record:
   - Type: `CNAME`
   - Name: `biodata`
   - Value: `durgarao581.github.io`
   - TTL: 1 hour
   Leave the existing `www` and `A` records for Rupify untouched.
4. **GitHub:** back in Settings → Pages, the custom domain should show `biodata.rupify.co.in`. Wait for the DNS check to pass (10 minutes to a few hours), then tick **Enforce HTTPS**.

## Add a new template
Add an object to `window.TEMPLATES` in `js/templates.js`:
- `layout`: `classic`, `side` or `band`
- `hs`: heading style (`flourish`, `ribbon`, `line`, `icon`, `leaf`); `photo`: default frame (`arch`, `oval`, `circle`, `rect`); `nameStyle`: `script` or `serif`
- `v`: colours (`c1` main, `c2` labels, `c3` gold accent, `ink`), fonts (`fh` headings, `fb` body, `fn` name), `pad` (content padding), plus any colours the ornaments use
- `pals`: colourways, each overriding some of `v`
- `deco(v, id)`: returns the SVG decoration layer. Reuse the ornament helpers at the top of the file (fan, mandala, arch, paisley, bloom, genda, bell, diya, lotus, feather, kolam, toran, trellis/jaali patterns)

The gallery, chips and downloads pick it up automatically. Any font you use must also be added to the Google Fonts link in `index.html`.

## Notes
- The PDF/JPG export uses html2canvas 1.4.1 and jsPDF 2.5.1 from cdnjs.
- Word export is HTML saved as `.doc`. Word, Google Docs and WPS open it. Photos aren't embedded there; the file has a "Paste photo here" box instead.

## After editing CSS or JS
Update the `?v=` version tags so visitors get the new files instead of cached ones:
```
python3 - <<'PY'
import hashlib,re
h=lambda p: hashlib.md5(open(p,'rb').read()).hexdigest()[:8]
for page in ['index.html','privacy.html']:
    s=open(page).read()
    for f in ['css/style.css','css/sheet.css','js/i18n.js','js/templates.js','js/app.js']:
        s=re.sub(r'(["\'])'+re.escape(f)+r'(\?v=[0-9a-f]+)?\1', lambda m: m.group(1)+f+'?v='+h(f)+m.group(1), s)
    open(page,'w').write(s)
PY
```
