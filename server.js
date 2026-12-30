

const { addonBuilder } = require("stremio-addon-sdk");
const express = require("express");

const PORT = process.env.PORT || 7000;

// MP4 de demonstração. Pode ser substituído por um endereço
// direto de vídeo que você tenha autorização para utilizar.
const VIDEO_URL =
  process.env.DEMO_MP4_URL ||
  "https://download.blender.org/durian/movies/sintel-1024-surround.mp4";

const builder = new addonBuilder({
  id: "community.redestream",
  version: "1.1.0",
  name: "RedeStream",
  description: "Catálogo de filmes e séries com fontes autorizadas.",
  resources: ["catalog", "meta", "stream"],
  types: ["movie", "series"],
  catalogs: [
    {
      type: "movie",
      id: "redestream-filmes",
      name: "RedeStream - Filmes"
    },
    {
      type: "series",
      id: "redestream-series",
      name: "RedeStream - Séries"
    }
  ],
  idPrefixes: ["redestream:"]
});

// Catálogo
builder.defineCatalogHandler(({ type }) => {
  if (type === "movie") {
    return {
      metas: [
        {
          id: "redestream:sintel",
          type: "movie",
          name: "Sintel",
          poster: "https://durian.blender.org/wp-content/uploads/2010/05/sintel_poster.jpg"
        }
      ]
    };
  }

  if (type === "series") {
    return {
      metas: [
        {
          id: "redestream:serie-demo",
          type: "series",
          name: "Série de demonstração",
          description: "Teste de temporadas e episódios.",
          poster: "https://durian.blender.org/wp-content/uploads/2010/05/sintel_poster.jpg"
        }
      ]
    };
  }

  return { metas: [] };
});

// Detalhes da série
builder.defineMetaHandler(({ type, id }) => {
  if (
    type === "series" &&
    id === "redestream:serie-demo"
  ) {
    return {
      meta: {
        id: id,
        type: "series",
        name: "Série de demonstração",
        videos: [
          {
            id: "redestream:serie-demo:1:1",
            title: "Episódio 1",
            season: 1,
            episode: 1
          },
          {
            id: "redestream:serie-demo:1:2",
            title: "Episódio 2",
            season: 1,
            episode: 2
          }
        ]
      }
    };
  }

  return { meta: null };
});

// Reprodução
builder.defineStreamHandler(({ type, id }) => {
  const validMovie =
    type === "movie" &&
    id === "redestream:sintel";

  const validEpisode =
    type === "series" &&
    /^redestream:serie-demo:1:[12]$/.test(id);

  if (validMovie || validEpisode) {
    return {
      streams: [
        {
          title: "RedeStream - MP4",
          url: VIDEO_URL,
          behaviorHints: {
            notWebReady: false
          }
        }
      ]
    };
  }

  return { streams: [] };
});

const app = express();
const addon = builder.getInterface();

app.use(addon.getRouter());

app.get("/", (req, res) => {
  res.send("RedeStream está funcionando!");
});

app.listen(PORT, () => {
  console.log("RedeStream iniciado na porta " + PORT);
});
