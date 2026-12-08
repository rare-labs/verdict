import asyncio,pathlib,sys
from playwright.async_api import async_playwright
H=pathlib.Path('.').resolve();O=H/'stills'
async def scroll_all(pg):
  h=await pg.evaluate('document.body.scrollHeight')
  for y in range(0,h,600): await pg.evaluate(f'window.scrollTo(0,{y})');await pg.wait_for_timeout(220)
  await pg.wait_for_timeout(1500);await pg.evaluate('window.scrollTo(0,0)');await pg.wait_for_timeout(600)
PAGES=[('index.html','20-home'),('sports.html','21-sports-hub'),('music.html','22-music-hub'),('who.html','23-who-said-it'),('who-bock-cote.html','24-claimant-bock-cote'),('q-award-streams.html','25-question-award-streams'),('q-pwhl-girls.html','26-question-pwhl-girls'),('q-streamact.html','27-question-streamact'),('map.html','28-map'),('story-music-awards.html','29-story-music-awards'),('themes.html','30-themes'),('q-families.html','31-question-families'),('search.html?q=bock','32-search-name'),('who-cbc-news.html','33-claimant-cbc'),('cause-pandemic.html','34-cause-pandemic')]
async def main():
  only=sys.argv[1:]
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    ctx=await b.new_context(viewport={'width':1440,'height':900},device_scale_factor=1);pg=await ctx.new_page()
    E=[];pg.on('pageerror',lambda e:E.append(str(e)));pg.on('console',lambda m:E.append(m.text) if m.type=='error' else None)
    for fn,name in PAGES:
      if only and name.split('-')[0] not in only and name not in only: continue
      await pg.goto(f'file://{H}/{fn}');await pg.wait_for_timeout(900);await scroll_all(pg)
      full = name not in('28-map',)
      await pg.screenshot(path=str(O/f'{name}.png'),full_page=True)
      print(name,'ok',E[-3:]);E.clear()
    await b.close()
asyncio.run(main())
