# Weekly News — Saturday, 5 December 2026

[![news-image-20261205](https://make.fun/badge/news-image-20261205.svg)](https://make.fun/bounty/news-image-20261205)
[![rank](https://make.fun/badge/news-image-20261205/helloworld-x3/news-image-20261205/rank.svg)](https://make.fun/bounty/news-image-20261205)
[![reward](https://make.fun/badge/news-image-20261205/helloworld-x3/news-image-20261205/reward.svg)](https://make.fun/bounty/news-image-20261205)

An entry for the make.fun bounty [“Sum up 5 December's world news in one image”](https://make.fun/bounty/news-image-20261205) ($100 prize pool). The program writes one image, `entry.png`, that sums up the world's news of Saturday, 5 December 2026.

## The day's stories

**Lead — F-16 down near Hormuz; pilot rescued by drone boat.** A U.S. F-16 went down near the Strait of Hormuz on Friday while flying a mission in the nine-month war with Iran. The pilot ejected and was pulled from the water by an unmanned Saronic Corsair drone boat off Oman's coast. U.S. Central Command says the pilot is in good condition and the cause is under investigation; Iran claimed on Saturday that the jet was shot down by another American F-16, which Washington has not confirmed.

**Also today:**

- **China — Tunnel fire kills 26.** A truck fire trapped vehicles in the Jikeng tunnel in Fujian province; 22 people died at the scene and four more in hospital. The driver was detained.
- **Pakistan — Hostages seized at the Reko Diq mine.** Militants stormed Barrick's copper-gold camp in Balochistan, killing five and taking about 30 hostages, including at least two Australians. The Balochistan Liberation Front claimed responsibility.
- **Indonesia — Papua riots kill 62.** Police say 62 people died and 69 were injured in unrest across Papua, with more than 11,000 residents evacuated.
- **Markets —** U.S. employers cut 6,000 jobs in November; the S&P 500 fell 1.47% and Tokyo's Nikkei 2.7%.

Every fact on the card was checked against the sources listed in [SOURCES.md](SOURCES.md). The main image is a real photograph — a U.S. Air Force F-16 in flight, a file photo from 2008, labelled as such on the card.

## How it is built

The card is laid out in `card.html` (HTML/CSS, Weekly News style: date and REC masthead, real main photo, headline strip, summary box, secondary stories, source line) and rendered to `entry.png` (1024×1024 PNG) with Playwright + Chromium. The photo is stored under `photos/`.

`main.ts` (Node 22, standard library only) is the entrypoint: it runs a pre-flight check — `entry.png` must exist, be a whole PNG or JPEG (a PNG must carry its closing IEND chunk), and sit inside the gate limits of 1 MiB and 1024×1024 pixels — and only then copies it to the output directory.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Running it twice writes byte-identical output.

## License

MIT — see [LICENSE](LICENSE).
