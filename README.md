# trust.dance

The front door of [trust.dance](https://trust.dance). One page that leads people
to the right place: [Attention](https://attention.trust.dance), the
[Digital Trust Protocol](https://dtp.trust.dance), and later projects.

The page is a step chart, as in an old dance manual. You stand at the top, and
every project is a floor with its own shoes and its own dance. What a project is
and how it works belongs on its own site, not here.

## Run it

Node 22 or newer.

```sh
npm ci
npm run dev      # http://localhost:8120, builds again when a file changes
npm run check    # build, links, contrast, nothing private: what GitHub runs before a deploy
```

`node scripts/check.js --web` also asks the linked sites.

## Add a project

Add one entry to [`src/_data/projects.js`](src/_data/projects.js):

```js
{
  name: 'Name',
  url: 'https://name.trust.dance/',
  who: 'I am the visitor, and this is what I want.',
  what: 'One or two plain sentences.',
  state: 'What is true today.',
  floor: '#5a2a6e',
}
```

That is all it needs. The font, the shoes, the dance, and a link to help are
optional, and explained at the top of the file. The doors fill their rows with
any number of projects. To see the page with more of them, invented ones fill
up the list:

```sh
TRIAL=5 npm run dev
```

A new pair of shoes or a new dance goes in [`lib/steps.js`](lib/steps.js).

When the version of Attention or the state of DTP changes, change `state` in the
same file.

## Other files

| Path | Contents |
| --- | --- |
| `src/_includes/` | The page and its styles, printed into the HTML |
| `src/404.njk` | The page for a wrong address. It has the same doors |
| `public/` | Copied as it is |
| `scripts/make-images.js` | Draws the icon and the social picture |

There are no scripts in the browser, no cookies, and nothing loaded from other
servers. The fonts carry only the letters that are used.

A push to `main` checks, builds, and deploys to GitHub Pages.

## License

MIT. The fonts (Ysabeau Office, Gabarito, STIX Two Text) are under the SIL Open
Font License and come from the `@fontsource-variable` packages.
