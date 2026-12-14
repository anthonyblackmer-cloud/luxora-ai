/// Localized spoken acknowledgments for Luxora voice while research runs.
///
/// Kept as a data map (not ARB) so TTS can warm-cache fixed phrases without
/// regenerating the full l10n suite. Covers every [AppLocalizations] locale.
library;

import 'dart:math';

/// Whether [message] likely needs research / extended processing (ack worth it).
bool needsResearchAcknowledgment(String message) {
  final t = message.trim().toLowerCase();
  if (t.isEmpty) return false;

  // Short social / confirmation turns — answer immediately, no ack.
  const instant = {
    'hi',
    'hello',
    'hey',
    'thanks',
    'thank you',
    'thx',
    'ok',
    'okay',
    'yes',
    'no',
    'yep',
    'nope',
    'bye',
    'goodbye',
    'good morning',
    'good evening',
    'good night',
    'hola',
    'bonjour',
    'ciao',
    'salut',
    'gracias',
    'merci',
    'danke',
    'спасибо',
    'ありがとう',
    '谢谢',
    '謝謝',
  };
  if (instant.contains(t)) return false;
  if (t.length <= 12 && !t.contains(' ')) return false;

  if (t.length >= 48) return true;

  const researchHints = [
    'recommend',
    'suggestion',
    'suggest',
    'find',
    'where',
    'best',
    'plan',
    'itinerary',
    'restaurant',
    'dinner',
    'lunch',
    'brunch',
    'hidden',
    'gem',
    'local',
    'compare',
    'options',
    'look into',
    'look up',
    'research',
    'what should',
    'help me',
    'show me',
    'tell me about',
    'near',
    'around',
    'day trip',
    'museum',
    'attraction',
    'hotel',
    'beach',
    'spring',
    'park',
    'weather',
    'tonight',
    'tomorrow',
    'family',
    'romantic',
    'budget',
    'expensive',
    'kids',
    'recommend',
    // ES / FR / DE / IT / PT / RU / ZH / JA / KO / HI / TR (common stems)
    'recomienda',
    'dónde',
    'donde',
    'restaurante',
    'sugger',
    'où ',
    'ou ',
    'meilleur',
    'wo ',
    'empfehl',
    'ristorante',
    'dove ',
    'melhor',
    'onde ',
    'посовет',
    'где ',
    'ресторан',
    'おすすめ',
    'どこ',
    '추천',
    '어디',
    'सुझा',
    'कहाँ',
    'öner',
    'nerede',
    '推荐',
    '哪裡',
    '哪里',
    '餐廳',
    '餐厅',
  ];
  for (final h in researchHints) {
    if (t.contains(h)) return true;
  }
  return t.split(RegExp(r'\s+')).length >= 8;
}

/// Fixed acknowledgment / progress copy per language code.
abstract final class ConciergeVoiceAcknowledgments {
  static final _rng = Random();

  static const Map<String, List<String>> _acks = {
    'en': [
      'Of course! Let me look into that for you.',
      'Absolutely! Give me a moment to find the best options.',
      'Let me check a few things for you.',
      "I'd love to help you with that.",
      'Let me put something special together for you.',
      "This might take a moment, but I'll see what I can find.",
    ],
    'es': [
      '¡Claro! Déjame investigar eso para ti.',
      '¡Por supuesto! Dame un momento para encontrar las mejores opciones.',
      'Déjame revisar un par de cosas.',
      'Me encantaría ayudarte con eso.',
      'Voy a armar algo especial para ti.',
      'Puede tomar un momento, pero veré qué encuentro.',
    ],
    'fr': [
      'Bien sûr ! Laissez-moi vérifier cela pour vous.',
      'Absolument ! Un instant pour trouver les meilleures options.',
      'Je vais vérifier quelques détails.',
      "J'aimerais beaucoup vous aider.",
      'Je vais préparer quelque chose de spécial.',
      'Cela peut prendre un moment, mais je vais voir ce que je trouve.',
    ],
    'de': [
      'Natürlich! Ich schaue das für Sie nach.',
      'Absolut! Einen Moment, ich finde die besten Optionen.',
      'Ich prüfe kurz ein paar Dinge für Sie.',
      'Das helfe ich Ihnen gerne.',
      'Ich stelle etwas Besonderes für Sie zusammen.',
      'Das kann einen Moment dauern, aber ich schaue nach.',
    ],
    'it': [
      'Certo! Controllo subito per te.',
      'Assolutamente! Un momento per trovare le opzioni migliori.',
      'Fammi controllare un paio di cose.',
      'Mi farebbe piacere aiutarti.',
      'Prepariamo qualcosa di speciale.',
      'Potrebbe volerci un momento, ma vedo cosa trovo.',
    ],
    'pt': [
      'Claro! Deixa eu verificar isso para você.',
      'Com certeza! Um momento para encontrar as melhores opções.',
      'Vou checar algumas coisas para você.',
      'Adoraria te ajudar com isso.',
      'Vou montar algo especial para você.',
      'Pode levar um momento, mas vou ver o que encontro.',
    ],
    'ru': [
      'Конечно! Сейчас посмотрю для вас.',
      'Обязательно! Дайте секунду найти лучшие варианты.',
      'Проверю несколько деталей.',
      'С удовольствием помогу.',
      'Соберу для вас что-то особенное.',
      'Это может занять мгновение, но я посмотрю.',
    ],
    'zh': [
      '当然！我这就帮你查一下。',
      '没问题！给我一点时间找最好的选择。',
      '我先帮你核对几件事。',
      '很乐意帮你。',
      '我来为你准备一些特别的建议。',
      '可能需要一点点时间，我会认真找找。',
    ],
    'ja': [
      'もちろんです。すぐに調べますね。',
      '承知しました。少しお時間をください。',
      'いくつか確認してみます。',
      '喜んでお手伝いします。',
      '特別なご提案をまとめますね。',
      '少々お時間をいただきますが、調べてみます。',
    ],
    'ko': [
      '물론이죠! 바로 찾아볼게요.',
      '네! 잠깐만 최고의 옵션을 찾아볼게요.',
      '몇 가지 확인해볼게요.',
      '기꺼이 도와드릴게요.',
      '특별한 제안을 준비해볼게요.',
      '잠시 걸릴 수 있지만 찾아볼게요.',
    ],
    'hi': [
      'ज़रूर! मैं अभी आपके लिए देखती हूँ।',
      'बिल्कुल! सबसे अच्छे विकल्प ढूँढने दीजिए।',
      'मैं कुछ बातें जाँच लेती हूँ।',
      'मुझे इसमें मदद करके खुशी होगी।',
      'मैं आपके लिए कुछ ख़ास तैयार करती हूँ।',
      'थोड़ा समय लग सकता है, पर मैं देखूँगी।',
    ],
    'tr': [
      'Tabii! Hemen bakıyorum.',
      'Kesinlikle! En iyi seçenekleri bulmam için bir an.',
      'Birkaç şeyi kontrol edeyim.',
      'Buna yardımcı olmaktan mutluluk duyarım.',
      'Sizin için özel bir şey hazırlayayım.',
      'Biraz sürebilir ama bakacağım.',
    ],
  };

  static const Map<String, List<String>> _progress = {
    'en': [
      "I'm checking which of these experiences would work best together.",
      "Still comparing a few options that fit what you asked for.",
      "Thanks for your patience — I'm almost ready with something for you.",
    ],
    'es': [
      'Estoy viendo qué experiencias encajan mejor juntas.',
      'Sigo comparando opciones según lo que pediste.',
      'Gracias por tu paciencia — casi listo.',
    ],
    'fr': [
      'Je vérifie quelles expériences iraient bien ensemble.',
      'Je compare encore quelques options selon votre demande.',
      'Merci pour votre patience — c’est presque prêt.',
    ],
    'de': [
      'Ich prüfe, welche Erlebnisse gut zusammenpassen.',
      'Ich vergleiche noch ein paar passende Optionen.',
      'Danke für Ihre Geduld — ich bin gleich soweit.',
    ],
    'it': [
      'Sto valutando quali esperienze funzionano meglio insieme.',
      'Sto ancora confrontando alcune opzioni adatte a te.',
      'Grazie per la pazienza — ci sono quasi.',
    ],
    'pt': [
      'Estou vendo quais experiências combinam melhor.',
      'Ainda comparando algumas opções do que você pediu.',
      'Obrigada pela paciência — quase lá.',
    ],
    'ru': [
      'Смотрю, какие впечатления лучше сочетаются.',
      'Ещё сравниваю варианты под ваш запрос.',
      'Спасибо за терпение — почти готово.',
    ],
    'zh': [
      '我在确认哪些体验更适合一起安排。',
      '还在对照你的需求比较几个选项。',
      '感谢耐心等待，快好了。',
    ],
    'ja': [
      'どの体験を組み合わせると良いか確認しています。',
      'ご希望に合う選択肢を比べています。',
      'お待たせしています。もうすぐです。',
    ],
    'ko': [
      '어떤 경험들을 함께 묶는 게 좋을지 보고 있어요.',
      '요청하신 내용에 맞는 옵션을 비교 중이에요.',
      '기다려 주셔서 감사해요. 거의 다 됐어요.',
    ],
    'hi': [
      'देख रही हूँ कौन-से अनुभव साथ अच्छे रहेंगे।',
      'आपकी ज़रूरत के मुताबिक विकल्प मिला रही हूँ।',
      'धन्यवाद, बस हो ही गया।',
    ],
    'tr': [
      'Hangi deneyimlerin birlikte daha iyi gideceğini bakıyorum.',
      'İstediğinize uyan seçenekleri karşılaştırmaya devam ediyorum.',
      'Sabrınız için teşekkürler — neredeyse bitti.',
    ],
  };

  /// Soft clarifying questions while research continues (cached TTS — no extra chat call).
  static const Map<String, Map<String, String>> _followUps = {
    'pace': {
      'en':
          "While I'm checking those options, are you looking for something more relaxing or adventurous?",
      'es':
          'Mientras reviso opciones, ¿buscas algo más relajado o más de aventura?',
      'fr':
          'Pendant que je regarde, préférez-vous plutôt détente ou aventure ?',
      'de':
          'Während ich nachschaue — eher entspannt oder abenteuerlich?',
      'it':
          'Mentre controllo, preferisci qualcosa di più rilassante o avventuroso?',
      'pt':
          'Enquanto eu verifico, você prefere algo mais relaxante ou aventureiro?',
      'ru':
          'Пока я смотрю варианты — вам больше отдыха или приключений?',
      'zh': '我在查的同时想确认一下：你更想轻松一点，还是更有冒险感？',
      'ja': '調べている間に伺います。リラックス寄りと冒険寄り、どちらが近いですか？',
      'ko': '찾아보는 동안요—더 여유로운 쪽인가요, 아니면 모험적인 쪽인가요?',
      'hi': 'मैं देख रही हूँ — आपको ज़्यादा आराम चाहिए या एडवेंचर?',
      'tr': 'Bakarken sorayım—daha sakin mi, yoksa daha maceracı mı?',
    },
    'companions': {
      'en':
          "Quickly, while I look — is this mainly for the two of you, or is family joining?",
      'es':
          'Rápido, mientras miro — ¿es más para ustedes dos, o va la familia?',
      'fr':
          'Pendant que je cherche — plutôt pour vous deux, ou en famille ?',
      'de':
          'Kurz nachgefragt — eher zu zweit oder mit Familie?',
      'it':
          'Velocemente: è soprattutto per voi due, o c’è anche famiglia?',
      'pt':
          'Bem rápido: é mais para vocês dois, ou a família vem junto?',
      'ru': 'Пока ищу — это в основном для двоих или с семьёй?',
      'zh': '我查的时候确认一下：主要是两个人，还是有家人一起？',
      'ja': '調べつつ確認です。お二人中心ですか、ご家族も一緒ですか？',
      'ko': '찾아보는 동안요—둘이 중심인가요, 가족이 함께인가요?',
      'hi': 'मैं देख रही हूँ — ये खास तौर पर आप दोनों के लिए है या परिवार भी साथ है?',
      'tr': 'Bakarken kısaca—daha çok ikiniz için mi, yoksa aile de var mı?',
    },
    'dining': {
      'en':
          "While I put this together — any dining mood I should lean toward: casual local, or something more special?",
      'es':
          'Mientras armo esto — ¿comida más local y casual, o algo más especial?',
      'fr':
          'Pendant que je prépare — plutôt cuisine locale décontractée, ou quelque chose de plus spécial ?',
      'de':
          'Während ich plane — eher lässig lokal oder etwas Besonderes zum Essen?',
      'it':
          'Mentre preparo: cucina locale informale, o qualcosa di più speciale?',
      'pt':
          'Enquanto monto: comida local e casual, ou algo mais especial?',
      'ru': 'Пока собираю план — еда попроще локальная или что-то особенное?',
      'zh': '我在整理时想问：用餐更偏轻松在地，还是想特别一点？',
      'ja': 'まとめている間に。お食事はカジュアルな地元寄りと、特別め、どちら寄りですか？',
      'ko': '정리하는 동안요—식사는 캐주얼한 로컬 쪽인가요, 좀 더 특별한 쪽인가요?',
      'hi': 'मैं प्लान बना रही हूँ — खाना कैज़ुअल लोकल चाहिए या कुछ ख़ास?',
      'tr': 'Hazırlarken—yemek daha rahat yerel mi, yoksa daha özel mi olsun?',
    },
    'budget': {
      'en':
          "One quick note while I research — should I keep things moderate, or is it fine to include a few splurge moments?",
      'es':
          'Una nota rápida — ¿lo mantengo moderado, o puedo incluir algún momento más especial?',
      'fr':
          'Pendant ma recherche — plutôt budget modéré, ou quelques moments plus généreux ?',
      'de':
          'Kurz: eher moderat halten, oder dürfen ein paar besondere Splurges dabei sein?',
      'it':
          'Una cosa veloce: resto sul moderato, o posso includere qualche momento più speciale?',
      'pt':
          'Bem rápido: mantenho no moderado, ou posso incluir alguns momentos especiais?',
      'ru': 'Пока ищу — держать умеренно или можно пару более щедрых моментов?',
      'zh': '我查的时候确认一下：整体偏适中，还是可以加一点小奢华？',
      'ja': '調べつつ一点だけ。全体は控えめと、少し贅沢を混ぜるの、どちらが近いですか？',
      'ko': '찾아보는 동안요—전체는 적당히, 아니면 조금 특별한 순간도 괜찮을까요?',
      'hi': 'मैं देख रही हूँ — बजट मध्यम रखूँ या कुछ स्पेशल मोमेंट भी ठीक हैं?',
      'tr': 'Bakarken kısaca—daha dengeli mi tutayım, yoksa birkaç özel an da olabilir mi?',
    },
  };

  static const Map<String, String> _gotIt = {
    'en': "Got it — I'll keep that in mind.",
    'es': 'Entendido — lo tendré en cuenta.',
    'fr': "Compris — j'en tiendrai compte.",
    'de': 'Verstanden — das behalte ich im Blick.',
    'it': 'Perfetto — lo terrò presente.',
    'pt': 'Entendi — vou levar isso em conta.',
    'ru': 'Поняла — учту это.',
    'zh': '好的，我会记住。',
    'ja': '了解です。それを踏まえて進めますね。',
    'ko': '알겠어요. 그걸 반영할게요.',
    'hi': 'समझ गई — इसे ध्यान में रखूँगी।',
    'tr': 'Anladım — bunu dikkate alacağım.',
  };

  static const Map<String, String> _statusLooking = {
    'en': 'Looking into that…',
    'es': 'Investigando…',
    'fr': 'Je regarde ça…',
    'de': 'Ich schaue nach…',
    'it': 'Sto controllando…',
    'pt': 'Estou verificando…',
    'ru': 'Ищу варианты…',
    'zh': '正在为你查找…',
    'ja': '調べています…',
    'ko': '찾아보는 중…',
    'hi': 'देख रही हूँ…',
    'tr': 'Bakıyorum…',
  };

  static String _lang(String languageCode) {
    final code = languageCode.toLowerCase().split(RegExp(r'[-_]')).first;
    if (_acks.containsKey(code)) return code;
    return 'en';
  }

  static List<String> acknowledgmentPhrases(String languageCode) =>
      List<String>.from(_acks[_lang(languageCode)] ?? _acks['en']!);

  static List<String> progressPhrases(String languageCode) =>
      List<String>.from(_progress[_lang(languageCode)] ?? _progress['en']!);

  static String statusLooking(String languageCode) =>
      _statusLooking[_lang(languageCode)] ?? _statusLooking['en']!;

  /// Rotating pick — avoids repeating the previous phrase when possible.
  static String pickAcknowledgment(
    String languageCode, {
    String? avoidPhrase,
  }) {
    final list = acknowledgmentPhrases(languageCode);
    if (list.isEmpty) return "Let me check a few things for you.";
    if (list.length == 1) return list.first;
    var pick = list[_rng.nextInt(list.length)];
    if (avoidPhrase != null && pick == avoidPhrase) {
      pick = list[_rng.nextInt(list.length)];
    }
    return pick;
  }

  static String pickProgress(String languageCode, {String? avoidPhrase}) {
    final list = progressPhrases(languageCode);
    if (list.isEmpty) {
      return "I'm checking which of these experiences would work best together.";
    }
    var pick = list[_rng.nextInt(list.length)];
    if (avoidPhrase != null && list.length > 1 && pick == avoidPhrase) {
      pick = list.firstWhere((p) => p != avoidPhrase, orElse: () => pick);
    }
    return pick;
  }

  static String? followUpPhrase(String languageCode, String followUpId) {
    final map = _followUps[followUpId];
    if (map == null) return null;
    final lang = _lang(languageCode);
    return map[lang] ?? map['en'];
  }

  static String gotItPhrase(String languageCode) =>
      _gotIt[_lang(languageCode)] ?? _gotIt['en']!;

  static List<String> followUpPhrases(String languageCode) {
    final lang = _lang(languageCode);
    return _followUps.values
        .map((m) => m[lang] ?? m['en']!)
        .where((s) => s.trim().isNotEmpty)
        .toList();
  }

  /// All phrases that should be warm-cached for [languageCode].
  static List<String> cacheWarmPhrases(String languageCode) {
    final set = <String>{
      ...acknowledgmentPhrases(languageCode),
      ...progressPhrases(languageCode),
      ...followUpPhrases(languageCode),
      gotItPhrase(languageCode),
    };
    return set.toList();
  }
}
