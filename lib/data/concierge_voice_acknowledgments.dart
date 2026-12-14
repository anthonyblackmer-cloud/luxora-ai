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
      "Still working on this — I'll have something for you shortly.",
      "Thanks for your patience — I'm almost there.",
    ],
    'es': [
      'Sigo trabajando en ello — enseguida te traigo algo.',
      'Gracias por tu paciencia — casi listo.',
    ],
    'fr': [
      "Je m'en occupe encore — j'arrive tout de suite.",
      'Merci pour votre patience — c’est presque prêt.',
    ],
    'de': [
      'Ich bin noch dabei — gleich habe ich etwas für Sie.',
      'Danke für Ihre Geduld — ich bin gleich soweit.',
    ],
    'it': [
      'Ci sto ancora lavorando — a breve ti porto qualcosa.',
      'Grazie per la pazienza — ci sono quasi.',
    ],
    'pt': [
      'Ainda estou nisso — já te trago algo.',
      'Obrigada pela paciência — quase lá.',
    ],
    'ru': [
      'Ещё работаю над этим — скоро будет ответ.',
      'Спасибо за терпение — почти готово.',
    ],
    'zh': [
      '还在帮你查，马上就好。',
      '感谢耐心等待，快好了。',
    ],
    'ja': [
      'もう少しお待ちください。すぐにご案内します。',
      'お待たせしています。もうすぐです。',
    ],
    'ko': [
      '아직 확인 중이에요. 곧 알려드릴게요.',
      '기다려 주셔서 감사해요. 거의 다 됐어요.',
    ],
    'hi': [
      'मैं अभी भी देख रही हूँ — जल्दी बताऊँगी।',
      'धन्यवाद, बस हो ही गया।',
    ],
    'tr': [
      'Hâlâ bakıyorum — birazdan ileteceğim.',
      'Sabrınız için teşekkürler — neredeyse bitti.',
    ],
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
      return "Still working on this — I'll have something for you shortly.";
    }
    var pick = list[_rng.nextInt(list.length)];
    if (avoidPhrase != null && list.length > 1 && pick == avoidPhrase) {
      pick = list.firstWhere((p) => p != avoidPhrase, orElse: () => pick);
    }
    return pick;
  }

  /// All phrases that should be warm-cached for [languageCode] (acks + progress).
  static List<String> cacheWarmPhrases(String languageCode) {
    final set = <String>{
      ...acknowledgmentPhrases(languageCode),
      ...progressPhrases(languageCode),
    };
    return set.toList();
  }
}
