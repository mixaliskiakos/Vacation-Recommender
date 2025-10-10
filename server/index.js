// server/index.js
import express from 'express';
import cors from 'cors';
import generate from './generate.js';

const app = express();
const PORT = process.env.PORT || 3005;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:3000';

app.use(express.json());
app.use(cors({ origin: CLIENT_ORIGIN }));

/* ===================== Helpers ===================== */
const isHttpUrl = (u) => typeof u === 'string' && /^https?:\/\//i.test(u);

async function headOk(url) {
  try {
    const r = await fetch(url, { method: 'HEAD', cache: 'no-store' });
    return r.ok;
  } catch {
    return false;
  }
}

// If a TripAdvisor image fails on media-cdn, try dynamic-media-cdn
function tryTripAdvisorSwap(url) {
  if (!url || !/tripadvisor\.com/i.test(url)) return url;
  return url.replace('media-cdn.tripadvisor.com', 'dynamic-media-cdn.tripadvisor.com');
}

function bookingSearchUrl(hotelName, placeName) {
  const q = encodeURIComponent(`${hotelName} ${placeName}`);
  return `https://www.booking.com/searchresults.html?ss=${q}`;
}

// Public, hotlink-friendly fallback
function unsplashFallback(hotelName, placeName) {
  const q = encodeURIComponent(`${hotelName} ${placeName} hotel`);
  return `https://source.unsplash.com/600x400/?${q}`;
}

/* ===================== Routes ===================== */

// Health
app.get('/', (_req, res) => {
  res.send('API is up ✅');
});

// Image proxy to bypass hotlink/Referer issues
app.get('/img-proxy', async (req, res) => {
  // Build absolute URL from Express req
  const parsed = new URL(req.originalUrl, `http://localhost:${PORT}`);
  const url = parsed.searchParams.get('url');
  if (!url) return res.status(400).send('Missing url');

  try {
    const r = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        'Accept': 'image/*',
        'Referer': '' // clear referer to avoid 401s
      },
      cache: 'no-store'
    });
    if (!r.ok) return res.status(r.status).end();

    res.set('Content-Type', r.headers.get('content-type') || 'image/jpeg');
    const buf = Buffer.from(await r.arrayBuffer());
    res.send(buf);
  } catch (e) {
    console.error('Proxy error:', e);
    res.status(500).send('Proxy error');
  }
});

// Main API
app.post('/api/generate', async (req, res) => {
  try {
    const formData = req.body;

    // Call OpenAI helper (may return stringified JSON or an object)
    const raw = await generate(formData);
    const result = typeof raw === 'string' ? JSON.parse(raw) : raw;

    const placeName = result?.place?.name || '';

    // Sanitize hotels: verify links, repair TripAdvisor images, fallback, and proxy
    const hotels = await Promise.all(
      (result?.hotels || []).map(async (h) => {
        let image_url = isHttpUrl(h.image_url) ? h.image_url.trim() : '';
        let booking_url = isHttpUrl(h.booking_url) ? h.booking_url.trim() : '';

        // 1) Validate original image
        let ok = image_url && (await headOk(image_url));

        // 2) If TripAdvisor fails, try the alternate CDN
        if (!ok && /tripadvisor\.com/i.test(image_url)) {
          const swapped = tryTripAdvisorSwap(image_url);
          if (swapped !== image_url && (await headOk(swapped))) {
            image_url = swapped;
            ok = true;
          }
        }

        // 3) Final fallback to Unsplash if still not ok
        if (!ok) {
          image_url = unsplashFallback(h.name || 'hotel', placeName);
        }

        // Validate booking link; fallback to Booking search that always works
        if (!booking_url || !(await headOk(booking_url))) {
          booking_url = bookingSearchUrl(h.name || '', placeName);
        }

        // Always proxy images to prevent 401/403 hotlink blocks
        const proxiedImage = `http://localhost:${PORT}/img-proxy?url=${encodeURIComponent(image_url)}`;

        return {
          name: h.name,
          image_url: proxiedImage,
          booking_url
        };
      })
    );

    res.json({ result: { ...result, hotels } });
  } catch (error) {
    console.error('❌ /api/generate error:', error);
    res.status(500).json({ error: error.message || 'Failed to generate' });
  }
});

/* ===================== Start ===================== */
app.listen(PORT, () => {
  console.log(`✅ Server is listening on http://localhost:${PORT}`);
  console.log(`   CORS origin: ${CLIENT_ORIGIN}`);
});
