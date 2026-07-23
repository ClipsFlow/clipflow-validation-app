import { Channel, Clip, DashboardStats } from '../models/models';

// Demo/fallback data so the prototype always looks populated,
// even when the backend is unavailable.

const HOUR = 3600_000;
const DAY = 24 * HOUR;
const iso = (msAgo: number) => new Date(Date.now() - msAgo).toISOString();

export const MOCK_CHANNELS: Channel[] = [
  { id: 'mock-yt', platform: 'YouTube',   name: 'GamerBR Highlights', externalId: '@gamerbr.highlights', status: 'Active', connectedAt: iso(32 * DAY) },
  { id: 'mock-tt', platform: 'TikTok',    name: 'clipflow.oficial',   externalId: '@clipflow.oficial',   status: 'Active', connectedAt: iso(18 * DAY) },
  { id: 'mock-ig', platform: 'Instagram', name: 'ClipFlow Reels',     externalId: '@clipflow.reels',     status: 'Active', connectedAt: iso(9 * DAY) },
];

export const MOCK_CLIPS: Clip[] = [
  {
    id: 'mock-clip-1', channelId: 'mock-yt', title: 'INSANE 1v5 clutch that broke the lobby 🔥',
    description: 'The most unbelievable round of the whole stream.', tags: 'gaming, clutch, highlights',
    sourceVideoUrl: 'https://twitch.tv/videos/2231', thumbnailUrl: 'https://picsum.photos/seed/cfclip1/405/720',
    durationSeconds: 34, status: 'Published', externalVideoUrl: 'https://youtube.com/shorts/demo1',
    createdAt: iso(2 * DAY), publishedAt: iso(2 * DAY - 3 * HOUR),
  },
  {
    id: 'mock-clip-2', channelId: 'mock-tt', title: 'When the podcast guest said THIS about AI…',
    description: 'Full episode on the channel.', tags: 'podcast, ai, viral',
    sourceVideoUrl: 'https://youtube.com/watch?v=demo2', thumbnailUrl: 'https://picsum.photos/seed/cfclip2/405/720',
    durationSeconds: 58, status: 'Published', externalVideoUrl: 'https://tiktok.com/@demo/video/2',
    createdAt: iso(3 * DAY), publishedAt: iso(3 * DAY - 5 * HOUR),
  },
  {
    id: 'mock-clip-3', channelId: 'mock-yt', title: 'Speedrun world record moment — chat went crazy',
    tags: 'speedrun, wr, gaming',
    sourceVideoUrl: 'https://twitch.tv/videos/8812', thumbnailUrl: 'https://picsum.photos/seed/cfclip3/405/720',
    durationSeconds: 47, status: 'Ready', createdAt: iso(26 * HOUR),
  },
  {
    id: 'mock-clip-4', channelId: 'mock-ig', title: 'POV: you finally hit Radiant after 900 hours',
    tags: 'valorant, ranked, pov',
    sourceVideoUrl: 'https://youtube.com/watch?v=demo4', thumbnailUrl: 'https://picsum.photos/seed/cfclip4/405/720',
    durationSeconds: 29, status: 'Ready', createdAt: iso(20 * HOUR),
  },
  {
    id: 'mock-clip-5', channelId: 'mock-tt', title: 'Top 3 plays of the week — #1 is unreal',
    tags: 'top3, weekly, highlights',
    sourceVideoUrl: 'https://kick.com/video/demo5', thumbnailUrl: 'https://picsum.photos/seed/cfclip5/405/720',
    durationSeconds: 61, status: 'Processing', createdAt: iso(2 * HOUR),
  },
  {
    id: 'mock-clip-6', channelId: 'mock-yt', title: 'Streamer reacts to his OLDEST video ever',
    tags: 'react, throwback',
    sourceVideoUrl: 'https://youtube.com/watch?v=demo6', thumbnailUrl: 'https://picsum.photos/seed/cfclip6/405/720',
    durationSeconds: 52, status: 'Published', externalVideoUrl: 'https://instagram.com/reel/demo6',
    createdAt: iso(5 * DAY), publishedAt: iso(5 * DAY - 8 * HOUR),
  },
  {
    id: 'mock-clip-7', channelId: 'mock-ig', title: 'The donation that made him speechless 🥹',
    tags: 'wholesome, donation, live',
    sourceVideoUrl: 'https://twitch.tv/videos/5567', thumbnailUrl: 'https://picsum.photos/seed/cfclip7/405/720',
    durationSeconds: 41, status: 'Pending', createdAt: iso(40 * 60_000),
  },
  {
    id: 'mock-clip-8', channelId: 'mock-tt', title: 'Ranking every map in 60 seconds (tier list)',
    tags: 'tierlist, maps, 60s',
    sourceVideoUrl: 'https://youtube.com/watch?v=demo8', thumbnailUrl: 'https://picsum.photos/seed/cfclip8/405/720',
    durationSeconds: 60, status: 'Failed', createdAt: iso(4 * DAY),
  },
];

export const MOCK_STATS: DashboardStats = {
  totalChannels: 3,
  totalClips: 24,
  publishedClips: 16,
  pendingClips: 3,
  youTubeConnected: 1,
  tikTokConnected: 1,
  instagramConnected: 1,
  recentActivity: [
    { description: '"INSANE 1v5 clutch that broke the lobby" published to YouTube Shorts', timestamp: iso(3 * HOUR), type: 'Published' },
    { description: '"Top 3 plays of the week" is processing — captions being generated', timestamp: iso(2 * HOUR), type: 'Processing' },
    { description: '"Speedrun world record moment" is ready to publish', timestamp: iso(26 * HOUR), type: 'Ready' },
    { description: '"When the podcast guest said THIS about AI" published to TikTok', timestamp: iso(30 * HOUR), type: 'Published' },
    { description: '"Ranking every map in 60 seconds" failed — source video unavailable', timestamp: iso(4 * DAY), type: 'Failed' },
  ],
};
