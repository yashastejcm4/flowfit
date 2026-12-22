import asyncio,sys
from playwright.async_api import async_playwright
async def main():
 async with async_playwright() as p:
  b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-proxy-server','--allow-file-access-from-files']);g=await b.new_page(viewport={'width':1400,'height':900},device_scale_factor=2)
  for n in sys.argv[1:]:
   await g.goto(f'file:///home/claude/art/blog/{n}.html',wait_until='domcontentloaded');await g.add_style_tag(content="@font-face{font-family:Sora;src:url(file:///home/claude/flowfit/www/fonts/sora.woff2);font-weight:100 900}@font-face{font-family:Inter;src:url(file:///home/claude/flowfit/www/fonts/inter.woff2);font-weight:100 900}");await g.wait_for_timeout(900);await g.screenshot(path=f'/tmp/shots/b-{n}.png')
asyncio.run(main())
