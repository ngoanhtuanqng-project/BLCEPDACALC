const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  
  page.on('console', msg => {
    for (let i = 0; i < msg.args().length; ++i)
      console.log(`${msg.type()}: ${msg.text()}`);
  });
  
  page.on('pageerror', err => {
    console.log('Page error: ' + err.toString());
  });
  
  await page.goto('file://E:/CREATION/scratch/blc-tools/epda-demo-app/index.html');
  
  await page.click('#btn-add-item');
  await page.waitForSelector('#modal-add-item:not(.hidden)');
  
  // Fill input
  await page.type('#add-item-category', 'TestCat');
  await page.type('#add-item-desc', 'TestDesc');
  await page.type('#add-item-basis', 'TestBasis');
  
  // Click Add
  await page.click('#btn-confirm-add-item');
  
  // Wait to see if any errors pop up
  await new Promise(r => setTimeout(r, 1000));
  
  await browser.close();
})();
