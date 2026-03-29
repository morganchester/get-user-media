/**
 * camera.js — Drop-in fullscreen camera overlay for web apps.
 *
 * Why this exists:
 *   <input type="file" capture="environment"> is a *hint*, not a command.
 *   Desktop browsers ignore it entirely. Telegram Mini App and many Android
 *   WebViews open the gallery instead of the camera. getUserMedia is the only
 *   reliable way to access the camera from a web page.
 *
 * Usage:
 *   openCamera({ onPhoto: function(file) { ... } })
 *
 * Returns: cleanup function (call it to close the camera programmatically).
 *
 * No dependencies. No build step. ES5-compatible.
 */

// eslint-disable-next-line no-unused-vars
function openCamera(opts) {
  opts = opts || {};

  var onPhoto   = opts.onPhoto   || function() {};
  var onError   = opts.onError   || function() {};
  var onClose   = opts.onClose   || function() {};
  var facingMode = opts.facingMode || 'environment';
  var quality    = opts.quality   != null ? opts.quality : 0.92;
  var mimeType   = opts.mimeType  || 'image/jpeg';

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    onError(new Error('getUserMedia is not supported'));
    return function() {};
  }

  // --- Build DOM ---

  var overlay = document.createElement('div');
  overlay.className = 'camera-overlay';

  var video = document.createElement('video');
  video.setAttribute('autoplay', '');
  video.setAttribute('playsinline', '');
  video.className = 'camera-overlay__video';

  var controls = document.createElement('div');
  controls.className = 'camera-overlay__controls';

  var closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'camera-overlay__close';
  closeBtn.setAttribute('aria-label', 'Close camera');
  closeBtn.innerHTML = '&times;';

  var snapBtn = document.createElement('button');
  snapBtn.type = 'button';
  snapBtn.className = 'camera-overlay__snap';
  snapBtn.setAttribute('aria-label', 'Take photo');

  controls.appendChild(closeBtn);
  controls.appendChild(snapBtn);
  overlay.appendChild(video);
  overlay.appendChild(controls);
  document.body.appendChild(overlay);

  // --- Stream lifecycle ---

  var stream = null;

  function cleanup() {
    if (stream) {
      stream.getTracks().forEach(function(t) { t.stop(); });
      stream = null;
    }
    if (overlay.parentNode) {
      overlay.parentNode.removeChild(overlay);
    }
  }

  navigator.mediaDevices.getUserMedia({
    video: { facingMode: { ideal: facingMode } },
    audio: false
  })
  .then(function(s) {
    stream = s;
    video.srcObject = stream;
  })
  .catch(function(err) {
    cleanup();
    onError(err);
  });

  // --- Controls ---

  closeBtn.addEventListener('click', function() {
    cleanup();
    onClose();
  });

  snapBtn.addEventListener('click', function() {
    var canvas = document.createElement('canvas');
    canvas.width  = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);

    canvas.toBlob(function(blob) {
      cleanup();
      if (blob) {
        var file = new File(
          [blob],
          'photo-' + Date.now() + '.' + mimeType.split('/')[1],
          { type: mimeType }
        );
        onPhoto(file);
      }
    }, mimeType, quality);
  });

  return cleanup;
}
