import 'package:flutter/material.dart';
import 'package:luxora_ai/models/partner_sponsorship.dart';

enum FeedItemKind {
  trending,
  newOpening,
  creatorPick,
  seasonal,
  viralSpot,
  liveUpdate,
}

class FeedItem {
  const FeedItem({
    required this.id,
    required this.kind,
    required this.title,
    required this.subtitle,
    required this.location,
    required this.headline,
    required this.socialProof,
    required this.gradient,
    this.isLive = false,
    this.sponsorship,
  });

  final String id;
  final FeedItemKind kind;
  final String title;
  final String subtitle;
  final String location;
  final String headline;
  final String socialProof;
  final List<Color> gradient;
  final bool isLive;
  final PartnerSponsorship? sponsorship;

  String get kindLabel => switch (kind) {
        FeedItemKind.trending => 'Trending now',
        FeedItemKind.newOpening => 'New opening',
        FeedItemKind.creatorPick => 'Creator pick',
        FeedItemKind.seasonal => 'Seasonal',
        FeedItemKind.viralSpot => 'Mood spotlight',
        FeedItemKind.liveUpdate => 'Live update',
      };
}

const discoveryFeed = [
  FeedItem(
    id: 'feed-rooftop-viral',
    kind: FeedItemKind.viralSpot,
    title: 'Luma on Park — closed',
    subtitle: 'Winter Park · permanently closed',
    location: 'Orlando metro',
    headline:
        'Luma on Park closed in 2020. This feed record is retained for saved-trip history and is not a live recommendation.',
    socialProof: 'Verified closure · not recommended',
    gradient: [Color(0xFFFB7185), Color(0xFFF97316), Color(0xFF4C1D95)],
  ),
  FeedItem(
    id: 'feed-disney-after-dark',
    kind: FeedItemKind.trending,
    title: 'Magic Kingdom after dark',
    subtitle: 'Lake Buena Vista',
    location: 'Orlando',
    headline:
        'Happily Ever After on the castle — rope drop mornings, parade midday, fireworks night.',
    socialProof: 'Trending · families + couples',
    gradient: [Color(0xFFD946EF), Color(0xFF7C3AED), Color(0xFF020617)],
  ),
  FeedItem(
    id: 'feed-new-wellness',
    kind: FeedItemKind.newOpening,
    title: 'Woodhouse Day Spa — Winter Park',
    subtitle: 'Park Avenue corridor',
    location: 'Winter Park, FL',
    headline:
        'Massage, facials, and quiet rooms minutes from Park Avenue — easy first-day reset.',
    socialProof: 'Book ahead · weekend slots fill',
    gradient: [Color(0xFFA78BFA), Color(0xFF6366F1), Color(0xFF1E293B)],
  ),
  FeedItem(
    id: 'feed-creator-keys',
    kind: FeedItemKind.creatorPick,
    title: 'Cocoa Beach pier sunset',
    subtitle: '@floridaluxlife pick',
    location: 'Space Coast',
    headline:
        'Creator-favorite post-park beach reset — pier tacos, Atlantic breeze, and a slower evening pace.',
    socialProof: 'Creator pick · pier + Atlantic breeze',
    gradient: [Color(0xFF38BDF8), Color(0xFF14B8A6), Color(0xFF0F172A)],
  ),
  FeedItem(
    id: 'feed-summer-springs',
    kind: FeedItemKind.seasonal,
    title: 'Kelly Park tube run',
    subtitle: 'Beat the heat · Rock Springs',
    location: 'Apopka, FL',
    headline:
        'Seasonal favorite: morning tube run at Kelly Park, then shaded lunch — built for July humidity.',
    socialProof: 'Seasonal · updated weekly',
    gradient: [Color(0xFF22D3EE), Color(0xFF059669), Color(0xFF134E4A)],
  ),
  FeedItem(
    id: 'feed-live-storm',
    kind: FeedItemKind.liveUpdate,
    title: 'Clearwater Beach — evening light',
    subtitle: 'Gulf coast · sunset window',
    location: 'Clearwater, FL',
    headline:
        'Live: west-facing sand clearing — best pier light expected 6:15–7:00 PM. Pier 60 festival Saturdays.',
    socialProof: 'Gulf evening light · verify locally',
    gradient: [Color(0xFF64748B), Color(0xFF0EA5E9), Color(0xFF1E3A5F)],
  ),
  FeedItem(
    id: 'feed-epcot-luminous',
    kind: FeedItemKind.trending,
    title: 'EPCOT lagoon nights',
    subtitle: 'World Showcase · festival season',
    location: 'Lake Buena Vista',
    headline:
        'Graze the countries, then hold the lagoon edge for the nighttime spectacular — the adult-friendly Disney must-do.',
    socialProof: 'Trending · foodie couples',
    gradient: [Color(0xFF6366F1), Color(0xFF8B5CF6), Color(0xFF0F172A)],
  ),
  FeedItem(
    id: 'feed-fantasmic-studios',
    kind: FeedItemKind.creatorPick,
    title: 'Fantasmic! closing act',
    subtitle: 'Hollywood Studios',
    location: 'Lake Buena Vista',
    headline:
        'Galaxy\'s Edge morning, coasters midday, Fantasmic! finale — the Studios day locals actually recommend.',
    socialProof: 'Creator pick · night shows',
    gradient: [Color(0xFF7C3AED), Color(0xFFDB2777), Color(0xFF020617)],
  ),
  FeedItem(
    id: 'feed-universal-hype',
    kind: FeedItemKind.trending,
    title: 'Epic coaster weekend — Universal',
    subtitle: 'Studios + Islands · 2-park rhythm',
    location: 'International Drive',
    headline:
        'Express passes trending for spring break — night shows back on the lagoon.',
    socialProof: 'Trending · thrill seekers',
    gradient: [Color(0xFFEF4444), Color(0xFF7C3AED), Color(0xFF0F172A)],
  ),
  FeedItem(
    id: 'feed-kennedy-launch',
    kind: FeedItemKind.seasonal,
    title: 'Space Coast launch window',
    subtitle: 'Kennedy Space Center',
    location: 'Merritt Island, FL',
    headline:
        'Align your Orlando stay with a morning launch viewing — backup indoor exhibits if scrubbed.',
    socialProof: 'Seasonal · launch calendar',
    gradient: [Color(0xFF1E3A8A), Color(0xFF0EA5E9), Color(0xFF020617)],
  ),
  FeedItem(
    id: 'feed-lake-eola-sunset',
    kind: FeedItemKind.viralSpot,
    title: 'Lake Eola golden loop',
    subtitle: 'Downtown Orlando · free',
    location: 'Downtown Orlando',
    headline:
        'The skyline walk everyone’s posting — swan boats at 6 PM, tacos after.',
    socialProof: 'Downtown classic · free skyline walk',
    gradient: [Color(0xFFF97316), Color(0xFFEC4899), Color(0xFF4C1D95)],
  ),
  FeedItem(
    id: 'feed-clearwater-weekend',
    kind: FeedItemKind.seasonal,
    title: 'Clearwater beach weekend',
    subtitle: 'Gulf day trip',
    location: 'Clearwater, FL',
    headline:
        'Pair a park-off day with sugar sand — sunset pier festival Saturdays.',
    socialProof: 'Weekend route · beach + seafood',
    gradient: [Color(0xFF38BDF8), Color(0xFFFBBF24), Color(0xFF0F172A)],
  ),
  FeedItem(
    id: 'feed-kelly-park-tube',
    kind: FeedItemKind.creatorPick,
    title: 'Tube Rock Springs run',
    subtitle: '@floridaspringslife',
    location: 'Apopka, FL',
    headline:
        'Creator loop: Kelly Park tube run → Wekiwa picnic — the locals’ summer circuit.',
    socialProof: 'Creator pick · springs season',
    gradient: [Color(0xFF14B8A6), Color(0xFF059669), Color(0xFF134E4A)],
  ),
  FeedItem(
    id: 'feed-disney-springs-date',
    kind: FeedItemKind.trending,
    title: 'Disney Springs date night',
    subtitle: 'No park ticket needed',
    location: 'Lake Buena Vista',
    headline:
        'Waterfront tasting panels + live music — the move when park days need a breather.',
    socialProof: 'Trending · couples + foodies',
    gradient: [Color(0xFFA855F7), Color(0xFFF472B6), Color(0xFF1E1B4B)],
  ),
];
