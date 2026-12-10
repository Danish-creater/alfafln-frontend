"""Export the teaching engine's built-in content (books, notes, games, quizzes, ALfA House,
spoken lines) to JSON for `php spark content:import`.

    python3 tools/proto/export_content.py http://localhost:5173/proto/engine.html out.json
Needs: pip install playwright && playwright install chromium; the engine page served locally.
"""
import asyncio, json, sys
from playwright.async_api import async_playwright

JS = """() => ({
  version: 1,
  books: BK, en_titles: EN_T, ins: ASSETS.ins, ex: ASSETS.ex, npg: ASSETS.npg, pages: ASSETS.pages,
  house: ASSETS.house, lines: ASSETS.lines, games: GAMES, gmap: GMAP,
  level_quiz: QUIZ, house_quiz: PQ, galvaniser: GP
})"""

async def main(url, out):
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page()
        await pg.goto(url)
        await pg.wait_for_timeout(2000)
        data = await pg.evaluate(JS)
        await b.close()
    with open(out, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
    print(out, {k: (len(v) if hasattr(v, '__len__') else v) for k, v in data.items()})

asyncio.run(main(sys.argv[1], sys.argv[2]))
