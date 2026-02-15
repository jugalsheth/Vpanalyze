# Chrome Web Store Deployment Guide

Follow these steps in order.

---

## Step 1: Build and create the zip

```bash
npm run pack
```

This builds the extension and creates `p-ratio-chrome-store.zip` in the project root.  
Upload this file to the Chrome Web Store.

---

## Step 2: Developer account

1. Go to [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole)
2. Sign in with your Google account
3. Pay the one-time $5 registration fee (if you haven’t already)

---

## Step 3: New item

1. Click **New item**
2. Upload `p-ratio-chrome-store.zip`
3. Click **Upload**

---

## Step 4: Store listing

1. Use the copy from **CHROME-STORE-LISTING.md**:
   - Name
   - Short description
   - Detailed description
   - Category: **Productivity** or **Shopping**
   - Primary language: **English**

2. **Store icon** (128×128):  
   Upload `store-assets/store-icon-128.png`

3. **Screenshots** (at least 1, up to 5):  
   Upload, in order:
   - `store-assets/screenshot-1.png`
   - `store-assets/screenshot-2.png`
   - `store-assets/screenshot-3.png`

---

## Step 5: Privacy

1. **Single purpose**: Describe that the extension analyzes protein efficiency on grocery sites.
2. **Privacy policy URL**:  
   - Option A: Host `PRIVACY-POLICY.md` (e.g. GitHub Pages, your site) and use that URL  
   - Option B: Paste the policy text into the privacy practice section if the dashboard allows
3. **Data usage**: Select “This extension does not collect user data.”

---

## Step 6: Submit for review

1. Review all sections
2. Click **Submit for review**
3. Wait 1–3 business days (sometimes longer)

---

## Checklist before submitting

- [ ] `npm run build` succeeds
- [ ] `npm run pack` creates the zip
- [ ] Test by loading the unpacked extension from `dist/`
- [ ] Store icon and screenshots uploaded
- [ ] All listing fields filled
- [ ] Privacy policy added or pasted
- [ ] Data usage set to “Does not collect user data”

---

## After approval

- Your extension will be live at a URL like:  
  `https://chrome.google.com/webstore/detail/[extension-id]`
- Update your README with this link
- For updates: change the version in `manifest.json`, run `npm run pack`, and upload the new zip in the Developer Dashboard
