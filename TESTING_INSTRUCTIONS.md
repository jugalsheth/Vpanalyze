# Testing Instructions - What Should Happen

## ✅ Expected Behavior

### On Product Pages WITH Nutrition Info

When you visit a product page that shows nutrition facts (calories and protein), you should see:

1. **Badge on Product Image**
   - Small colored pill-shaped badge in top-right corner of product image
   - Colors indicate P-Ratio grade:
     - 🟢 **Green** = Elite (>30%)
     - 🟡 **Yellow** = Good (20-30%)
     - 🟠 **Orange** = Average (10-20%)
     - 🔴 **Red** = Poor (<10%)
     - ⚫ **Gray** = Non-Vegetarian (meat detected)

2. **Tooltip on Hover**
   - Hover over badge to see:
     - P-Ratio percentage
     - Protein grams
     - Calories
     - Grade label
     - "Add to Tracking" button

### On Sales Flyer Pages (Like You're Viewing)

**What WON'T work:**
- Sales flyer pages typically don't show nutrition information
- Extension needs visible calories and protein to calculate P-Ratio
- No badges will appear because there's no nutrition data to analyze

**What WILL work:**
- If you click "View All" and go to individual product pages
- Those pages usually have full nutrition facts
- Badges will appear there

## 🧪 How to Test Properly

### Test 1: Individual Product Page

1. Go to Whole Foods website
2. Search for a product (e.g., "lentils", "chickpeas", "tofu")
3. Click on a product to open its detail page
4. Look for nutrition facts on the page
5. **Expected:** Badge should appear on product image

### Test 2: Check Browser Console

1. Open browser console (F12 or Cmd+Option+I)
2. Go to Console tab
3. Visit a product page
4. Look for `[P-Ratio]` messages:
   - `Found X product elements` = Extension is scanning
   - `No nutrition data found for: Product Name` = No nutrition info on page
   - No messages = Extension might not be running

### Test 3: Context Menu (Works Everywhere)

1. Find any text with nutrition info (e.g., "150 calories, 20g protein")
2. Select the text
3. Right-click → "Analyze Nutrition with P-Ratio"
4. **Expected:** Analysis result appears

### Test 4: Popup Dashboard

1. Click extension icon in Chrome toolbar
2. **Expected:** See dashboard with:
   - Today's Stats
   - Recent Scans (if any)
   - Settings button

## 🔍 Debugging

### Extension Not Working?

1. **Check if extension is loaded:**
   - Go to `chrome://extensions/`
   - Find "P-Ratio" extension
   - Make sure it's enabled (toggle ON)

2. **Check content script:**
   - Open browser console (F12)
   - Look for errors in red
   - Check for `[P-Ratio]` debug messages

3. **Check if page is supported:**
   - Extension works on:
     - Whole Foods product pages
     - Instacart product listings
     - MyFitnessPal food pages
     - Amazon Fresh product pages
   - Does NOT work on:
     - Sales flyer pages (no nutrition data)
     - Home pages
     - Category pages (usually)

4. **Verify nutrition info is visible:**
   - Extension needs to SEE calories and protein on the page
   - If nutrition facts are hidden or not loaded, badges won't appear

## 📝 Current Page You're Viewing

You're on: **Whole Foods Sales Flyer**

**Why badges aren't showing:**
- Sales flyer pages show promotional deals
- They don't display nutrition information
- Extension has nothing to calculate

**To see badges:**
1. Click "View All" on any product
2. Go to the individual product page
3. Look for nutrition facts section
4. Badges should appear there

## 🎯 Quick Test Right Now

Try this:

1. Search Whole Foods for "lentils" or "chickpeas"
2. Click on a product
3. Scroll to find nutrition facts
4. Badge should appear on product image

Or:

1. Go to MyFitnessPal.com
2. Search for a food item
3. Open the food page
4. Badge should appear (MyFitnessPal always shows nutrition)
