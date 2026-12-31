
const { addonBuilder } = require("stremio-addon-sdk");
const express = require("express");

const PORT = process.env.PORT || 7000;

// Fontes MP4 autorizadas, associadas aos IDs do IMDb.
// Configurar posteriormente no ambiente do servidor.
let sources = {};

try {
  sources = JSON.parse(process.env.REDESTREAM_SOURCES || "{}");
} catch (error) {
  console.error("Erro ao ler REDESTREAM_SOURCES:", error.message);
}

const builder = new addonBuilder({
  id: "community.redestream",
  version: "1.2.0",
  name: "RedeStream",
  description: "Fontes de vídeo para o catálogo original do Stremio.",
  resources: ["stream"],
  types: ["movie", "series"],
  idPrefixes: ["tt"]
});

builder.defineStreamHandler(({ type, id }) => {
  if (!["movie", "series"].includes(type)) {
    return { streams: [] };
  }

  const videoUrl = sources[id];

  if (!videoUrl) {
    return { streams: [] };
  }

  try {
    const parsedUrl = new URL(videoUrl);

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      return { streams: [] };
    }

    return {
      streams: [{
        name: "RedeStream",
        title: "RedeStream - MP4",
        url: parsedUrl.href,
        behaviorHints: {
          notWebReady: false
        }
      }]
    };
  } catch (error) {
    console.error("URL de vídeo inválida:", id);
    return { streams: [] };
  }
});

const app = express();
const addon = builder.getInterface();

app.use(addon.getRouter());

app.get("/", (req, res) => {
  res.send("RedeStream 1.2.0 está funcionando!");
});

app.listen(PORT, () => {
  console.log("RedeStream iniciado na porta " + PORT);
});
