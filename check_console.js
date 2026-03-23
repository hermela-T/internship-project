import puppeteer from 'puppeteer';

(async () => {
  const browser = await puppeteer.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', error => console.log('PAGE ERROR:', error.message));
  page.on('response', response => {
    if (!response.ok()) {
      console.log('RESPONSE FAILED:', response.url(), response.status());
    }
  });

  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle0' });
  const html = await page.content();
  console.log('HTML LENGTH:', html.length);
  console.log('HTML PREVIEW:', html.substring(0, 500));
  
  console.log('\n--- HEALTH ENDPOINT ---');
  try {
    const healthResponse = await page.evaluate(async () => {
      const res = await fetch('/api/health');
      return await res.json();
    });
    console.log('HEALTH:', JSON.stringify(healthResponse, null, 2));
  } catch (e) {
    console.log('HEALTH ERROR:', e.message);
  }

  await browser.close();
})();
