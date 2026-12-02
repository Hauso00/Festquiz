# Festquiz (nettversjon)

Partyquiz for venner. Quizmasteren lager quizen og viser storskjermen med QR-kode.
Vennene skanner koden med mobilen og er med, uten app og uten innlogging.

- **admin.html**: lag quizer med bilder og musikk. Alt lagres i nettleseren din (IndexedDB).
  Bruk «Eksporter» for sikkerhetskopi eller for å flytte en quiz til en annen PC.
- **host.html**: storskjermen. Den styrer spillet og snakker direkte med mobilene (WebRTC via PeerJS).
- **index.html**: siden mobilene åpner.

Spørsmålstyper: flervalg (med musikk = gjett artist/låt), rett rekkefølge, gjett årstall, plasser på kart.

Ingen server trengs, bare statisk hosting (f.eks. GitHub Pages). Tilkoblingen bruker PeerJS sin
gratis tjeneste, så storskjermen og mobilene må ha internett. Kartbildene kommer fra CARTO/OpenStreetMap.

Tredjepartskode i `vendor/`: PeerJS (MIT), Leaflet (BSD-2), qrcode-generator (MIT).
