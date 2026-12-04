const NOME_CACHE = "app-pregacao-cache-v1";
const ARQUIVOS_CACHE = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./manifest.json"
];

self.addEventListener("install", (evento) => {
  evento.waitUntil(
    caches.open(NOME_CACHE).then((cache) => cache.addAll(ARQUIVOS_CACHE))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches.keys().then((chaves) =>
      Promise.all(
        chaves
          .filter((chave) => chave !== NOME_CACHE)
          .map((chave) => caches.delete(chave))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (evento) => {
  if (evento.request.method !== "GET") return;

  evento.respondWith(
    caches.match(evento.request).then((respostaCache) => {
      if (respostaCache) return respostaCache;

      return fetch(evento.request)
        .then((respostaRede) => {
          if (
            !respostaRede ||
            respostaRede.status !== 200 ||
            respostaRede.type !== "basic"
          ) {
            return respostaRede;
          }

          const copiaResposta = respostaRede.clone();
          caches.open(NOME_CACHE).then((cache) => {
            cache.put(evento.request, copiaResposta);
          });

          return respostaRede;
        })
        .catch(() => caches.match("./index.html"));
    })
  );
});