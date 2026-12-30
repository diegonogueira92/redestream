
const { addonBuilder } = require("stremio-addon-sdk");

const builder = new addonBuilder({
  id: "community.redestream",
  version: "1.0.0",
  name: "RedeStream",
  description: "Addon de vídeos de fontes autorizadas",
  resources: ["catalog", "stream"],
  types: ["movie"],
  catalogs: [
    {
      type: "movie",
      id: "redestream",
      name: "RedeStream"
    }
  ],
  idPrefixes: ["redestream:"]
});

builder.defineCatalogHandler(() => ({
  metas: [
    {
      id: "redestream:sintel",
      type: "movie",
      name: "Sintel",
      poster: "https://durian.blender.org/wp-content/uploads/2010/05/sintel_poster.jpg"
    }
  ]
}));

builder.defineStreamHandler(({ id }) => {
  if (id === "redestream:sintel") {
    return {
      streams: [
        {
          title: "Vídeo de demonstração",
          url: "https://download.blender.org/durian/movies/sintel-1024-surround.mp4"
        }
      ]
    };
  }
  return { streams: [] };
});

const addon = builder.getInterface();

const express = require("express");
const app = express();

app.use(addon.getRouter());

const PORT = process.env.PORT || 7000;

app.listen(PORT, () => {
  console.log("RedeStream iniciado na porta " + PORT);
});
