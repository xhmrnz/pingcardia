# Pingcardia for the web

Live at **https://projects.xhmrnz.me/pingcardia/**. See how your connection behaves, drawn as a cable of fibres. A quick check in
the browser and a demo of [Pingcardia for Windows](https://github.com/xhmrnz/pingcardia), which also shows where on the
route a problem starts.

- **Your connection:** real measurements from the visitor's browser to the server that hosts the page, once per second.
  Thickness is the delay, a gap is a request that was never answered.
- **Route demo:** made-up data with addresses reserved for documentation or private networks.

A browser cannot send pings or see routers, so the route view is a demo only. The speed test is in the Windows app.

## Run it

Plain files, nothing to build. From this folder:

```
python -m http.server 8792 --bind 127.0.0.1
npm test
```

Every push to `main` that touches this folder tests it and copies it to the `pingcardia` folder of
[xhmrnz/projects](https://github.com/xhmrnz/projects) (`.github/workflows/pages.yml`).

`vendor/three.js` holds only the used parts of three.js 0.188.0, bundled with esbuild. A new `THREE.` name in
`js/scene.js` has to be added to that bundle first.

## Privacy

The page stores no measurements and sends them nowhere. GitHub Pages, the host, sees the visitor's public IP address.
