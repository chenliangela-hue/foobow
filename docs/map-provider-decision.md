# Foobow Map Provider Decision

## Objective

The map is Foobow's primary exploration surface. It must support calm discovery, themed good-deed layers, collective impact visualization, and future moderation around location-sensitive content.

## Provider Shortlist

- OpenStreetMap with MapLibre/Leaflet: no credit-card-gated account for the MVP, strong open ecosystem, styling control, and lower vendor lock-in. Public OSM tiles are acceptable only for light development/prototype use with attribution, caching, and policy compliance.
- Mapbox: best polished mobile SDKs, styled maps, performant clustering, and enterprise support, but account setup may require billing information.
- Google Maps Platform: strongest global POI familiarity and geocoding ecosystem, but visual differentiation and cost control require care.

## Desktop reset decision

Keep the existing visible-tile browser renderer outside mainland China. The region selector can switch to a list of public places with an explicit external Baidu search link. This uses the public place name only, without device location, custom points or private drafts. The chosen region is a browser preference (foobow.region, world or cn). Switching to mainland mode removes visible OSM tiles and suppresses further tile requests. Clearing site storage resets the preference. Never treat UI language as location.

Embedded mainland mapping remains gated by [#135](https://github.com/chenliangela-hue/foobow/issues/135). Verify no-spend authorization, allowed origins, provider attribution, [JSAPI 4.0](https://lbsyun.baidu.com/docs/jsapi/jsapi4/guide/concepts/load), supported [coordinate conversion](https://lbsyun.baidu.com/docs/jsapi/jsapi4/guide/concept/coord), and reachability in mainland China. Keep keys out of the tree. Release only after known points line up. Use the list if the provider fails. Never send private coordinates to an external search URL.

The new markers are approximate public WGS84 reference points for East Lake (existing map preset), [Mo Hill](https://mapcarta.com/zh/W236231355) and [Guiyuan Temple](https://mapcarta.com/W132728732). Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). Respect the [tile usage policy](https://operations.osmfoundation.org/policies/tiles/), no prefetch, bulk downloads or caching overrides. Community tiles are best effort. Reassess usage before increasing traffic.

[Leaflet](https://leafletjs.com/download) is a documented, portable BSD alternative with [stable releases](https://www.npmjs.com/package/leaflet) and [active development](https://github.com/Leaflet/Leaflet/releases). Its stable line is older and introducing a second engine adds dependency review, plugin compatibility and retesting without solving mainland access. Retain the tested local projection for these markers. No new map package, account or billing.

## Foobow Map Layers

- Animal kindness: virtual release, feeding, shelter support.
- Environment: park cleanup, beach cleanup, tree planting, water care.
- Elder care: crossing assistance, seat giving, community support.
- Emotional support: lamps, candles, blessings, encouragement.
- Donations: verified shelters, schools, hospitals, disaster zones.
- Remembrance: flowers, candles, public memorial moments.

## Data Rules

- Map spots are curated or partner-verified before appearing in donation layers.
- Symbolic spots can be broad areas, not precise private addresses.
- Disaster and hospital layers require extra moderation and source review.
- User-created public locations must pass moderation before global visibility.

## UX Requirements

- Category filters must remain one-tap and readable on mobile.
- Clusters should show collective impact without implying moral superiority.
- Donation locations must visually separate real-world verified impact from symbolic virtual deeds.
- Quiet mode should hide ranking overlays and challenge pressure.

## Open Decisions

- Final production tile host if public OSM tiles become too limited for beta/production traffic.
- Whether map tiles are cached for low-connectivity use.
- Whether public user-created spots are available at MVP or held for post-launch.
