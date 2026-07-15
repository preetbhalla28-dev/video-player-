import { Video } from '@/types';

export const videos: Video[] = [
  {
    id: '1',
    src: 'https://raw.githubusercontent.com/mediaelement/mediaelement-files/master/big_buck_bunny.mp4',
    type: 'html5',
    poster: 'https://raw.githubusercontent.com/mediaelement/mediaelement-files/master/big_buck_bunny.jpg',
    title: 'Big Buck Bunny (Official Short)',
    author: '@blenderinstitute',
    description: 'A large and lovable rabbit deals with bullying by some woodland creatures in this legendary animated short. 🐰✨',
    likes: 142800,
    comments: [
      {
        id: 'c1', user: 'Alex', avatar: 'A', text: 'This is absolute cinema! 🎬', likes: 234, time: '2h ago', pinned: true,
        replies: [{ id: 'r1', user: 'Maya', avatar: 'M', text: 'Totally agree!', likes: 12, time: '1h ago' }]
      },
      { id: 'c2', user: 'Jordan', avatar: 'J', text: 'Best bunny ever 🐰', likes: 89, time: '3h ago' },
      { id: 'c3', user: 'Sam', avatar: 'S', text: 'Love the art style on this one!', likes: 45, time: '5h ago' }
    ],
  },
  {
    id: '2',
    src: 'https://raw.githubusercontent.com/mediaelement/mediaelement-files/master/echo-hereweare.mp4',
    type: 'html5',
    poster: 'https://raw.githubusercontent.com/mediaelement/mediaelement-files/master/echo-hereweare.jpg',
    title: 'Echo - Here We Are',
    author: '@mediaelement',
    description: 'A surreal acoustic session showcasing live performance energy and spacious soundscapes. 🎸🔊',
    likes: 85200,
    comments: [
      { id: 'c1', user: 'AcousticLover', avatar: 'A', text: 'The vocals are so clear! 🎶', likes: 310, time: '3h ago' },
      { id: 'c2', user: 'ZenMind', avatar: 'Z', text: 'Instantly lowered my heart rate. 🧘‍♂️', likes: 124, time: '6h ago' }
    ],
  },
  {
    id: '3',
    src: 'https://raw.githubusercontent.com/intel-iot-devkit/sample-videos/master/bolt-detection.mp4',
    type: 'html5',
    poster: 'https://raw.githubusercontent.com/mediaelement/mediaelement-files/master/big_buck_bunny.jpg',
    title: 'Industrial Bolt Detection AI',
    author: '@IntelIoT',
    description: 'Computer vision algorithms detecting manufacturing bolts in real-time under high-speed settings. 🔩💡',
    likes: 24900,
    comments: [
      { id: 'c1', user: 'TechGuy', avatar: 'T', text: 'This computer vision model is super fast! 🤖', likes: 58, time: '1h ago' },
      { id: 'c2', user: 'DevOps', avatar: 'D', text: 'Is this using OpenVINO?', likes: 12, time: '3h ago' }
    ],
  },
  {
    id: '4',
    src: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    type: 'html5',
    poster: 'https://raw.githubusercontent.com/mediaelement/mediaelement-files/master/echo-hereweare.jpg',
    title: 'Blooming Flower Time-Lapse',
    author: '@MozillaDev',
    description: 'Beautiful macro time-lapse of a flower bud blooming in slow motion. 🌸✨',
    likes: 41300,
    comments: [
      { id: 'c1', user: 'NatureFan', avatar: 'N', text: 'Stunning colors! 🌺', likes: 88, time: '4h ago' }
    ],
  },
  {
    id: '5',
    src: 'https://www.w3schools.com/html/mov_bbb.mp4',
    type: 'html5',
    poster: 'https://raw.githubusercontent.com/mediaelement/mediaelement-files/master/big_buck_bunny.jpg',
    title: 'Big Buck Bunny (Teaser)',
    author: '@w3schools',
    description: 'Classic web development sample video teaser for HTML5 media test elements. 💻',
    likes: 67100,
    comments: [
      { id: 'c1', user: 'WebDev', avatar: 'W', text: 'Every web developer has seen this at least once.', likes: 110, time: '1d ago' }
    ],
  },
  {
    id: 'yt1',
    src: 'https://www.youtube.com/watch?v=jfKfPfyJRdk',
    type: 'youtube',
    youtubeId: 'jfKfPfyJRdk',
    poster: 'https://img.youtube.com/vi/jfKfPfyJRdk/maxresdefault.jpg',
    title: 'lofi hip hop radio 📚 beats to study/relax to',
    author: '@LofiGirl',
    description: 'Welcome to the official Lofi Girl live streaming radio. Relax, study, or sleep to the best lofi hip hop beats. 🎧✨',
    likes: 1205300,
    comments: [
      { id: 'c1', user: 'LofiFan', avatar: 'L', text: 'This stream got me through my college degree! 🎓', likes: 1420, time: '2d ago', pinned: true },
      { id: 'c2', user: 'CoderMax', avatar: 'C', text: 'Writing Next.js code with this in the background is elite.', likes: 890, time: '1d ago' }
    ]
  },
];
