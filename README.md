# camera-overlay

Drop-in fullscreen camera for web apps. No dependencies, no build step, ~100 lines.

## Why

`<input type="file" capture="environment">` is a **hint**, not a command:

| Context | What `capture` does |
|---|---|
| Mobile Safari | Opens camera (usually) |
| Mobile Chrome | Opens camera (usually) |
| Telegram Mini App | Opens **gallery**, not camera |
| Desktop browsers | Ignored entirely |
| Android WebView | Depends on the host app |

`getUserMedia` is the only reliable way to access the camera from a web page.

## Usage

Include the CSS and JS:

```html
<link rel="stylesheet" href="camera.css">
<script src="camera.js"></script>
```

Open the camera:

```js
openCamera({
  onPhoto: function(file) {
    // file is a File object (JPEG by default)
    console.log(file.name, file.size);
  },
  onError: function(err) {
    console.error(err.message);
  }
});
```

## API

```js
var cleanup = openCamera(options)
```

### Options

| Option | Type | Default | Description |
|---|---|---|---|
| `onPhoto` | `function(File)` | noop | Called with captured `File` after snap |
| `onError` | `function(Error)` | noop | Called if `getUserMedia` fails or is unsupported |
| `onClose` | `function()` | noop | Called when user closes camera without taking a photo |
| `facingMode` | `string` | `'environment'` | Camera facing mode (`'environment'` = back, `'user'` = front) |
| `quality` | `number` | `0.92` | JPEG quality (0 to 1) |
| `mimeType` | `string` | `'image/jpeg'` | Output format (`'image/jpeg'` or `'image/png'`) |

### Return value

`cleanup()` — call to close the camera programmatically.

## How it works

1. Creates a fullscreen overlay with `<video>` and controls
2. Calls `navigator.mediaDevices.getUserMedia()` to start the camera stream
3. On snap: draws the current frame to a `<canvas>`, converts to `Blob`, wraps in `File`
4. Stops all tracks and removes the overlay

## Styling

Override the CSS classes or copy `camera.css` into your project:

- `.camera-overlay` — fullscreen container (black background, `z-index: 10000`)
- `.camera-overlay__video` — live camera feed
- `.camera-overlay__controls` — bottom bar with buttons
- `.camera-overlay__close` — round close button (x)
- `.camera-overlay__snap` — shutter button (white ring with fill, scales on press)

## Browser support

- Chrome 53+, Firefox 36+, Safari 11+, Edge 12+
- Works in Telegram Mini App (iOS & Android)
- Works in PWA / standalone mode
- **Requires HTTPS** (or `localhost`)

## Demo

Open `index.html` in a browser. On desktop it will use the webcam; on mobile it will use the back camera.

## License

MIT
