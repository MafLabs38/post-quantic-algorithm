# The unfindable point — post-quantum cryptography in 2D

A playful, interactive page that shows why lattice-based cryptography (the family of **ML-KEM**, FIPS 203, and
**ML-DSA**, FIPS 204) resists quantum computers. Made for fun, in French and English, to be poked at on a phone.

## The four chapters

1. **One lattice, two points of view.** A good basis (short, nearly orthogonal vectors) turns into a bad one (long,
   nearly parallel vectors) through elementary moves. The points never move: it is the same lattice.
2. **The same message, seen by Bob and by Eve.** Two panels show the lattice in each one's own frame: a point is
   drawn at its coordinates in that basis, so both see a square grid, and the change of frame is animated from the
   world. The message (a lattice point) and the ciphertext (the point plus noise) are the same in both; Bob's frame
   keeps the noise a small round cloud, Eve's stretches it into a needle across many cells, so her rounding (Babai)
   lands elsewhere. A Monte Carlo chart shows both success rates against the noise.
3. **Your turn: you are Eve.** Straighten the public basis by hand, or let Lagrange–Gauss reduction do it. Easy in
   2D; the page then gives the order of magnitude for ML-KEM-512/768/1024 (core-SVP estimates of the Kyber
   specification).
4. **The noise clock.** A toy LWE encryption with ML-KEM's modulus `q = 3329`: type a message, watch each bit land
   on the clock. Eve sees uniform noise; Bob removes the mask with the secret and reads the message, until the
   noise is turned up too far.

What 2D does not say is said on the page: chapters 1–3 follow the GGH intuition (good private basis, bad public
basis), whereas ML-KEM rests on Module-LWE (chapter 4). Everything is a toy, with no security whatsoever.

## Stack

- [Vite](https://vite.dev) + TypeScript, no framework, Canvas 2D. About 13 kB of gzipped JavaScript.
- Randomness from the Web Crypto API (`crypto.getRandomValues`).
- Served by Alpine's nginx package, unprivileged (uid 101, port 8080) with a strict
  Content-Security-Policy: no inline script or style, no third-party resource, no request other than `GET`/`HEAD`.

## Develop

```bash
npm ci
npm run dev          # http://localhost:5173
npm run lint && npm run format:check && npm run typecheck && npm run build
```

`SITE_URL` (for example `https://example.org`) at build time makes the link-preview image (`og:image`) absolute,
which chat apps require.

## Run the container

```bash
docker build -t post-quantic-algorithm --build-arg SITE_URL=https://example.org .
docker run --rm -p 8080:8080 \
  --read-only --tmpfs /tmp:rw,noexec,nosuid,size=16m \
  --cap-drop ALL --security-opt no-new-privileges \
  post-quantic-algorithm
```

The image needs nothing writable but `/tmp`. `GET /healthz` answers `ok`.

## CI

`lint` (ESLint with type-checked rules, Prettier, `tsc`, build) and `image` (hadolint, build, Grype scan failing on
a fixed high or critical vulnerability). Pushes to `main` publish `ghcr.io/maflabs38/post-quantic-algorithm`
(`0.1.<run>`, `sha-<commit>`, `latest`); only the `publish` job can write to the registry, and it pushes the very image that was scanned. CodeQL runs on every pull request and weekly.

## License

[MIT](LICENSE)
