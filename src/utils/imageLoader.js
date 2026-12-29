const loadedCache = new Set();
const inflightCache = new Map();

export function preloadImage(src) {
  if (!src || typeof window === "undefined") return Promise.resolve(false);
  if (loadedCache.has(src)) return Promise.resolve(true);
  if (inflightCache.has(src)) return inflightCache.get(src);

  const promise = new Promise((resolve) => {
    const img = new Image();
    img.decoding = "async";

    const done = (ok) => {
      inflightCache.delete(src);
      if (ok) loadedCache.add(src);
      resolve(ok);
    };

    img.onload = () => {
      if (typeof img.decode === "function") {
        img.decode().then(() => done(true)).catch(() => done(true));
      } else {
        done(true);
      }
    };
    img.onerror = () => done(false);
    img.src = src;

    if (img.complete && img.naturalWidth > 0) {
      done(true);
    }
  });

  inflightCache.set(src, promise);
  return promise;
}

export function preloadImages(srcs = []) {
  return Promise.all(srcs.filter(Boolean).map((src) => preloadImage(src)));
}

export function isImageLoaded(src) {
  return Boolean(src && loadedCache.has(src));
}
