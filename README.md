# Xchange

A one-page site for a crypto exchange, and a 46-second film to go with it. The idea is in the headline: *This for that.* A line of light runs through everything, and whatever crosses it comes out as something else.

```sh
npm install
npm run dev      # http://localhost:5173
npm run build    # writes dist/
npm run preview  # look at the finished site
```

To put it online, import this repository at vercel.com. Vercel detects Vite, so there is nothing to configure. `dist/` is plain files with relative paths, so any other static host works too.

## What is on the page

| Section | What happens |
| --- | --- |
| Navbar | It is a price chart, and the visitor is the market. Every section is a candle that grows while you read it: read and it climbs, rush and it falls. The lit candle is where you are. Click any candle to go there. |
| Swap | A phone in two hands, inside a ring of light, with seven coins going round it. Every coin that crosses the light comes out as another. |
| How it works | The phone film, four steps on one slab, each step lit while it happens. Click a step to jump to it. |
| Markets | Coins that went up fly over the sea, coins that went down are under it. Switch between 24 hours, 7 and 30 days. |
| Limits | A sloth hangs from the price you name. Drag the price tag. |
| Safety | Someone is behind the glass sending four classic scam messages. Wipe each one to read the truth. |
| Uses | What small amounts of crypto buy, pinned to a board, at live rates. |
| Fees | A magnifying glass over a coin. The fee is cut to scale in the coin, so you have to look for it. |
| Start | The moon crosses the sun as you scroll, and the sign-up form appears in the dark. Below it is the chart the visitor drew by scrolling, to save as a picture. |

Visitors who ask their device for less motion get still versions. A device without WebGL gets the same page with pictures of the coins (`public/img/flat/`) instead of 3D. Everything works with a keyboard.

## Change things

| To change | Edit |
| --- | --- |
| Name, fee, sign-up address, footer links | `site.config.js` |
| Words | `index.html` |
| Colours and type | the top of `src/style.css` |
| Coins | `COINS` in `src/gl/coin.js` |
| Pictures | `public/img/` |
| The phone film | `public/media/how.*`, made by `film/how.html` |

Prices come from Binance's public feed, then Coinbase, then a daily currency file. If none of them answers, the page shows the last saved prices and says which day they are from.

## Before launch

1. **Fee.** The page says 0.1%. Put the real number in `site.config.js`; the words, the cut in the coin and the calculator follow it. The film has 0.1% in the picture.
2. **Sign-up.** `signupEndpoint` is empty, so the form tells people sign-ups are not open yet and sends nothing. Give it an address that accepts `{ "email": "..." }`.
3. **Promises.** The page says: twelve coins, limit orders that cost nothing if they never fill, the number shown is the number you receive, and that you never ask for a code. Make sure all of it is true of your product.
4. **Law.** Add the licence and risk text your countries ask for. The footer has a general warning only.
5. **Links.** Footer links appear once they have an address in `site.config.js`.
6. **Polaroid prices** (lunch, pepper, data, a jumper) are rough guesses in dollars. They are `data-usd` in `index.html`.

## How the unusual parts work

- `src/nav.js` turns reading time and scroll speed into candles. The same numbers draw the chart at the bottom of the page.
- `src/gl/stage.js` draws every section on one WebGL canvas and clips each to its slanted edge.
- `src/gl/coin.js` is one coin shader for all twelve coins. A coin can be two coins at once, split along any line, which is how the swaps work.
- `src/gl/phone.js` relights the photo of the hands from two sides and bends the thumb. `src/gl/appscreen.js` draws the app on its screen.
- `src/gl/sea.js`, `glass.js` and `eclipse.js` are the water, the frosted glass and the sun. The film uses the same three.

## The film

`film/xchange-film.mp4` is 1920 x 1080, 30 frames a second, with sound. It is made from the same coins, phone and light as the page:

- `film/edit.js` is the cut: what comes when. Each scene is a file in `film/shots/`.
- `film/snd/score.py` writes the music and every sound effect from scratch, timed to the same clock.
- `film/shoot.mjs` renders frame by frame, with several exposures per frame for real motion blur.

To render it again: `npm run dev -- --port 5199`, then `bash film/render.sh`. It needs [Playwright](https://playwright.dev), ffmpeg, and Python with numpy, scipy, numba and soundfile.
