// TRMNL Plugin Transform Script: Street Fighter Roster
// Reshapes full character roster into a single active fighter payload (<2KB).
// Standard runtime defines `transform(input)`:

function transform(input) {
  // Graceful fallback character (Ryu) if input has no characters
  var defaultCharacter = {
    id: "ryu",
    name: "Ryu",
    epithet: "The Eternal Wanderer",
    games_appeared: ["Street Fighter II", "Street Fighter IV", "Street Fighter V", "Street Fighter 6"],
    mainline_games_count: 7,
    debut_game: "Street Fighter (1987)",
    profile: {
      birthplace: "Japan",
      birthdate: "July 21, 1964",
      height: "5'9\" (175 cm)",
      weight: "187 lbs (85 kg)",
      blood_type: "O",
      fighting_style: "Ansatsuken",
      likes: ["Martial arts", "Mizuyokan"],
      dislikes: ["Spiders", "Shoes"],
      occupation_or_affiliation: "Wandering Martial Artist"
    },
    story: "Orphaned as a child and raised by Master Gouken along with his best friend Ken Masters, Ryu wanders the globe seeking the true meaning of strength.",
    signature_moves: {
      special_moves: ["Hadoken", "Shoryuken", "Tatsumaki Senpukyaku", "Hashogeki"],
      super_arts_and_ultras: ["Shinku Hadoken", "Shin Shoryuken"]
    },
    gameplay_stats: {
      archetype: "Balanced / Shoto (All-Rounder)",
      sf5: { power: 4, health: 3, mobility: 3, technique: 2, range: 4, vitality_hp: 1025 },
      sf6: { vitality_hp: 10000, type: "Standard", effective_range: "Mid-Range", ease_of_use: "Normal" }
    },
    media: {
      character_image_gh_url: "https://hossain-khan.github.io/trmnl-street-fighter/assets/characters/ryu.webp",
      character_image_url: "https://static.wikia.nocookie.net/streetfighter/images/9/9b/Ryu-mvci.png/revision/latest/scale-to-width/360?cb=20170927111853"
    }
  };

  var characters = (input && Array.isArray(input.characters) && input.characters.length > 0)
    ? input.characters
    : [defaultCharacter];

  var cf = (input && input.trmnl && input.trmnl.plugin_settings && input.trmnl.plugin_settings.custom_fields_values) || {};
  var mode = (cf.mode || "daily_fighter").toLowerCase();
  var selectedChar = (cf.character || "").toLowerCase().trim();
  var gameEra = (cf.game_era || "all_games").toLowerCase();

  // Filter pool by game era using exact/word-boundary matching (prevents "V" matching "IV")
  function matchesEra(c, targetRegex) {
    var list = c.mainline_games || c.games_appeared || [];
    return list.some(function(g) { return targetRegex.test(g); });
  }

  var pool = characters;
  if (/(?:^|\b|_)(6)(?:\b|_)/.test(gameEra)) {
    var f6 = pool.filter(function(c) { return matchesEra(c, /\bStreet Fighter 6\b/i); });
    if (f6.length > 0) pool = f6;
  } else if (/(?:^|\b|_)(v|5)(?:\b|_)/.test(gameEra)) {
    var f5 = pool.filter(function(c) { return matchesEra(c, /\bStreet Fighter (?:V|5)\b/i); });
    if (f5.length > 0) pool = f5;
  } else if (/(?:^|\b|_)(iv|4)(?:\b|_)/.test(gameEra)) {
    var f4 = pool.filter(function(c) { return matchesEra(c, /\bStreet Fighter (?:IV|4)\b/i); });
    if (f4.length > 0) pool = f4;
  } else if (/(?:^|\b|_)(ii|2)(?:\b|_)/.test(gameEra)) {
    var f2 = pool.filter(function(c) { return matchesEra(c, /\bStreet Fighter (?:II|2)\b/i); });
    if (f2.length > 0) pool = f2;
  }

  // Select character
  var chosen = null;
  if (selectedChar && selectedChar !== "auto" && selectedChar !== "none") {
    chosen = pool.find(function(c) {
      var cid = (c.id || "").toLowerCase();
      var cname = (c.name || "").toLowerCase();
      return cid === selectedChar || cname.indexOf(selectedChar) !== -1 || selectedChar.indexOf(cid) !== -1;
    });
  }

  if (!chosen) {
    if (mode.indexOf("random") !== -1) {
      chosen = pool[Math.floor(Math.random() * pool.length)];
    } else {
      // Deterministic daily rotation based on day of year
      var now = new Date();
      var start = Date.UTC(now.getUTCFullYear(), 0, 0);
      var diff = Date.now() - start;
      var oneDay = 1000 * 60 * 60 * 24;
      var dayOfYear = Math.floor(diff / oneDay);
      chosen = pool[dayOfYear % pool.length];
    }
  }

  if (!chosen) chosen = pool[0];

  function getShortArchetype(arch) {
    if (!arch) return "ALL-ROUNDER";
    var a = arch.toLowerCase();
    if (a.indexOf("grappler") !== -1) return "GRAPPLER";
    if (a.indexOf("shoto") !== -1) return "SHOTO";
    if (a.indexOf("zoner") !== -1 || a.indexOf("zoning") !== -1) return "ZONER";
    if (a.indexOf("rushdown") !== -1) return "RUSHDOWN";
    if (a.indexOf("brawler") !== -1) return "BRAWLER";
    if (a.indexOf("ninja") !== -1) return "NINJA";
    if (a.indexOf("boxer") !== -1) return "BOXER";
    if (a.indexOf("trickster") !== -1) return "TRICKSTER";
    return "ALL-ROUNDER";
  }

  var profile = chosen.profile || {};
  var stats = chosen.gameplay_stats || {};
  var sf5 = stats.sf5 || {};
  var sf6 = stats.sf6 || {};
  var sf4 = stats.sf4 || {};
  var sf2 = stats.sf2 || {};
  var moves = chosen.signature_moves || {};

  var power = sf5.power || (stats.archetype && stats.archetype.indexOf("Grappler") !== -1 ? 5 : 3);
  var health = sf5.health || 3;
  var mobility = sf5.mobility || 3;
  var technique = sf5.technique || 3;
  var range = sf5.range || (stats.archetype && stats.archetype.indexOf("Zon") !== -1 ? 5 : 3);

  // Short debut year
  var debutYear = "1987";
  var debutMatch = (chosen.debut_game || "").match(/\d{4}/);
  if (debutMatch) debutYear = debutMatch[0];

  function cleanBioValue(val) {
    if (!val) return "";
    var stripped = String(val).replace(/\s*\[[^\]]*\]/g, "").replace(/\s*\([^)]*\)/g, "");
    var parts = stripped.split("/");
    return parts[parts.length - 1].trim();
  }

  // Allow ultra-long unbreakable tokens (> 22 chars) to wrap cleanly in narrow containers
  function softWrapLongTokens(val) {
    if (!val) return "";
    return String(val).replace(/\S{23,}/g, function(tok) {
      return tok.replace(/(.{20})/g, "$1\u200B");
    });
  }

  // Likes / dislikes string (strip long parentheticals so they don't truncate)
  var likesList = Array.isArray(profile.likes)
    ? profile.likes.slice(0, 2).map(cleanBioValue).filter(Boolean).join(", ")
    : "";
  var dislikesList = Array.isArray(profile.dislikes)
    ? profile.dislikes.slice(0, 2).map(cleanBioValue).filter(Boolean).join(", ")
    : "";

  // Short story: prefer complete sentences up to 220 chars to avoid mid-sentence truncation
  var fullStory = (chosen.story || "").trim();
  var shortStory = fullStory;
  if (fullStory.length > 220) {
    var sentences = fullStory.match(/(?:[A-Z]\.\s*|[^.!?])+[.!?]+/g) || [];
    var built = "";
    for (var i = 0; i < sentences.length; i++) {
      var candidate = (built ? built + " " : "") + sentences[i].trim();
      if (candidate.length <= 220) {
        built = candidate;
      } else {
        break;
      }
    }
    shortStory = built || (fullStory.slice(0, 217).replace(/\s+\S*$/, "") + "...");
  }

  var specialMoves = Array.isArray(moves.special_moves) ? moves.special_moves.slice(0, 4) : [];
  var superArts = Array.isArray(moves.super_arts_and_ultras) ? moves.super_arts_and_ultras.slice(0, 2) : [];

  return {
    has_data: true,
    character: {
      id: chosen.id,
      name: chosen.name,
      epithet: softWrapLongTokens(chosen.epithet || "Street Fighter"),
      archetype: stats.archetype || "Balanced Fighter",
      archetype_short: getShortArchetype(stats.archetype),
      birthplace: profile.birthplace || "Unknown",
      birthdate: profile.birthdate || "",
      height: cleanBioValue(profile.height),
      weight: cleanBioValue(profile.weight),
      blood_type: profile.blood_type || "",
      fighting_style: softWrapLongTokens(profile.fighting_style || "Martial Arts"),
      occupation: profile.occupation_or_affiliation || "",
      debut_game: chosen.debut_game || "Street Fighter",
      debut_year: debutYear,
      likes: likesList,
      dislikes: dislikesList,
      story: chosen.story || "",
      story_short: shortStory,
      special_moves: specialMoves,
      special_move_primary: softWrapLongTokens(specialMoves[0] || "Special Move"),
      super_arts: superArts,
      image_url: (chosen.media && (chosen.media.character_image_gh_url || chosen.media.character_image_url)) || "",
      vitality_hp: sf6.vitality_hp || sf5.vitality_hp || sf4.vitality_hp || sf2.vitality || 10000,
      power: power,
      health: health,
      mobility: mobility,
      technique: technique,
      range: range,
      power_pct: power * 20,
      health_pct: health * 20,
      mobility_pct: mobility * 20,
      technique_pct: technique * 20,
      range_pct: range * 20,
      ease_of_use: sf6.ease_of_use || (sf5.technique >= 4 ? "Hard" : (sf5.technique && sf5.technique <= 2 ? "Easy" : "Normal")),
      effective_range: sf6.effective_range || (sf5.range >= 4 ? "Long-Range" : (sf5.range && sf5.range <= 2 ? "Close-Range" : "Mid-Range")),
      games_count: chosen.mainline_games_count || (chosen.mainline_games || chosen.games_appeared || []).length
    }
  };
}
