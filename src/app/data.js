import {
  AlarmClock, BookOpen, Clapperboard, Clock, Cloud, Dna, Earth, Flame, Handshake, Languages,
  ListChecks, Moon, MoonStar, Plane, Rocket, Stethoscope, Telescope, Video,
  CalendarClock, Timer, NotebookPen, FileDown, GraduationCap, Users, WifiOff,
  Facebook, Instagram, MessageCircle, Twitter,
} from 'lucide-react';
import { Shuttlecock, Parachute, Beads } from './journey/icons';

import heroImage from './assets/images/heroimae.jpg';
import dreamImage from './assets/images/dreamphoto.jpg';
import classroomImage from './assets/images/classroomphoto.jpg';
import bookReadImage from './assets/images/bookread.jpg';
import bookReadImage2 from './assets/images/bookread2.jpg';
import bookReadImage3 from './assets/images/bookread3.jpg';
import portraitImage from './assets/images/randomphoto.jpg';
import streetImage from './assets/images/randomphoto1.jpg';

import adDeenIcon from './assets/images/ad-deen/icon-192.png';
import adDeenHome from './assets/images/ad-deen/home-day.webp';
import adDeenHomeNight from './assets/images/ad-deen/home-night.webp';
import adDeenWakt from './assets/images/ad-deen/wakt-day.webp';
import adDeenTracker from './assets/images/ad-deen/tracker-day.webp';
import adDeenAzkhar from './assets/images/ad-deen/azkhar-day.webp';

import focolmIcon from './assets/images/focolm/icon-192.png';
import focolmRoutine from './assets/images/focolm/post-04.png';
import focolmTimer from './assets/images/focolm/post-05.png';
import focolmPrayer from './assets/images/focolm/post-11.png';
import focolmFriends from './assets/images/focolm/post-17.png';
import focolmReport from './assets/images/focolm/post-18.png';

const socialLinks = [
  { icon: Facebook, label: 'Facebook', href: 'https://www.facebook.com/tasnim.sayeb.2025/', color: '#4F7DF7', username: 'tasnim.sayeb.2025' },
  { icon: Instagram, label: 'Instagram', href: 'https://www.instagram.com/tasnim_sayeb/', color: '#FF7AA2', username: '@tasnim_sayeb' },
  { icon: MessageCircle, label: 'WhatsApp', href: 'https://wa.me/8801878909306', color: '#4ADE80', username: '01878909306' },
  { icon: Twitter, label: 'X (Twitter)', href: 'https://x.com/tasnim_sayeb', color: '#9B7BFF', username: '@tasnim_sayeb' },
];

export const portfolioData = {
  site: {
    brand: "Sayeb's Universe",
  },

  // The journey: each world is a planet you fly to, dive into and explore, in this order.
  // aura = atmosphere recipe in journey/auras.ts (from auragradients.vercel.app, Nebula set).
  worlds: [
    { id: 'home', label: 'Launch', name: 'Home Base', aura: 'starlitAbyss', color: '#a5b4fc' },
    { id: 'about', label: 'About', name: 'Planet Curiosity', aura: 'orionDrift', color: '#7dd3fc', moons: 1, distance: 4.2 },
    { id: 'projects', label: 'Projects', name: "The Maker's Star", aura: 'goldenDawn', color: '#fbbf24', star: true, distance: 8.6 },
    { id: 'hobbies', label: 'Hobbies', name: 'The Hobby Belt', aura: 'galacticBloom', color: '#5eead4', ring: true, moons: 2, distance: 12.9 },
    { id: 'dreams', label: 'Dreams', name: 'Future Orbit', aura: 'sunsetOrchid', color: '#d8b4fe', moons: 1, distance: 21.4 },
    { id: 'missions', label: 'Missions', name: 'Mission Base', aura: 'aurora', color: '#6ee7b7', ring: true, distance: 33.0 },
    { id: 'contact', label: 'Contact', name: 'Ground Control', aura: 'quietGlow', color: '#99f6e4', moons: 1, distance: 40.1 },
  ],

  hero: {
    kicker: 'Transmission #001 · Hello, Universe',
    firstLine: 'Tasnim Al Hossain',
    secondLine: 'Sayeb',
    roles: ['Student', 'App Designer', 'Future Astronomer'],
    classLabel: 'Class 7',
    schoolName: 'Radiance School & College',
    intro: 'A curious explorer who reads, learns languages, looks up at the stars, and has already helped create two real apps.',
    profileImageUrl: heroImage,
    profileImageAlt: 'Tasnim Al Hossain Sayeb',
    moonImageUrl: adDeenIcon,
    primaryCta: { label: 'Explore my universe', target: 'about' },
    secondaryCta: { label: 'See my apps', target: 'projects' },
    socialLinks,
  },

  about: {
    index: '01',
    kicker: 'About me',
    title: 'Who is the explorer?',
    profileImageUrl: classroomImage,
    profileImageAlt: 'Sayeb sitting in his classroom',
    name: 'Tasnim Al Hossain Sayeb',
    classLabel: 'Class 7',
    schoolName: 'Radiance School & College',
    paragraphs: [
      'I love discovering new things: learning languages, reading books, exploring science, and imagining the future.',
      'I have also helped create two real apps: Ad-Deen, an Islamic companion for Android, and FocoLM, a study planner for students. Working on them taught me that a good idea becomes great when it is simple, calm and easy to use.',
    ],
    facts: [
      { label: 'Class', value: '7' },
      { label: 'School', value: 'Radiance' },
      { label: 'Apps created', value: '2' },
    ],
    traits: ['Curious', 'Creative', 'Passionate'],
    log: [
      { src: bookReadImage, caption: 'Book hunting' },
      { src: bookReadImage3, caption: 'Lost in a story' },
      { src: bookReadImage2, caption: 'One more page…' },
      { src: streetImage, caption: 'Out exploring' },
    ],
  },

  projects: {
    kicker: 'The sun of my universe',
    title: "Things I've built",
    subtitle: 'Real apps, used by real people. Here is what I helped create.',
    items: [
      {
        name: 'Ad-Deen',
        tagline: 'A calm Islamic companion for Android',
        icon: adDeenIcon,
        role: 'Design & Feature Decisions',
        teammate: 'Built with developer Shakib Mehrab',
        description:
          'Ad-Deen gives accurate prayer times for all 64 districts of Bangladesh, alarms for every waqt, a daily amal tracker, azkhar and tasbih, in English and বাংলা. No ads, no tracking.',
        myPart: [
          'Helped decide how the app looks and feels: colours, screens and layout',
          'Came up with and chose many of the features inside the app',
          'Thought like a real user to keep it simple and calm',
        ],
        features: [
          { icon: Clock, label: 'Prayer times' },
          { icon: AlarmClock, label: 'Waqt alarms' },
          { icon: ListChecks, label: 'Amal tracker' },
          { icon: Flame, label: 'Streaks' },
          { icon: Beads, label: 'Tasbih' },
          { icon: Moon, label: 'Night theme' },
          { icon: Languages, label: 'বাংলা' },
          { icon: Cloud, label: 'Cloud sync' },
        ],
        stats: [
          { value: '7', label: 'prayer windows' },
          { value: '64', label: 'districts' },
          { value: '100', label: 'point tracker' },
        ],
        screenshots: [
          { src: adDeenWakt, alt: 'Ad-Deen prayer times screen', label: 'Prayer times' },
          { src: adDeenHome, alt: 'Ad-Deen home screen', label: 'Home (day)' },
          { src: adDeenHomeNight, alt: 'Ad-Deen home screen at night', label: 'Home (night)' },
          { src: adDeenTracker, alt: 'Ad-Deen amal tracker screen', label: 'Amal tracker' },
          { src: adDeenAzkhar, alt: 'Ad-Deen azkhar screen', label: 'Azkhar' },
        ],
        links: [
          { label: 'Download app', href: 'https://github.com/shakib-mehrab/ad-deen/releases/latest', primary: true },
          { label: 'See the code', href: 'https://github.com/shakib-mehrab/ad-deen' },
        ],
      },
      {
        name: 'FocoLM',
        accent: '#5eead4',
        tagline: 'Focus. Plan. Grow. A study planner for students',
        icon: focolmIcon,
        role: 'Idea, features and design',
        teammate: 'Built with Claude, an AI by Anthropic',
        description:
          'FocoLM plans a student\'s whole day in one calm place: a 24-hour routine that tells you what to do right now, nine planners that print as clean A4 PDFs, a focus timer, prayer times for all 64 districts, SSC, HSC and admission exam planners, and friend groups with a leaderboard. Free, in Bangla and English, and it works offline.',
        myPart: [
          'Had the idea: a planner for students like me, in our own language',
          'Decided which features go in and how every screen should look',
          'Chose the colours and the logo, and tested it like a real student',
        ],
        features: [
          { icon: CalendarClock, label: 'Daily routine' },
          { icon: Timer, label: 'Focus timer' },
          { icon: NotebookPen, label: '9 planners' },
          { icon: FileDown, label: 'A4 PDF' },
          { icon: MoonStar, label: 'Prayer times' },
          { icon: GraduationCap, label: 'Exam prep' },
          { icon: Users, label: 'Friend groups' },
          { icon: WifiOff, label: 'Works offline' },
        ],
        stats: [
          { value: '9', label: 'planners' },
          { value: '64', label: 'districts' },
          { value: '2', label: 'languages' },
        ],
        screenshotStyle: 'poster',
        screenshots: [
          { src: focolmRoutine, alt: 'FocoLM post about the printable daily routine', label: 'Daily routine' },
          { src: focolmTimer, alt: 'FocoLM post about the focus timer', label: 'Focus timer' },
          { src: focolmPrayer, alt: 'FocoLM post about prayer times for 64 districts', label: 'Prayer times' },
          { src: focolmFriends, alt: 'FocoLM post about competing with friends', label: 'Friend groups' },
          { src: focolmReport, alt: 'FocoLM post about the weekly report card', label: 'Weekly report' },
        ],
        links: [{ label: 'Open FocoLM', href: 'https://focolm.top', primary: true, kind: 'web' }],
      },
    ],
  },

  hobbies: {
    index: '02',
    kicker: 'Hobbies',
    title: 'Planets I love visiting',
    subtitle: 'Every hobby is its own little world.',
    items: [
      { title: 'Book Reading', icon: BookOpen, color: '#60a5fa', description: 'Lost in stories', ring: true },
      { title: 'Language Learning', icon: Languages, color: '#a78bfa', description: 'Speaking the world' },
      { title: 'Watching Movies', icon: Clapperboard, color: '#f472b6', description: 'Cinematic adventures' },
      { title: 'Badminton', icon: Shuttlecock, color: '#4ade80', description: 'Smash and score', ring: true },
      { title: 'Astronomy', icon: Telescope, color: '#fbbf24', description: 'Exploring the cosmos' },
      { title: 'Biology', icon: Dna, color: '#2dd4bf', description: 'How life works' },
      { title: 'Exploring Islam', icon: MoonStar, color: '#fb923c', description: 'Faith, culture and values', ring: true },
    ],
  },

  dreams: {
    index: '03',
    kicker: 'Future me',
    title: 'Where my rocket is headed',
    subtitle: 'The journey of a thousand miles begins with a single dream.',
    image: dreamImage,
    imageAlt: 'Sayeb looking at a poster that says Let your dreams take flight',
    imageCaption: 'Let your dreams take flight',
    items: [
      { title: 'Astronomer', icon: Telescope, color: '#c4b5fd', description: 'Discovering the secrets of the universe, one star at a time.' },
      { title: 'Doctor', icon: Stethoscope, color: '#86efac', description: 'Healing lives and making the world healthier.' },
      { title: 'Social Influencer', icon: Video, color: '#f9a8d4', description: 'Inspiring people and sharing positive vibes.' },
    ],
  },

  missions: {
    index: '04',
    kicker: 'Bucket list',
    title: 'Missions awaiting launch',
    subtitle: 'Epic experiences on my list.',
    items: [
      { title: 'Sky Diving', icon: Parachute, description: 'Feel the ultimate freedom' },
      { title: 'Travel the World', icon: Plane, description: 'Explore every continent' },
      { title: 'Explore New Cultures', icon: Earth, description: 'Experience diverse traditions' },
      { title: 'Learn Many Languages', icon: Languages, description: 'Connect with the world' },
      { title: 'Discover Space', icon: Rocket, description: 'Touch the stars' },
      { title: 'Meet Inspiring People', icon: Handshake, description: 'Learn from the best' },
    ],
    landmarks: ['Makkah', 'Paris', 'New York', 'Kyoto', 'Istanbul', 'Cairo', 'Himalayas', 'Reykjavík', 'Athens', 'Easter Island', 'Madinah', 'Petra'],
  },

  contact: {
    kicker: 'Ground control',
    title: 'Send a signal',
    intro: 'Want to talk about space, science, books, apps, or just say hi? Pick a channel and send a message!',
    // Leave empty to hide the email button. Put a real address here to show it.
    email: '',
    profileImageUrl: portraitImage,
    profileImageAlt: 'Tasnim Al Hossain Sayeb',
    closing: 'The adventure is just getting started.',
    footer: '© 2026 Tasnim Al Hossain Sayeb · Student · App Designer · Dreamer',
    socialLinks,
  },
};
