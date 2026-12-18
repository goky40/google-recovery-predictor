/* On-device OCR for a screenshot. Nothing leaves the browser: the engine, the
   language data and the image all stay on this device. */
window.GRA_OCR = (function () {
  /* The engine, its WebAssembly core and the Arabic/English models are fetched
     from the library's public CDN on first use. The image itself is still read
     locally: nothing about the screenshot leaves the browser. */
  var LANGS = 'ara+eng';
  var scriptPromise = null, workerPromise = null, worker = null;

  var LABELS = {
    ar: {
      'loading tesseract core': 'بنجهّز محرك القراءة',
      'initializing tesseract': 'بنشغّل المحرك',
      'loading language traineddata': 'بنحمّل بيانات العربي والإنجليزي',
      'initializing api': 'بنجهّز التعرف على الحروف',
      'recognizing text': 'بنقرا الصورة'
    },
    en: {
      'loading tesseract core': 'Loading the OCR engine',
      'initializing tesseract': 'Starting the engine',
      'loading language traineddata': 'Loading Arabic and English data',
      'initializing api': 'Preparing text recognition',
      'recognizing text': 'Reading the image'
    }
  };

  var TESSERACT_CDN = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = function () { resolve(); };
      s.onerror = function () { reject(new Error('تعذر تحميل محرك القراءة')); };
      document.head.appendChild(s);
    });
  }

  function ensureEngine(onProgress, lang) {
    if (worker) return Promise.resolve(worker);
    if (workerPromise) return workerPromise;
    var label = LABELS[lang === 'en' ? 'en' : 'ar'];
    workerPromise = (scriptPromise || (scriptPromise = loadScript(TESSERACT_CDN)))
      .then(function () {
        if (!window.Tesseract) throw new Error('محرك القراءة مش متاح');
        return window.Tesseract.createWorker(LANGS, 1, {
          logger: function (m) {
            if (!onProgress || !m) return;
            onProgress({ status: m.status, progress: m.progress || 0, text: label[m.status] || m.status });
          }
        });
      })
      .then(function (w) { worker = w; return w; })
      .catch(function (e) { workerPromise = null; throw e; });
    return workerPromise;
  }

  function readFile(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('مش قادر أفتح الصورة دي')); };
      img.src = url;
    });
  }

  /* Screenshots arrive at every size. Scale so the long edge is about 2000px,
     then stretch contrast: OCR is much steadier on a clean grayscale page. */
  function prepare(img) {
    var maxSide = 2000, minSide = 900;
    var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
    if (!w || !h) return null;
    var scale = Math.min(1, maxSide / Math.max(w, h));
    if (Math.max(w, h) * scale < minSide) scale = Math.min(3, minSide / Math.max(w, h));
    var cw = Math.max(1, Math.round(w * scale)), ch = Math.max(1, Math.round(h * scale));
    var canvas = document.createElement('canvas');
    canvas.width = cw; canvas.height = ch;
    var ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, cw, ch);
    try {
      var data = ctx.getImageData(0, 0, cw, ch), px = data.data;
      var hist = new Array(256), i;
      for (i = 0; i < 256; i++) hist[i] = 0;
      for (i = 0; i < px.length; i += 4) {
        var g = (px[i] * 0.299 + px[i + 1] * 0.587 + px[i + 2] * 0.114) | 0;
        px[i] = px[i + 1] = px[i + 2] = g;
        hist[g]++;
      }
      var total = px.length / 4, lo = 0, hi = 255, acc = 0;
      var lowCut = total * 0.02, highCut = total * 0.98;
      for (i = 0; i < 256; i++) { acc += hist[i]; if (acc >= lowCut) { lo = i; break; } }
      acc = 0;
      for (i = 255; i >= 0; i--) { acc += hist[i]; if (acc >= total - highCut) { hi = i; break; } }
      if (hi - lo > 24 && (lo > 8 || hi < 247)) {
        var span = hi - lo;
        for (i = 0; i < px.length; i += 4) {
          var v = ((px[i] - lo) * 255 / span);
          v = v < 0 ? 0 : v > 255 ? 255 : v;
          px[i] = px[i + 1] = px[i + 2] = v;
        }
      }
      ctx.putImageData(data, 0, 0);
    } catch (e) { /* a local file cannot taint the canvas, but keep going */ }
    return canvas;
  }

  /* psm 6 reads a screen as one block of text; psm 3 segments lines, which
     sometimes recovers a heading the block pass drops. */
  function recognize(canvas, opts) {
    opts = opts || {};
    var onProgress = opts.onProgress;
    if (onProgress) onProgress({ status: 'loading', progress: 0.02, text: LABELS[opts.lang === 'en' ? 'en' : 'ar']['loading tesseract core'] });
    return ensureEngine(onProgress, opts.lang).then(function (w) {
      return w.setParameters({
        preserve_interword_spaces: '1',
        tessedit_pageseg_mode: opts.psm || '6'
      }).then(function () { return w.recognize(canvas); }).then(function (res) {
        var data = (res && res.data) || {};
        var words = (data.words || []).filter(function (x) { return x && x.text && x.confidence >= 35; });
        var confident = words.length ? words.reduce(function (a, x) { return a + x.confidence; }, 0) / words.length : (data.confidence || 0);
        return { text: String(data.text || ''), confidence: Math.round(confident), words: words.length };
      });
    });
  }

  function open(file) {
    return readFile(file).then(function (img) {
      var canvas = prepare(img);
      if (!canvas) throw new Error('الصورة فاضية');
      return canvas;
    });
  }

  function read(file, opts) {
    return open(file).then(function (canvas) {
      return recognize(canvas, opts).then(function (r) {
        r.canvas = canvas;
        r.width = canvas.width;
        r.height = canvas.height;
        return r;
      });
    });
  }

  function stop() {
    var w = worker;
    worker = null; workerPromise = null;
    return w ? w.terminate() : Promise.resolve();
  }

  return { read: read, recognize: recognize, open: open, prepare: prepare, stop: stop };
})();
