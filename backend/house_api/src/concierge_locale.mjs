/**
 * Concierge customer-facing language follows the traveler's latest message.
 * App locale is the fallback when that message is too short to tell.
 * Catalog / system instructions may stay English; a reply must stay in one language.
 */

export const CONCIERGE_LOCALES = {
  en: { name: "English", native: "English" },
  de: { name: "German", native: "Deutsch" },
  es: { name: "Spanish", native: "Español" },
  fr: { name: "French", native: "Français" },
  hi: { name: "Hindi", native: "हिन्दी" },
  it: { name: "Italian", native: "Italiano" },
  ja: { name: "Japanese", native: "日本語" },
  ko: { name: "Korean", native: "한국어" },
  pt: { name: "Portuguese", native: "Português" },
  ru: { name: "Russian", native: "Русский" },
  tr: { name: "Turkish", native: "Türkçe" },
  zh: { name: "Chinese", native: "中文" },
};

const LATIN_MARKERS = {
  en: /\b(the|and|you|your|for|with|this|that|here|are|is|to|of|in|on|it|if|or|can|will|should|please|let|know|from|have|has|was|were|they|their|what|when|where|which|would|about|into|than|then|also|just|more|some|any|our|we|my|me)\b/gi,
  de: /\b(der|die|das|und|ist|ein|eine|einen|einem|einer|nicht|mit|für|auf|zu|den|dem|ich|du|sie|wir|ihr|hier|auch|wenn|oder|kann|bitte|lass|wissen|eine|sind|haben|wird|dich|dir|nach|bei|aus|vom|zum|zur|im|am|des|über|sehr|noch|schon|dann|wenn|dich|dir|dein|deine|ihnen|ihnen)\b/gi,
  es: /\b(el|la|los|las|un|una|y|de|del|que|en|por|para|con|es|son|está|están|te|tu|tus|su|sus|aquí|también|si|o|puedes|puede|déjame|saber|más|este|esta|estos|estas|como|muy|pero|hay|una|del)\b/gi,
  fr: /\b(le|la|les|un|une|et|de|du|des|que|qui|en|pour|avec|est|sont|tu|vous|votre|ici|aussi|si|ou|peux|peut|savoir|plus|ce|cette|ces|comme|très|mais|dans|sur|pas|une|au|aux)\b/gi,
  it: /\b(il|lo|la|i|gli|le|un|una|e|di|del|della|che|in|per|con|è|sono|tu|ti|tuo|tua|qui|anche|se|o|puoi|può|sapere|più|questo|questa|come|molto|ma|non|una|dei|delle)\b/gi,
  pt: /\b(o|a|os|as|um|uma|e|de|do|da|que|em|para|com|é|são|está|estão|você|seu|sua|aqui|também|se|ou|pode|saber|mais|este|esta|como|muito|mas|não|uma|dos|das)\b/gi,
  tr: /\b(ve|bir|bu|için|ile|de|da|mi|mı|mu|mü|çok|daha|gibi|ama|veya|sen|siz|ben|biz|var|yok|olan|olarak|sonra|önce|burada|lütfen|bilgi|ver)\b/gi,
};

const SCRIPT_MARKERS = {
  hi: /[\u0900-\u097F]/g,
  ru: /[\u0400-\u04FF]/g,
  ja: /[\u3040-\u30FF\u4E00-\u9FFF]/g,
  ko: /[\uAC00-\uD7AF]/g,
  zh: /[\u4E00-\u9FFF]/g,
};

export function normalizeLocale(raw) {
  const code = String(raw || "en")
    .trim()
    .toLowerCase()
    .split(/[-_]/)[0];
  return CONCIERGE_LOCALES[code] ? code : "en";
}

export function localeLanguageName(raw) {
  return CONCIERGE_LOCALES[normalizeLocale(raw)].name;
}

export function languagePromptLines(raw) {
  const locale = normalizeLocale(raw);
  const { name, native } = CONCIERGE_LOCALES[locale];
  return [
    "CONVERSATION LANGUAGE (mandatory): Reply entirely in the language the traveler is using in their latest message.",
    "If they speak or write German, every customer-facing sentence is German. If they speak or write Spanish, the whole reply is Spanish. Same for every other language.",
    "Do not mix languages in one reply — never open in German and continue in English, or the reverse.",
    `If the latest message is too short to tell the language (ok, yes, a venue name), use the app language: ${name} (${native}, locale ${locale}).`,
    "Keep official venue, neighborhood, dish, and brand names in their original form.",
  ];
}

function scoreUtterance(text, locale) {
  const prose = String(text || "");
  if (SCRIPT_MARKERS[locale]) return countMatches(prose, SCRIPT_MARKERS[locale]);
  let score = countMatches(prose, LATIN_MARKERS[locale]);
  if (locale === "de" && /[äöüß]/i.test(prose)) score += 3;
  if (locale === "de" && /\b(kannst|könntest|möchte|bitte|danke|welche|welcher|empfehlen|guten|gute|essen|abend)\b/i.test(prose)) {
    score += 2;
  }
  if (locale === "es" && /[ñ¿¡]/i.test(prose)) score += 2;
  if (locale === "fr" && /[àâçéèêëîïôùû]/i.test(prose)) score += 2;
  if (locale === "pt" && /[ãõáâêôç]/i.test(prose)) score += 2;
  if (locale === "it" && /\b(ciao|grazie|perché|vorrei|consigli)\b/i.test(prose)) score += 2;
  if (locale === "tr" && /[ğıüşöçİ]/i.test(prose)) score += 2;
  return score;
}

export function detectUtteranceLocale(text, fallbackLocale) {
  const fallback = normalizeLocale(fallbackLocale);
  const prose = String(text || "").trim();
  if (prose.replace(/[^\p{L}]/gu, "").length < 8) return fallback;
  const scores = Object.keys(CONCIERGE_LOCALES).map((code) => ({
    code,
    score: scoreUtterance(prose, code),
  }));
  scores.sort((a, b) => b.score - a.score);
  const best = scores[0];
  const second = scores[1]?.score || 0;
  if (best.score >= 2 && best.score > second) return best.code;
  return fallback;
}

function countMatches(text, re) {
  if (!re) return 0;
  const copy = new RegExp(re.source, re.flags);
  return (String(text).match(copy) || []).length;
}

function proseForLanguageCheck(reply) {
  return String(reply || "")
    .replace(/\*\*[^*]+\*\*/g, " ")
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/[0-9$€£¥%#@]+/g, " ");
}

export function localeMatchScore(reply, rawLocale) {
  const locale = normalizeLocale(rawLocale);
  const prose = proseForLanguageCheck(reply);
  if (SCRIPT_MARKERS[locale]) {
    return countMatches(prose, SCRIPT_MARKERS[locale]);
  }
  return countMatches(prose, LATIN_MARKERS[locale]);
}

export function replyMatchesLocale(reply, rawLocale) {
  const locale = normalizeLocale(rawLocale);
  const text = String(reply || "").trim();
  if (!text) return false;
  const prose = proseForLanguageCheck(text);
  const letters = prose.replace(/[^\p{L}]/gu, "");
  if (letters.length < 16) return true;

  if (SCRIPT_MARKERS[locale]) {
    const scriptHits = countMatches(prose, SCRIPT_MARKERS[locale]);
    const english = countMatches(prose, LATIN_MARKERS.en);
    if (scriptHits >= 6) return true;
    if (english >= 5 && scriptHits < 3) return false;
    return scriptHits > 0 || english < 4;
  }

  const target = countMatches(prose, LATIN_MARKERS[locale]);
  const english = countMatches(prose, LATIN_MARKERS.en);

  if (locale === "en") {
    const otherBest = Math.max(
      ...Object.keys(LATIN_MARKERS)
        .filter((k) => k !== "en")
        .map((k) => countMatches(prose, LATIN_MARKERS[k])),
      countMatches(prose, SCRIPT_MARKERS.ru),
      countMatches(prose, SCRIPT_MARKERS.hi),
      countMatches(prose, SCRIPT_MARKERS.ja),
      countMatches(prose, SCRIPT_MARKERS.ko),
      countMatches(prose, SCRIPT_MARKERS.zh),
    );
    if (otherBest >= 6 && otherBest > english * 1.4) return false;
    return true;
  }

  if (target >= 3 && target + 1 >= english) return true;
  if (english >= 5 && target <= 2) return false;
  if (english >= 4 && english > target * 2) return false;
  return target > 0 || english < 4;
}

export function languageRetryInstruction(rawLocale) {
  const locale = normalizeLocale(rawLocale);
  const name = localeLanguageName(locale);
  return (
    `The traveler is speaking ${name}. ` +
    `Rewrite your previous reply so EVERY customer-facing sentence is in ${name}. ` +
    `Keep the same recommendations, facts, and venue names. Do not add new places. ` +
    `Do not mix languages.`
  );
}

export function diningInventRetryInstruction(invented, unusedVerified, rawLocale) {
  const locale = normalizeLocale(rawLocale);
  const name = localeLanguageName(locale);
  return (
    `Those recommendations included venues not in Luxora verified knowledge (${invented.join(", ")}). ` +
    "Rewrite using ONLY restaurant titles from the Trusted catalog / Independently discovered lists in your system instructions. " +
    (unusedVerified.length
      ? `Prefer these unused verified titles when they fit: ${unusedVerified.join(", ")}. `
      : "") +
    "If unused verified options are scarce, say so honestly — never invent names. " +
    `Write the entire rewrite in ${name}. Keep official restaurant names unchanged.`
  );
}

const DINING_FALLBACK = {
  en: {
    withTitles: (titles) =>
      "I stay with Luxora’s verified dining list rather than inventing new names. " +
      `Strong options still in our knowledge: ${titles}. ` +
      "Tell me a cuisine, neighborhood, or mood and I’ll narrow from those.",
    thin:
      "My verified dining inventory for this destination is thinner than your ask right now, " +
      "so I won’t invent restaurant names. Share a cuisine or area and I’ll work from what Luxora has confirmed.",
  },
  de: {
    withTitles: (titles) =>
      "Ich bleibe bei Luxoras geprüfter Restaurantliste und erfinde keine neuen Namen. " +
      `Starke Optionen in unserem Wissen: ${titles}. ` +
      "Nenne mir eine Küche, ein Viertel oder eine Stimmung, dann grenze ich das ein.",
    thin:
      "Mein geprüftes Restaurantwissen für dieses Ziel ist gerade knapper als deine Anfrage, " +
      "deshalb erfinde ich keine Restaurantnamen. Nenne eine Küche oder ein Viertel, dann arbeite ich mit dem, was Luxora bestätigt hat.",
  },
  es: {
    withTitles: (titles) =>
      "Me quedo con la lista verificada de restaurantes de Luxora y no invento nombres nuevos. " +
      `Buenas opciones que aún tenemos: ${titles}. ` +
      "Dime una cocina, un barrio o un ambiente y lo acoto.",
    thin:
      "Mi inventario verificado de restaurantes para este destino es ahora más limitado que tu petición, " +
      "así que no inventaré nombres. Indica una cocina o una zona y trabajaré con lo que Luxora ha confirmado.",
  },
  fr: {
    withTitles: (titles) =>
      "Je reste sur la liste de restaurants vérifiés de Luxora et je n’invente pas de nouveaux noms. " +
      `De bonnes options encore dans nos connaissances : ${titles}. ` +
      "Indiquez une cuisine, un quartier ou une ambiance et je préciserai.",
    thin:
      "Mon inventaire vérifié de restaurants pour cette destination est plus mince que votre demande, " +
      "donc je n’inventerai pas de noms. Indiquez une cuisine ou un quartier et je travaillerai avec ce que Luxora a confirmé.",
  },
  hi: {
    withTitles: (titles) =>
      "मैं Luxora की सत्यापित रेस्तरां सूची पर ही रहती हूँ और नए नाम नहीं गढ़ती। " +
      `हमारे ज्ञान में अभी ये अच्छे विकल्प हैं: ${titles}. ` +
      "कोई व्यंजन, इलाका या माहौल बताइए, मैं उसी से छाँट दूँगी।",
    thin:
      "इस गंतव्य के लिए मेरी सत्यापित रेस्तरां सूची अभी आपकी माँग से कम है, " +
      "इसलिए मैं नाम नहीं गढ़ूँगी। कोई व्यंजन या इलाका बताइए, मैं Luxora द्वारा पुष्टि की गई जानकारी से काम करूँगी।",
  },
  it: {
    withTitles: (titles) =>
      "Resto sulla lista verificata di ristoranti di Luxora e non invento nomi nuovi. " +
      `Opzioni solide ancora nelle nostre conoscenze: ${titles}. ` +
      "Dimmi una cucina, un quartiere o un’atmosfera e restringo la scelta.",
    thin:
      "Il mio inventario verificato di ristoranti per questa destinazione è più sottile della tua richiesta, " +
      "quindi non inventerò nomi. Indica una cucina o una zona e lavorerò con ciò che Luxora ha confermato.",
  },
  ja: {
    withTitles: (titles) =>
      "Luxoraが確認済みのレストラン一覧に留まり、新しい店名は作りません。" +
      `いまご案内できる候補は ${titles} です。` +
      "料理の種類、エリア、雰囲気を教えていただければ絞り込みます。",
    thin:
      "この目的地で確認できているレストラン情報が、今回のご希望より少ないため、店名は作りません。" +
      "料理やエリアを教えていただければ、Luxoraが確認済みの情報からご案内します。",
  },
  ko: {
    withTitles: (titles) =>
      "Luxora가 확인한 레스토랑 목록만 사용하고, 새로운 이름은 만들지 않습니다. " +
      `지금 안내할 수 있는 선택지는 ${titles} 입니다. ` +
      "요리, 동네, 분위기를 알려 주시면 그중에서 좁혀 드리겠습니다.",
    thin:
      "이 목적지의 확인된 레스토랑 정보가 지금 요청보다 부족해서 이름을 지어내지 않겠습니다. " +
      "요리나 지역을 알려 주시면 Luxora가 확인한 정보로 안내하겠습니다.",
  },
  pt: {
    withTitles: (titles) =>
      "Fico com a lista verificada de restaurantes da Luxora e não invento nomes novos. " +
      `Boas opções ainda no nosso conhecimento: ${titles}. ` +
      "Diga uma cozinha, um bairro ou um clima e eu afunilo.",
    thin:
      "O meu inventário verificado de restaurantes para este destino está mais curto do que o seu pedido, " +
      "por isso não inventarei nomes. Indique uma cozinha ou uma zona e trabalharei com o que a Luxora confirmou.",
  },
  ru: {
    withTitles: (titles) =>
      "Я опираюсь на проверенный список ресторанов Luxora и не придумываю новые названия. " +
      `Сильные варианты из наших знаний: ${titles}. ` +
      "Назовите кухню, район или настроение — и я сузю выбор.",
    thin:
      "Проверенных ресторанов по этому направлению сейчас меньше, чем нужно для вашего запроса, " +
      "поэтому я не буду придумывать названия. Назовите кухню или район — я отвечу по тому, что Luxora уже подтвердила.",
  },
  tr: {
    withTitles: (titles) =>
      "Luxora’nın doğrulanmış restoran listesinde kalıyorum ve yeni isimler uydurmuyorum. " +
      `Bilgimizdeki güçlü seçenekler: ${titles}. ` +
      "Bir mutfak, semt veya ruh hali söyleyin, seçenekleri daraltayım.",
    thin:
      "Bu destinasyon için doğrulanmış restoran bilgim şu an isteğinizden daha sınırlı, " +
      "bu yüzden restoran adı uydurmayacağım. Bir mutfak veya bölge söyleyin, Luxora’nın doğruladığı bilgilerle ilerleyeyim.",
  },
  zh: {
    withTitles: (titles) =>
      "我会只用 Luxora 已核实的餐厅名单，不会编造新店名。" +
      `目前仍可推荐的选择有：${titles}。` +
      "告诉我菜系、街区或氛围，我再帮你缩小范围。",
    thin:
      "这个目的地目前已核实的餐厅信息比你的需求更少，所以我不会编造店名。" +
      "告诉我菜系或区域，我会根据 Luxora 已确认的信息来推荐。",
  },
};

export function localizedDiningInventFallback(rawLocale, titles) {
  const locale = normalizeLocale(rawLocale);
  const pack = DINING_FALLBACK[locale] || DINING_FALLBACK.en;
  const list = (titles || []).filter(Boolean);
  if (list.length) return pack.withTitles(list.join(", "));
  return pack.thin;
}

const PLACE_SKIP_RE =
  /^(option [ab]|day \d+|map and timeline|trips tab|civil war|united states|south carolina|north carolina|west virginia|lowcountry|historic district|wisconsin river|cass river|central florida|international drive|theme parks?)$/i;

const RECOMMEND_FRAME_RE =
  /\b(visit|stroll|start(?: your day)?|recommend|try|go to|head to|see|explore|dine at|eat at|consider|stop at|book)\b/i;

function sentenceAround(text, index) {
  const start = Math.max(0, text.lastIndexOf(".", index - 1) + 1);
  const endDot = text.indexOf(".", index);
  const end = endDot === -1 ? text.length : endDot;
  return text.slice(start, end);
}

export function inventedNamedPlaces(reply, allowedTitles, cityName = "") {
  const allowed = [...(allowedTitles || [])]
    .map((t) => String(t || "").toLowerCase().trim())
    .filter(Boolean);
  const city = String(cityName || "")
    .toLowerCase()
    .trim();
  const found = [];
  const text = String(reply || "");
  const spans = [
    ...text.matchAll(/\*\*([^*]{2,80})\*\*/g),
    ...text.matchAll(
      /\b((?:The|A|An)\s+)?([A-Z][A-Za-z'’.-]+(?:\s+[A-Z][A-Za-z'’.-]+){1,6})\b/g,
    ),
  ];
  for (const match of spans) {
    const bold = match[0].startsWith("**");
    const name = String(bold ? match[1] : match[0])
      .replace(/\*\*/g, "")
      .replace(/\s+/g, " ")
      .replace(
        /^(Visit|See|Try|Start|Consider|Explore|Don't|Do|For|After|Next|Then|Also)\s+/i,
        "",
      )
      .trim();
    if (!name || name.length < 4) continue;
    const lower = name.toLowerCase();
    if (city && lower === city) continue;
    if (PLACE_SKIP_RE.test(name)) continue;
    if (/^(here|there|this|that|these|those|please|thanks)\b/i.test(name)) continue;
    // Bare geography in an advice sentence is not a venue recommendation.
    // Bold titles and names framed as stops still have to be verified.
    if (!bold && !RECOMMEND_FRAME_RE.test(sentenceAround(text, match.index ?? 0))) {
      continue;
    }
    const hit = allowed.some(
      (t) => t === lower || lower.includes(t) || t.includes(lower),
    );
    if (!hit) found.push(name);
  }
  return [...new Set(found)];
}

const PLACE_FALLBACK = {
  en: {
    withTitles: (titles) =>
      "I stay with Luxora’s verified and trusted destination knowledge rather than inventing place names. " +
      `Confirmed options currently available: ${titles}. ` +
      "Ask about a category or area and I’ll narrow from those.",
    thin:
      "Verified named places for this destination are still limited, so I won’t invent attraction, lodging, or restaurant names. " +
      "I can talk through categories, or you can ask again after more places are independently confirmed.",
  },
  de: {
    withTitles: (titles) =>
      "Ich bleibe bei Luxoras geprüftem Reisewissen und erfinde keine Ortsnamen. " +
      `Bestätigte Optionen: ${titles}. ` +
      "Nenne eine Kategorie oder Gegend, dann grenze ich das ein.",
    thin:
      "Für dieses Ziel sind bestätigte Ortsnamen noch begrenzt, deshalb erfinde ich keine Attraktionen, Unterkünfte oder Restaurants. " +
      "Ich kann Kategorien besprechen, oder du fragst erneut, sobald mehr Orte unabhängig bestätigt sind.",
  },
  es: {
    withTitles: (titles) =>
      "Me quedo con el conocimiento verificado de Luxora y no invento nombres de lugares. " +
      `Opciones confirmadas: ${titles}. ` +
      "Dime una categoría o una zona y lo acoto.",
    thin:
      "Los nombres verificados para este destino aún son limitados, así que no inventaré atracciones, alojamientos ni restaurantes. " +
      "Puedo hablar de categorías, o puedes preguntar de nuevo cuando haya más lugares confirmados.",
  },
  fr: {
    withTitles: (titles) =>
      "Je reste sur les connaissances vérifiées de Luxora et je n’invente pas de noms de lieux. " +
      `Options confirmées : ${titles}. ` +
      "Indiquez une catégorie ou un quartier et je préciserai.",
    thin:
      "Les noms vérifiés pour cette destination sont encore limités, donc je n’inventerai pas d’attractions, d’hébergements ou de restaurants. " +
      "Je peux parler de catégories, ou vous pouvez redemander lorsque davantage de lieux seront confirmés.",
  },
  hi: {
    withTitles: (titles) =>
      "मैं Luxora के सत्यापित ज्ञान पर रहती हूँ और जगहों के नाम नहीं गढ़ती। " +
      `पुष्टि किए गए विकल्प: ${titles}. ` +
      "कोई श्रेणी या इलाका बताइए, मैं उसी से छाँट दूँगी।",
    thin:
      "इस गंतव्य के लिए सत्यापित नाम अभी सीमित हैं, इसलिए मैं आकर्षण, ठहरने या रेस्तरां के नाम नहीं गढ़ूँगी। " +
      "मैं श्रेणियों पर बात कर सकती हूँ, या और जगहें पुष्टि होने पर आप फिर पूछ सकते हैं।",
  },
  it: {
    withTitles: (titles) =>
      "Resto sulle conoscenze verificate di Luxora e non invento nomi di luoghi. " +
      `Opzioni confermate: ${titles}. ` +
      "Dimmi una categoria o una zona e restringo la scelta.",
    thin:
      "I nomi verificati per questa destinazione sono ancora limitati, quindi non inventerò attrazioni, alloggi o ristoranti. " +
      "Posso parlare di categorie, oppure puoi richiedere di nuovo quando più luoghi saranno confermati.",
  },
  ja: {
    withTitles: (titles) =>
      "Luxoraの確認済み情報に留まり、地名は作りません。" +
      `確認できている候補は ${titles} です。` +
      "カテゴリやエリアを教えていただければ絞り込みます。",
    thin:
      "この目的地で確認できている名称はまだ限られているため、観光・宿泊・レストラン名は作りません。" +
      "カテゴリでご案内できます。より多くの場所が確認できたら、またお尋ねください。",
  },
  ko: {
    withTitles: (titles) =>
      "Luxora가 확인한 정보에만 머물고, 장소 이름은 만들지 않습니다. " +
      `확인된 선택지: ${titles}. ` +
      "분류나 지역을 알려 주시면 그중에서 좁혀 드리겠습니다.",
    thin:
      "이 목적지의 확인된 이름은 아직 제한적이어서 명소, 숙소, 레스토랑 이름을 지어내지 않겠습니다. " +
      "분류로 안내할 수 있고, 더 많은 장소가 확인되면 다시 물어봐 주세요.",
  },
  pt: {
    withTitles: (titles) =>
      "Fico com o conhecimento verificado da Luxora e não invento nomes de lugares. " +
      `Opções confirmadas: ${titles}. ` +
      "Diga uma categoria ou uma zona e eu afunilo.",
    thin:
      "Os nomes verificados para este destino ainda são limitados, por isso não inventarei atrações, hospedagens ou restaurantes. " +
      "Posso falar de categorias, ou você pode perguntar de novo quando mais lugares estiverem confirmados.",
  },
  ru: {
    withTitles: (titles) =>
      "Я опираюсь на проверенные знания Luxora и не придумываю названия мест. " +
      `Подтверждённые варианты: ${titles}. ` +
      "Назовите категорию или район — и я сузю выбор.",
    thin:
      "Проверенных названий по этому направлению пока мало, поэтому я не буду придумывать достопримечательности, жильё или рестораны. " +
      "Могу говорить о категориях, или спросите снова, когда подтвердят больше мест.",
  },
  tr: {
    withTitles: (titles) =>
      "Luxora’nın doğrulanmış bilgisine bağlı kalıyorum ve yer adı uydurmuyorum. " +
      `Doğrulanmış seçenekler: ${titles}. ` +
      "Bir kategori veya bölge söyleyin, seçenekleri daraltayım.",
    thin:
      "Bu destinasyon için doğrulanmış adlar hâlâ sınırlı, bu yüzden gezilecek yer, konaklama veya restoran adı uydurmayacağım. " +
      "Kategorilerden bahsedebilirim; daha fazla yer doğrulanınca yeniden sorabilirsiniz.",
  },
  zh: {
    withTitles: (titles) =>
      "我会只用 Luxora 已核实的信息，不会编造地点名称。" +
      `目前已确认的选择有：${titles}。` +
      "告诉我类别或区域，我再帮你缩小范围。",
    thin:
      "这个目的地目前已核实的名称仍然有限，所以我不会编造景点、住宿或餐厅名称。" +
      "我可以按类别说明；等更多地点确认后，你可以再问一次。",
  },
};

export function localizedPlaceInventFallback(rawLocale, titles) {
  const locale = normalizeLocale(rawLocale);
  const pack = PLACE_FALLBACK[locale] || PLACE_FALLBACK.en;
  const list = (titles || []).filter(Boolean);
  if (list.length) return pack.withTitles(list.join(", "));
  return pack.thin;
}
