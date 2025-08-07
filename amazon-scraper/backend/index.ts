import express from 'express';
import axios from 'axios';
import { JSDOM } from 'jsdom';

const app = express();
const PORT = 3000;

app.get('/api/scrape', async (req, res) => {
  const keyword = req.query.keyword as string;
  if (!keyword) return res.status(400).json({ error: 'Keyword is required' });

  try {
    const searchUrl = `https://www.amazon.com/s?k=${encodeURIComponent(keyword)}`;
    const response = await axios.get(searchUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    });

    const dom = new JSDOM(response.data);
    const document = dom.window.document;
    const items = document.querySelectorAll('div.s-main-slot > div[data-component-type="s-search-result"]');

    const results = Array.from(items).map((item) => {
      const title = item.querySelector('h2 a span')?.textContent?.trim() || '';
      const rating = item.querySelector('[aria-label*="out of 5 stars"]')?.getAttribute('aria-label') || '';
      const reviews = item.querySelector('[aria-label*="ratings"]')?.textContent?.trim() ||
                      item.querySelector('[aria-label*="reviews"]')?.textContent?.trim() || '';
      const image = item.querySelector('img.s-image')?.getAttribute('src') || '';

      return { title, rating, reviews, image };
    });

    res.json(results);
  } catch (error) {
    res.status(500).json({ error: 'Scraping failed', details: error.message });
  }
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
