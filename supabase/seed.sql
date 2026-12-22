-- The Hytale Server List — seed content.
-- Applied automatically by `supabase db reset` (local development) and can be
-- pushed to a fresh hosted project after the migration has run.
--
-- Seeded administrator:
--   email:    admin@hytaleserverlist.gg
--   password: Admin123!
-- Change this password immediately on any public deployment.

-- ---------------------------------------------------------------------------
-- Administrator account (auth.users + auth.identities -> profile trigger)
-- ---------------------------------------------------------------------------

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, email_change, email_change_token_new, recovery_token
)
values (
  '00000000-0000-0000-0000-000000000000',
  'a0000000-0000-4000-8000-000000000001',
  'authenticated',
  'authenticated',
  'admin@hytaleserverlist.gg',
  extensions.crypt('Admin123!', extensions.gen_salt('bf')),
  now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"username":"admin","display_name":"Hytale List Admin"}'::jsonb,
  now(), now(), '', '', '', ''
)
on conflict (id) do nothing;

insert into auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
values (
  'a0000000-0000-4000-8000-000000000001',
  'a0000000-0000-4000-8000-000000000001',
  '{"sub":"a0000000-0000-4000-8000-000000000001","email":"admin@hytaleserverlist.gg","email_verified":true,"phone_verified":false}'::jsonb,
  'email', now(), now(), now()
)
on conflict (provider_id, provider) do nothing;

update public.profiles
set role = 'admin',
    display_name = 'Hytale List Admin',
    bio = 'Keeper of the list. Curating the best multiplayer worlds in Orbis.'
where id = 'a0000000-0000-4000-8000-000000000001';

-- ---------------------------------------------------------------------------
-- Servers
-- ---------------------------------------------------------------------------

insert into public.servers (
  server_number, slug, name, ip, port, tagline, description, banner_url, icon_url,
  country_code, country_name, version, tags, status, players_online, max_players,
  uptime, website_url, discord_url, youtube_url, twitter_url, video_url,
  featured, sponsored, published, owner_id, view_count, join_count,
  last_ping_at, created_at, updated_at
)
values
(
  1,
  'histatu-network', 'Histatu Network', 'play.histatu.net', 5520,
  $t$Hytale's #1 server — Survival, Skyblock & Landclaim, in-house RPG progression, custom co-op raid bosses, and a free 24/7 dungeon world. No pay-to-win, ever.$t$,
  $d$## Earn your power. Slay the unbeatable.

Histatu Network is built for players who want a living world with deep progression and a community that actually shapes it. Three connected experiences share one account: **competitive Survival**, **Skyblock**, and peaceful **Landclaim** for builders.

### What makes Histatu different
- **Custom co-op raid bosses** — multi-phase, server-wide encounters designed in-house.
- **Histatu Skills** — six elements, runes, artifacts, set bonuses and ten saved loadouts.
- **The 24/7 Dungeon World** — nine hand-built regions, zero random spawns, free entry.
- **No paywall, ever** — every rank can be earned through gameplay.

### Three worlds, one network
1. **Survival** — competitive open-world with raiding, bounties and a player-driven economy.
2. **Skyblock** — island progression, custom generators and dungeons.
3. **Landclaim** — protected, expandable claims, mounts, titles and player shops.

Connect at `play.histatu.net` and say hello in Discord. Weekly patches are driven by community bug reports and feedback.$d$,
  '/servers/banners/histatu-network.svg', '/servers/icons/histatu.webp',
  'US', 'United States', '0.8.3',
  array['survival','skyblock','smp','pvp','pve','mmorpg','minigames','modded','economy','raids'],
  'online', 32, 7000, 99.98,
  'https://www.histatu.net', 'https://discord.gg/histatu', 'https://www.youtube.com/@Histatu', 'https://x.com/histatunetwork', null,
  true, false, true, 'a0000000-0000-4000-8000-000000000001', 155784, 4360,
  now() - interval '3 minutes', now() - interval '288 days', now() - interval '2 hours'
),
(
  2,
  'endless-leveling', 'Endless Leveling', 'play.endlessleveling.net', 1025,
  $t$MMORPG, Towny, kingdoms, raids, dungeon crawling and wars — home of Endless Leveling, Scuffed Series and a chapter-one world ready for you.$t$,
  $d$## Kingdoms, raids and dungeon crawling

Endless Leveling blends classic **MMORPG progression** with **Towny** politics. Claim land, grow a kingdom, forge alliances and take your party into instanced dungeon crawls.

### Core features
- **Kingdoms & wars** — build a capital, recruit citizens and fight for territory.
- **Raids & dungeons** — tuned encounters for solo adventurers and full parties.
- **Player economy** — shops, auctions and professions that reward specialisation.
- **Chapter 1 ready** — a fresh start designed for new and returning players.

Whether you want to run a quiet town or march an army across the map, there is a place for you here. Join the Discord to find a guild before you log in.$d$,
  '/servers/banners/endless-leveling.svg', '/servers/icons/endless-leveling.webp',
  'GB', 'United Kingdom', '0.8.3',
  array['mmorpg','factions','towny','survival','pvp','pve','adventure','raids','economy'],
  'online', 31, 1000, 99.91,
  'https://endlessleveling.net', 'https://discord.gg/endlessleveling', null, null, null,
  true, false, true, 'a0000000-0000-4000-8000-000000000001', 84310, 2140,
  now() - interval '4 minutes', now() - interval '240 days', now() - interval '5 hours'
),
(
  3,
  'froschteich', 'Froschteich', 'play.froschteich.de', 5520,
  $t$RPG-Server mit Farm- & Bauwelt, Rassen & Klassen, Dungeons & Raids, eigener Markthalle, Story-Quests & aktiver Community.$t$,
  $d$## Ein Froschteich voller Abenteuer

Froschteich ist ein deutschsprachiger **RPG-Server** mit Farm- und Bauwelt. Wähle eine Rasse und Klasse, folge der Story und kämpfe dich durch Dungeons und Raids.

### Features
- **Rassen & Klassen** mit eigenen Fähigkeiten
- **Dungeons & Raids** für Gruppen
- **Eigene Markthalle** und Spielerwirtschaft
- **Story-Quests** und regelmäßige Events
- **Farm- & Bauwelt** mit Schutz für eure Projekte

Eine freundliche Community erwartet dich. Schau im Discord vorbei und finde eine Gruppe für dein nächstes Abenteuer.$d$,
  '/servers/banners/froschteich.svg', '/servers/icons/froschteich.webp',
  'DE', 'Germany', '0.8.3',
  array['mmorpg','modded','factions','survival','pvp','pve','roleplay','quests','economy'],
  'online', 14, 100, 99.4,
  'https://froschteich.de', 'https://discord.gg/froschteich', null, null, null,
  true, false, true, 'a0000000-0000-4000-8000-000000000001', 38120, 980,
  now() - interval '4 minutes', now() - interval '190 days', now() - interval '1 day'
),
(
  4,
  'hyheroes', 'HyHeroes', 'play.hyheroes.net', 5520,
  $t$Survival SMP · RPG · dungeons · custom housing. An international server with event-driven PvP, city apartments and a living wilderness.$t$,
  $d$## Be the hero of your own story

HyHeroes is an international **Survival SMP** with RPG progression, custom housing and event-driven PvP. Buy an apartment in the city or tame the wilderness — every path is viable.

### Highlights
- **Custom housing** — decorate apartments and guild halls.
- **Dungeons & bosses** — loot with friends or prove yourself solo.
- **Event-driven PvP** — opt into battles or stay focused on building.
- **Skills & professions** — shape a build that matches your playstyle.

The community spans Europe and North America, so there is almost always someone online. Join the Discord to get whitelisted and find a party.$d$,
  '/servers/banners/hyheroes.svg', '/servers/icons/hyheroes.webp',
  'HU', 'Hungary', '0.8.3',
  array['adventure','mmorpg','pvp','pve','survival','roleplay','economy'],
  'online', 32, 100, 99.82,
  'https://hyheroes.net', 'https://discord.gg/hyheroes', null, null, null,
  true, false, true, 'a0000000-0000-4000-8000-000000000001', 29400, 760,
  now() - interval '5 minutes', now() - interval '150 days', now() - interval '7 hours'
),
(
  5,
  'hylterium', 'Hylterium', 'play.hylterium.com', 5520,
  $t$The Hytale MMORPG experience — a living world where every action shapes your destiny, with controlled progression and challenging PvE.$t$,
  $d$## One world, two dimensions

Hylterium is a long-form **MMORPG** built around player choice. Ascend to level 100, specialise across sixteen paths and take on multi-phase dungeon bosses.

### The Hylterium experience
- **Kingdom & Resource dimensions** — build in safety, gather and fight in the wild.
- **Strategic progression** — attributes, gear sets, runes and specialisations.
- **Dungeons & world bosses** — mechanics-first encounters with performance rewards.
- **Player-driven economy** — markets, secure territories and trade.

Whether you enjoy building a city, optimising a farming route or mastering a boss, Hylterium has a system for you. Bring friends — or make new ones.$d$,
  '/servers/banners/hylterium.svg', '/servers/icons/hylterium.webp',
  'GB', 'United Kingdom', '0.8.3',
  array['adventure','survival','smp','mmorpg','pve','pvp','economy','sandbox','raids'],
  'online', 18, 800, 99.95,
  'https://hylterium.com', 'https://discord.gg/hylterium', null, null, null,
  true, false, true, 'a0000000-0000-4000-8000-000000000001', 61250, 1580,
  now() - interval '5 minutes', now() - interval '210 days', now() - interval '12 hours'
),
(
  6,
  'nonsolus', 'NonSolus', 'non-solus.de', 5520,
  $t$Erlebt eine handgeschriebene RPG-Questreihe mit eigenen NPCs, entscheidet als Gemeinschaft mit, wie sich unsere Welt entwickelt, und baut gemeinsam an eurer neuen Heimat.$t$,
  $d$## Nicht alleine. Gemeinsam.

NonSolus ist ein deutschsprachiger, familienfreundlicher **RPG-Server** mit Fokus auf Community, Story und gemeinsames Bauen.

### Was euch erwartet
- **Handgeschriebene Questreihe** mit eigenen NPCs und Dialogen
- **Gemeinschaftliche Entscheidungen**, die die Welt dauerhaft verändern
- **Dungeons & Events** in entspannter Atmosphäre
- **Wirtschaft & Berufe** für alle, die gern planen und handeln

Kein Zeitdruck, kein Gift im Chat — nur eine Geschichte, die ihr zusammen schreibt. Verbindet euch mit `non-solus.de:5520` und werdet Teil von etwas Bleibendem.$d$,
  '/servers/banners/nonsolus.svg', null,
  'DE', 'Germany', '0.8.3',
  array['adventure','mmorpg','chill','economy','modded','pve','roleplay','survival','quests'],
  'online', 5, 100, 99.6,
  'https://non-solus.de', 'https://discord.gg/nonsolus', null, null, null,
  false, false, true, 'a0000000-0000-4000-8000-000000000001', 14800, 430,
  now() - interval '6 minutes', now() - interval '170 days', now() - interval '18 hours'
),
(
  7,
  'dogecraft', 'Dogecraft', 'hy.dogecraft.net', null,
  $t$A chill, no-toxicity survival server with jobs, land claims, player shops, custom items and long-term world progression.$t$,
  $d$## A stable home for long-term players

Dogecraft is a community-first **Survival** server with zero tolerance for toxicity. If you want a place to build, trade and progress without resets or griefing, you will fit right in.

### Why players stay
- **No-toxicity environment** enforced by active staff
- **Land claims & player shops** to protect and grow your base
- **Jobs, custom items, cosmetics and furniture**
- **Dungeons, extreme fishing and regular events**
- **Established world** with room for newcomers

The server runs on a stable, long-term map. Join Discord, pick a town and start your next big build.$d$,
  '/servers/banners/dogecraft.svg', null,
  'US', 'United States', '0.8.3',
  array['survival','pve','towny','pvp','adventure','chill','economy'],
  'online', 0, 100, 99.72,
  'https://dogecraft.net', 'https://discord.gg/dogecraft', null, null, null,
  false, false, true, 'a0000000-0000-4000-8000-000000000001', 47600, 1120,
  now() - interval '7 minutes', now() - interval '320 days', now() - interval '2 days'
),
(
  8,
  'asteren', 'ASTEREN', 'play.asteren.fr', 5520,
  $t$Serveur MMORPG médiéval-fantastique : donjons, métiers, statistiques, guildes, world bosses et mods maison. L'ombre de la Corruption approche.$t$,
  $d$## L'ombre de la Corruption

Asteren est un **MMORPG médiéval-fantastique** francophone. L'humanité a trouvé refuge sur des îles flottantes au-dessus du chaos, protégée par une énergie bleutée.

### Ce qui vous attend
- **Donjons variés** avec des mécaniques originales
- **Métiers & statistiques** pour construire votre personnage
- **Guildes & world bosses** à affronter en groupe
- **Mods maison** et grands projets de monde

Rejoignez l'ordre d'Hypérion et écrivez la suite de l'histoire avec la communauté.$d$,
  '/servers/banners/asteren.svg', null,
  'FR', 'France', '0.8.3',
  array['adventure','mmorpg','pve','pvp','roleplay','quests','economy'],
  'offline', 0, 150, 96.4,
  'https://asteren.fr', 'https://discord.gg/asteren', null, null, null,
  false, false, true, 'a0000000-0000-4000-8000-000000000001', 11200, 310,
  now() - interval '22 minutes', now() - interval '120 days', now() - interval '3 days'
),
(
  9,
  'hytari', 'HyTari', 'play.hytari.eu', 5520,
  $t$Survival RPG with dungeons, progression, economy, skills, claims, parties, trading and many custom systems in a connected world.$t$,
  $d$## Explore. Progress. Build. Trade. Fight.

HyTari is a **Survival RPG** built to offer more than traditional survival. Develop skills, upgrade gear and shape your own playstyle across a connected network of worlds.

### Systems worth mastering
- **Skills & gear progression** — take on dungeons, minibosses and world content
- **Claims & personal warps** — protect your home and share shops or farms
- **Player economy** — marketplace, auctions and NPC traders
- **Parties** — shared XP, no friendly fire and party tracking
- **Fishing & side systems** — progression for every pace of play

Hop between the main Survival world and dedicated dungeon servers without leaving the network. Start at `play.hytari.eu` and make the world yours.$d$,
  '/servers/banners/hytari.svg', '/servers/icons/hytari.webp',
  'FI', 'Finland', '0.8.3',
  array['survival','adventure','modded','roleplay','mmorpg','co-op','economy','pve','quests'],
  'online', 6, 256, 99.87,
  'https://hytari.eu', 'https://discord.gg/hytari', null, null, null,
  true, false, true, 'a0000000-0000-4000-8000-000000000001', 26700, 640,
  now() - interval '4 minutes', now() - interval '140 days', now() - interval '9 hours'
),
(
  10,
  'fruit-servers', 'Fruit Servers', 'play.fruitservers.net', 5520,
  $t$Come join us at the Fruit Bowl! An Australian-based Hytale server with dungeons, MMO skills, crates, an auction house and a community that feels like home.$t$,
  $d$## Welcome to the Fruit Bowl

Fruit Servers is an Australian community server built around a simple idea: everyone should feel like they belong from the first login.

### What we offer
- **Dungeons** for solo and group play
- **MMO skills** with a wide range of progression paths
- **Crates, rewards and custom enchantments**
- **Auction house & player economy**
- **An active staff team** that listens

Whether you are in Australia or halfway around the world, the doors are open. Bring a friend and make yourself at home.$d$,
  null, null,
  'AU', 'Australia', '0.8.3',
  array['survival','adventure','pve','smp','economy','chill'],
  'online', 0, 100, 99.5,
  'https://fruitservers.net', 'https://discord.gg/fruitservers', null, null, null,
  false, false, true, 'a0000000-0000-4000-8000-000000000001', 13100, 390,
  now() - interval '9 minutes', now() - interval '100 days', now() - interval '4 days'
),
(
  11,
  '6b6t', '6b6t', 'hytale.6b6t.org', null,
  $t$The first anarchy server to launch in Hytale. No rules, no resets — everything is allowed. Do not join if you are not ready for traps, betrayals and the unexpected.$t$,
  $d$## No rules. No resets. Everything is allowed.

6b6t Hytale is an **Anarchy** server operated by the team behind the long-running 6b6t network. It launched within minutes of Hytale's release and has kept the same map ever since.

### What to expect
- **True anarchy** — no moderators, no land claims, no safe zones
- **A persistent launch-day map** — history is written by players
- **A large, active player base** with daily skirmishes
- **Vanilla mechanics** with no pay-to-win advantages

Trust no one. Build hidden. Join at `hytale.6b6t.org` if you are ready for the real thing.$d$,
  '/servers/banners/6b6t.svg', null,
  'US', 'United States', '0.8.3',
  array['anarchy','smp','survival','vanilla','pvp'],
  'online', 5, 200, 99.86,
  'https://6b6t.org', 'https://discord.gg/6b6t', null, null, null,
  false, false, true, 'a0000000-0000-4000-8000-000000000001', 52400, 1850,
  now() - interval '4 minutes', now() - interval '310 days', now() - interval '6 days'
),
(
  12,
  'hytalion-haven', 'Hytalion Haven', 'play.hytalionhaven.com', 5520,
  $t$A vanilla+ Hytale RPG server with hand-crafted quests, economy, land claims, PvE & PvP, and a friendly community. Your adventure starts here.$t$,
  $d$## Your adventure starts here

Hytalion Haven is a **Vanilla+ RPG** server for players who love exploration, quests and building a lasting home. Help shape the world as it grows.

### Features
- **Hand-crafted quests** with lore, rewards and glory
- **RPG progression** through skills and character growth
- **Player economy** with shops and trading
- **Land claims** to protect your builds
- **Optional PvP** for those who want to test their skills

The community is welcoming to builders, adventurers and everyone in between. Claim land, grow rich, or prove yourself in battle — the Haven has a path for you.$d$,
  '/servers/banners/hytalion-haven.svg', '/servers/icons/hytalion-haven.webp',
  'US', 'United States', '0.8.3',
  array['adventure','mmorpg','pve','pvp','survival','roleplay','economy','chill','quests'],
  'online', 2, 100, 99.62,
  'https://hytalionhaven.com', 'https://discord.gg/hytalionhaven', null, null, null,
  false, false, true, 'a0000000-0000-4000-8000-000000000001', 11900, 350,
  now() - interval '6 minutes', now() - interval '110 days', now() - interval '16 hours'
),
(
  13,
  'wichtlas-bauwagen', 'Wichtlas Bauwagen', 'play.wichtlas.de', 5520,
  $t$Gemütliches Freebuild mit eigenem Grundstück, getrennten Bau- und Farmwelten, eigenen Spielmechaniken und einer aufgeschlossenen Community.$t$,
  $d$## Dein Bauwagen im Wald

Wichtlas Bauwagen ist ein deutscher **Freebuild- und Modded-Server** für alle, die entspannt bauen, farmen und eigene Ideen verwirklichen möchten.

### Auf einen Blick
- **Eigenes Grundstück** in einer gemütlichen Freebuild-Welt
- **Getrennte Bau- und Farmwelten**
- **Eigene Spielmechaniken, Events und besondere Items**
- **Wiki & Server-Geschichte** auf der Website
- **Freundliche Community** ohne Leistungsdruck

Alle Eigenkreationen stammen aus der Community. Schau vorbei und gestalte dein eigenes Stück Wichtelwald.$d$,
  '/servers/banners/wichtlas-bauwagen.svg', null,
  'DE', 'Germany', '0.8.3',
  array['adventure','modded','survival','creative','chill'],
  'online', 3, 50, 99.35,
  'https://wichtlas.de', 'https://discord.gg/wichtlas', null, null, null,
  false, false, true, 'a0000000-0000-4000-8000-000000000001', 6200, 210,
  now() - interval '4 minutes', now() - interval '80 days', now() - interval '1 day'
),
(
  14,
  'wings-of-raven', 'WingsOfRaven', 'play.wingsofraven.de', 5520,
  $t$Dein neues Hytale-Abenteuer: entspanntes Survival, optionale PvP-Gebiete, Dungeons, Grundstücke und eine Community, die gemeinsam entscheidet.$t$,
  $d$## Werde Teil der Geschichte

WingsOfRaven ist ein deutscher **Survival-MMORPG-Server** mit Fokus auf Übersichtlichkeit und realistische Erweiterungen. Keine Mod-Flut — nur Systeme, die das Spiel wirklich bereichern.

### Was dich erwartet
- **24/7 Onlinezeit** und bis zu 100 Spielerplätze
- **Survival mit optionalem PvP** — du entscheidest
- **Eigene Grundstücke**, Gruppen und ein Level-System
- **Dungeons & Instanzen** für gemeinsame Abenteuer
- **Regelmäßige Events** und Community-Abstimmungen

Neue Mods werden gemeinsam mit der Community ausgewählt. Komm vorbei und hilf mit, die Welt von WingsOfRaven zu formen.$d$,
  '/servers/banners/wings-of-raven.svg', null,
  'DE', 'Germany', '0.8.3',
  array['adventure','mmorpg','modded','pve','survival','pvp','chill','economy'],
  'offline', 0, 100, 94.8,
  'https://wingsofraven.de', 'https://discord.gg/wingsofraven', null, null, null,
  false, false, true, 'a0000000-0000-4000-8000-000000000001', 8700, 260,
  now() - interval '34 minutes', now() - interval '95 days', now() - interval '5 days'
),
(
  15,
  'noob-friendly', 'Noob Friendly', 'play.noobfriendly.net', 5520,
  $t$A friendly survival community exploring Orbis together. Gather, build and learn the ropes with players who are happy to help.$t$,
  $d$## New to Hytale? Start here.

Noob Friendly has been running welcoming multiplayer communities for years. Our Hytale world is all about exploring Orbis at your own pace with people who remember what it is like to be new.

### Why join
- **Helpful players and patient staff**
- **Vanilla-focused survival** with quality-of-life improvements
- **Community builds and shared farms**
- **Events for every experience level**

There is no application quiz and no minimum playtime. Copy the IP, join the Discord and say hello.$d$,
  '/servers/banners/noob-friendly.svg', null,
  'US', 'United States', '0.8.3',
  array['survival','smp','pve','chill'],
  'online', 4, 100, 99.1,
  'https://noobfriendly.net', 'https://discord.gg/noobfriendly', null, null, null,
  false, false, true, 'a0000000-0000-4000-8000-000000000001', 7500, 300,
  now() - interval '5 minutes', now() - interval '90 days', now() - interval '7 days'
),
(
  16,
  'hyspain', 'Hyspain', 'play.hyspain.net', 5520,
  $t$Servidor español de Hytale. Survival con facciones, minijuegos como SkyWars y Arenas, razas custom y una comunidad enorme.$t$,
  $d$## El servidor hispano de Hytale

Hyspain reúne a cientos de jugadores en un **survival con facciones** y una rotación constante de minijuegos. Forja tu reino, crea alianzas y compite por el trono.

### Modalidades
- **Facciones PvP** — guerras, economía, dungeons y un trono que cambia el servidor
- **Facciones PvE** — granjas, tiendas y recetas complejas sin ataques
- **Minijuegos** — SkyWars, Arenas clasificatorias, The Walls y más
- **Razas personalizadas** para darle un toque único a tu facción

Únete al Discord, elige tu bando y empieza a escribir tu leyenda. Visita también `hyspain.net` para conocer todas las novedades.$d$,
  '/servers/banners/hyspain.svg', '/servers/icons/hyspain.webp',
  'ES', 'Spain', '0.8.3',
  array['adventure','creative','factions','minigames','pvp','survival','skyblock','roleplay','economy'],
  'offline', 0, 300, 97.2,
  'https://hyspain.net', 'https://discord.gg/hyspain', null, null, null,
  false, false, true, 'a0000000-0000-4000-8000-000000000001', 22300, 890,
  now() - interval '19 minutes', now() - interval '130 days', now() - interval '2 days'
),
(
  17,
  'astryx-world', 'Astryx World', 'play.astryx.world', 5520,
  $t$A large-scale RPG project for players seeking deep immersion and genuine challenge — intricate cities, a living economy and secrets in every corner.$t$,
  '',
  '/servers/banners/astryx-world.svg', null,
  'US', 'United States', '0.8.3',
  array['mmorpg','adventure','roleplay','quests','pve','economy'],
  'offline', 0, 100, 95.6,
  'https://astryx.world', 'https://discord.gg/astryxworld', null, null, null,
  false, false, true, 'a0000000-0000-4000-8000-000000000001', 5100, 180,
  now() - interval '41 minutes', now() - interval '70 days', now() - interval '3 days'
),
(
  18,
  'bapcraft', 'Bapcraft', 'play.bapcraft.net', 5520,
  $t$Hardcore survival reborn on Hytale: death drops everything, the economy is player-driven, and preparation is everything. No pay-to-win.$t$,
  '',
  null, null,
  'US', 'United States', '0.8.3',
  array['adventure','hardcore','modded','pve','survival','economy'],
  'offline', 0, 30, 98.1,
  'https://bapcraft.net', 'https://discord.gg/bapcraft', null, null, null,
  false, false, true, 'a0000000-0000-4000-8000-000000000001', 3900, 140,
  now() - interval '26 minutes', now() - interval '60 days', now() - interval '8 days'
),
(
  19,
  'hyfactory', 'Hyfactory', 'play.hyfactory.fr', 5520,
  $t$Create your island, mine ore nodes and build automated factories with miners, smelters, constructors and conveyor belts.$t$,
  $d$## From mining pit to megafactory

Hyfactory blends **Skyblock** with factory automation. Start with a simple iron mining pit, then design conveyor networks and production lines that turn raw ore into valuable goods.

### Gameplay
- **Island progression** with expandable platforms
- **Ore nodes & extractors** to power your growth
- **Miners, smelters, constructors and conveyor belts**
- **Modded systems** and optional PvP for competitive players

Optimise your layout, climb the production chain and show off your factory. The best engineers are already building — join them on Discord.$d$,
  '/servers/banners/hyfactory.svg', null,
  'FR', 'France', '0.8.3',
  array['skyblock','modded','pvp','creative','economy'],
  'online', 0, 100, 99.2,
  'https://hyfactory.fr', 'https://discord.gg/hyfactory', null, null, null,
  false, false, true, 'a0000000-0000-4000-8000-000000000001', 4200, 160,
  now() - interval '8 minutes', now() - interval '50 days', now() - interval '4 days'
),
(
  20,
  'hyblock', 'Hyblock', 'play.hyblock.net', 5520,
  $t$Custom Skyblock with minions, skills, dynamic economy, custom crops and advanced farming tools. Progress, automate and build your island your way.$t$,
  $d$## Skyblock, levelled up

Hyblock is a polished **Skyblock** experience with custom minions, MCMMO-style skills, a dynamic economy and advanced farming tools.

### Island life
- **Minions** that automate farming, mining and crafting
- **Custom crops & tools** with deeper progression
- **Challenges and island upgrades**
- **Player shops & economy** to trade your way to the top

Your island, your rules. Start from a tiny platform and build something your friends will envy. Join the Discord for starter tips and island tours.$d$,
  '/servers/banners/hyblock.svg', '/servers/icons/hyblock.webp',
  'US', 'United States', '0.8.3',
  array['skyblock','mmorpg','economy','pve','adventure'],
  'online', 31, 7000, 99.93,
  'https://hyblock.net', 'https://discord.gg/hyblock', null, null, null,
  true, false, true, 'a0000000-0000-4000-8000-000000000001', 31200, 870,
  now() - interval '3 minutes', now() - interval '85 days', now() - interval '10 hours'
),
(
  21,
  'eldheim', 'Eldheim', 'play.eldheim.ru', 5520,
  $t$Свой лаунчер, кланы, классы персонажей, профессии, ММО и самописные моды. Северные земли ждут своих героев.$t$,
  $d$## Северные земли Эльдхейма

Eldheim — русскоязычный **MMORPG-сервер** с собственным лаунчером, кланами, классами персонажей и глубокой системой профессий.

### Особенности
- **Классы и профессии** с уникальными ветками развития
- **Клановые войны** за территории и ресурсы
- **Самописные моды** и уникальные механики
- **PvE-подземелья** и рейдовые боссы

Сервер активно развивается вместе с сообществом. Заходите в Discord, чтобы найти клан и узнать о ближайших событиях.$d$,
  '/servers/banners/eldheim.svg', null,
  'RU', 'Russia', '0.8.1',
  array['mmorpg','adventure','modded','pvp','pve','roleplay','raids','economy'],
  'online', 38, 500, 99.44,
  'https://eldheim.ru', 'https://discord.gg/eldheim', null, null, null,
  false, false, true, 'a0000000-0000-4000-8000-000000000001', 19800, 720,
  now() - interval '5 minutes', now() - interval '105 days', now() - interval '14 hours'
),
(
  22,
  'aetherion', 'Aetherion', 'play.aetherion.com', 5520,
  $t$An expansive SMP MMORPG universe woven from Hytale's lore, with immersive quests, factions and a world that remembers your choices.$t$,
  $d$## An SMP universe built on Hytale lore

Aetherion is an expansive **SMP / MMORPG** universe that weaves Hytale's existing lore into a persistent player-driven story.

### What awaits
- **Lore-driven quests** and factions with real consequences
- **MMO-style progression** with classes and specialisations
- **Player settlements** and regional economies
- **PvE and optional PvP** for every playstyle

Whether you are a lore keeper, a trader or a raider, Aetherion has a role for you. Join the Discord to pick a faction before launch day.$d$,
  '/servers/banners/aetherion.svg', null,
  'US', 'United States', '0.8.3',
  array['adventure','mmorpg','pve','pvp','survival','roleplay','quests'],
  'online', 9, 100, 99.3,
  'https://aetherion.com', 'https://discord.gg/aetherion', null, null, null,
  false, false, true, 'a0000000-0000-4000-8000-000000000001', 8800, 310,
  now() - interval '6 minutes', now() - interval '55 days', now() - interval '15 hours'
),
(
  23,
  'abyss', 'Abyss', 'abyss.razehost.net', 26916,
  $t$Nem toda lenda nasce em um mundo pronto. Abyss é um servidor de RP focado em progressão, exploração, guildas e construção de legado.$t$,
  $d$## O mundo de colheita

Abyss é um servidor de **roleplay e progressão** em português. Cada jogador tem uma história para construir, e cada escolha deixa marcas no mundo.

### O que esperar
- **Progressão e exploração** em um mundo persistente
- **Guildas e facções** com economia própria
- **Eventos de roleplay** conduzidos pela comunidade
- **Construção de legado** — cidades, rotas comerciais e conflitos

Entre no Discord, apresente seu personagem e encontre sua guilda. O Abismo está esperando.$d$,
  '/servers/banners/abyss.svg', null,
  'BR', 'Brazil', '0.8.3',
  array['adventure','economy','factions','mmorpg','pve','pvp','roleplay','survival','quests'],
  'online', 11, 60, 98.7,
  'https://abyss.razehost.net', 'https://discord.gg/abyss', null, null, null,
  false, false, true, 'a0000000-0000-4000-8000-000000000001', 5800, 190,
  now() - interval '7 minutes', now() - interval '45 days', now() - interval '1 day'
),
(
  24,
  '2o2t', '2o2t.org', '2o2t.org', null,
  $t$A completely unmoderated server running on a launch-day map that never resets. History is written by players, not admins.$t$,
  $d$## A world that never resets

2o2t.org is an unmoderated **Anarchy / Vanilla** server running on its original launch-day map. No admin intervention, no map resets and no artificial rules.

### The ethos
- **Vanilla mechanics** — what you see is what you get
- **No moderation** — conflicts are settled by players
- **A persistent history** — monuments, ruins and rivalries all stay
- **Player-run legends** — the map remembers everything

If you want a world untouched by admin powers, 2o2t is for you. Bring your friends, build far from spawn and stay alert.$d$,
  null, '/servers/icons/2o2t.webp',
  'US', 'United States', '0.8.3',
  array['adventure','anarchy','survival','vanilla','pvp'],
  'online', 3, 100, 99.12,
  'https://2o2t.org', 'https://discord.gg/2o2t', null, null, null,
  false, false, true, 'a0000000-0000-4000-8000-000000000001', 14200, 510,
  now() - interval '8 minutes', now() - interval '75 days', now() - interval '6 days'
),
(
  25,
  'hytale-anarchy', 'Hytale Anarchy', 'play.hytale-anarchy.net', 20978,
  $t$Formerly 2b2h — one of the few true vanilla anarchy servers, with no rules and no resets. A diverse community and a vetted reputation.$t$,
  $d$## True vanilla anarchy

Hytale Anarchy (formerly 2b2h) is a **no-rules anarchy server** with a long history and a dedicated player base. No resets, no admin items, no safe zones.

### What makes it different
- **Vetted anarchy reputation** — no hidden plugins or power creep
- **Vanilla survival mechanics** in a lawless world
- **A diverse, experienced community**
- **Hardcore PvP** with real consequences

Spawn is dangerous. Travel light, trust carefully and carve out your corner of the map.$d$,
  '/servers/banners/hytale-anarchy.svg', null,
  'US', 'United States', '0.8.1',
  array['anarchy','hardcore','pve','pvp','vanilla','survival'],
  'online', 12, 50, 99.05,
  'https://hytale-anarchy.net', 'https://discord.gg/hytaleanarchy', null, null, null,
  false, false, true, 'a0000000-0000-4000-8000-000000000001', 9800, 420,
  now() - interval '9 minutes', now() - interval '200 days', now() - interval '2 days'
),
(
  26,
  'dragontale', 'Dragontale', 'dragontale.io', 5520,
  $t$A public day-one exploration server with PvP enabled. Like your average local world, but online for you and all your friends.$t$,
  $d$## A world to share

Dragontale is a public **Vanilla Exploration** server launched on day one. No complicated plugins, no pay-to-win — just a persistent world to explore and build in with friends.

### Simple by design
- **Vanilla survival** with PvP enabled
- **Day-one map** with plenty of untouched wilderness
- **Low-friction join** — copy the IP and connect
- **Community events** and build projects

Grab some friends, pick a direction and start walking. Dragons not included — yet.$d$,
  '/servers/banners/dragontale.svg', null,
  'DE', 'Germany', '0.8.3',
  array['pve','pvp','vanilla','survival','adventure'],
  'online', 4, 48, 98.9,
  'https://dragontale.io', 'https://discord.gg/dragontale', null, null, null,
  false, false, true, 'a0000000-0000-4000-8000-000000000001', 4600, 170,
  now() - interval '10 minutes', now() - interval '65 days', now() - interval '3 days'
),
(
  27,
  'hytale-craft', 'HytaleCraft.sk', 'hy.hytalecraft.sk', 5520,
  $t$A world that keeps pulling you back. Build strength, earn recognition and make a place that feels like yours.$t$,
  $d$## A place to call home

HytaleCraft.sk is a Central European **Survival** community built around the idea that every player deserves a place that feels like theirs.

### What to expect
- **Adventure, PvE and PvP** in one connected world
- **Community projects** and friendly rivalries
- **Regular events** with cosmetic rewards
- **No pay-to-win** — effort and creativity matter most

The server welcomes players from Slovakia, Czechia and across Europe. Join Discord to find a settlement to call home.$d$,
  '/servers/banners/hytale-craft.svg', null,
  'SK', 'Slovakia', '0.8.3',
  array['adventure','pve','pvp','survival','creative'],
  'online', 1, 100, 99.0,
  'https://hytalecraft.sk', 'https://discord.gg/hytalecraft', null, null, null,
  false, false, true, 'a0000000-0000-4000-8000-000000000001', 3300, 120,
  now() - interval '11 minutes', now() - interval '130 days', now() - interval '4 days'
),
(
  28,
  'pixel-slap', 'PixelSlap', 'play.pixelslap.net', null,
  $t$Survival, Towny, skills, economy, SkyWars and Duels — one community-driven Hytale server for every kind of player.$t$,
  $d$## One server, many ways to play

PixelSlap combines **Towny survival** with fast-paced **minigames**. Claim chunks, found a town and protect every block you place — then hop into SkyWars or Duels when you want a change of pace.

### Modes
- **Towny Survival** with skills, jobs and a player economy
- **SkyWars & Duels** with ranked leaderboards
- **Community events** and seasonal builds
- **Fair progression** with no pay-to-win advantages

There is always something happening on PixelSlap. Join the Discord and introduce yourself.$d$,
  '/servers/banners/pixel-slap.svg', null,
  'US', 'United States', '0.8.0',
  array['survival','towny','minigames','pvp','mmorpg','economy'],
  'online', 10, 500, 98.6,
  'https://pixelslap.net', 'https://discord.gg/pixelslap', null, null, null,
  false, false, true, 'a0000000-0000-4000-8000-000000000001', 4900, 210,
  now() - interval '7 minutes', now() - interval '40 days', now() - interval '1 day'
),
(
  29,
  'hyglobe', 'HyGlobe', 'play.hyglobe.net', 5520,
  $t$An Earth map with 193 real countries and their real borders. Claim, build, trade and wage war across a living globe.$t$,
  $d$## Build your empire on a real Earth map

HyGlobe is a **geopolitical survival server** set on an Earth map with 193 real countries and real borders. Pick a nation, grow its cities and negotiate — or fight — for influence.

### Features
- **Real Earth map** with authentic borders
- **Nations, claims and diplomacy**
- **Economy and trade routes**
- **War and PvP** when diplomacy fails
- **English, French and Spanish** communities

The world is big enough for every ambition. Join Discord, claim your country and put it on the map.$d$,
  '/servers/banners/hyglobe.svg', null,
  'CA', 'Canada', '0.7.7',
  array['adventure','economy','factions','modded','pvp','pve','roleplay','quests'],
  'online', 8, 100, 98.4,
  'https://hyglobe.net', 'https://discord.gg/hyglobe', null, null, null,
  false, false, true, 'a0000000-0000-4000-8000-000000000001', 5900, 230,
  now() - interval '8 minutes', now() - interval '35 days', now() - interval '18 hours'
),
(
  30,
  'hyforger', 'Hyforger Skyblock', 'play.hyforger.net', null,
  $t$A progressive Skyblock server for players who want a deep, balanced and goal-driven environment with room to grow.$t$,
  $d$## Build something from nothing

Hyforger is a **progressive Skyblock** server designed for long-term goals. Level up your island, unlock new generators and take on challenges at your own pace.

### Why play Hyforger
- **Balanced progression** with meaningful upgrades
- **Co-op islands** for friends and guilds
- **Economy and trading** between islands
- **Regular content updates** driven by players

No shortcuts, no pay-to-win — just a fair climb from one block to an empire in the sky.$d$,
  '/servers/banners/hyforger.svg', null,
  'GB', 'United Kingdom', '0.7.7',
  array['skyblock','mmorpg','modded','pve','pvp','co-op','economy','chill'],
  'offline', 0, 100, 92.5,
  'https://hyforger.net', 'https://discord.gg/hyforger', null, null, null,
  false, false, true, 'a0000000-0000-4000-8000-000000000001', 2600, 95,
  now() - interval '48 minutes', now() - interval '125 days', now() - interval '9 days'
);

-- Keep the server number sequence ahead of the seeded rows so admin-created
-- listings continue at 31, 32, ... without colliding.
select setval(
  'public.servers_server_number_seq',
  greatest(coalesce((select max(server_number) from public.servers), 1), 1),
  (select count(*) > 0 from public.servers)
);

-- Hide the generated FAQ section on selected preview listings.
update public.servers
set faq_enabled = false
where slug in ('hytalion-haven', 'wichtlas-bauwagen', 'bapcraft');

-- ---------------------------------------------------------------------------
-- Votes (feed the counters, monthly leaderboard & API)
-- ---------------------------------------------------------------------------

insert into public.votes (server_id, voter_name, ip_hash, created_at)
with voter_names as (
  select array[
    'ruh','YSoft','Heothas','O1O','ColorQ','QTR_','Mina','Fable','Sora','Kael','Nyx','PixelPilot',
    'OrbisFan','Lumen','Talon','Vex','Mossy','Astra','Bram','Cinder','Dusk','Echo','Fern','Gale',
    'Hazel','Ivo','Juno','Kite','Lark','Moth'
  ] as names
),
seed_votes(slug, vote_count, historic_bonus) as (
  values
    ('histatu-network', 842, 32500),
    ('endless-leveling', 388, 18400),
    ('hylterium', 372, 14800),
    ('hyheroes', 204, 3100),
    ('froschteich', 165, 6200),
    ('nonsolus', 128, 2400),
    ('dogecraft', 109, 9800),
    ('asteren', 94, 1900),
    ('hytari', 67, 2300),
    ('fruit-servers', 55, 1400),
    ('6b6t', 53, 1100),
    ('hytalion-haven', 41, 860),
    ('wichtlas-bauwagen', 33, 520),
    ('wings-of-raven', 31, 700),
    ('hyspain', 25, 1700),
    ('hyblock', 22, 780),
    ('eldheim', 20, 450),
    ('astryx-world', 17, 390),
    ('2o2t', 16, 720),
    ('aetherion', 14, 230),
    ('abyss', 12, 380),
    ('hyfactory', 11, 210),
    ('pixel-slap', 10, 170),
    ('hytale-anarchy', 9, 290),
    ('dragontale', 8, 190),
    ('hytale-craft', 7, 210),
    ('hyforger', 6, 130)
)
select
  s.id,
  v.names[1 + (((g - 1) % 100) % array_length(v.names, 1))]
    || case when (g - 1) % 100 >= 30 then '_' || (1 + (((g - 1) % 100) / 30))::text else '' end,
  'seed-' || md5(seed_votes.slug || ':' || g::text),
  now() - floor((g - 1) / 100.0)::int * interval '1 day' - ((g * 7 % 20) || ' hours')::interval - interval '4 minutes'
from seed_votes
cross join voter_names v
cross join lateral generate_series(1, seed_votes.vote_count) as g
join public.servers s on s.slug = seed_votes.slug;

-- Previous-month votes for Noob Friendly: they count toward all-time totals
-- only, so the listing previews the zero-voters-this-month empty state.
insert into public.votes (server_id, voter_name, ip_hash, created_at)
select
  s.id,
  v.voter_name,
  'seed-prev-' || md5('noob-friendly:' || v.voter_name),
  date_trunc('month', now()) - interval '1 month' + v.day_offset
from public.servers s
cross join (values
  ('Mina', interval '3 days'),
  ('Fable', interval '6 days'),
  ('Sora', interval '9 days'),
  ('Kael', interval '12 days'),
  ('Nyx', interval '15 days'),
  ('PixelPilot', interval '18 days')
) as v(voter_name, day_offset)
where s.slug = 'noob-friendly';

update public.servers s
set total_votes = s.total_votes + h.historic_bonus,
    monthly_votes = monthly_votes
from (
  values
    ('histatu-network', 32500), ('endless-leveling', 18400), ('hylterium', 14800),
    ('hyheroes', 3100), ('froschteich', 6200), ('nonsolus', 2400),
    ('dogecraft', 9800), ('asteren', 1900), ('hytari', 2300),
    ('fruit-servers', 1400), ('6b6t', 1100), ('hytalion-haven', 860),
    ('wichtlas-bauwagen', 520), ('wings-of-raven', 700),
    ('hyspain', 1700), ('hyblock', 780), ('eldheim', 450),
    ('astryx-world', 390), ('2o2t', 720),
    ('aetherion', 230), ('abyss', 380), ('hyfactory', 210),
    ('pixel-slap', 170), ('hytale-anarchy', 290),
    ('dragontale', 190), ('hytale-craft', 210), ('hyforger', 130)
) as h(slug, historic_bonus)
where s.slug = h.slug;

-- Noob Friendly's six votes were cast last month, so its current-month counter
-- starts at zero while total_votes stays at 6.
update public.servers
set monthly_votes = 0
where slug = 'noob-friendly';

-- ---------------------------------------------------------------------------
-- Reviews (community ratings; seeded reviews are editorial and user_id is null)
-- ---------------------------------------------------------------------------

do $$
declare
  r record;
  idx integer := 0;
  n integer;
  i integer;
  rating_values integer[];
  reviewers text[] := array['Mina','Fable','Sora','Kael','Nyx','PixelPilot','OrbisFan','Lumen','Talon','Vex','Mossy','Astra','Bram','Cinder','Dusk','Echo','Fern','Gale','Hazel','Juno'];
  titles text[] := array[
    'Exactly the experience I was looking for',
    'A world worth logging into every night',
    'Polished, friendly and full of things to do',
    'You can feel the care in every system',
    'My new home in Orbis',
    'Great progression and no pay-to-win nonsense',
    'Bring friends — it gets even better',
    'Stable, active and genuinely fun'
  ];
  bodies text[] := array[
    'I have been playing on %s for a few weeks now and it keeps surprising me. The systems are explained clearly at spawn and the community is quick to answer questions. Whether you want to build quietly or jump straight into group content, there is a path for you.',
    'Joined %s with two friends and we were hooked by the end of the first session. Progression feels fair, the map is alive and staff actually respond to feedback. Highly recommended if you are shopping around for a new server.',
    'What stands out about %s is the attention to detail. Nothing feels copied and pasted, and there is always an event or project to look forward to. The economy gives traders and builders real roles too.',
    'I was worried about starting late, but %s is genuinely welcoming to newcomers. People helped me get set up, pointed me at the right quests and invited me on a dungeon run the same night.',
    'A rare server that respects your time. %s has clear goals, reasonable grind and no pay-to-win pressure. The Discord is active and the update cadence is steady.',
    'If you like having a checklist of things to work toward, %s will keep you busy for a long time. I have tried several worlds since launch and keep coming back to this one.',
    'The vibe on %s is exactly what I wanted: competitive when you want it, relaxed when you do not. Performance has been smooth even during peak hours.'
  ];
begin
  -- Skip preview listings that intentionally have zero reviews, and use a
  -- deterministic order so the generated counts stay stable (105 reviews total).
  for r in
    select id, name
    from public.servers
    where slug not in ('6b6t', 'wichtlas-bauwagen', 'hyspain', 'bapcraft')
    order by monthly_votes desc, created_at asc, id asc
  loop
    idx := idx + 1;
    n := 3 + (idx % 3);
    if idx <= 5 then
      rating_values := array[5, 5, 5, 4, 5];
    else
      rating_values := array[5, 5, 4, 5, 4];
    end if;
    for i in 1..n loop
      insert into public.reviews (server_id, author_name, rating, title, body, created_at)
      values (
        r.id,
        reviewers[1 + ((idx * 3 + i * 2) % array_length(reviewers, 1))],
        rating_values[i],
        titles[1 + ((idx + i) % array_length(titles, 1))],
        format(bodies[1 + ((idx * 2 + i) % array_length(bodies, 1))], r.name),
        now() - ((idx * 2 + i * 3) || ' days')::interval - ((i * 5) || ' hours')::interval
      );
    end loop;
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- Blog posts (authored by the admin team only — enforced by RLS)
-- ---------------------------------------------------------------------------

insert into public.posts (post_number, slug, title, excerpt, content, cover_url, category, author_id, author_name, published, published_at, read_minutes)
values
(
  4,
  'hytale-update-5-full-release-breakdown',
  'Hytale Update 5 Is Out: Best Hytale Servers Just Got a Whole New Toolkit',
  'Trigger Volumes, controller support, Server Discovery, a Social Sidebar, new music and hundreds of fixes. Everything you need to know in one place.',
  $md$Update 5 has officially landed, and it is the biggest shake-up for server owners since launch. Whether you run a small survival community or a sprawling MMORPG network, there are new tools here that change how you build worlds and how players find them.

## The headline features

- **Trigger Volumes** — the creative tool we have been waiting for. Build pressure plates, checkpoints, cutscene triggers and custom game logic without a single line of code.
- **Controller support** — full parity for supported gamepads, making combat and building feel surprisingly natural.
- **Server Discovery** — an in-game directory that lets players browse and join community servers without leaving Hytale. Servers with accurate tags, banners and icons will benefit most.
- **Social Sidebar** — friends, parties and invites in one persistent panel.
- **Over an hour of new music** and a sweeping audio pass.

## What it means for server owners

The days of describing your server with a single line of text are ending. Server Discovery surfaces your **name, icon, banner and player count** in-game, so first impressions matter more than ever. Make sure your listing here has a sharp icon and a wide banner that reads well at small sizes. If you have not uploaded one yet, our [media library](/media) has banners and icons you can use as a starting point.

Trigger Volumes also lower the barrier to custom content. A single builder can now create a dungeon intro, a timed parkour course or a hidden shop without touching the Node Editor. Expect the best servers to ship polished narrative moments at a much faster pace.

## Our advice: update, then advertise

1. Update your server software and test your plugins or mods.
2. Re-check your listing's version and tags so it appears in the right filters.
3. Post your patch notes in Discord and ask players to vote so you climb the monthly rankings.
4. Refresh your banner if it still shows pre-launch art.

Update 5 rewards servers that treat discovery as seriously as gameplay. If you want a head start, browse the [top rated servers](/servers) on the list and see how the leaders present themselves.

*The Hytale Server List editorial team*$md$,
  '/blog/hytale-update-5.png', 'News', 'a0000000-0000-4000-8000-000000000001', 'Hytale List Admin', true, now() - interval '12 days', 6
),
(
  5,
  'hytale-update-5-part-10-ui-worldgen-fixes',
  'Hytale Update 5 Part 10: UI Polish, WorldGen v2 Fixes and Trigger Volume Clean-up',
  'A smaller patch with meaningful changes: a cleaner inventory UI, critical WorldGen v2 repairs and a list of Trigger Volume edge cases squashed.',
  $md$Part 10 is here, and while it is not the flashiest patch of the Update 5 cycle, it fixes several issues that server builders have been working around for weeks.

## Interface polish

The inventory and crafting panels received a spacing pass, clearer tooltips and more consistent focus states. It is a quiet improvement, but one you notice immediately after a two-hour session. Controller navigation also benefits from more predictable focus order.

## WorldGen v2 repairs

WorldGen v2 had a handful of edge cases where cave carving and biome blending could produce seams in custom worlds. Part 10 resolves the most-reported cases and improves generation stability on large maps. Server owners running custom world-generation rules should regenerate test worlds before rolling the patch out to production.

## Trigger Volume fixes

- Fixed triggers not resetting correctly after a player reconnects.
- Corrected overlap behaviour when multiple volumes share a boundary.
- Improved save reliability for complex volume groups.
- Reduced log spam from orphaned trigger references.

## Should you update right away?

If you run a creative or custom dungeon server, **yes**. The save-reliability fix alone is worth the small maintenance window. For everyone else, the usual advice applies: back up your world, read your plugin or mod release notes, and update once your dependencies list the new build as supported.

Need a server to test on? Browse the newest worlds in our [server directory](/servers?sort=newest) and see who has already updated.$md$,
  '/blog/hytale-update-5-part-10.png', 'Patch Notes', 'a0000000-0000-4000-8000-000000000001', 'Hytale List Admin', true, now() - interval '11 days', 4
),
(
  6,
  'hytale-update-5-part-9-server-discovery-trigger-volumes',
  'Hytale Update 5 Part 9: Server Discovery, Item Name Overrides and Better Trigger Volumes',
  'Server Discovery arrives, item stacks can override their display names, Trigger Volumes gain new logic and dozens of bugs are fixed.',
  $md$Part 9 is the patch that makes Server Discovery real. Players can now open an in-game browser and explore community servers directly from Hytale's menus — including yours.

## Server Discovery is live

Servers are shown with their icon, name, player count and a short description. The listing pulls fresh status and supports filtering by tags. This is a huge opportunity for communities that keep their details up to date.

A few practical tips for server owners:

- Pick three to five **accurate tags**. Over-tagging makes your server harder to find, not easier.
- Use a **square icon** with a strong silhouette. Small text will be unreadable at directory size.
- Keep your **description under 280 characters** so it does not get truncated.
- Update your version number promptly after patches.

## Item name overrides

Item stacks can now carry custom display names through data-driven overrides. Map makers can label quest items, keys and trophies without a separate plugin. The override respects localisation keys, so translated names work as expected.

## Trigger Volumes grow up

The new logic connectors let a volume fire actions based on player state, inventory contents or elapsed time. Combined with the reset fixes in Part 10, this is now a genuinely dependable tool for adventure maps.

## Odds and ends

- New language strings across UI and creator tools.
- Better error messages in the Node Editor.
- Performance improvements in crowded social hubs.

As always, a reminder that unofficial server lists are not affiliated with Hypixel Studios. If you are looking for your next world, our [advanced search](/servers) lets you filter by version, region and playstyle.$md$,
  '/blog/hytale-update-5-part-9.png', 'Patch Notes', 'a0000000-0000-4000-8000-000000000001', 'Hytale List Admin', true, now() - interval '10 days', 5
),
(
  7,
  'best-hytale-servers-this-week-most-voted',
  'Best Hytale Servers This Week: The Most Voted Communities',
  'Looking for the best Hytale servers right now? Here are the most-voted communities this week, from survival RPGs to MMORPG worlds and competitive PvP.',
  $md$Every vote on The Hytale Server List is a signal from a real player. Each week we look at the communities climbing fastest and what makes them worth your time.

## This week's top movers

### 1. Histatu Network
Still the pace-setter. Histatu's mix of competitive Survival, Skyblock, Landclaim and its in-house co-op raid bosses keeps it at the top of the monthly rankings. If you want a server that ships updates weekly, start here.

### 2. Endless Leveling
A Towny and MMORPG crossover with kingdoms, wars and dungeon crawls. Chapter 1 has drawn a wave of new players and the 30-player concurrent count is holding steady.

### 3. Hylterium
Hylterium's two-dimension design — a safe Kingdom world and a high-risk Resource world — remains one of the smartest twists on survival RPG progression in Orbis.

### 4. HyHeroes
Custom housing, event-driven PvP and a cross-timezone community make HyHeroes a reliable pick for players who want a bit of everything.

### 5. Froschteich
The German RPG community is thriving. If you speak German and love races, classes and dungeon runs, Froschteich is the place to be.

## How to spot a healthy server

- **Regular updates** — check the version badge and recent activity.
- **Active Discord** — a friendly, well-moderated chat is the best uptime guarantee.
- **Fair monetisation** — cosmetics and convenience are fine; sold power is a red flag.
- **Clear rules** — especially important for PvP and anarchy worlds.

Want to push your favourite up the list? You can [vote once every 24 hours](/server/1/histatu-network/vote) for each server. Every vote helps great communities get discovered.$md$,
  '/blog/best-servers-this-week.png', 'Community', 'a0000000-0000-4000-8000-000000000001', 'Hytale List Admin', true, now() - interval '8 days', 5
),
(
  3,
  'why-am-i-lagging-in-hytale-fix-guide',
  'Why Am I Laggy in Hytale Even Though My Internet Is Fine?',
  'Lagging in Hytale with good internet? Here is how to work out whether the bottleneck is your PC, your connection or the server — and what to do about it.',
  $md$It is the most common complaint in every server Discord: *"My internet is fine, but Hytale is lagging."* The good news is that "lag" is rarely a mystery. It usually comes from one of three places, and you can narrow it down in a few minutes.

## Step 1: Is it FPS lag or network lag?

- **Low FPS / stutter** — the game freezes or hitches while the world is still running. This is a hardware or settings problem.
- **High ping / rubber-banding** — actions take a moment to register, blocks reappear or players teleport. This is a network or server problem.
- **Server tick lag** — mobs, redstone-style contraptions or NPCs move slowly for everyone while your own movement feels normal.

Open the debug overlay and watch frame time and ping while the problem happens. That single observation saves hours of guessing.

## Step 2: Fix local performance

1. Lower render distance and shadow quality first — they cost the most frames.
2. Cap your framerate just below your monitor's refresh rate to stabilise frame times.
3. Close background recorders, browsers with hardware acceleration and overlays.
4. Update your GPU drivers. Server updates often ship engine changes that benefit from fresh drivers.
5. Make sure the game is on an SSD, not a nearly full system drive.

## Step 3: Check the route to your server

Your internet can be fast for streaming and still route poorly to a specific region. Pick a server with a **region close to you** using the country filter on our [server list](/countries). If a US server feels fine but one European server spikes every evening, the problem is likely peering, not your connection.

Try a wired connection, pause large downloads and VPNs, and check whether your ISP throttles game traffic during peak hours.

## Step 4: Consider the server itself

If everyone in chat is complaining at the same moment, the server is struggling. Check its player count — a 7,000-slot server at peak time does more work than a 100-slot community world. A well-run server will communicate maintenance and recent performance fixes in Discord.

## Still stuck?

Post a short clip with your FPS overlay visible in the server's support channel. You will get a much faster answer than simply saying "it lags". And if the server remains unplayable, there are hundreds of other worlds waiting in the [directory](/servers).$md$,
  '/blog/why-am-i-laggy.jpg', 'Guides', 'a0000000-0000-4000-8000-000000000001', 'Hytale List Admin', true, now() - interval '15 days', 6
),
(
  2,
  'cant-join-hytale-server-how-to-fix',
  'Why Can''t I Join a Hytale Server? Common Problems and How to Fix Them',
  'Connection errors, version mismatches, whitelist walls and timeout messages — a practical checklist for getting into the server you want to play.',
  $md$You copied the IP, hit join, and got an error. Before you give up on a server, run through this checklist — most connection problems fall into one of six categories.

## 1. Check the address and port

A server address has two parts: a hostname (like `play.example.net`) and an optional port. When a port is listed, enter it in the **port field**, not after a colon in the address field. A single typo is the most common cause of "could not resolve host".

## 2. Are you on the right version?

Hytale updates move fast. If a server is still on 0.8.1 and you updated to 0.8.3, you may be rejected at the door. Our directory shows each server's version — use the [version filter](/versions) to find worlds that match your client.

## 3. Is the server actually online?

The status badge is your friend. A server showing offline may be restarting, updating or simply asleep. Check its Discord for announcements before assuming your connection is broken.

## 4. Is there a whitelist or application?

Many RPG and roleplay communities require an application or a quick whitelist step in Discord. Read the listing description before connecting — the answer is usually there.

## 5. Try a different route

- Restart your router or switch to a wired connection.
- Temporarily disable VPNs and aggressive firewalls.
- Allow Hytale through your firewall when Windows prompts you.
- If only one server fails while others work, the issue is likely on the server's side.

## 6. Still getting "timed out"?

A timeout usually means your packets are not reaching the server at all. Compare the server's listed region with your own location, try during a quieter hour and ask in the server's support channel whether others can connect.

## A quick decision tree

- **"Unknown host"** → re-enter the IP.
- **"Version mismatch"** → update or switch to a compatible server.
- **"Not whitelisted"** → complete the server's application.
- **"Timed out"** → network route, firewall or server downtime.
- **Kicked immediately** → read the kick message; it usually names the rule or mod you are missing.

If a listing repeatedly fails for everyone, let our team know. And if you are simply looking for a reliable world, the [most played servers](/servers?sort=players) are a great place to start.$md$,
  '/blog/cant-join-server.jpg', 'Guides', 'a0000000-0000-4000-8000-000000000001', 'Hytale List Admin', true, now() - interval '19 days', 6
),
(
  1,
  'how-to-choose-your-first-hytale-server',
  'How to Choose Your First Hytale Server: A Field Guide to Orbis',
  'Survival, MMORPG, Skyblock, anarchy or creative? A practical guide to finding the Hytale server that matches how you actually like to play.',
  $md$With hundreds of Hytale communities online, the hardest part is not finding a server — it is choosing one. Start by asking what kind of evening you want to have.

## Match the mode to your mood

- **Survival / SMP** — you want to gather, build a base and progress at your own pace. Great for small friend groups.
- **MMORPG** — you enjoy quests, classes, loot and group bosses. Expect more systems and a longer onboarding.
- **Skyblock** — you like optimisation puzzles and starting from nothing on a floating island.
- **Factions / Towny** — politics, territory and wars with a safety net of claims or alliances.
- **Anarchy / Hardcore** — high stakes, no protection and stories you will retell for months.
- **Creative / Roleplay** — building, storytelling and community events with fewer combat pressures.
- **Minigames** — short sessions, quick queues and leaderboards.

## Five questions to ask before you commit

1. **Is the version current?** Check the version badge on the listing.
2. **Is the server active right now?** Player counts and recent updates tell you more than a flashy banner.
3. **What do players say?** Read a few reviews — look for patterns, not one-off complaints.
4. **What is the region?** A server hosted near you will feel smoother.
5. **Is it fair?** Cosmetics are fine. Selling power usually shortens a server's life.

## Red flags to avoid

- No rules page or vanishingly vague rules for PvP servers.
- A Discord where staff ignore support questions for days.
- Lists of features that are all "coming soon".
- A paywall on basic progression.

## Try before you settle in

It is completely fine to sample three or four servers in a week. Play one session, see how the community treats a new player and then decide. Use our [advanced search](/servers) to filter by mode, country and version, and check the [most played](/servers?sort=players) and [top rated](/servers) pages for proven communities.

Your first server does not have to be your forever server. It just has to be fun tonight.$md$,
  '/blog/update-5-part-4.jpg', 'Guides', 'a0000000-0000-4000-8000-000000000001', 'Hytale List Admin', true, now() - interval '24 days', 5
),
(
  8,
  'hytale-update-5-part-8-movement-sculpt-tool',
  'Hytale Update 5 Part 8: Movement Rework, Sculpt Tool Overhaul and Creative Upgrades',
  'Player movement gets a new state machine, the Sculpt Brush Tool is rebuilt for speed, fog controls arrive and a wave of bugs is fixed.',
  $md$Part 8 focused on how the game feels in your hands — and for builders, it quietly delivered one of the best creative updates of the year.

## Movement rework

Player movement now runs on a new state machine, smoothing transitions between sprinting, jumping, crouching and swimming. The difference is subtle at first and obvious in parkour: momentum carries more naturally and landing feels more predictable.

For server owners, this means old parkour maps may need a quick test pass. Courses that relied on slightly janky sprint-jump timing could become easier or harder.

## Sculpt Brush Tool overhaul

The Sculpt Tool was already powerful; Part 8 makes it fast enough for large-scale terrain work.

- **Larger brush sizes** with smoother falloff.
- **New flatten and smooth modes** for quick plazas, roads and riverbeds.
- **Live symmetry previews** so mirrored terrain stays consistent.
- **Undo history** extended for long sculpting sessions.

Combined with Trigger Volumes from later patches, builders can now shape a custom arena and wire its mechanics in one sitting.

## Fog controls and atmosphere

Creators can adjust fog density, colour and distance per zone. Dungeon builders finally have a simple way to make interiors feel oppressive or ethereal without post-processing tricks. We expect the best atmosphere work to show up on roleplay and adventure servers first.

## Bug fixes worth noting

- Fixed a rare fall through the world after mounting.
- Corrected several item duplication edge cases in containers.
- Improved stability when many players enter a custom world at once.

## What to do next

If you run a creative or parkour server, test your maps on the new build this week. Then update your listing's version so players filtering by 0.8.3 can find you. New to the directory? [Add your server](/your-server) and show off what you have built.$md$,
  '/blog/hytale-update-5-part-8.png', 'Patch Notes', 'a0000000-0000-4000-8000-000000000001', 'Hytale List Admin', true, now() - interval '6 days', 5
);

-- Keep the post number sequence ahead of the seeded rows so admin-created
-- articles continue at 9, 10, ... without colliding.
select setval(
  'public.posts_post_number_seq',
  greatest(coalesce((select max(post_number) from public.posts), 1), 1),
  (select count(*) > 0 from public.posts)
);

-- ---------------------------------------------------------------------------
-- Media library (site promotional assets, managed by admins)
-- ---------------------------------------------------------------------------

insert into public.media_assets (title, description, type, url, thumbnail_url, width, height, tags, featured, downloads, created_by, created_at)
values
(
  'Aurora Portal — Site Banner',
  'Wide hero banner featuring the portal motif and the site wordmark. Great for Discord headers, forum signatures and partner pages.',
  'banner', '/media/banner-aurora-portal.svg', '/media/banner-aurora-portal.svg', 1600, 500,
  array['site', 'dark', 'portal', 'discord'], true, 128, 'a0000000-0000-4000-8000-000000000001', now() - interval '30 days'
),
(
  'Rune Gate — Site Banner',
  'Fantasy-toned alternative banner with the rune gate illustration and warm gold accents. Pairs well with dark themes.',
  'banner', '/media/banner-rune-gate.svg', '/media/banner-rune-gate.svg', 1600, 500,
  array['site', 'fantasy', 'rune', 'gold'], false, 74, 'a0000000-0000-4000-8000-000000000001', now() - interval '28 days'
),
(
  'Orbis Awaits — Desktop Wallpaper',
  '1920×1080 night-sky wallpaper with the glowing portal, floating islands and the Orbis Awaits wordmark.',
  'wallpaper', '/media/wallpaper-orbis-night.svg', '/media/wallpaper-orbis-night.svg', 1920, 1080,
  array['wallpaper', 'desktop', 'night', 'orbis'], true, 216, 'a0000000-0000-4000-8000-000000000001', now() - interval '24 days'
),
(
  'Forge Your Legend — Desktop Wallpaper',
  '1920×1080 ember-dusk wallpaper with blazing sun, mountain ridges and the Forge Your Legend wordmark.',
  'wallpaper', '/media/wallpaper-dragonfire-dusk.svg', '/media/wallpaper-dragonfire-dusk.svg', 1920, 1080,
  array['wallpaper', 'desktop', 'dusk', 'ember'], true, 183, 'a0000000-0000-4000-8000-000000000001', now() - interval '22 days'
),
(
  'Golden Compass Gem — Official Logo',
  '1254×1254 official logo for The Hytale Server List. Used across the website, favicon and social sharing metadata; usable for server listings, Discord server icons or community badges.',
  'icon', '/logo.png', '/logo.png', 1254, 1254,
  array['logo', 'icon', 'compass', 'gem', 'square', 'badge'], false, 95, 'a0000000-0000-4000-8000-000000000001', now() - interval '20 days'
),
(
  'Pixel Crown — Square Icon',
  '512×512 pixel-art crown icon. Bold, readable at small sizes and ready for community branding.',
  'icon', '/media/icon-pixel-crown.svg', '/media/icon-pixel-crown.svg', 512, 512,
  array['icon', 'crown', 'pixel', 'square'], false, 61, 'a0000000-0000-4000-8000-000000000001', now() - interval '18 days'
),
(
  'Golden Compass Gem — Social Share Image',
  '1254×1254 official logo used for Open Graph, X/Twitter and Discord embeds.',
  'promo', '/logo.png', '/logo.png', 1254, 1254,
  array['logo', 'promo', 'social', 'og', 'compass', 'gem'], true, 52, 'a0000000-0000-4000-8000-000000000001', now() - interval '15 days'
),
(
  'Every Vote Counts — Vote Promo',
  '1200×630 social card encouraging players to vote daily for their favourite communities.',
  'promo', '/media/promo-vote.svg', '/media/promo-vote.svg', 1200, 630,
  array['promo', 'social', 'vote', 'og'], false, 38, 'a0000000-0000-4000-8000-000000000001', now() - interval '12 days'
);
