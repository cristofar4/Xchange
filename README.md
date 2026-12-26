# Xchange

A one-page site for a crypto exchange, and a video edit to go with it. The idea is in the headline: *Swap this coin for that one.* Everything on the page swaps, hangs on a hook, or cracks open to show what glows inside.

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
| Way in | A crack runs across the dark while the page loads, then the dark breaks open. |
| Navbar | A coin hangs on a hook under the bar. It runs along the wire as you scroll, swings with your speed, becomes the coin of the section you are in, and pulls itself up when it would cover a heading. Give it a tug and the page moves. |
| Opening | One long shot. Twelve coin worlds in an arc, then the camera pulls back and they become a ring of screens round one person, then two hands reach out of two doors and swap a coin. The swap form there works. |
| How it works | The phone video beside a slab with four steps. Each step lights up while it happens. Press one to jump to it. |
| Coins | A reel of the twelve coins with prices, what went up and down over 24 hours, 7 or 30 days, and a button for every coin. |
| Limit orders | Name a price by dragging a coin on its hook, then press "Move the market" and watch the price come to it. |
| Characters | Twelve coins, twelve personalities. Tap one to meet it. |
| Safety | Six scam messages in windows. Close them all. |
| Sign-in | Face, finger, PIN. |
| Reasons | Four numbers, a fee slider and a clock that is always open. |
| Uses | Polaroids that turn crypto into a thing at today's price, and three rows of photos. |
| Join | Two hands reach for the sun. The sign-up form is inside it. |

Visitors who ask their device for less motion get still versions. A device without WebGL gets the same page with pictures instead of 3D. Everything works with a keyboard.

## Change things

| To change | Edit |
| --- | --- |
| Name, fee, sign-up address, footer links | `site.config.js` |
| Words | `index.html` |
| Colours and type | the top of `src/style.css` |
| Coins, their colours and their one-line stories | `src/coins.js` |
| Scam messages, polaroids | `src/sections/safe.js`, `src/sections/uses.js` |
| Pictures | `public/art`, `public/cast`, `public/coins`, `public/img`, `public/photos` |
| The phone video | `public/media/how.*`, made by `film/how.html` |

Prices come from Binance's public feed, then Coinbase, then a daily currency file. If none of them answers, the page shows the last saved prices and says which day they are from.

## Before launch

1. **Fee.** The page says 0.1%. Put the real number in `site.config.js`; the words and the slider follow it. The phone video and the film show 0.1% in the picture.
2. **Sign-up.** `signupEndpoint` is empty, so the form tells people sign-ups are not open yet and sends nothing. Give it an address that accepts `{ "email": "..." }`.
3. **Promises.** The page says: twelve coins, any coin into any other, limit orders, the number shown is the number you receive, sign-in with a face, finger or PIN and no password, open all day every day, and that you never ask for a code. Make sure all of it is true of your product.
4. **Law.** Add the licence and risk text your countries ask for. The footer has a general warning only.
5. **Links.** Footer links appear once they have an address in `site.config.js`.
6. **Polaroid prices** are rough guesses in dollars. They are in `src/sections/uses.js`.

## Where the unusual parts are

- `src/nav.js` is the wire, the hook and the coin that hangs from it.
- `src/sections/journey.js` is the opening shot. One number, how far you have scrolled, drives the camera, the cards and the light.
- `src/gl/world.js` is the purple light and the squares it breaks into. `src/gl/lavacoin.js` is the cracked coin with light inside.
- `src/sections/limit.js` is the hooks and the price line.
- `src/lib/crack.js` draws the cracks between sections, and `src/lib/type.js` throws the headings in letter by letter.

`npm run dev` and open `/?nogl` to see the page as a device without 3D does.

The 3D art was made in Blender from the scripts in `art/`.
