// The twelve. `ad` is what each one says on its screen in the ring; `c` is its own light.
export const COINS = {
  btc:  { name: 'Bitcoin',   ad: ['The one', 'everyone knows.'], c: '#ff9a2e' },
  eth:  { name: 'Ether',     ad: ['Money that', 'runs programs.'], c: '#8f7bff' },
  sol:  { name: 'Solana',    ad: ['Blink and', 'it’s sent.'], c: '#19f0b0' },
  bnb:  { name: 'BNB',       ad: ['Five pieces,', 'one diamond.'], c: '#ffc21f' },
  xrp:  { name: 'XRP',       ad: ['Made for', 'moving money.'], c: '#6f9bff' },
  doge: { name: 'Dogecoin',  ad: ['Started as a joke.', 'Left the planet.'], c: '#ffd23d' },
  usdt: { name: 'Tether',    ad: ['A dollar', 'on a string.'], c: '#19d6a0' },
  usdc: { name: 'USD Coin',  ad: ['A dollar', 'in a bubble.'], c: '#4f8bff' },
  ada:  { name: 'Cardano',   ad: ['Did its', 'homework first.'], c: '#5a7bff' },
  avax: { name: 'Avalanche', ad: ['Red hot,', 'snow cold.'], c: '#ff2f56' },
  link: { name: 'Chainlink', ad: ['Holds the', 'chains together.'], c: '#5a7bff' },
  ltc:  { name: 'Litecoin',  ad: ['Lighter', 'since 2011.'], c: '#cfd8ff' },
};
export const IDS = Object.keys(COINS);
