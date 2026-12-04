import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  BookOpen,
  Flame,
  Users,
  Sparkles,
  Plus,
  Search,
  Star,
  Share2,
  Download,
  Clock,
  CheckCircle2,
  XCircle,
  MessageSquare,
  Heart,
  Eye,
  EyeOff,
  Award,
  BarChart3,
  Globe,
  Play,
  Pause,
  RotateCcw,
  Trash2,
  Edit3,
  ExternalLink,
  ShoppingBag,
  Mail,
  DownloadCloud,
  Lock,
  LogOut,
  ShieldCheck,
  Tag,
  Gift,
  Compass,
  Bookmark,
  Send,
  Disc,
  Music,
  Smartphone,
  UserCheck
} from 'lucide-react';

// ============================================================================
// CONFIGURAÇÃO SUPABASE REST LEVE (COMPATÍVEL COM PREVIEW E PRODUÇÃO VERCEL)
// ============================================================================
const SUPABASE_URL =
  (typeof window !== 'undefined' &&
    window.__VITE_SUPABASE_URL &&
    !window.__VITE_SUPABASE_URL.includes('%VITE_') &&
    window.__VITE_SUPABASE_URL) ||
  '';

const SUPABASE_ANON_KEY =
  (typeof window !== 'undefined' &&
    window.__VITE_SUPABASE_ANON_KEY &&
    !window.__VITE_SUPABASE_ANON_KEY.includes('%VITE_') &&
    window.__VITE_SUPABASE_ANON_KEY) ||
  '';

function createSupabaseRestClient(url, key) {
  if (!url || !key) return null;
  let accessToken = null;
  return {
    auth: {
      async getSession() {
        return { data: { session: null } };
      },
      async signUp({ email, password }) {
        const res = await fetch(url + '/auth/v1/signup', {
          method: 'POST',
          headers: { apikey: key, 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        const data = await res.json().catch(() => ({}));
        if (data?.access_token) accessToken = data.access_token;
        return { ok: res.ok, data };
      },
      async signInWithPassword({ email, password }) {
        const res = await fetch(url + '/auth/v1/token?grant_type=password', {
          method: 'POST',
          headers: { apikey: key, 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        const data = await res.json().catch(() => ({}));
        if (data?.access_token) accessToken = data.access_token;
        return { ok: res.ok, data };
      },
      async resetPasswordForEmail(email, redirectTo) {
        const res = await fetch(url + '/auth/v1/recover', {
          method: 'POST',
          headers: { apikey: key, 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, redirect_to: redirectTo })
        });
        return { ok: res.ok };
      },
      async updateUserPassword(newPassword, tokenOverride) {
        const token = tokenOverride || accessToken;
        if (!token) return { ok: false };
        const res = await fetch(url + '/auth/v1/user', {
          method: 'PUT',
          headers: {
            apikey: key,
            Authorization: 'Bearer ' + token,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ password: newPassword })
        });
        return { ok: res.ok };
      }
    }
  };
}

const supabase = createSupabaseRestClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ============================================================================
// CONSTANTES DE ARMAZENAMENTO, ADMINISTRAÇÃO & VALIDAÇÃO DE PALAVRA-PASSE
// ============================================================================
const STORAGE_KEY = 'groovyreads_neon_purple_80s_v6';
const SESSION_STORAGE_KEY = 'groovyreads_active_session_v3';

// Email exclusivo com privilégios de Administração / Fundadora
const FOUNDER_ADMIN_EMAIL = 's0fialibrary.bookreviews@gmail.com';

// Validação de palavra-passe segura: mín. 8 caracteres, 1 maiúscula, 1 minúscula e 1 carácter especial
const validateStrongPassword = (pwd) => {
  const value = pwd || '';
  const hasMinLen = value.length >= 8;
  const hasUpper = /[A-Z]/.test(value);
  const hasLower = /[a-z]/.test(value);
  const hasSpecial = /[^A-Za-z0-9]/.test(value);
  return {
    isValid: hasMinLen && hasUpper && hasLower && hasSpecial,
    hasMinLen,
    hasUpper,
    hasLower,
    hasSpecial
  };
};

// ============================================================================
// FOLHA DE ESTILOS GARANTIDA (SEM ACENTOS GRAVES PARA CÓPIA SEGURA NO TELEMÓVEL)
// ============================================================================
const NEON_GLOBAL_CSS = [
  '.groovy-neon-root { background-color: #0E0918 !important; color: #FAF5FF !important; font-family: Inter, system-ui, -apple-system, sans-serif; }',
  '.groovy-neon-root input, .groovy-neon-root select, .groovy-neon-root textarea { background-color: #0E0918 !important; color: #FAF5FF !important; border-color: #3B265E !important; }',
  '.groovy-neon-root input::placeholder, .groovy-neon-root textarea::placeholder { color: #A78BFA !important; opacity: 1 !important; }',
  '.groovy-neon-root .bg-\\[\\#0E0918\\] { background-color: #0E0918 !important; }',
  '.groovy-neon-root .bg-\\[\\#181028\\] { background-color: #181028 !important; }',
  '.groovy-neon-root .bg-\\[\\#24163D\\] { background-color: #24163D !important; }',
  '.groovy-neon-root .text-\\[\\#FAF5FF\\] { color: #FAF5FF !important; }',
  '.groovy-neon-root .text-\\[\\#C4B5FD\\] { color: #C4B5FD !important; }',
  '.groovy-neon-root .text-\\[\\#A78BFA\\] { color: #A78BFA !important; }',
  '.groovy-neon-root .text-\\[\\#E879F9\\] { color: #E879F9 !important; }',
  '.groovy-neon-root .text-\\[\\#38BDF8\\] { color: #38BDF8 !important; }',
  '.groovy-neon-root .text-\\[\\#F472B6\\] { color: #F472B6 !important; }',
  '.groovy-neon-root .border-\\[\\#2D1D49\\] { border-color: #2D1D49 !important; }',
  '.groovy-neon-root .border-\\[\\#3B265E\\] { border-color: #3B265E !important; }',
  '.groovy-neon-root .border-\\[\\#26183E\\] { border-color: #26183E !important; }'
].join('\n');

// ============================================================================
// DICIONÁRIO BILINGUE (PT / EN)
// ============================================================================
const TRANSLATIONS = {
  pt: {
    tagline: 'Clube Literário & Diário de Leitura • Edição Neon 80s',
    myShelf: 'A Minha Estante',
    clubAndBuddies: 'Clube & Buddy Reads',
    bookstoreLinks: 'Livraria & Links',
    myProfile: 'O Meu Perfil',
    newsletterAdmin: 'Newsletter & Admin',
    newBookBtn: '+ Novo Livro',
    annualGoal: 'Objetivo Anual',
    editGoal: 'Editar Meta',
    booksRead: 'Lidos',
    pagesRead: 'Páginas',
    wrappedPng: 'Wrapped PNG',
    vinylTimer: 'Modo Vinil Neon • Temporizador de Leitura',
    startReading: 'Iniciar Leitura',
    pauseReading: 'Pausar',
    finishSession: 'Registar Páginas',
    moodPrompt: 'O que te apetece ler hoje?',
    allBooks: 'Todos',
    readingNow: 'A Ler',
    readDone: 'Lidos',
    tbrWant: 'TBR (Quero Ler)',
    dnfShelved: 'DNF (Sem Culpa)',
    spinTbr: 'Sortear TBR',
    filterPlaceholder: 'Filtrar título, autor, trope...',
    thematicLists: 'Listas Temáticas:',
    updateProgress: 'Registar Progresso',
    storiesCard: 'Cartão Stories',
    buyBook: 'Comprar Livro',
    statsEqualizer: 'Equalizador de Leitura & Hábito Diário',
    buddyReads: 'Buddy Reads & Salas de Leitura',
    clubFeed: 'Feed do Clube',
    searchCatalogPlaceholder: 'Pesquisar no Google Livros & Open Library...',
    searchBtn: 'Pesquisar',
    searching: 'A procurar...'
  },
  en: {
    tagline: 'Literary Club & Reading Journal • Neon 80s Edition',
    myShelf: 'My Bookshelf',
    clubAndBuddies: 'Club & Buddy Reads',
    bookstoreLinks: 'Bookstore & Links',
    myProfile: 'My Profile',
    newsletterAdmin: 'Newsletter & Admin',
    newBookBtn: '+ New Book',
    annualGoal: 'Annual Goal',
    editGoal: 'Edit Goal',
    booksRead: 'Read',
    pagesRead: 'Pages',
    wrappedPng: 'Wrapped PNG',
    vinylTimer: 'Neon Vinyl Mode • Reading Timer',
    startReading: 'Start Reading',
    pauseReading: 'Pause',
    finishSession: 'Log Pages',
    moodPrompt: 'What mood are you in today?',
    allBooks: 'All',
    readingNow: 'Reading',
    readDone: 'Read',
    tbrWant: 'TBR (Want to Read)',
    dnfShelved: 'DNF (Guilt-Free)',
    spinTbr: 'Spin TBR Jar',
    filterPlaceholder: 'Filter title, author, trope...',
    thematicLists: 'Thematic Lists:',
    updateProgress: 'Log Progress',
    storiesCard: 'Stories Card',
    buyBook: 'Buy Book',
    statsEqualizer: 'Reading Equalizer & Daily Habit',
    buddyReads: 'Buddy Reads & Reading Rooms',
    clubFeed: 'Club Feed',
    searchCatalogPlaceholder: 'Search Google Books & Open Library...',
    searchBtn: 'Search',
    searching: 'Searching...'
  }
};

const MOODS = [
  { id: 'acolhedor', emoji: '🕯️', labelPt: 'Leitura de Lareira', labelEn: 'Cozy Fireplace' },
  { id: 'imparavel', emoji: '⚡', labelPt: 'Impossível Largar', labelEn: 'Unputdownable' },
  { id: 'leve', emoji: '🛼', labelPt: 'Leve & Divertido', labelEn: 'Light & Fun' },
  { id: 'fantasia', emoji: '🔮', labelPt: 'Fantasia Imersiva', labelEn: 'Immersive Fantasy' },
  { id: 'emocional', emoji: '💔', labelPt: 'Emoções Fortes', labelEn: 'Emotional Rollercoaster' }
];

const TROPES_LIST = [
  'Enemies to Lovers',
  'He Falls First',
  'One Bed',
  'Forced Proximity',
  'Slow Burn',
  'Found Family',
  'Grumpy x Sunshine',
  'Fated Mates'
];

const AVATARS = [
  { id: 'vinyl', emoji: '💿', bg: 'from-[#A855F7] to-[#EC4899]' },
  { id: 'disco', emoji: '🪩', bg: 'from-[#EC4899] to-[#38BDF8]' },
  { id: 'cassette', emoji: '📼', bg: 'from-[#7C3AED] to-[#F472B6]' },
  { id: 'book', emoji: '📚', bg: 'from-[#9333EA] to-[#38BDF8]' },
  { id: 'star', emoji: '✨', bg: 'from-[#D946EF] to-[#8B5CF6]' }
];

const RETRO_PALETTES = [
  { bg: 'from-[#7E22CE] via-[#A855F7] to-[#EC4899]', border: 'border-[#E879F9]/50' },
  { bg: 'from-[#BE185D] via-[#EC4899] to-[#8B5CF6]', border: 'border-[#F472B6]/50' },
  { bg: 'from-[#1D4ED8] via-[#7C3AED] to-[#DB2777]', border: 'border-[#38BDF8]/50' }
];

// ============================================================================
// COMPONENTE DE CAPA DE LIVRO (FOTO REAL OU CAPA NEON GERADA)
// ============================================================================
function RetroBookCover({ title, author, coverUrl, paletteIndex = 0, size = 'md' }) {
  const [imgError, setImgError] = useState(false);
  useEffect(() => {
    setImgError(false);
  }, [coverUrl]);

  const palette = RETRO_PALETTES[paletteIndex % RETRO_PALETTES.length];
  const sizeClasses =
    size === 'xs'
      ? 'w-11 h-16 rounded-lg text-[8px]'
      : size === 'sm'
      ? 'w-16 h-24 rounded-xl text-[9px]'
      : 'w-24 h-36 sm:w-28 sm:h-40 rounded-2xl text-xs';

  if (coverUrl && !imgError) {
    return (
      <div
        className={
          sizeClasses +
          ' shrink-0 overflow-hidden border border-[#E879F9]/40 bg-[#0E0918] shadow-[0_6px_20px_rgba(168,85,247,0.3)]'
        }
      >
        <img
          src={coverUrl}
          alt={title}
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={
        sizeClasses +
        ' shrink-0 bg-gradient-to-br ' +
        palette.bg +
        ' ' +
        palette.border +
        ' border p-2 flex flex-col justify-between text-white shadow-[0_6px_20px_rgba(236,72,153,0.3)] select-none'
      }
    >
      <span className="font-serif font-black leading-tight line-clamp-3">{title}</span>
      <span className="font-mono text-[8px] opacity-85 truncate">{author}</span>
    </div>
  );
}

// ============================================================================
// ESTADO INICIAL DA COMUNIDADE
// ============================================================================
const INITIAL_APP_STATE = {
  users: [
    {
      id: 'user-founder',
      name: 'Sofia (Fundadora)',
      handle: '@s0fialibrary',
      email: 's0fialibrary.bookreviews@gmail.com',
      password: 'Groovy@2026!',
      role: 'founder',
      newsletterOptIn: true,
      avatarId: 'disco',
      bio: 'Criadora da GroovyReads ✨ Romantasy, Enemies to Lovers e leituras noturnas ao som de vinil.',
      instagramHandle: '@s0fialibrary',
      tiktokHandle: '@s0fialibrary',
      youtubeHandle: '',
      annualGoal: 35,
      pagesPerHour: 45,
      readingDays: ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04'],
      customLists: ['Leitura de Inverno', 'Favoritos 5 Estrelas', 'Romantasy Viciante'],
      promoCodes: [
        { id: 'pc-1', brand: 'Wook', code: 'GROOVY10', desc: '10% desconto em livros selecionados' }
      ],
      joinedAt: '2026-10-15'
    },
    {
      id: 'user-creator',
      name: 'Clara Páginas',
      handle: '@clarapaginas',
      email: 'clara@booktok.pt',
      password: 'Clara@2026!',
      role: 'creator',
      newsletterOptIn: true,
      avatarId: 'vinyl',
      bio: 'BookTok & Bookstagram 🪩 Fantasia, romance contemporâneo e cafés acolhedores.',
      instagramHandle: '@clarapaginas.books',
      tiktokHandle: '@clarapaginas',
      youtubeHandle: '@ClaraPaginasTV',
      annualGoal: 30,
      pagesPerHour: 40,
      readingDays: ['2026-12-02', '2026-12-04'],
      customLists: ['ARCs Editoras'],
      promoCodes: [],
      joinedAt: '2026-11-02'
    },
    {
      id: 'user-reader',
      name: 'Tiago Leituras',
      handle: '@tiagoleituras',
      email: 'tiago@leitor.pt',
      password: 'Tiago@2026!',
      role: 'reader',
      newsletterOptIn: false,
      avatarId: 'cassette',
      bio: 'Ficção especulativa, fantasia épica e leituras ao fim de semana.',
      instagramHandle: '',
      tiktokHandle: '',
      youtubeHandle: '',
      annualGoal: 20,
      pagesPerHour: 35,
      readingDays: ['2026-12-03'],
      customLists: ['Leitura de Inverno'],
      promoCodes: [],
      joinedAt: '2026-11-18'
    }
  ],
  books: [
    {
      id: 'book-1',
      userId: 'user-founder',
      title: 'Divine Rivals',
      author: 'Rebecca Ross',
      coverUrl: 'https://covers.openlibrary.org/b/isbn/9781250857439-L.jpg',
      totalPages: 357,
      currentPage: 245,
      status: 'reading',
      format: 'physical',
      isPrivate: false,
      rating: 5,
      mood: 'fantasia',
      tropes: ['Enemies to Lovers', 'He Falls First'],
      customLists: ['Leitura de Inverno', 'Romantasy Viciante'],
      favoriteQuote: 'Escrevo-te estas cartas na esperança de que encontrem o caminho até ti no meio da guerra.',
      affiliateUrl: 'https://www.wook.pt/pesquisa/Divine+Rivals+Rebecca+Ross',
      affiliateStore: 'Comprar na Wook',
      isArc: false,
      arcDeadline: '',
      arcDeliverable: '',
      paletteIndex: 0,
      emotionLogs: [{ page: 180, reactionId: 'swooning', note: 'As cartas pela máquina de escrever!' }],
      updatedAt: Date.now() - 3600000
    },
    {
      id: 'book-2',
      userId: 'user-founder',
      title: 'The Serpent and the Wings of Night',
      author: 'Carissa Broadbent',
      coverUrl: 'https://covers.openlibrary.org/b/isbn/9781250343185-L.jpg',
      totalPages: 492,
      currentPage: 492,
      status: 'read',
      format: 'physical',
      isPrivate: false,
      rating: 5,
      mood: 'imparavel',
      tropes: ['Enemies to Lovers', 'He Falls First', 'Forced Proximity'],
      customLists: ['Favoritos 5 Estrelas', 'Romantasy Viciante'],
      favoriteQuote: 'Lá está ela. A minha pequena serpente.',
      affiliateUrl: 'https://www.bertrand.pt/pesquisa/The+Serpent+and+the+Wings+of+Night',
      affiliateStore: 'Comprar na Bertrand',
      isArc: false,
      arcDeadline: '',
      arcDeliverable: '',
      paletteIndex: 1,
      emotionLogs: [],
      updatedAt: Date.now() - 86400000 * 3
    },
    {
      id: 'book-3',
      userId: 'user-founder',
      title: 'Better Than the Movies',
      author: 'Lynn Painter',
      coverUrl: 'https://covers.openlibrary.org/b/isbn/9781534467637-L.jpg',
      totalPages: 352,
      currentPage: 0,
      status: 'tbr',
      format: 'ebook',
      isPrivate: false,
      rating: 0,
      mood: 'leve',
      tropes: ['Enemies to Lovers', 'He Falls First'],
      customLists: ['Leitura de Inverno'],
      favoriteQuote: '',
      affiliateUrl: 'https://www.wook.pt/pesquisa/Better+Than+the+Movies+Lynn+Painter',
      affiliateStore: 'Comprar na Wook',
      isArc: false,
      arcDeadline: '',
      arcDeliverable: '',
      paletteIndex: 2,
      emotionLogs: [],
      updatedAt: Date.now() - 86400000 * 5
    },
    {
      id: 'book-4',
      userId: 'user-creator',
      title: 'The Fine Print',
      author: 'Lauren Asher',
      coverUrl: 'https://covers.openlibrary.org/b/isbn/9781737507710-L.jpg',
      totalPages: 410,
      currentPage: 290,
      status: 'reading',
      format: 'audiobook',
      isPrivate: false,
      rating: 4,
      mood: 'leve',
      tropes: ['Grumpy x Sunshine', 'He Falls First'],
      customLists: ['ARCs Editoras'],
      favoriteQuote: 'Criar sonhos para os outros é fácil; difícil é admitir o que nós próprios queremos.',
      affiliateUrl: 'https://www.bertrand.pt/pesquisa/The+Fine+Print+Lauren+Asher',
      affiliateStore: 'Comprar na Bertrand',
      isArc: true,
      arcDeadline: '2026-12-15',
      arcDeliverable: '1 Reel + 3 Stories',
      paletteIndex: 1,
      emotionLogs: [],
      updatedAt: Date.now() - 7200000
    },
    {
      id: 'book-7',
      userId: 'user-creator',
      title: 'Divine Rivals',
      author: 'Rebecca Ross',
      coverUrl: 'https://covers.openlibrary.org/b/isbn/9781250857439-L.jpg',
      totalPages: 357,
      currentPage: 140,
      status: 'reading',
      format: 'physical',
      isPrivate: false,
      rating: 5,
      mood: 'fantasia',
      tropes: ['Enemies to Lovers', 'He Falls First'],
      customLists: ['Leitura de Inverno'],
      favoriteQuote: '',
      affiliateUrl: '',
      affiliateStore: '',
      isArc: false,
      arcDeadline: '',
      arcDeliverable: '',
      paletteIndex: 0,
      emotionLogs: [],
      updatedAt: Date.now() - 5000000
    }
  ],
  buddyReads: [
    {
      id: 'br-1',
      hostId: 'user-founder',
      hostName: 'Sofia (Fundadora)',
      invitedHandle: '@clarapaginas',
      bookTitle: 'Divine Rivals',
      bookAuthor: 'Rebecca Ross',
      coverUrl: 'https://covers.openlibrary.org/b/isbn/9781250857439-L.jpg',
      affiliateUrl: 'https://www.wook.pt/pesquisa/Divine+Rivals+Rebecca+Ross',
      affiliateStore: 'Comprar na Wook',
      comments: [
        {
          id: 'brc-1',
          userName: 'Sofia (Fundadora)',
          page: 120,
          text: 'A tensão entre a Iris e o Roman na redação do jornal está perfeita!',
          createdAt: 'Há 2h'
        },
        {
          id: 'brc-2',
          userName: 'Clara Páginas',
          page: 240,
          text: 'Quando descobrirem quem está do outro lado da máquina de escrever... 😱',
          createdAt: 'Há 45m'
        }
      ]
    }
  ],
  readingClubs: [
    {
      id: 'club-1',
      creatorId: 'user-founder',
      creatorName: 'Sofia (Fundadora)',
      creatorHandle: '@s0fialibrary',
      name: 'Clube Romantasy & Vinil',
      description: 'Leituras mensais de fantasia romântica, teorias e metas semanais estilo Fable.',
      currentBookTitle: 'Divine Rivals',
      currentBookAuthor: 'Rebecca Ross',
      currentBookCover: 'https://covers.openlibrary.org/b/isbn/9781250857439-L.jpg',
      readingGoal: 'Ler até ao Capítulo 20 (Pág. 250) esta semana',
      deadlineDate: '2026-12-20',
      members: ['@s0fialibrary', '@clarapaginas', '@tiagoleituras'],
      discussions: [
        {
          id: 'cd-1',
          userName: 'Sofia (Fundadora)',
          text: 'Bem-vindos ao clube! Meta desta semana: chegar à página 250 até domingo ✨',
          createdAt: 'Ontem'
        }
      ]
    }
  ],
  creatorAffiliates: [
    {
      id: 'aff-1',
      creatorId: 'user-founder',
      creatorName: 'Sofia (Fundadora)',
      title: 'Divine Rivals — Edição Especial',
      author: 'Rebecca Ross',
      coverUrl: 'https://covers.openlibrary.org/b/isbn/9781250857439-L.jpg',
      curatorNote: 'A minha recomendação nº1 de romantasy leve e viciante com cartas mágicas.',
      affiliateUrl: 'https://www.wook.pt/pesquisa/Divine+Rivals+Rebecca+Ross',
      affiliateStore: 'Comprar na Wook',
      featuredTag: 'Destaque do Mês'
    },
    {
      id: 'aff-2',
      creatorId: 'user-creator',
      creatorName: 'Clara Páginas',
      title: 'The Fine Print (Dreamland Billionaires)',
      author: 'Lauren Asher',
      coverUrl: 'https://covers.openlibrary.org/b/isbn/9781737507710-L.jpg',
      curatorNote: 'Perfeito para quem adora Grumpy x Sunshine e romances rápidos.',
      affiliateUrl: 'https://www.bertrand.pt/pesquisa/The+Fine+Print+Lauren+Asher',
      affiliateStore: 'Comprar na Bertrand',
      featuredTag: 'Favorito BookTok'
    }
  ],
  feedPosts: [
    {
      id: 'post-1',
      userId: 'user-founder',
      userName: 'Sofia (Fundadora)',
      bookTitle: 'Divine Rivals',
      coverUrl: 'https://covers.openlibrary.org/b/isbn/9781250857439-L.jpg',
      actionText: 'chegou à página 245 (69%)',
      note: 'Não consigo parar de ler! A escrita da Rebecca Ross é pura magia.',
      affiliateUrl: 'https://www.wook.pt/pesquisa/Divine+Rivals+Rebecca+Ross',
      affiliateStore: 'Comprar na Wook',
      likes: 14,
      comments: [
        {
          id: 'fc-1',
          userName: 'Clara Páginas',
          text: 'Prepara os lenços para os próximos capítulos! 💜',
          createdAt: 'Há 1h'
        }
      ],
      createdAt: 'Há 2 horas'
    }
  ]
};

// ============================================================================
// COMPONENTE PRINCIPAL DA APLICAÇÃO
// ============================================================================
export default function App() {
  const [lang, setLang] = useState('pt');
  const t = TRANSLATIONS[lang] || TRANSLATIONS.pt;

  const [appState, setAppState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...INITIAL_APP_STATE,
          ...parsed,
          readingClubs: parsed.readingClubs || INITIAL_APP_STATE.readingClubs
        };
      }
    } catch (e) {
      // ignora
    }
    return INITIAL_APP_STATE;
  });

  const [currentUserId, setCurrentUserId] = useState(() => {
    try {
      return localStorage.getItem(SESSION_STORAGE_KEY) || null;
    } catch (e) {
      return null;
    }
  });

  // Persistir estado global e sessão ativa
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    } catch (e) {
      // ignora
    }
  }, [appState]);

  useEffect(() => {
    try {
      if (currentUserId) {
        localStorage.setItem(SESSION_STORAGE_KEY, currentUserId);
      } else {
        localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    } catch (e) {
      // ignora
    }
  }, [currentUserId]);

  // Navegação & UI
  const [activeTab, setActiveTab] = useState('shelf');
  const [toastMessage, setToastMessage] = useState('');
  const [publicBioHandle, setPublicBioHandle] = useState('');

  // Autenticação & Recuperação de Palavra-passe
  const [authMode, setAuthMode] = useState('login');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotFeedback, setForgotFeedback] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [resetConfirmPassword, setResetConfirmPassword] = useState('');
  const [registerForm, setRegisterForm] = useState({
    name: '',
    email: '',
    password: '',
    isCreator: false,
    instagramHandle: '',
    tiktokHandle: '',
    youtubeHandle: '',
    newsletterOptIn: true
  });

  // Filtros e estados da Estante
  const [shelfFilter, setShelfFilter] = useState('all');
  const [selectedMoodFilter, setSelectedMoodFilter] = useState('');
  const [selectedCustomList, setSelectedCustomList] = useState('');
  const [searchShelfQuery, setSearchShelfQuery] = useState('');
  const [showNewListModal, setShowNewListModal] = useState(false);
  const [newListName, setNewListName] = useState('');

  // Temporizador de Leitura
  const [timerBookId, setTimerBookId] = useState('book-1');
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  // Modais de Livros
  const [showAddBookModal, setShowAddBookModal] = useState(false);
  const [catalogSearchQuery, setCatalogSearchQuery] = useState('');
  const [catalogResults, setCatalogResults] = useState([]);
  const [isSearchingCatalog, setIsSearchingCatalog] = useState(false);
  const [newBookForm, setNewBookForm] = useState({
    title: '',
    author: '',
    coverUrl: '',
    totalPages: 320,
    currentPage: 0,
    status: 'tbr',
    format: 'physical',
    mood: 'fantasia',
    tropes: ['Enemies to Lovers'],
    customLists: [],
    affiliateUrl: '',
    affiliateStore: 'Comprar na Wook',
    isPrivate: false,
    isArc: false,
    arcDeadline: '',
    arcDeliverable: ''
  });

  const [editingBookModal, setEditingBookModal] = useState(null);

  const [progressModalBook, setProgressModalBook] = useState(null);
  const [progressInputPage, setProgressInputPage] = useState(0);
  const [progressInputQuote, setProgressInputQuote] = useState('');
  const [progressInputEmotion, setProgressInputEmotion] = useState('');
  const [progressShareFeed, setProgressShareFeed] = useState(true);

  const [bookToDelete, setBookToDelete] = useState(null);
  const [showTbrJarModal, setShowTbrJarModal] = useState(false);
  const [tbrMaxPages, setTbrMaxPages] = useState(450);
  const [tbrTropeFilter, setTbrTropeFilter] = useState('');
  const [tbrPickedBook, setTbrPickedBook] = useState(null);
  const [isSpinningTbr, setIsSpinningTbr] = useState(false);

  // Estúdio Cartão Stories / Wrapped PNG
  const [socialCardModal, setSocialCardModal] = useState(null);
  const [cardTheme, setCardTheme] = useState('neon80s');
  const [cardFormat, setCardFormat] = useState('story');
  const canvasRef = useRef(null);

  // Clube, Buddy Reads & Diretório de Utilizadores
  const [memberSearchQuery, setMemberSearchQuery] = useState('');
  const [selectedMemberProfile, setSelectedMemberProfile] = useState(null);
  const [buddySearchQuery, setBuddySearchQuery] = useState('');
  const [showCreateBuddyModal, setShowCreateBuddyModal] = useState(false);
  const [newBuddyForm, setNewBuddyForm] = useState({
    bookTitle: '',
    bookAuthor: '',
    coverUrl: '',
    invitedHandle: ''
  });
  const [spoilerUnlockedIds, setSpoilerUnlockedIds] = useState({});
  const [buddyCommentDrafts, setBuddyCommentDrafts] = useState({});
  const [feedCommentDrafts, setFeedCommentDrafts] = useState({});

  // Clubes de Leitura (Estilo Fable - até 3 por criador)
  const [showCreateClubModal, setShowCreateClubModal] = useState(false);
  const [editingClubModal, setEditingClubModal] = useState(null);
  const [clubMemberInput, setClubMemberInput] = useState({});
  const [clubDiscussionDrafts, setClubDiscussionDrafts] = useState({});
  const [newClubForm, setNewClubForm] = useState({
    name: '',
    description: '',
    currentBookTitle: '',
    currentBookAuthor: '',
    currentBookCover: '',
    readingGoal: '',
    deadlineDate: ''
  });

  // Estúdio Criador & Livraria/Afiliados
  const [showAddAffiliateModal, setShowAddAffiliateModal] = useState(false);
  const [affiliateCatalogQuery, setAffiliateCatalogQuery] = useState('');
  const [affiliateCatalogResults, setAffiliateCatalogResults] = useState([]);
  const [isSearchingAffiliateCatalog, setIsSearchingAffiliateCatalog] = useState(false);
  const [newAffiliateForm, setNewAffiliateForm] = useState({
    title: '',
    author: '',
    coverUrl: '',
    curatorNote: '',
    affiliateUrl: '',
    affiliateStore: 'Comprar na Wook',
    featuredTag: 'Recomendação'
  });
  const [newPromoForm, setNewPromoForm] = useState({ brand: '', code: '', desc: '' });

  // Perfil & Alteração de Palavra-passe
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [goalInputValue, setGoalInputValue] = useState(25);
  const [showInstallMobileModal, setShowInstallMobileModal] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: '',
    bio: '',
    avatarId: 'vinyl',
    isCreator: false,
    instagramHandle: '',
    tiktokHandle: '',
    youtubeHandle: ''
  });
  const [passwordChangeForm, setPasswordChangeForm] = useState({
    newPassword: '',
    confirmPassword: ''
  });

  // Detetar parâmetros URL (?bio=@handle ou token de recuperação do Supabase)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const bioParam = params.get('bio');
    if (bioParam) {
      setPublicBioHandle(bioParam.startsWith('@') ? bioParam : '@' + bioParam);
    }
    const hash = window.location.hash || '';
    if (hash.includes('type=recovery') && hash.includes('access_token=')) {
      const hashParams = new URLSearchParams(hash.replace(/^#/, ''));
      const token = hashParams.get('access_token') || '';
      if (token) {
        setResetToken(token);
        setAuthMode('reset');
      }
    }
  }, []);

  const showNotification = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? '' : prev));
    }, 3500);
  };

  // Dados derivados do utilizador autenticado
  const currentUser = useMemo(
    () => appState.users.find((u) => u.id === currentUserId) || null,
    [appState.users, currentUserId]
  );

  useEffect(() => {
    if (!currentUser) return;
    setProfileForm({
      name: currentUser.name || '',
      bio: currentUser.bio || '',
      avatarId: currentUser.avatarId || 'vinyl',
      isCreator: currentUser.role === 'creator' || currentUser.role === 'founder',
      instagramHandle: currentUser.instagramHandle || '',
      tiktokHandle: currentUser.tiktokHandle || '',
      youtubeHandle: currentUser.youtubeHandle || ''
    });
  }, [currentUser]);

  const isFounder =
    Boolean(currentUser) &&
    (currentUser.role === 'founder' ||
      (currentUser.email || '').toLowerCase() === FOUNDER_ADMIN_EMAIL.toLowerCase());

  const isCreatorOrFounder =
    Boolean(currentUser) && (isFounder || currentUser.role === 'creator');

  const userAvatar = useMemo(
    () => AVATARS.find((a) => a.id === currentUser?.avatarId) || AVATARS[1],
    [currentUser]
  );

  const userBooks = useMemo(
    () => (currentUser ? appState.books.filter((b) => b.userId === currentUser.id) : []),
    [appState.books, currentUser]
  );

  const readBooksCount = useMemo(
    () => userBooks.filter((b) => b.status === 'read').length,
    [userBooks]
  );

  const totalPagesRead = useMemo(
    () =>
      userBooks.reduce(
        (acc, b) =>
          acc + (b.status === 'read' ? Number(b.totalPages) || 0 : Number(b.currentPage) || 0),
        0
      ),
    [userBooks]
  );

  const goalPercent = useMemo(() => {
    const goal = Math.max(1, Number(currentUser?.annualGoal) || 25);
    return Math.min(100, Math.round((readBooksCount / goal) * 100));
  }, [readBooksCount, currentUser]);

  const filteredBooks = useMemo(() => {
    return userBooks.filter((b) => {
      if (shelfFilter !== 'all' && b.status !== shelfFilter) return false;
      if (selectedMoodFilter && b.mood !== selectedMoodFilter) return false;
      if (selectedCustomList && !(b.customLists || []).includes(selectedCustomList)) return false;
      if (searchShelfQuery.trim()) {
        const q = searchShelfQuery.trim().toLowerCase();
        const matchTitle = (b.title || '').toLowerCase().includes(q);
        const matchAuthor = (b.author || '').toLowerCase().includes(q);
        const matchTrope = (b.tropes || []).some((tItem) => tItem.toLowerCase().includes(q));
        if (!matchTitle && !matchAuthor && !matchTrope) return false;
      }
      return true;
    });
  }, [userBooks, shelfFilter, selectedMoodFilter, selectedCustomList, searchShelfQuery]);

  const timerBook = useMemo(
    () =>
      userBooks.find((b) => b.id === timerBookId) ||
      userBooks.find((b) => b.status === 'reading') ||
      userBooks[0] ||
      null,
    [userBooks, timerBookId]
  );

  useEffect(() => {
    if (!timerRunning) return;
    const interval = setInterval(() => {
      setTimerSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning]);

  const formatTimer = (secs) => {
    const m = String(Math.floor(secs / 60)).padStart(2, '0');
    const s = String(secs % 60).padStart(2, '0');
    return m + ':' + s;
  };

  const userProfileBioUrl = useMemo(() => {
    if (!currentUser) return '';
    const base =
      typeof window !== 'undefined'
        ? window.location.origin + window.location.pathname
        : 'https://groovyreads.vercel.app';
    return base + '?bio=' + encodeURIComponent(currentUser.handle);
  }, [currentUser]);

  const handleCopyBioLink = () => {
    if (!userProfileBioUrl) return;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(userProfileBioUrl).catch(() => {});
    }
    showNotification(
      lang === 'en' ? 'Link-in-Bio URL copied!' : 'Link público do perfil copiado!'
    );
  };

  // Livros em comum na estante "A Ler" (reading) para Buddy Reads
  const sharedReadingBooksForBuddy = useMemo(() => {
    if (!currentUser) return [];
    const myReadingBooks = userBooks.filter((b) => b.status === 'reading');
    const inviteQ = (newBuddyForm.invitedHandle || '').trim().toLowerCase();
    const targetMember = inviteQ
      ? appState.users.find(
          (u) =>
            u.id !== currentUser.id &&
            ((u.handle || '').toLowerCase() === inviteQ ||
              (u.instagramHandle || '').toLowerCase() === inviteQ ||
              (u.tiktokHandle || '').toLowerCase() === inviteQ)
        )
      : null;

    const otherUsersReadingBooks = appState.books.filter(
      (b) =>
        b.status === 'reading' &&
        (targetMember ? b.userId === targetMember.id : b.userId !== currentUser.id)
    );

    return myReadingBooks.filter((myBook) =>
      otherUsersReadingBooks.some(
        (otherBook) =>
          otherBook.title.trim().toLowerCase() === myBook.title.trim().toLowerCase()
      )
    );
  }, [currentUser, userBooks, appState.books, appState.users, newBuddyForm.invitedHandle]);

  const formatSocialHandle = (val) => {
    const clean = (val || '').trim();
    if (!clean) return '';
    return clean.startsWith('@') ? clean : '@' + clean;
  };

  // ============================================================================
  // AUTENTICAÇÃO (LOGIN, REGISTO, RECUPERAÇÃO & ALTERAÇÃO DE PALAVRA-PASSE)
  // ============================================================================
  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    const normalizedEmail = loginEmail.trim().toLowerCase();
    const foundUser = appState.users.find(
      (u) => (u.email || '').toLowerCase() === normalizedEmail
    );

    if (!foundUser) {
      if (supabase) {
        const res = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password: loginPassword
        });
        if (res.ok) {
          const isFounderAccount = normalizedEmail === FOUNDER_ADMIN_EMAIL.toLowerCase();
          const syncedUser = {
            id: res.data?.user?.id || 'user-' + Date.now(),
            name: normalizedEmail.split('@')[0],
            handle: '@' + normalizedEmail.split('@')[0].replace(/[^a-z0-9]/g, ''),
            email: normalizedEmail,
            password: loginPassword,
            role: isFounderAccount ? 'founder' : 'reader',
            newsletterOptIn: true,
            avatarId: 'vinyl',
            bio: 'Membro GroovyReads ✨',
            annualGoal: 25,
            pagesPerHour: 40,
            readingDays: [],
            customLists: ['Leitura de Inverno'],
            promoCodes: [],
            joinedAt: new Date().toISOString().slice(0, 10)
          };
          setAppState((prev) => ({
            ...prev,
            users: [...prev.users, syncedUser]
          }));
          setCurrentUserId(syncedUser.id);
          return;
        }
      }
      setAuthError(
        lang === 'en'
          ? 'No account found with this email. Create an account first.'
          : 'Não foi encontrada nenhuma conta com este email.'
      );
      return;
    }

    if (foundUser.password && foundUser.password !== loginPassword) {
      setAuthError(
        lang === 'en'
          ? 'Incorrect password. Try again or reset your password.'
          : 'Palavra-passe incorreta. Tenta novamente ou usa "Esqueci-me da palavra-passe".'
      );
      return;
    }

    setCurrentUserId(foundUser.id);
    setLoginEmail('');
    setLoginPassword('');
    showNotification(
      lang === 'en'
        ? 'Welcome back, ' + foundUser.name + '!'
        : 'Bem-vindo(a) de volta, ' + foundUser.name + '!'
    );
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setAuthError('');
    const normalizedEmail = registerForm.email.trim().toLowerCase();
    const pwdCheck = validateStrongPassword(registerForm.password);
    if (!pwdCheck.isValid) {
      setAuthError(
        lang === 'en'
          ? 'Password must have at least 8 characters, 1 uppercase, 1 lowercase and 1 special character.'
          : 'A palavra-passe tem de ter no mínimo 8 caracteres, 1 maiúscula, 1 minúscula e 1 carácter especial.'
      );
      return;
    }

    const alreadyExists = appState.users.some(
      (u) => (u.email || '').toLowerCase() === normalizedEmail
    );

    if (alreadyExists) {
      setAuthError(
        lang === 'en'
          ? 'An account with this email already exists.'
          : 'Já existe uma conta registada com este email.'
      );
      return;
    }

    if (supabase) {
      await supabase.auth.signUp({
        email: normalizedEmail,
        password: registerForm.password
      });
    }

    const isFounderAccount = normalizedEmail === FOUNDER_ADMIN_EMAIL.toLowerCase();
    const baseHandle =
      '@' +
      (registerForm.name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '') || 'leitor');

    const newUser = {
      id: 'user-' + Date.now(),
      name: registerForm.name.trim(),
      handle: baseHandle,
      email: normalizedEmail,
      password: registerForm.password,
      role: isFounderAccount ? 'founder' : registerForm.isCreator ? 'creator' : 'reader',
      newsletterOptIn: registerForm.newsletterOptIn,
      avatarId: registerForm.isCreator ? 'disco' : 'vinyl',
      bio: 'Novo membro da comunidade GroovyReads ✨',
      instagramHandle: registerForm.isCreator
        ? formatSocialHandle(registerForm.instagramHandle)
        : '',
      tiktokHandle: registerForm.isCreator
        ? formatSocialHandle(registerForm.tiktokHandle)
        : '',
      youtubeHandle: registerForm.isCreator
        ? formatSocialHandle(registerForm.youtubeHandle)
        : '',
      annualGoal: 25,
      pagesPerHour: 40,
      readingDays: [],
      customLists: ['Leitura de Inverno'],
      promoCodes: [],
      joinedAt: new Date().toISOString().slice(0, 10)
    };

    setAppState((prev) => ({
      ...prev,
      users: [...prev.users, newUser]
    }));
    setCurrentUserId(newUser.id);
    showNotification(
      lang === 'en'
        ? 'Welcome to GroovyReads, ' + newUser.name + '!'
        : 'Cartão criado! Bem-vindo(a), ' + newUser.name + '!'
    );
  };

  const handleForgotPasswordSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    const targetEmail = forgotEmail.trim().toLowerCase();
    if (!targetEmail) return;

    let sentViaSupabase = false;
    if (supabase) {
      const redirectUrl =
        typeof window !== 'undefined'
          ? window.location.origin + window.location.pathname
          : '';
      const res = await supabase.auth.resetPasswordForEmail(targetEmail, redirectUrl);
      sentViaSupabase = Boolean(res?.ok);
    }

    setForgotFeedback(
      sentViaSupabase
        ? lang === 'en'
          ? 'Recovery email sent to ' +
            targetEmail +
            '! Check your inbox/spam or set a new strong password below:'
          : 'Email de recuperação enviado para ' +
            targetEmail +
            '! Verifica a caixa de entrada/spam ou define já uma nova palavra-passe segura abaixo:'
        : lang === 'en'
        ? 'Define your new strong password below for ' + targetEmail + ':'
        : 'Para ' + targetEmail + ', define já a tua nova palavra-passe segura abaixo:'
    );
  };

  const handleCompletePasswordReset = async (e) => {
    e.preventDefault();
    setAuthError('');
    const pwdCheck = validateStrongPassword(resetNewPassword);
    if (!pwdCheck.isValid) {
      setAuthError(
        lang === 'en'
          ? 'Password must have at least 8 characters, 1 uppercase, 1 lowercase and 1 special character.'
          : 'A palavra-passe precisa de mín. 8 caracteres, 1 maiúscula, 1 minúscula e 1 carácter especial.'
      );
      return;
    }
    if (resetNewPassword !== resetConfirmPassword) {
      setAuthError(
        lang === 'en' ? 'Passwords do not match.' : 'As palavras-passe não coincidem.'
      );
      return;
    }

    if (supabase && resetToken) {
      await supabase.auth.updateUserPassword(resetNewPassword, resetToken);
    }

    const targetEmail = (forgotEmail || loginEmail || '').trim().toLowerCase();
    const updatedUsers = appState.users.map((u) =>
      !targetEmail || u.email.toLowerCase() === targetEmail
        ? { ...u, password: resetNewPassword }
        : u
    );

    const nextState = { ...appState, users: updatedUsers };
    setAppState(nextState);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch (err) {
      // ignora
    }

    setResetNewPassword('');
    setResetConfirmPassword('');
    setAuthMode('login');
    showNotification(
      lang === 'en'
        ? 'Password updated! You can now log in.'
        : 'Palavra-passe guardada! Já podes entrar.'
    );
  };

  const handleChangeOwnPassword = async (e) => {
    e.preventDefault();
    if (!currentUser) return;
    const pwdCheck = validateStrongPassword(passwordChangeForm.newPassword);
    if (!pwdCheck.isValid) {
      showNotification(
        lang === 'en'
          ? 'Use min. 8 chars, 1 uppercase, 1 lowercase and 1 special character.'
          : 'Usa mín. 8 caracteres, 1 maiúscula, 1 minúscula e 1 carácter especial.'
      );
      return;
    }
    if (passwordChangeForm.newPassword !== passwordChangeForm.confirmPassword) {
      showNotification(
        lang === 'en' ? 'Passwords do not match.' : 'As palavras-passe não coincidem.'
      );
      return;
    }

    if (supabase) {
      await supabase.auth.updateUserPassword(passwordChangeForm.newPassword);
    }

    const updatedUsers = appState.users.map((u) =>
      u.id === currentUser.id ? { ...u, password: passwordChangeForm.newPassword } : u
    );
    const nextState = { ...appState, users: updatedUsers };
    setAppState(nextState);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    } catch (err) {
      // ignora
    }

    setPasswordChangeForm({ newPassword: '', confirmPassword: '' });
    showNotification(
      lang === 'en'
        ? 'Password saved permanently!'
        : 'Nova palavra-passe guardada com sucesso!'
    );
  };

  // ============================================================================
  // PESQUISA GOOGLE BOOKS + OPEN LIBRARY
  // ============================================================================
  const handleSearchCatalogBooks = async (queryText, target = 'newBook') => {
    const q = (queryText || '').trim();
    if (!q) return;
    if (target === 'affiliate') {
      setIsSearchingAffiliateCatalog(true);
    } else {
      setIsSearchingCatalog(true);
    }

    try {
      const [gbRes, olRes] = await Promise.allSettled([
        fetch('https://www.googleapis.com/books/v1/volumes?q=' + encodeURIComponent(q) + '&maxResults=5'),
        fetch('https://openlibrary.org/search.json?q=' + encodeURIComponent(q) + '&limit=5')
      ]);

      const combined = [];

      if (gbRes.status === 'fulfilled' && gbRes.value.ok) {
        const gbData = await gbRes.value.json();
        (gbData.items || []).forEach((item, idx) => {
          const info = item.volumeInfo || {};
          const rawThumb =
            info.imageLinks?.thumbnail || info.imageLinks?.smallThumbnail || '';
          combined.push({
            id: item.id || 'gb-' + idx,
            title: info.title || q,
            author: (info.authors && info.authors.join(', ')) || 'Autor(a)',
            pages: info.pageCount || 320,
            coverUrl: rawThumb ? rawThumb.replace('http://', 'https://') : '',
            source: 'Google Books'
          });
        });
      }

      if (olRes.status === 'fulfilled' && olRes.value.ok) {
        const olData = await olRes.value.json();
        (olData.docs || []).forEach((doc, idx) => {
          combined.push({
            id: doc.key || 'ol-' + idx,
            title: doc.title || q,
            author: (doc.author_name && doc.author_name[0]) || 'Autor(a)',
            pages: doc.number_of_pages_median || 320,
            coverUrl: doc.cover_i
              ? 'https://covers.openlibrary.org/b/id/' + doc.cover_i + '-L.jpg'
              : '',
            source: 'Open Library'
          });
        });
      }

      if (target === 'affiliate') {
        setAffiliateCatalogResults(combined);
      } else {
        setCatalogResults(combined);
      }
    } catch (err) {
      showNotification(
        lang === 'en'
          ? 'Could not search online catalog right now.'
          : 'Não foi possível pesquisar o catálogo online agora.'
      );
    } finally {
      if (target === 'affiliate') {
        setIsSearchingAffiliateCatalog(false);
      } else {
        setIsSearchingCatalog(false);
      }
    }
  };

  // ============================================================================
  // GESTÃO DE LIVROS & PROGRESSO
  // ============================================================================
  const handleAddBook = (e) => {
    e.preventDefault();
    if (!currentUser || !newBookForm.title.trim()) return;
    const createdBook = {
      id: 'book-' + Date.now(),
      userId: currentUser.id,
      title: newBookForm.title.trim(),
      author: newBookForm.author.trim() || 'Autor(a)',
      coverUrl: newBookForm.coverUrl.trim(),
      totalPages: Math.max(1, Number(newBookForm.totalPages) || 300),
      currentPage:
        newBookForm.status === 'read'
          ? Math.max(1, Number(newBookForm.totalPages) || 300)
          : Math.max(0, Number(newBookForm.currentPage) || 0),
      status: newBookForm.status,
      format: newBookForm.format,
      isPrivate: newBookForm.isPrivate,
      rating: 0,
      mood: newBookForm.mood,
      tropes: newBookForm.tropes,
      customLists: newBookForm.customLists,
      favoriteQuote: '',
      affiliateUrl: newBookForm.affiliateUrl.trim(),
      affiliateStore: newBookForm.affiliateStore || 'Comprar Livro',
      isArc: newBookForm.isArc,
      arcDeadline: newBookForm.arcDeadline,
      arcDeliverable: newBookForm.arcDeliverable,
      paletteIndex: appState.books.length % RETRO_PALETTES.length,
      emotionLogs: [],
      updatedAt: Date.now()
    };

    setAppState((prev) => ({
      ...prev,
      books: [createdBook, ...prev.books]
    }));
    setShowAddBookModal(false);
    setCatalogResults([]);
    setCatalogSearchQuery('');
    setNewBookForm({
      title: '',
      author: '',
      coverUrl: '',
      totalPages: 320,
      currentPage: 0,
      status: 'tbr',
      format: 'physical',
      mood: 'fantasia',
      tropes: ['Enemies to Lovers'],
      customLists: [],
      affiliateUrl: '',
      affiliateStore: 'Comprar na Wook',
      isPrivate: false,
      isArc: false,
      arcDeadline: '',
      arcDeliverable: ''
    });
    showNotification(
      lang === 'en' ? 'Book added to your shelf!' : 'Livro adicionado à tua estante! ✨'
    );
  };

  const handleSaveBookEdits = (e) => {
    e.preventDefault();
    if (!editingBookModal) return;
    setAppState((prev) => ({
      ...prev,
      books: prev.books.map((b) =>
        b.id === editingBookModal.id ? { ...editingBookModal, updatedAt: Date.now() } : b
      )
    }));
    setEditingBookModal(null);
    showNotification(lang === 'en' ? 'Book updated!' : 'Detalhes do livro atualizados!');
  };

  const handleConfirmDeleteBook = () => {
    if (!bookToDelete) return;
    setAppState((prev) => ({
      ...prev,
      books: prev.books.filter((b) => b.id !== bookToDelete.id)
    }));
    setBookToDelete(null);
    showNotification(
      lang === 'en' ? 'Book removed from shelf.' : 'Livro retirado da estante.'
    );
  };

  const handleSaveProgress = (e) => {
    e.preventDefault();
    if (!progressModalBook || !currentUser) return;
    const total = Math.max(1, Number(progressModalBook.totalPages) || 1);
    const nextPage = Math.min(total, Math.max(0, Number(progressInputPage) || 0));
    const finished = nextPage >= total;
    const pct = Math.round((nextPage / total) * 100);
    const todayStr = new Date().toISOString().slice(0, 10);

    const updatedBooks = appState.books.map((b) => {
      if (b.id !== progressModalBook.id) return b;
      const nextLogs = progressInputEmotion
        ? [
            ...(b.emotionLogs || []),
            { page: nextPage, reactionId: progressInputEmotion, note: progressInputQuote }
          ]
        : b.emotionLogs || [];
      return {
        ...b,
        currentPage: nextPage,
        status: finished ? 'read' : b.status === 'tbr' ? 'reading' : b.status,
        favoriteQuote: progressInputQuote.trim() || b.favoriteQuote,
        emotionLogs: nextLogs,
        updatedAt: Date.now()
      };
    });

    const updatedUsers = appState.users.map((u) => {
      if (u.id !== currentUser.id) return u;
      const days = u.readingDays || [];
      return {
        ...u,
        readingDays: days.includes(todayStr) ? days : [...days, todayStr]
      };
    });

    let nextPosts = appState.feedPosts;
    if (progressShareFeed && !progressModalBook.isPrivate) {
      nextPosts = [
        {
          id: 'post-' + Date.now(),
          userId: currentUser.id,
          userName: currentUser.name,
          bookTitle: progressModalBook.title,
          coverUrl: progressModalBook.coverUrl,
          actionText: finished
            ? 'terminou o livro! 🎉'
            : 'chegou à página ' + nextPage + ' (' + pct + '%)',
          note: progressInputQuote.trim(),
          affiliateUrl: progressModalBook.affiliateUrl,
          affiliateStore: progressModalBook.affiliateStore,
          likes: 1,
          comments: [],
          createdAt: 'Agora mesmo'
        },
        ...appState.feedPosts
      ];
    }

    setAppState((prev) => ({
      ...prev,
      books: updatedBooks,
      users: updatedUsers,
      feedPosts: nextPosts
    }));
    setProgressModalBook(null);
    showNotification(
      finished
        ? 'Parabéns! Livro concluído! 🎉'
        : 'Progresso registado: pág. ' + nextPage + ' (' + pct + '%)'
    );
  };

  const handleSetBookRating = (bookId, star) => {
    setAppState((prev) => ({
      ...prev,
      books: prev.books.map((b) => (b.id === bookId ? { ...b, rating: star } : b))
    }));
  };

  const handleToggleBookStatus = (bookId, status) => {
    setAppState((prev) => ({
      ...prev,
      books: prev.books.map((b) =>
        b.id === bookId
          ? {
              ...b,
              status,
              currentPage: status === 'read' ? b.totalPages : b.currentPage
            }
          : b
      )
    }));
  };

  const handleSpinTbrJar = () => {
    const candidates = userBooks.filter((b) => {
      if (b.status !== 'tbr') return false;
      if ((Number(b.totalPages) || 0) > Number(tbrMaxPages)) return false;
      if (tbrTropeFilter && !(b.tropes || []).includes(tbrTropeFilter)) return false;
      return true;
    });

    if (candidates.length === 0) {
      showNotification(
        lang === 'en'
          ? 'No TBR books match those filters!'
          : 'Nenhum livro na tua TBR corresponde a esses filtros!'
      );
      return;
    }

    setIsSpinningTbr(true);
    setTimeout(() => {
      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      setTbrPickedBook(chosen);
      setIsSpinningTbr(false);
    }, 650);
  };

  // ============================================================================
  // GERADOR DE CARTÕES PNG (STORIES / TIKTOK / WRAPPED)
  // ============================================================================
  useEffect(() => {
    if (!socialCardModal || !canvasRef.current || !currentUser) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 540;
    const height = cardFormat === 'story' ? 960 : 675;
    canvas.width = width;
    canvas.height = height;

    const grad = ctx.createLinearGradient(0, 0, width, height);
    if (cardTheme === 'amberRetro') {
      grad.addColorStop(0, '#451A03');
      grad.addColorStop(0.5, '#9A3412');
      grad.addColorStop(1, '#D97706');
    } else if (cardTheme === 'cyberBlue') {
      grad.addColorStop(0, '#090D16');
      grad.addColorStop(0.5, '#1E1B4B');
      grad.addColorStop(1, '#0284C7');
    } else {
      grad.addColorStop(0, '#0E0918');
      grad.addColorStop(0.5, '#4C1D95');
      grad.addColorStop(1, '#DB2777');
    }

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = 'rgba(232, 121, 249, 0.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, width - 48, height - 48);

    ctx.fillStyle = '#E879F9';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('GROOVYREADS • NEON 80s CLUB', 48, 74);

    if (socialCardModal.type === 'wrapped') {
      ctx.fillStyle = '#FAF5FF';
      ctx.font = 'bold 42px Georgia, serif';
      ctx.fillText('Reading Wrapped', 48, 150);
      ctx.fillStyle = '#38BDF8';
      ctx.font = 'bold 22px monospace';
      ctx.fillText(currentUser.handle, 48, 190);

      ctx.fillStyle = '#FAF5FF';
      ctx.font = 'bold 64px monospace';
      ctx.fillText(readBooksCount + ' LIVROS', 48, 300);
      ctx.fillText(totalPagesRead + ' PÁGS.', 48, 385);

      ctx.fillStyle = '#F472B6';
      ctx.font = 'bold 26px monospace';
      ctx.fillText('META ANUAL: ' + goalPercent + '% CONCLUÍDA', 48, 465);
    } else {
      const b = socialCardModal.book;
      const pct = Math.round(((b.currentPage || 0) / Math.max(1, b.totalPages || 1)) * 100);
      ctx.fillStyle = '#FAF5FF';
      ctx.font = 'bold 34px Georgia, serif';
      ctx.fillText(b.title.slice(0, 28), 48, 165);

      ctx.fillStyle = '#C4B5FD';
      ctx.font = '22px sans-serif';
      ctx.fillText(b.author, 48, 205);

      ctx.fillStyle = '#38BDF8';
      ctx.font = 'bold 46px monospace';
      ctx.fillText(pct + '% LIDO', 48, 305);

      ctx.fillStyle = '#FAF5FF';
      ctx.font = '20px monospace';
      ctx.fillText('Página ' + b.currentPage + ' de ' + b.totalPages, 48, 350);

      if (b.favoriteQuote) {
        ctx.fillStyle = '#F472B6';
        ctx.font = 'italic 20px Georgia, serif';
        ctx.fillText('"' + b.favoriteQuote.slice(0, 44) + '..."', 48, 430);
      }
    }

    ctx.fillStyle = 'rgba(250, 245, 255, 0.75)';
    ctx.font = '16px monospace';
    ctx.fillText('@' + currentUser.handle.replace('@', '') + ' • groovyreads', 48, height - 52);
  }, [socialCardModal, cardTheme, cardFormat, currentUser, readBooksCount, totalPagesRead, goalPercent]);

  const handleDownloadSocialCard = () => {
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = 'groovyreads-card.png';
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
    showNotification(lang === 'en' ? 'PNG card downloaded!' : 'Cartão PNG transferido!');
  };

  // ============================================================================
  // PÁGINA PÚBLICA LINK-IN-BIO (QUANDO ACEDIDA VIA ?bio=@handle)
  // ============================================================================
  if (publicBioHandle) {
    const bioUser = appState.users.find(
      (u) =>
        (u.handle || '').toLowerCase() === publicBioHandle.toLowerCase() ||
        (u.instagramHandle || '').toLowerCase() === publicBioHandle.toLowerCase() ||
        (u.tiktokHandle || '').toLowerCase() === publicBioHandle.toLowerCase()
    );
    const bioAvatar = AVATARS.find((a) => a.id === bioUser?.avatarId) || AVATARS[1];
    const bioBooks = bioUser
      ? appState.books.filter((b) => b.userId === bioUser.id && !b.isPrivate)
      : [];
    const bioAffiliates = bioUser
      ? appState.creatorAffiliates.filter((a) => a.creatorId === bioUser.id)
      : [];

    return (
      <div
        style={{ backgroundColor: '#0E0918', color: '#FAF5FF', minHeight: '100vh' }}
        className="groovy-neon-root min-h-screen bg-[#0E0918] text-[#FAF5FF] p-4 sm:p-8"
      >
        <style>{NEON_GLOBAL_CSS}</style>
        <div className="max-w-xl mx-auto space-y-6">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs text-[#E879F9] font-bold">
              GROOVYREADS • LINK-IN-BIO
            </span>
            <button
              type="button"
              onClick={() => setPublicBioHandle('')}
              className="px-3 py-1.5 rounded-xl bg-[#181028] border border-[#3B265E] text-xs font-bold text-[#38BDF8]"
            >
              ← {lang === 'en' ? 'Back to App' : 'Voltar à App'}
            </button>
          </div>

          {bioUser ? (
            <div className="bg-[#181028] border border-[#E879F9]/50 rounded-3xl p-6 space-y-5 text-center shadow-[0_0_35px_rgba(168,85,247,0.25)]">
              <div
                className={
                  'w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br ' +
                  bioAvatar.bg +
                  ' flex items-center justify-center text-4xl'
                }
              >
                {bioAvatar.emoji}
              </div>
              <div>
                <h1 className="font-serif text-2xl font-black text-[#FAF5FF]">{bioUser.name}</h1>
                <p className="font-mono text-xs text-[#E879F9]">{bioUser.handle}</p>
                <p className="text-xs text-[#C4B5FD] mt-2">{bioUser.bio}</p>
              </div>

              {bioAffiliates.length > 0 && (
                <div className="space-y-2 text-left">
                  <h2 className="font-mono text-[10px] uppercase text-[#38BDF8] font-bold">
                    {lang === 'en' ? 'Recommended Books & Links' : 'Livros Recomendados & Links'}
                  </h2>
                  {bioAffiliates.map((a) => (
                    <a
                      key={a.id}
                      href={a.affiliateUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block p-3.5 rounded-2xl bg-[#0E0918] hover:bg-[#24163D] border border-[#E879F9]/40 text-xs font-bold text-[#FAF5FF] flex items-center justify-between"
                    >
                      <span>📚 {a.title}</span>
                      <span className="text-[#38BDF8]">{a.affiliateStore} →</span>
                    </a>
                  ))}
                </div>
              )}

              <div className="space-y-2 text-left">
                <h2 className="font-mono text-[10px] uppercase text-[#A78BFA] font-bold">
                  {lang === 'en' ? 'Public Bookshelf' : 'Estante Pública'} ({bioBooks.length})
                </h2>
                {bioBooks.map((b) => (
                  <div
                    key={b.id}
                    className="p-3 rounded-xl bg-[#0E0918] border border-[#2D1D49] flex items-center justify-between text-xs"
                  >
                    <span className="font-bold text-[#FAF5FF] truncate">{b.title}</span>
                    <span className="font-mono text-[10px] text-[#E879F9] uppercase">{b.status}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-[#181028] border border-[#2D1D49] rounded-3xl p-6 text-center text-xs text-[#C4B5FD]">
              {lang === 'en' ? 'Profile not found.' : 'Perfil não encontrado.'}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ============================================================================
  // ECRÃ DE AUTENTICAÇÃO (LOGIN / REGISTO / RECUPERAÇÃO DE PALAVRA-PASSE)
  // ============================================================================
  if (!currentUser) {
    const regPwdCheck = validateStrongPassword(registerForm.password);
    const resetPwdCheck = validateStrongPassword(resetNewPassword);

    return (
      <div
        style={{ backgroundColor: '#0E0918', color: '#FAF5FF', minHeight: '100vh' }}
        className="groovy-neon-root min-h-screen bg-[#0E0918] text-[#FAF5FF] flex items-center justify-center p-4"
      >
        <style>{NEON_GLOBAL_CSS}</style>

        {toastMessage && (
          <div className="fixed bottom-5 right-5 z-50 bg-[#181028] border border-[#E879F9] text-[#FAF5FF] px-4 py-3 rounded-2xl shadow-[0_0_25px_rgba(232,121,249,0.4)] flex items-center gap-2 text-xs font-bold">
            <Sparkles className="w-4 h-4 text-[#E879F9]" />
            <span>{toastMessage}</span>
          </div>
        )}

        <div className="w-full max-w-md bg-[#181028] border border-[#E879F9]/45 rounded-3xl p-6 sm:p-8 space-y-6 shadow-[0_0_45px_rgba(168,85,247,0.28)]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#A855F7] to-[#EC4899] flex items-center justify-center text-white shadow-[0_0_20px_rgba(236,72,153,0.45)]">
                <Disc className="w-6 h-6" />
              </div>
              <div>
                <h1 className="font-serif text-2xl font-black text-[#FAF5FF]">GroovyReads</h1>
                <p className="font-mono text-[10px] text-[#E879F9] uppercase">{t.tagline}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setLang((l) => (l === 'pt' ? 'en' : 'pt'))}
              className="px-2.5 py-1.5 rounded-xl bg-[#0E0918] border border-[#3B265E] font-mono text-xs font-bold text-[#E879F9]"
            >
              {lang === 'pt' ? 'PT' : 'EN'}
            </button>
          </div>

          {(authMode === 'login' || authMode === 'register') && (
            <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[#0E0918] border border-[#2D1D49]">
              <button
                type="button"
                onClick={() => {
                  setAuthError('');
                  setAuthMode('login');
                }}
                className={
                  'py-2 rounded-xl text-xs font-black transition-all ' +
                  (authMode === 'login'
                    ? 'bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white'
                    : 'text-[#C4B5FD]')
                }
              >
                {lang === 'en' ? 'Sign In' : 'Entrar no Clube'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthError('');
                  setAuthMode('register');
                }}
                className={
                  'py-2 rounded-xl text-xs font-black transition-all ' +
                  (authMode === 'register'
                    ? 'bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white'
                    : 'text-[#C4B5FD]')
                }
              >
                {lang === 'en' ? 'Create Account' : 'Criar Cartão de Sócio'}
              </button>
            </div>
          )}

          {authError && (
            <div className="p-3 rounded-2xl bg-[#EC4899]/15 border border-[#EC4899] text-xs text-[#F472B6] font-semibold">
              {authError}
            </div>
          )}

          {authMode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-3.5">
              <input
                type="email"
                required
                placeholder="Email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-[#0E0918] border border-[#3B265E] text-xs text-[#FAF5FF]"
              />
              <input
                type="password"
                required
                placeholder={lang === 'en' ? 'Password' : 'Palavra-passe'}
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-[#0E0918] border border-[#3B265E] text-xs text-[#FAF5FF]"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setAuthError('');
                    setForgotFeedback('');
                    setForgotEmail(loginEmail);
                    setAuthMode('forgot');
                  }}
                  className="font-mono text-[11px] text-[#38BDF8] hover:underline"
                >
                  {lang === 'en' ? 'Forgot password?' : 'Esqueci-me da palavra-passe?'}
                </button>
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs uppercase tracking-wider shadow-[0_0_20px_rgba(236,72,153,0.4)]"
              >
                {lang === 'en' ? 'Enter Club' : 'Entrar'}
              </button>
            </form>
          )}

          {authMode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3">
              <input
                type="text"
                required
                placeholder={lang === 'en' ? 'Your Name' : 'O teu Nome'}
                value={registerForm.name}
                onChange={(e) => setRegisterForm({ ...registerForm, name: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl bg-[#0E0918] border border-[#3B265E] text-xs text-[#FAF5FF]"
              />
              <input
                type="email"
                required
                placeholder="Email"
                value={registerForm.email}
                onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl bg-[#0E0918] border border-[#3B265E] text-xs text-[#FAF5FF]"
              />
              <input
                type="password"
                required
                placeholder={lang === 'en' ? 'Strong Password' : 'Palavra-passe Segura'}
                value={registerForm.password}
                onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                className="w-full px-4 py-2.5 rounded-2xl bg-[#0E0918] border border-[#3B265E] text-xs text-[#FAF5FF]"
              />

              <div className="grid grid-cols-2 gap-1.5 p-2.5 rounded-xl bg-[#0E0918] border border-[#2D1D49] font-mono text-[10px]">
                <span className={regPwdCheck.hasMinLen ? 'text-[#38BDF8]' : 'text-[#A78BFA]'}>
                  {regPwdCheck.hasMinLen ? '✅' : '○'} Mín. 8 caracteres
                </span>
                <span className={regPwdCheck.hasUpper ? 'text-[#38BDF8]' : 'text-[#A78BFA]'}>
                  {regPwdCheck.hasUpper ? '✅' : '○'} 1 Maiúscula (A-Z)
                </span>
                <span className={regPwdCheck.hasLower ? 'text-[#38BDF8]' : 'text-[#A78BFA]'}>
                  {regPwdCheck.hasLower ? '✅' : '○'} 1 Minúscula (a-z)
                </span>
                <span className={regPwdCheck.hasSpecial ? 'text-[#38BDF8]' : 'text-[#A78BFA]'}>
                  {regPwdCheck.hasSpecial ? '✅' : '○'} 1 Especial (!@#$)
                </span>
              </div>

              <div className="bg-[#0E0918] border border-[#2D1D49] rounded-2xl p-3 space-y-2.5">
                <p className="text-xs font-bold text-[#FAF5FF]">
                  {lang === 'en'
                    ? 'Are you a book content creator?'
                    : 'És criador(a) de conteúdo literário?'}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRegisterForm({ ...registerForm, isCreator: false })}
                    className={
                      'py-2 rounded-xl text-xs font-bold border ' +
                      (!registerForm.isCreator
                        ? 'bg-[#24163D] border-[#E879F9] text-[#FAF5FF]'
                        : 'bg-[#181028] border-[#2D1D49] text-[#A78BFA]')
                    }
                  >
                    {lang === 'en' ? 'No (Reader)' : 'Não (Leitor/a)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRegisterForm({ ...registerForm, isCreator: true })}
                    className={
                      'py-2 rounded-xl text-xs font-bold border ' +
                      (registerForm.isCreator
                        ? 'bg-gradient-to-r from-[#A855F7] to-[#EC4899] border-[#E879F9] text-white'
                        : 'bg-[#181028] border-[#2D1D49] text-[#A78BFA]')
                    }
                  >
                    {lang === 'en' ? 'Yes (Creator)' : 'Sim (Criador/a)'}
                  </button>
                </div>

                {registerForm.isCreator && (
                  <div className="space-y-2 pt-1">
                    <input
                      type="text"
                      placeholder="📸 @instagram (Bookstagram)"
                      value={registerForm.instagramHandle}
                      onChange={(e) =>
                        setRegisterForm({ ...registerForm, instagramHandle: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#181028] border border-[#3B265E] text-xs text-[#FAF5FF]"
                    />
                    <input
                      type="text"
                      placeholder="🎵 @tiktok (BookTok)"
                      value={registerForm.tiktokHandle}
                      onChange={(e) =>
                        setRegisterForm({ ...registerForm, tiktokHandle: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#181028] border border-[#3B265E] text-xs text-[#FAF5FF]"
                    />
                    <input
                      type="text"
                      placeholder="▶️ @youtube (BookTube)"
                      value={registerForm.youtubeHandle}
                      onChange={(e) =>
                        setRegisterForm({ ...registerForm, youtubeHandle: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#181028] border border-[#3B265E] text-xs text-[#FAF5FF]"
                    />
                  </div>
                )}
              </div>

              <label className="flex items-center gap-2 text-[11px] text-[#C4B5FD]">
                <input
                  type="checkbox"
                  checked={registerForm.newsletterOptIn}
                  onChange={(e) =>
                    setRegisterForm({ ...registerForm, newsletterOptIn: e.target.checked })
                  }
                  className="accent-[#EC4899]"
                />
                <span>
                  {lang === 'en'
                    ? 'Receive club updates & reading recommendations by email'
                    : 'Quero receber novidades do clube e sugestões de leitura por email'}
                </span>
              </label>

              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs uppercase tracking-wider"
              >
                {lang === 'en' ? 'Create Account' : 'Criar Conta'}
              </button>
            </form>
          )}

          {(authMode === 'forgot' || authMode === 'reset') && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-lg font-black text-[#FAF5FF]">
                  {lang === 'en' ? 'Recover Password' : 'Recuperar Palavra-passe'}
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setAuthError('');
                    setAuthMode('login');
                  }}
                  className="font-mono text-xs text-[#E879F9] underline"
                >
                  ← {lang === 'en' ? 'Back' : 'Voltar'}
                </button>
              </div>

              {authMode === 'forgot' && (
                <form onSubmit={handleForgotPasswordSubmit} className="space-y-3">
                  <input
                    type="email"
                    required
                    placeholder={lang === 'en' ? 'Your account email' : 'Email da tua conta'}
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-[#0E0918] border border-[#3B265E] text-xs text-[#FAF5FF]"
                  />
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-2xl bg-[#38BDF8] text-[#0E0918] font-black text-xs uppercase"
                  >
                    {lang === 'en' ? 'Send Recovery Link' : 'Enviar Link de Recuperação'}
                  </button>
                </form>
              )}

              {forgotFeedback && (
                <p className="p-3 rounded-2xl bg-[#38BDF8]/15 border border-[#38BDF8]/40 text-xs text-[#38BDF8]">
                  {forgotFeedback}
                </p>
              )}

              {(forgotFeedback || authMode === 'reset') && (
                <form onSubmit={handleCompletePasswordReset} className="space-y-3 pt-1">
                  <input
                    type="password"
                    required
                    placeholder={lang === 'en' ? 'New Strong Password' : 'Nova Palavra-passe Segura'}
                    value={resetNewPassword}
                    onChange={(e) => setResetNewPassword(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-[#0E0918] border border-[#3B265E] text-xs text-[#FAF5FF]"
                  />
                  <input
                    type="password"
                    required
                    placeholder={
                      lang === 'en' ? 'Confirm New Password' : 'Confirmar Nova Palavra-passe'
                    }
                    value={resetConfirmPassword}
                    onChange={(e) => setResetConfirmPassword(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-2xl bg-[#0E0918] border border-[#3B265E] text-xs text-[#FAF5FF]"
                  />
                  <div className="grid grid-cols-2 gap-1.5 p-2.5 rounded-xl bg-[#0E0918] border border-[#2D1D49] font-mono text-[10px]">
                    <span className={resetPwdCheck.hasMinLen ? 'text-[#38BDF8]' : 'text-[#A78BFA]'}>
                      {resetPwdCheck.hasMinLen ? '✅' : '○'} Mín. 8 caracteres
                    </span>
                    <span className={resetPwdCheck.hasUpper ? 'text-[#38BDF8]' : 'text-[#A78BFA]'}>
                      {resetPwdCheck.hasUpper ? '✅' : '○'} 1 Maiúscula
                    </span>
                    <span className={resetPwdCheck.hasLower ? 'text-[#38BDF8]' : 'text-[#A78BFA]'}>
                      {resetPwdCheck.hasLower ? '✅' : '○'} 1 Minúscula
                    </span>
                    <span className={resetPwdCheck.hasSpecial ? 'text-[#38BDF8]' : 'text-[#A78BFA]'}>
                      {resetPwdCheck.hasSpecial ? '✅' : '○'} 1 Especial (!@#$)
                    </span>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs uppercase"
                  >
                    {lang === 'en' ? 'Save New Password' : 'Guardar Nova Palavra-passe'}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ============================================================================
  // APLICAÇÃO PRINCIPAL AUTENTICADA
  // ============================================================================
  const filteredMembers = appState.users.filter((u) => {
    if (!memberSearchQuery.trim()) return true;
    const q = memberSearchQuery.trim().toLowerCase();
    return (
      (u.name || '').toLowerCase().includes(q) ||
      (u.handle || '').toLowerCase().includes(q) ||
      (u.instagramHandle || '').toLowerCase().includes(q) ||
      (u.tiktokHandle || '').toLowerCase().includes(q) ||
      (u.youtubeHandle || '').toLowerCase().includes(q)
    );
  });

  const filteredBuddyReads = appState.buddyReads.filter((br) => {
    if (!buddySearchQuery.trim()) return true;
    const q = buddySearchQuery.trim().toLowerCase();
    return (
      (br.bookTitle || '').toLowerCase().includes(q) ||
      (br.bookAuthor || '').toLowerCase().includes(q) ||
      (br.hostName || '').toLowerCase().includes(q) ||
      (br.invitedHandle || '').toLowerCase().includes(q)
    );
  });

  return (
    <div
      style={{ backgroundColor: '#0E0918', color: '#FAF5FF', minHeight: '100vh' }}
      className="groovy-neon-root min-h-screen bg-[#0E0918] text-[#FAF5FF] pb-20"
    >
      <style>{NEON_GLOBAL_CSS}</style>

      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#181028] border border-[#E879F9] text-[#FAF5FF] px-4 py-3 rounded-2xl shadow-[0_0_25px_rgba(232,121,249,0.4)] flex items-center gap-2 text-xs font-bold">
          <Sparkles className="w-4 h-4 text-[#E879F9]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* CABEÇALHO SUPERIOR */}
      <header className="sticky top-0 z-30 bg-[#0E0918]/90 backdrop-blur-md border-b border-[#2D1D49]">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#A855F7] to-[#EC4899] flex items-center justify-center text-white shadow-[0_0_20px_rgba(236,72,153,0.45)]">
              <Disc className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-serif text-xl sm:text-2xl font-black text-[#FAF5FF]">
                  GroovyReads
                </h1>
                <span className="px-2 py-0.5 rounded-full bg-[#24163D] border border-[#E879F9]/40 font-mono text-[9px] text-[#E879F9] font-bold">
                  NEON 80s
                </span>
              </div>
              <p className="font-mono text-[10px] text-[#A78BFA] hidden sm:block">{t.tagline}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowInstallMobileModal(true)}
              className="px-3 py-2 rounded-xl bg-[#181028] hover:bg-[#24163D] border border-[#3B265E] text-xs font-bold text-[#38BDF8] flex items-center gap-1.5"
              title="Instalar no telemóvel"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span className="hidden md:inline">
                {lang === 'en' ? 'Mobile App' : 'App Telemóvel'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setLang((l) => (l === 'pt' ? 'en' : 'pt'))}
              className="px-2.5 py-2 rounded-xl bg-[#181028] border border-[#3B265E] font-mono text-xs font-bold text-[#E879F9]"
            >
              {lang === 'pt' ? 'PT' : 'EN'}
            </button>

            <button
              type="button"
              onClick={() => setShowAddBookModal(true)}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] hover:opacity-95 text-white font-black text-xs uppercase shadow-[0_0_20px_rgba(236,72,153,0.4)] flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{t.newBookBtn}</span>
            </button>

            <button
              type="button"
              onClick={() => setCurrentUserId(null)}
              className="p-2 rounded-xl bg-[#181028] hover:bg-[#24163D] border border-[#3B265E] text-[#C4B5FD]"
              title={lang === 'en' ? 'Sign Out' : 'Sair'}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* BARRA DE NAVEGAÇÃO REORGANIZADA */}
        <nav className="max-w-6xl mx-auto px-4 pb-3 flex items-center gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('shelf')}
            className={
              'px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 shrink-0 transition-all ' +
              (activeTab === 'shelf'
                ? 'bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]'
                : 'bg-[#181028] border border-[#2D1D49] text-[#C4B5FD] hover:text-white')
            }
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>{t.myShelf}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('club')}
            className={
              'px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 shrink-0 transition-all ' +
              (activeTab === 'club'
                ? 'bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]'
                : 'bg-[#181028] border border-[#2D1D49] text-[#C4B5FD] hover:text-white')
            }
          >
            <Users className="w-3.5 h-3.5" />
            <span>{t.clubAndBuddies}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('bookstore')}
            className={
              'px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 shrink-0 transition-all ' +
              (activeTab === 'bookstore'
                ? 'bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]'
                : 'bg-[#181028] border border-[#2D1D49] text-[#C4B5FD] hover:text-white')
            }
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{t.bookstoreLinks}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={
              'px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 shrink-0 transition-all ' +
              (activeTab === 'profile'
                ? 'bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]'
                : 'bg-[#181028] border border-[#2D1D49] text-[#C4B5FD] hover:text-white')
            }
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>{t.myProfile}</span>
          </button>

          {isFounder && (
            <button
              type="button"
              onClick={() => setActiveTab('admin')}
              className={
                'px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 shrink-0 transition-all ' +
                (activeTab === 'admin'
                  ? 'bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]'
                  : 'bg-[#181028] border border-[#E879F9]/40 text-[#E879F9]')
              }
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{t.newsletterAdmin}</span>
            </button>
          )}
        </nav>
      </header>

      {/* CONTEÚDO PRINCIPAL */}
      <main className="max-w-6xl mx-auto px-4 pt-6 space-y-6">
        {/* ====================================================================
            ABA 1: A MINHA ESTANTE + ESTATÍSTICAS & STREAK INTEGRADOS
           ==================================================================== */}
        {activeTab === 'shelf' && (
          <div className="space-y-6">
            <section className="bg-[#181028] border border-[#E879F9]/35 rounded-3xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 shadow-[0_0_30px_rgba(168,85,247,0.18)]">
              <div className="flex items-start sm:items-center gap-4">
                <div
                  className={
                    'w-16 h-16 rounded-2xl bg-gradient-to-br ' +
                    userAvatar.bg +
                    ' flex items-center justify-center text-3xl shrink-0 shadow-[0_0_20px_rgba(236,72,153,0.35)]'
                  }
                >
                  {userAvatar.emoji}
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-serif text-xl sm:text-2xl font-black text-[#FAF5FF]">
                      {currentUser.name}
                    </h2>
                    <span className="font-mono text-xs text-[#E879F9]">{currentUser.handle}</span>
                    {isFounder && (
                      <span className="px-2 py-0.5 rounded-full bg-[#24163D] border border-[#E879F9] font-mono text-[10px] text-[#E879F9] font-bold">
                        👑 Fundadora
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#C4B5FD] max-w-xl">{currentUser.bio}</p>
                  <div className="flex flex-wrap items-center gap-3 pt-1 font-mono text-[11px] text-[#A78BFA]">
                    <span>
                      📚 <strong className="text-[#FAF5FF]">{readBooksCount}</strong> {t.booksRead}
                    </span>
                    <span>
                      📄 <strong className="text-[#FAF5FF]">{totalPagesRead}</strong> {t.pagesRead}
                    </span>
                    <span>
                      🔥{' '}
                      <strong className="text-[#EC4899]">
                        {(currentUser.readingDays || []).length} dias
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setSocialCardModal({ type: 'wrapped' })}
                      className="text-[#38BDF8] hover:underline flex items-center gap-1"
                    >
                      <Share2 className="w-3 h-3" /> {t.wrappedPng}
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-[#0E0918] border border-[#2D1D49] rounded-2xl p-4 lg:w-72 space-y-2">
                <div className="flex items-center justify-between font-mono text-[10px]">
                  <span className="text-[#A78BFA] uppercase">
                    {t.annualGoal} {new Date().getFullYear()}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setGoalInputValue(currentUser.annualGoal || 25);
                      setShowGoalModal(true);
                    }}
                    className="text-[#E879F9] underline"
                  >
                    {t.editGoal}
                  </button>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="font-serif text-2xl font-black text-[#FAF5FF]">
                    {readBooksCount}{' '}
                    <span className="text-sm font-mono text-[#A78BFA]">
                      / {currentUser.annualGoal || 25}
                    </span>
                  </span>
                  <span className="font-mono text-xs font-bold text-[#38BDF8]">{goalPercent}%</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-[#181028] overflow-hidden border border-[#2D1D49]">
                  <div
                    style={{ width: goalPercent + '%' }}
                    className="h-full bg-gradient-to-r from-[#A855F7] via-[#EC4899] to-[#38BDF8]"
                  />
                </div>
              </div>
            </section>

            {/* Temporizador Modo Vinil + Seletor de Mood */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-5 bg-[#181028] border border-[#2D1D49] rounded-3xl p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] text-[#E879F9] flex items-center gap-1.5">
                    <Music className="w-3.5 h-3.5" /> {t.vinylTimer}
                  </span>
                  <span className="font-mono text-lg font-black text-[#38BDF8]">
                    {formatTimer(timerSeconds)}
                  </span>
                </div>
                <select
                  value={timerBook?.id || ''}
                  onChange={(e) => setTimerBookId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs font-bold"
                >
                  {userBooks.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.title} ({b.currentPage}/{b.totalPages})
                    </option>
                  ))}
                </select>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setTimerRunning((r) => !r)}
                    className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs uppercase flex items-center justify-center gap-1.5"
                  >
                    {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{timerRunning ? t.pauseReading : t.startReading}</span>
                  </button>
                  {timerSeconds > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setTimerRunning(false);
                        if (timerBook) {
                          const estPages = Math.max(1, Math.round(timerSeconds / 90));
                          setProgressModalBook(timerBook);
                          setProgressInputPage(
                            Math.min(timerBook.totalPages, (timerBook.currentPage || 0) + estPages)
                          );
                          setProgressInputQuote('');
                          setProgressInputEmotion('');
                        }
                        setTimerSeconds(0);
                      }}
                      className="px-3 py-2.5 rounded-xl bg-[#0E0918] border border-[#38BDF8] text-[#38BDF8] font-bold text-xs"
                    >
                      {t.finishSession}
                    </button>
                  )}
                </div>
              </div>

              <div className="lg:col-span-7 bg-[#181028] border border-[#2D1D49] rounded-3xl p-4 sm:p-5 space-y-3">
                <span className="font-serif text-sm font-black text-[#FAF5FF] block">
                  {t.moodPrompt}
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {MOODS.map((m) => {
                    const active = selectedMoodFilter === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSelectedMoodFilter(active ? '' : m.id)}
                        className={
                          'p-2.5 rounded-2xl border text-left transition-all ' +
                          (active
                            ? 'bg-[#24163D] border-[#E879F9] shadow-[0_0_15px_rgba(232,121,249,0.3)]'
                            : 'bg-[#0E0918] border-[#2D1D49] hover:border-[#3B265E]')
                        }
                      >
                        <span className="text-lg block mb-1">{m.emoji}</span>
                        <span className="text-[11px] font-bold text-[#FAF5FF] leading-tight block">
                          {lang === 'en' ? m.labelEn : m.labelPt}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Filtros da Estante & Roleta TBR */}
            <section className="bg-[#181028] border border-[#2D1D49] rounded-3xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { id: 'all', label: t.allBooks + ' (' + userBooks.length + ')' },
                    {
                      id: 'reading',
                      label:
                        t.readingNow +
                        ' (' +
                        userBooks.filter((b) => b.status === 'reading').length +
                        ')'
                    },
                    {
                      id: 'read',
                      label:
                        t.readDone +
                        ' (' +
                        userBooks.filter((b) => b.status === 'read').length +
                        ')'
                    },
                    {
                      id: 'tbr',
                      label:
                        t.tbrWant +
                        ' (' +
                        userBooks.filter((b) => b.status === 'tbr').length +
                        ')'
                    },
                    {
                      id: 'dnf',
                      label:
                        t.dnfShelved +
                        ' (' +
                        userBooks.filter((b) => b.status === 'dnf').length +
                        ')'
                    }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setShelfFilter(tab.id)}
                      className={
                        'px-3 py-1.5 rounded-xl text-xs font-bold transition-all ' +
                        (shelfFilter === tab.id
                          ? 'bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white'
                          : 'bg-[#0E0918] border border-[#2D1D49] text-[#C4B5FD]')
                      }
                    >
                      {tab.label}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => {
                      setTbrPickedBook(null);
                      setShowTbrJarModal(true);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-[#24163D] border border-[#38BDF8]/50 text-[#38BDF8] text-xs font-black flex items-center gap-1"
                  >
                    🎲 {t.spinTbr}
                  </button>
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="w-3.5 h-3.5 text-[#A78BFA] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchShelfQuery}
                    onChange={(e) => setSearchShelfQuery(e.target.value)}
                    placeholder={t.filterPlaceholder}
                    className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="font-mono text-[10px] text-[#A78BFA] uppercase">
                  {t.thematicLists}
                </span>
                {(currentUser.customLists || []).map((listName) => {
                  const active = selectedCustomList === listName;
                  return (
                    <button
                      key={listName}
                      type="button"
                      onClick={() => setSelectedCustomList(active ? '' : listName)}
                      className={
                        'px-2.5 py-1 rounded-lg text-[11px] font-bold border ' +
                        (active
                          ? 'bg-[#E879F9] text-[#0E0918] border-[#E879F9]'
                          : 'bg-[#0E0918] border-[#2D1D49] text-[#E879F9]')
                      }
                    >
                      🏷️ {listName}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setShowNewListModal(true)}
                  className="px-2 py-1 rounded-lg text-[11px] font-mono text-[#38BDF8] hover:underline"
                >
                  + Lista
                </button>
              </div>
            </section>

            {/* Grelha de Livros da Estante */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredBooks.map((book) => {
                const pct = Math.min(
                  100,
                  Math.round(((book.currentPage || 0) / Math.max(1, book.totalPages || 1)) * 100)
                );
                const moodObj = MOODS.find((m) => m.id === book.mood);

                return (
                  <article
                    key={book.id}
                    className="bg-[#181028] border border-[#2D1D49] hover:border-[#E879F9]/50 rounded-3xl p-4 sm:p-5 flex gap-4 transition-all"
                  >
                    <RetroBookCover
                      title={book.title}
                      author={book.author}
                      coverUrl={book.coverUrl}
                      paletteIndex={book.paletteIndex}
                    />

                    <div className="flex-1 min-w-0 flex flex-col justify-between space-y-2.5">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="font-serif text-base sm:text-lg font-black text-[#FAF5FF] truncate">
                              {book.title}
                            </h3>
                            <p className="text-xs text-[#A78BFA] truncate">{book.author}</p>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => setEditingBookModal({ ...book })}
                              className="p-1.5 rounded-lg bg-[#0E0918] hover:bg-[#24163D] border border-[#2D1D49] text-[#C4B5FD]"
                              title="Editar livro"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setBookToDelete(book)}
                              className="p-1.5 rounded-lg bg-[#0E0918] hover:bg-[#24163D] border border-[#2D1D49] text-[#F472B6]"
                              title="Retirar livro da estante"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                          {moodObj && (
                            <span className="font-mono text-[10px] text-[#C4B5FD]">
                              {moodObj.emoji} {lang === 'en' ? moodObj.labelEn : moodObj.labelPt}
                            </span>
                          )}
                          {(book.tropes || []).slice(0, 2).map((tr) => (
                            <span
                              key={tr}
                              className="font-mono text-[10px] text-[#E879F9] bg-[#0E0918] px-2 py-0.5 rounded-md border border-[#2D1D49]"
                            >
                              #{tr}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Barra de Progresso */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between font-mono text-[11px] text-[#A78BFA]">
                          <span>
                            {book.currentPage} / {book.totalPages} pág.
                          </span>
                          <span className="text-[#38BDF8] font-bold">{pct}%</span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-[#0E0918] overflow-hidden">
                          <div
                            style={{ width: pct + '%' }}
                            className="h-full bg-gradient-to-r from-[#A855F7] to-[#EC4899]"
                          />
                        </div>
                      </div>

                      {/* Estrelas & Ações */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => handleSetBookRating(book.id, star)}
                              className="p-0.5"
                            >
                              <Star
                                className={
                                  'w-3.5 h-3.5 ' +
                                  (star <= (book.rating || 0)
                                    ? 'text-[#E879F9] fill-[#E879F9]'
                                    : 'text-[#3B265E]')
                                }
                              />
                            </button>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setProgressModalBook(book);
                              setProgressInputPage(book.currentPage || 0);
                              setProgressInputQuote(book.favoriteQuote || '');
                              setProgressInputEmotion('');
                            }}
                            className="px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-[10px] uppercase"
                          >
                            {t.updateProgress}
                          </button>

                          <button
                            type="button"
                            onClick={() => setSocialCardModal({ type: 'book', book })}
                            className="px-2.5 py-1.5 rounded-xl bg-[#0E0918] border border-[#3B265E] text-[#C4B5FD] text-[10px] font-bold flex items-center gap-1"
                          >
                            <Share2 className="w-3 h-3" /> {t.storiesCard}
                          </button>

                          {book.status !== 'dnf' && (
                            <button
                              type="button"
                              onClick={() => handleToggleBookStatus(book.id, 'dnf')}
                              className="font-mono text-[10px] text-[#A78BFA] hover:text-[#F472B6] px-1"
                            >
                              DNF
                            </button>
                          )}
                        </div>
                      </div>

                      {book.affiliateUrl && (
                        <a
                          href={book.affiliateUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-[10px] text-[#38BDF8] hover:underline"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>{book.affiliateStore || t.buyBook}</span>
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </section>

            {/* Painel Integrado de Estatísticas & Streak */}
            <section className="bg-[#181028] border border-[#2D1D49] rounded-3xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-serif text-lg sm:text-xl font-black text-[#FAF5FF] flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-[#E879F9]" />
                  <span>{t.statsEqualizer}</span>
                </h3>
                <span className="font-mono text-xs text-[#38BDF8]">
                  🔥 Streak: {(currentUser.readingDays || []).length} dias registados
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-center">
                <div className="bg-[#0E0918] border border-[#2D1D49] p-3.5 rounded-2xl">
                  <span className="block text-xl font-black text-[#FAF5FF]">{readBooksCount}</span>
                  <span className="text-[10px] text-[#A78BFA] uppercase">{t.booksRead}</span>
                </div>
                <div className="bg-[#0E0918] border border-[#2D1D49] p-3.5 rounded-2xl">
                  <span className="block text-xl font-black text-[#FAF5FF]">{totalPagesRead}</span>
                  <span className="text-[10px] text-[#A78BFA] uppercase">{t.pagesRead}</span>
                </div>
                <div className="bg-[#0E0918] border border-[#2D1D49] p-3.5 rounded-2xl">
                  <span className="block text-xl font-black text-[#E879F9]">
                    {userBooks.filter((b) => b.status === 'reading').length}
                  </span>
                  <span className="text-[10px] text-[#A78BFA] uppercase">{t.readingNow}</span>
                </div>
                <div className="bg-[#0E0918] border border-[#2D1D49] p-3.5 rounded-2xl">
                  <span className="block text-xl font-black text-[#38BDF8]">
                    {userBooks.filter((b) => b.status === 'tbr').length}
                  </span>
                  <span className="text-[10px] text-[#A78BFA] uppercase">TBR</span>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ====================================================================
            ABA 2: CLUBE, BUDDY READS, CLUBES DE LEITURA (FABLE) & DIRETÓRIO @
           ==================================================================== */}
        {activeTab === 'club' && (
          <div className="space-y-6">
            <section className="bg-[#181028] border border-[#E879F9]/35 rounded-3xl p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="font-mono text-[10px] uppercase text-[#38BDF8] font-bold">
                    {lang === 'en' ? 'Community Directory' : 'Diretório da Comunidade'}
                  </span>
                  <h2 className="font-serif text-xl font-black text-[#FAF5FF]">
                    🔍{' '}
                    {lang === 'en'
                      ? 'Find Readers & Creators by @'
                      : 'Procurar Leitores & Criadores pelo @'}
                  </h2>
                </div>
                <div className="relative w-full sm:w-72">
                  <Search className="w-3.5 h-3.5 text-[#A78BFA] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={memberSearchQuery}
                    onChange={(e) => setMemberSearchQuery(e.target.value)}
                    placeholder="Procurar @handle, Instagram, TikTok..."
                    className="w-full pl-8 pr-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredMembers.map((member) => {
                  const mAvatar = AVATARS.find((a) => a.id === member.avatarId) || AVATARS[0];
                  const mReadingBook = appState.books.find(
                    (b) => b.userId === member.id && b.status === 'reading' && !b.isPrivate
                  );
                  return (
                    <div
                      key={member.id}
                      onClick={() => setSelectedMemberProfile(member)}
                      className="cursor-pointer bg-[#0E0918] hover:bg-[#24163D]/60 border border-[#2D1D49] hover:border-[#E879F9]/60 rounded-2xl p-4 space-y-2.5 transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={
                            'w-11 h-11 rounded-xl bg-gradient-to-br ' +
                            mAvatar.bg +
                            ' flex items-center justify-center text-2xl shrink-0'
                          }
                        >
                          {mAvatar.emoji}
                        </div>
                        <div className="min-w-0">
                          <p className="font-serif text-sm font-black text-[#FAF5FF] truncate">
                            {member.name}
                          </p>
                          <p className="font-mono text-[11px] text-[#E879F9] truncate">
                            {member.handle}
                          </p>
                        </div>
                      </div>

                      {mReadingBook && (
                        <p className="text-[11px] text-[#C4B5FD] truncate">
                          📖 A ler: <strong className="text-[#FAF5FF]">{mReadingBook.title}</strong>
                        </p>
                      )}

                      <div className="flex items-center justify-between pt-1">
                        <span className="font-mono text-[10px] text-[#38BDF8] underline">
                          {lang === 'en' ? 'Open full profile →' : 'Abrir perfil completo →'}
                        </span>
                        {member.id !== currentUser.id && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setNewBuddyForm({
                                bookTitle: '',
                                bookAuthor: '',
                                coverUrl: '',
                                invitedHandle: member.handle
                              });
                              setShowCreateBuddyModal(true);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-[#181028] border border-[#E879F9]/40 font-mono text-[10px] text-[#E879F9] font-bold"
                          >
                            + Buddy Read
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Buddy Reads */}
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-xl sm:text-2xl font-black text-[#FAF5FF]">
                    📖 {t.buddyReads}
                  </h2>
                  <span className="font-mono text-[11px] text-[#E879F9]">
                    {lang === 'en'
                      ? 'Joint reading rooms with Anti-Spoiler Shield'
                      : 'Leitura Conjunta com Escudo Anti-Spoiler'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={buddySearchQuery}
                    onChange={(e) => setBuddySearchQuery(e.target.value)}
                    placeholder={
                      lang === 'en' ? 'Search Buddy Reads...' : 'Pesquisar Buddy Reads...'
                    }
                    className="px-3 py-2 rounded-xl bg-[#181028] border border-[#3B265E] text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setNewBuddyForm({
                        bookTitle: '',
                        bookAuthor: '',
                        coverUrl: '',
                        invitedHandle: ''
                      });
                      setShowCreateBuddyModal(true);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs uppercase flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ Buddy Read</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {filteredBuddyReads.map((br) => {
                  const userSameBook = userBooks.find(
                    (b) => b.title.trim().toLowerCase() === br.bookTitle.trim().toLowerCase()
                  );
                  const myCurrentPage = userSameBook?.currentPage || 0;
                  const draft = buddyCommentDrafts[br.id] || { page: myCurrentPage || 1, text: '' };

                  return (
                    <div
                      key={br.id}
                      className="bg-[#181028] border border-[#2D1D49] rounded-3xl p-5 space-y-4"
                    >
                      <div className="flex items-center gap-3.5">
                        <RetroBookCover
                          title={br.bookTitle}
                          author={br.bookAuthor}
                          coverUrl={br.coverUrl}
                          size="sm"
                        />
                        <div className="min-w-0 flex-1">
                          <span className="font-mono text-[10px] text-[#38BDF8]">
                            Host: {br.hostName}{' '}
                            {br.invitedHandle ? '• Convidado: ' + br.invitedHandle : ''}
                          </span>
                          <h3 className="font-serif text-lg font-black text-[#FAF5FF] truncate">
                            {br.bookTitle}
                          </h3>
                          <p className="text-xs text-[#A78BFA]">{br.bookAuthor}</p>
                        </div>
                      </div>

                      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                        {(br.comments || []).map((c) => {
                          const isSpoiler =
                            (c.page || 0) > myCurrentPage && !spoilerUnlockedIds[c.id];
                          return (
                            <div
                              key={c.id}
                              className="p-3 rounded-2xl bg-[#0E0918] border border-[#2D1D49] text-xs space-y-1"
                            >
                              <div className="flex items-center justify-between font-mono text-[10px]">
                                <span className="text-[#E879F9] font-bold">{c.userName}</span>
                                <span className="text-[#38BDF8]">Pág. {c.page}</span>
                              </div>
                              {isSpoiler ? (
                                <div className="flex items-center justify-between gap-2 pt-1">
                                  <span className="text-[#A78BFA] italic">
                                    🛡️ Escudo Anti-Spoiler (Pág. {c.page} &gt; tua pág.{' '}
                                    {myCurrentPage})
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setSpoilerUnlockedIds((prev) => ({ ...prev, [c.id]: true }))
                                    }
                                    className="font-mono text-[10px] text-[#38BDF8] underline shrink-0"
                                  >
                                    Revelar
                                  </button>
                                </div>
                              ) : (
                                <p className="text-[#FAF5FF]">{c.text}</p>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!draft.text.trim()) return;
                          const newComment = {
                            id: 'brc-' + Date.now(),
                            userName: currentUser.name,
                            page: Number(draft.page) || 1,
                            text: draft.text.trim(),
                            createdAt: 'Agora'
                          };
                          setAppState((prev) => ({
                            ...prev,
                            buddyReads: prev.buddyReads.map((item) =>
                              item.id === br.id
                                ? { ...item, comments: [...(item.comments || []), newComment] }
                                : item
                            )
                          }));
                          setBuddyCommentDrafts((prev) => ({
                            ...prev,
                            [br.id]: { ...draft, text: '' }
                          }));
                        }}
                        className="flex gap-2"
                      >
                        <input
                          type="number"
                          min="1"
                          value={draft.page}
                          onChange={(e) =>
                            setBuddyCommentDrafts((prev) => ({
                              ...prev,
                              [br.id]: { ...draft, page: e.target.value }
                            }))
                          }
                          className="w-16 px-2 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] font-mono text-xs text-center"
                          title="Página"
                        />
                        <input
                          type="text"
                          placeholder="Escrever nota na sala..."
                          value={draft.text}
                          onChange={(e) =>
                            setBuddyCommentDrafts((prev) => ({
                              ...prev,
                              [br.id]: { ...draft, text: e.target.value }
                            }))
                          }
                          className="flex-1 px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
                        />
                        <button
                          type="submit"
                          className="px-3 py-2 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white"
                        >
                          <Send className="w-3.5 h-3.5" />
                        </button>
                      </form>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Clubes de Leitura (Estilo Fable - até 3 por Criador) */}
            <section className="bg-[#181028] border border-[#38BDF8]/40 rounded-3xl p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="font-mono text-[10px] uppercase text-[#E879F9] font-bold">
                    {lang === 'en' ? 'Fable-Style Book Clubs' : 'Clubes de Leitura (Estilo Fable)'}
                  </span>
                  <h2 className="font-serif text-xl sm:text-2xl font-black text-[#FAF5FF]">
                    🏛️ {lang === 'en' ? 'Reading Clubs' : 'Clubes de Leitura da Comunidade'}
                  </h2>
                </div>

                {isCreatorOrFounder && (
                  <button
                    type="button"
                    onClick={() => {
                      const myClubsCount = (appState.readingClubs || []).filter(
                        (c) => c.creatorId === currentUser.id
                      ).length;
                      if (myClubsCount >= 3) {
                        showNotification(
                          lang === 'en'
                            ? 'You reached the limit of 3 reading clubs per creator.'
                            : 'Já atingiste o limite máximo de 3 clubes de leitura por criador(a).'
                        );
                        return;
                      }
                      setNewClubForm({
                        name: '',
                        description: '',
                        currentBookTitle: '',
                        currentBookAuthor: '',
                        currentBookCover: '',
                        readingGoal: '',
                        deadlineDate: ''
                      });
                      setShowCreateClubModal(true);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs uppercase flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>
                      {(lang === 'en' ? 'Create Club (' : 'Criar Clube (') +
                        (appState.readingClubs || []).filter((c) => c.creatorId === currentUser.id)
                          .length +
                        '/3)'}
                    </span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {(appState.readingClubs || []).map((club) => {
                  const isClubHost = club.creatorId === currentUser.id || isFounder;
                  const isMember = (club.members || []).includes(currentUser.handle);
                  const addDraft = clubMemberInput[club.id] || '';
                  const discDraft = clubDiscussionDrafts[club.id] || '';

                  return (
                    <div
                      key={club.id}
                      className="bg-[#0E0918] border border-[#2D1D49] rounded-2xl p-4 space-y-3.5 flex flex-col justify-between"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="font-mono text-[10px] text-[#38BDF8]">
                              Host: {club.creatorName} ({club.creatorHandle})
                            </span>
                            <h3 className="font-serif text-lg font-black text-[#FAF5FF]">
                              {club.name}
                            </h3>
                            <p className="text-xs text-[#C4B5FD]">{club.description}</p>
                          </div>
                          {isClubHost ? (
                            <button
                              type="button"
                              onClick={() => setEditingClubModal({ ...club })}
                              className="px-2.5 py-1.5 rounded-xl bg-[#181028] hover:bg-[#24163D] border border-[#E879F9]/40 text-[11px] font-bold text-[#E879F9] flex items-center gap-1 shrink-0"
                            >
                              <Edit3 className="w-3 h-3" />
                              {lang === 'en' ? 'Manage' : 'Gerir Clube'}
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setAppState((prev) => ({
                                  ...prev,
                                  readingClubs: (prev.readingClubs || []).map((c) =>
                                    c.id === club.id
                                      ? {
                                          ...c,
                                          members: isMember
                                            ? c.members.filter((m) => m !== currentUser.handle)
                                            : [...(c.members || []), currentUser.handle]
                                        }
                                      : c
                                  )
                                }));
                                showNotification(
                                  isMember
                                    ? 'Saíste do clube.'
                                    : 'Entraste no clube "' + club.name + '"! 🎉'
                                );
                              }}
                              className={
                                'px-3 py-1.5 rounded-xl text-xs font-black uppercase shrink-0 ' +
                                (isMember
                                  ? 'bg-[#181028] border border-[#3B265E] text-[#C4B5FD]'
                                  : 'bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white')
                              }
                            >
                              {isMember
                                ? lang === 'en'
                                  ? 'Member ✓'
                                  : 'Membro ✓'
                                : lang === 'en'
                                ? 'Join Club'
                                : 'Entrar no Clube'}
                            </button>
                          )}
                        </div>

                        <div className="bg-[#181028] border border-[#26183E] rounded-2xl p-3 flex items-center gap-3">
                          <RetroBookCover
                            title={club.currentBookTitle || 'Leitura do Clube'}
                            author={club.currentBookAuthor || ''}
                            coverUrl={club.currentBookCover}
                            size="xs"
                          />
                          <div className="min-w-0 flex-1 space-y-1">
                            <span className="font-mono text-[9px] uppercase text-[#EC4899] font-bold">
                              {lang === 'en' ? 'Current Club Read' : 'Leitura Atual do Clube'}
                            </span>
                            <p className="font-serif text-sm font-black text-[#FAF5FF] truncate">
                              {club.currentBookTitle}
                            </p>
                            {club.readingGoal && (
                              <p className="text-[11px] text-[#38BDF8]">
                                🎯 <strong>Meta:</strong> {club.readingGoal}
                              </p>
                            )}
                            {club.deadlineDate && (
                              <p className="font-mono text-[10px] text-[#E879F9]">
                                📅 {lang === 'en' ? 'Deadline:' : 'Data Limite:'} {club.deadlineDate}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-1">
                            <span className="font-mono text-[10px] text-[#A78BFA]">
                              Membros ({(club.members || []).length}):
                            </span>
                            {(club.members || []).map((mHandle) => (
                              <span
                                key={mHandle}
                                className="px-2 py-0.5 rounded-md bg-[#181028] border border-[#2D1D49] font-mono text-[10px] text-[#E879F9]"
                              >
                                {mHandle}
                              </span>
                            ))}
                          </div>

                          {isClubHost && (
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                const formatted = formatSocialHandle(addDraft);
                                if (!formatted) return;
                                setAppState((prev) => ({
                                  ...prev,
                                  readingClubs: (prev.readingClubs || []).map((c) =>
                                    c.id === club.id && !(c.members || []).includes(formatted)
                                      ? { ...c, members: [...(c.members || []), formatted] }
                                      : c
                                  )
                                }));
                                setClubMemberInput((prev) => ({ ...prev, [club.id]: '' }));
                                showNotification(formatted + ' adicionado ao clube!');
                              }}
                              className="flex gap-2"
                            >
                              <input
                                type="text"
                                placeholder={
                                  lang === 'en'
                                    ? 'Add member by @handle...'
                                    : 'Adicionar membro pelo @...'
                                }
                                value={addDraft}
                                onChange={(e) =>
                                  setClubMemberInput((prev) => ({
                                    ...prev,
                                    [club.id]: e.target.value
                                  }))
                                }
                                className="flex-1 px-2.5 py-1.5 rounded-xl bg-[#181028] border border-[#3B265E] font-mono text-[11px]"
                              />
                              <button
                                type="submit"
                                className="px-3 py-1.5 rounded-xl bg-[#38BDF8] text-[#0E0918] font-black text-[10px] uppercase"
                              >
                                + Adicionar
                              </button>
                            </form>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2 pt-2 border-t border-[#26183E]">
                        <div className="space-y-1 max-h-28 overflow-y-auto">
                          {(club.discussions || []).map((d) => (
                            <div
                              key={d.id}
                              className="px-2.5 py-1.5 rounded-xl bg-[#181028] text-[11px] text-[#C4B5FD]"
                            >
                              <strong className="text-[#E879F9]">{d.userName}:</strong> {d.text}
                            </div>
                          ))}
                        </div>
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (!discDraft.trim()) return;
                            const newMsg = {
                              id: 'cd-' + Date.now(),
                              userName: currentUser.name,
                              text: discDraft.trim(),
                              createdAt: 'Agora'
                            };
                            setAppState((prev) => ({
                              ...prev,
                              readingClubs: (prev.readingClubs || []).map((c) =>
                                c.id === club.id
                                  ? { ...c, discussions: [...(c.discussions || []), newMsg] }
                                  : c
                              )
                            }));
                            setClubDiscussionDrafts((prev) => ({ ...prev, [club.id]: '' }));
                          }}
                          className="flex gap-2"
                        >
                          <input
                            type="text"
                            placeholder={
                              lang === 'en' ? 'Write to the club...' : 'Comentar no clube...'
                            }
                            value={discDraft}
                            onChange={(e) =>
                              setClubDiscussionDrafts((prev) => ({
                                ...prev,
                                [club.id]: e.target.value
                              }))
                            }
                            className="flex-1 px-2.5 py-1.5 rounded-xl bg-[#181028] border border-[#2D1D49] text-[11px]"
                          />
                          <button
                            type="submit"
                            className="px-2.5 py-1.5 rounded-xl bg-[#24163D] text-[#E879F9]"
                          >
                            <Send className="w-3 h-3" />
                          </button>
                        </form>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Feed de Atividade do Clube */}
            <section className="space-y-4">
              <h2 className="font-serif text-xl sm:text-2xl font-black text-[#FAF5FF]">
                ⚡ {t.clubFeed}
              </h2>

              <div className="space-y-3">
                {appState.feedPosts.map((post) => {
                  const commentDraft = feedCommentDrafts[post.id] || '';
                  return (
                    <div
                      key={post.id}
                      className="bg-[#181028] border border-[#2D1D49] rounded-3xl p-5 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <RetroBookCover
                            title={post.bookTitle}
                            author=""
                            coverUrl={post.coverUrl}
                            size="xs"
                          />
                          <div>
                            <p className="text-xs text-[#FAF5FF]">
                              <strong className="text-[#E879F9]">{post.userName}</strong>{' '}
                              {post.actionText} em{' '}
                              <strong className="font-serif">{post.bookTitle}</strong>
                            </p>
                            <span className="font-mono text-[10px] text-[#A78BFA]">
                              {post.createdAt}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setAppState((prev) => ({
                              ...prev,
                              feedPosts: prev.feedPosts.map((p) =>
                                p.id === post.id ? { ...p, likes: (p.likes || 0) + 1 } : p
                              )
                            }))
                          }
                          className="px-3 py-1.5 rounded-xl bg-[#0E0918] border border-[#E879F9]/40 text-xs font-bold text-[#F472B6] flex items-center gap-1"
                        >
                          <Heart className="w-3.5 h-3.5 fill-[#F472B6]" />
                          <span>{post.likes || 0}</span>
                        </button>
                      </div>

                      {post.note && (
                        <p className="text-xs text-[#C4B5FD] bg-[#0E0918] p-3 rounded-2xl border border-[#2D1D49] italic">
                          "{post.note}"
                        </p>
                      )}

                      <div className="space-y-2 pt-1">
                        {(post.comments || []).map((cm) => (
                          <div
                            key={cm.id}
                            className="px-3 py-2 rounded-xl bg-[#0E0918] text-xs text-[#C4B5FD]"
                          >
                            <strong className="text-[#38BDF8]">{cm.userName}:</strong> {cm.text}
                          </div>
                        ))}

                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (!commentDraft.trim()) return;
                            const newFc = {
                              id: 'fc-' + Date.now(),
                              userName: currentUser.name,
                              text: commentDraft.trim(),
                              createdAt: 'Agora'
                            };
                            setAppState((prev) => ({
                              ...prev,
                              feedPosts: prev.feedPosts.map((p) =>
                                p.id === post.id
                                  ? { ...p, comments: [...(p.comments || []), newFc] }
                                  : p
                              )
                            }));
                            setFeedCommentDrafts((prev) => ({ ...prev, [post.id]: '' }));
                          }}
                          className="flex gap-2"
                        >
                          <input
                            type="text"
                            placeholder="Comentar atualização..."
                            value={commentDraft}
                            onChange={(e) =>
                              setFeedCommentDrafts((prev) => ({
                                ...prev,
                                [post.id]: e.target.value
                              }))
                            }
                            className="flex-1 px-3 py-1.5 rounded-xl bg-[#0E0918] border border-[#2D1D49] text-xs"
                          />
                          <button
                            type="submit"
                            className="px-3 py-1.5 rounded-xl bg-[#24163D] text-[#E879F9] text-xs font-bold"
                          >
                            Enviar
                          </button>
                        </form>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* ====================================================================
            ABA 3: LIVRARIA & LINKS DE AFILIADA
           ==================================================================== */}
        {activeTab === 'bookstore' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl font-black text-[#FAF5FF]">
                  🛍️ {t.bookstoreLinks}
                </h2>
                <p className="text-xs text-[#C4B5FD]">
                  Sugestões curadas pelos criadores e fundadora da GroovyReads.
                </p>
              </div>
              {isCreatorOrFounder && (
                <button
                  type="button"
                  onClick={() => {
                    setAffiliateCatalogResults([]);
                    setAffiliateCatalogQuery('');
                    setShowAddAffiliateModal(true);
                  }}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs uppercase flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>{lang === 'en' ? '+ Add Affiliate Book' : '+ Adicionar Livro & Link'}</span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {appState.creatorAffiliates.map((item) => (
                <div
                  key={item.id}
                  className="bg-[#181028] border border-[#2D1D49] rounded-3xl p-5 flex gap-4"
                >
                  <RetroBookCover
                    title={item.title}
                    author={item.author}
                    coverUrl={item.coverUrl}
                    size="sm"
                  />
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-[#24163D] font-mono text-[10px] text-[#E879F9]">
                        {item.featuredTag}
                      </span>
                      <span className="font-mono text-[10px] text-[#A78BFA]">
                        por {item.creatorName}
                      </span>
                    </div>
                    <h3 className="font-serif text-base font-black text-[#FAF5FF] truncate">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#C4B5FD] line-clamp-2">{item.curatorNote}</p>
                    <a
                      href={item.affiliateUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#38BDF8] text-[#0E0918] font-black text-xs"
                    >
                      <span>{item.affiliateStore}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ====================================================================
            ABA 4: O MEU PERFIL + ALTERAR PALAVRA-PASSE + ESTÚDIO CRIADOR
           ==================================================================== */}
        {activeTab === 'profile' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 space-y-5">
              <div className="bg-[#181028] border border-[#E879F9]/45 rounded-3xl p-6 space-y-4 text-center">
                <div
                  className={
                    'w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br ' +
                    userAvatar.bg +
                    ' flex items-center justify-center text-4xl shadow-[0_0_25px_rgba(236,72,153,0.4)]'
                  }
                >
                  {userAvatar.emoji}
                </div>
                <div>
                  <h2 className="font-serif text-2xl font-black text-[#FAF5FF]">
                    {currentUser.name}
                  </h2>
                  <p className="font-mono text-xs text-[#E879F9]">{currentUser.handle}</p>
                  <p className="text-xs text-[#C4B5FD] mt-2">{currentUser.bio}</p>
                </div>

                <div className="bg-[#0E0918] border border-[#2D1D49] rounded-2xl p-4 space-y-2.5 text-left">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase text-[#38BDF8] font-bold">
                      Página Pública Link-in-Bio
                    </span>
                    <div className="flex items-center gap-1.5">
                      <a
                        href={userProfileBioUrl}
                        onClick={(e) => {
                          e.preventDefault();
                          setPublicBioHandle(currentUser.handle);
                        }}
                        className="px-3 py-1 rounded-lg bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-[11px]"
                      >
                        {lang === 'en' ? 'Click Here' : 'Clica Aqui'}
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyBioLink}
                        className="p-1.5 rounded-lg bg-[#181028] border border-[#3B265E] text-[#E879F9]"
                        title="Copiar link"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <p className="text-[11px] text-[#A78BFA]">
                    Partilha este link na bio do teu Instagram, TikTok ou YouTube para abrirem o
                    teu perfil e estante pública.
                  </p>
                </div>
              </div>

              {/* Alterar Palavra-passe */}
              <form
                onSubmit={handleChangeOwnPassword}
                className="bg-[#181028] border border-[#38BDF8]/40 rounded-3xl p-6 space-y-3"
              >
                <h3 className="font-serif text-lg font-black text-[#FAF5FF] flex items-center gap-2">
                  <Lock className="w-4 h-4 text-[#38BDF8]" />
                  <span>
                    {lang === 'en' ? 'Change Account Password' : 'Alterar Palavra-passe'}
                  </span>
                </h3>
                <input
                  type="password"
                  required
                  placeholder={lang === 'en' ? 'New Strong Password' : 'Nova Palavra-passe Segura'}
                  value={passwordChangeForm.newPassword}
                  onChange={(e) =>
                    setPasswordChangeForm({ ...passwordChangeForm, newPassword: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
                />
                <input
                  type="password"
                  required
                  placeholder={
                    lang === 'en' ? 'Confirm New Password' : 'Confirmar Nova Palavra-passe'
                  }
                  value={passwordChangeForm.confirmPassword}
                  onChange={(e) =>
                    setPasswordChangeForm({
                      ...passwordChangeForm,
                      confirmPassword: e.target.value
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
                />
                <p className="font-mono text-[10px] text-[#A78BFA]">
                  Mín. 8 caracteres, 1 maiúscula, 1 minúscula e 1 carácter especial (!@#$).
                </p>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-[#38BDF8] text-[#0E0918] font-black text-xs uppercase"
                >
                  {lang === 'en' ? 'Save New Password' : 'Guardar Nova Palavra-passe'}
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 space-y-5">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setAppState((prev) => ({
                    ...prev,
                    users: prev.users.map((u) =>
                      u.id === currentUser.id
                        ? {
                            ...u,
                            name: profileForm.name.trim() || u.name,
                            bio: profileForm.bio,
                            avatarId: profileForm.avatarId,
                            role:
                              u.role === 'founder'
                                ? 'founder'
                                : profileForm.isCreator
                                ? 'creator'
                                : 'reader',
                            instagramHandle: formatSocialHandle(profileForm.instagramHandle),
                            tiktokHandle: formatSocialHandle(profileForm.tiktokHandle),
                            youtubeHandle: formatSocialHandle(profileForm.youtubeHandle)
                          }
                        : u
                    )
                  }));
                  showNotification(
                    lang === 'en' ? 'Profile updated!' : 'Perfil atualizado com sucesso! ✨'
                  );
                }}
                className="bg-[#181028] border border-[#2D1D49] rounded-3xl p-6 space-y-4"
              >
                <h3 className="font-serif text-lg font-black text-[#FAF5FF]">
                  ✏️ {lang === 'en' ? 'Edit Profile Details' : 'Atualizar Informações do Perfil'}
                </h3>

                <div className="flex flex-wrap gap-2">
                  {AVATARS.map((av) => (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => setProfileForm({ ...profileForm, avatarId: av.id })}
                      className={
                        'w-11 h-11 rounded-xl flex items-center justify-center text-xl border ' +
                        (profileForm.avatarId === av.id
                          ? 'bg-[#24163D] border-[#E879F9] scale-105'
                          : 'bg-[#0E0918] border-[#2D1D49]')
                      }
                    >
                      {av.emoji}
                    </button>
                  ))}
                </div>

                <input
                  type="text"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  placeholder="Nome"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
                />

                <textarea
                  rows="2"
                  value={profileForm.bio}
                  onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                  placeholder="Bio literária..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
                />

                <label className="flex items-center gap-2 text-xs text-[#FAF5FF] font-bold">
                  <input
                    type="checkbox"
                    checked={profileForm.isCreator}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, isCreator: e.target.checked })
                    }
                    className="accent-[#EC4899]"
                  />
                  <span>Sou criador(a) de conteúdo literário (Bookstagram / BookTok / BookTube)</span>
                </label>

                {profileForm.isCreator && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      placeholder="📸 @instagram"
                      value={profileForm.instagramHandle}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, instagramHandle: e.target.value })
                      }
                      className="px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
                    />
                    <input
                      type="text"
                      placeholder="🎵 @tiktok"
                      value={profileForm.tiktokHandle}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, tiktokHandle: e.target.value })
                      }
                      className="px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
                    />
                    <input
                      type="text"
                      placeholder="▶️ @youtube"
                      value={profileForm.youtubeHandle}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, youtubeHandle: e.target.value })
                      }
                      className="px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs uppercase"
                >
                  {lang === 'en' ? 'Save Profile' : 'Guardar Alterações'}
                </button>
              </form>

              {isCreatorOrFounder && (
                <div className="bg-[#181028] border border-[#E879F9]/40 rounded-3xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-lg font-black text-[#FAF5FF]">
                      ✨ Estúdio Criador & Códigos Promocionais
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowAddAffiliateModal(true)}
                      className="px-3 py-1.5 rounded-xl bg-[#24163D] border border-[#E879F9]/50 text-[11px] font-bold text-[#E879F9]"
                    >
                      + Link de Afiliada
                    </button>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newPromoForm.brand.trim() || !newPromoForm.code.trim()) return;
                      const createdCode = {
                        id: 'pc-' + Date.now(),
                        brand: newPromoForm.brand.trim(),
                        code: newPromoForm.code.trim().toUpperCase(),
                        desc: newPromoForm.desc.trim()
                      };
                      setAppState((prev) => ({
                        ...prev,
                        users: prev.users.map((u) =>
                          u.id === currentUser.id
                            ? { ...u, promoCodes: [...(u.promoCodes || []), createdCode] }
                            : u
                        )
                      }));
                      setNewPromoForm({ brand: '', code: '', desc: '' });
                      showNotification('Código promocional adicionado!');
                    }}
                    className="grid grid-cols-1 sm:grid-cols-3 gap-2"
                  >
                    <input
                      type="text"
                      placeholder="Loja (ex: Wook)"
                      value={newPromoForm.brand}
                      onChange={(e) => setNewPromoForm({ ...newPromoForm, brand: e.target.value })}
                      className="px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Código (ex: SOFIA10)"
                      value={newPromoForm.code}
                      onChange={(e) => setNewPromoForm({ ...newPromoForm, code: e.target.value })}
                      className="px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] font-mono text-xs"
                    />
                    <button
                      type="submit"
                      className="py-2 rounded-xl bg-[#38BDF8] text-[#0E0918] font-black text-xs uppercase"
                    >
                      + Adicionar Código
                    </button>
                  </form>

                  <div className="space-y-2">
                    {(currentUser.promoCodes || []).map((pc) => (
                      <div
                        key={pc.id}
                        className="p-3 rounded-xl bg-[#0E0918] border border-[#2D1D49] flex items-center justify-between text-xs"
                      >
                        <span>
                          <strong className="text-[#FAF5FF]">{pc.brand}:</strong>{' '}
                          <span className="font-mono text-[#E879F9]">{pc.code}</span>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ====================================================================
            ABA 5: NEWSLETTER & ADMIN (EXCLUSIVO FUNDADORA)
           ==================================================================== */}
        {activeTab === 'admin' && isFounder && (
          <div className="bg-[#181028] border border-[#E879F9]/50 rounded-3xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-xl font-black text-[#FAF5FF]">
                  👑 Painel de Administração & Newsletter
                </h2>
                <p className="text-xs text-[#C4B5FD]">
                  Acesso exclusivo para {FOUNDER_ADMIN_EMAIL}.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const rows = [
                    ['Nome', 'Handle', 'Email', 'Tipo', 'Instagram', 'TikTok', 'YouTube', 'Newsletter'],
                    ...appState.users.map((u) => [
                      u.name,
                      u.handle,
                      u.email,
                      u.role,
                      u.instagramHandle || '',
                      u.tiktokHandle || '',
                      u.youtubeHandle || '',
                      u.newsletterOptIn ? 'Sim' : 'Não'
                    ])
                  ];
                  const csvContent =
                    'data:text/csv;charset=utf-8,' +
                    rows.map((r) => r.map((v) => '"' + v + '"').join(',')).join('\n');
                  const link = document.createElement('a');
                  link.href = encodeURI(csvContent);
                  link.download = 'groovyreads-membros.csv';
                  link.click();
                  showNotification('Lista CSV exportada!');
                }}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs uppercase flex items-center gap-1.5"
              >
                <DownloadCloud className="w-4 h-4" />
                <span>Exportar CSV</span>
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#2D1D49] font-mono text-[10px] text-[#A78BFA] uppercase">
                    <th className="py-2 pr-3">Membro</th>
                    <th className="py-2 pr-3">Email</th>
                    <th className="py-2 pr-3">Tipo</th>
                    <th className="py-2 pr-3">Redes Sociais</th>
                    <th className="py-2">Newsletter</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2D1D49]">
                  {appState.users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-2.5 pr-3 font-bold text-[#FAF5FF]">
                        {u.name} <span className="font-mono text-[#E879F9]">{u.handle}</span>
                      </td>
                      <td className="py-2.5 pr-3 text-[#C4B5FD]">{u.email}</td>
                      <td className="py-2.5 pr-3 font-mono text-[10px] uppercase text-[#38BDF8]">
                        {u.role}
                      </td>
                      <td className="py-2.5 pr-3 font-mono text-[10px] text-[#C4B5FD]">
                        {[u.instagramHandle, u.tiktokHandle, u.youtubeHandle]
                          .filter(Boolean)
                          .join(' • ') || '—'}
                      </td>
                      <td className="py-2.5 font-mono text-[10px]">
                        {u.newsletterOptIn ? '✅ Ativa' : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* ======================================================================
          MODAL: ADICIONAR NOVO LIVRO (GOOGLE BOOKS + OPEN LIBRARY + MANUAL)
         ====================================================================== */}
      {showAddBookModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#181028] border border-[#E879F9]/50 rounded-3xl w-full max-w-lg p-6 space-y-4 my-8">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-black text-[#FAF5FF]">
                {lang === 'en' ? 'Add New Book to Shelf' : 'Adicionar Novo Livro à Estante'}
              </h3>
              <button
                type="button"
                onClick={() => setShowAddBookModal(false)}
                className="p-1 text-[#A78BFA]"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 bg-[#0E0918] p-3 rounded-2xl border border-[#2D1D49]">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={catalogSearchQuery}
                  onChange={(e) => setCatalogSearchQuery(e.target.value)}
                  placeholder={t.searchCatalogPlaceholder}
                  className="flex-1 px-3 py-2 rounded-xl bg-[#181028] border border-[#3B265E] text-xs"
                />
                <button
                  type="button"
                  onClick={() => handleSearchCatalogBooks(catalogSearchQuery, 'newBook')}
                  className="px-3 py-2 rounded-xl bg-[#A855F7] text-white text-xs font-bold"
                >
                  {isSearchingCatalog ? t.searching : t.searchBtn}
                </button>
              </div>
              {catalogResults.length > 0 && (
                <div className="space-y-1.5 max-h-36 overflow-y-auto pt-1">
                  {catalogResults.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        setNewBookForm((prev) => ({
                          ...prev,
                          title: item.title,
                          author: item.author,
                          totalPages: item.pages || prev.totalPages,
                          coverUrl: item.coverUrl || prev.coverUrl
                        }))
                      }
                      className="w-full text-left p-2 rounded-xl bg-[#181028] hover:bg-[#24163D] flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="font-bold truncate">
                        {item.title} — <span className="text-[#A78BFA]">{item.author}</span>
                      </span>
                      <span className="font-mono text-[9px] text-[#38BDF8] shrink-0">
                        {item.source}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <form onSubmit={handleAddBook} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  placeholder="Título do Livro"
                  value={newBookForm.title}
                  onChange={(e) => setNewBookForm({ ...newBookForm, title: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
                />
                <input
                  type="text"
                  placeholder="Autor(a)"
                  value={newBookForm.author}
                  onChange={(e) => setNewBookForm({ ...newBookForm, author: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  min="1"
                  placeholder="Total Páginas"
                  value={newBookForm.totalPages}
                  onChange={(e) => setNewBookForm({ ...newBookForm, totalPages: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
                />
                <select
                  value={newBookForm.status}
                  onChange={(e) => setNewBookForm({ ...newBookForm, status: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
                >
                  <option value="tbr">TBR (Quero Ler)</option>
                  <option value="reading">A Ler</option>
                  <option value="read">Lido</option>
                </select>
                <select
                  value={newBookForm.mood}
                  onChange={(e) => setNewBookForm({ ...newBookForm, mood: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
                >
                  {MOODS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.emoji} {lang === 'en' ? m.labelEn : m.labelPt}
                    </option>
                  ))}
                </select>
              </div>

              <input
                type="url"
                placeholder="URL da Capa (opcional)"
                value={newBookForm.coverUrl}
                onChange={(e) => setNewBookForm({ ...newBookForm, coverUrl: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
              />

              <div className="flex flex-wrap gap-1.5">
                {TROPES_LIST.map((tr) => {
                  const active = newBookForm.tropes.includes(tr);
                  return (
                    <button
                      key={tr}
                      type="button"
                      onClick={() =>
                        setNewBookForm((prev) => ({
                          ...prev,
                          tropes: active
                            ? prev.tropes.filter((x) => x !== tr)
                            : [...prev.tropes, tr]
                        }))
                      }
                      className={
                        'px-2 py-1 rounded-lg font-mono text-[10px] border ' +
                        (active
                          ? 'bg-[#24163D] border-[#E879F9] text-[#E879F9]'
                          : 'bg-[#0E0918] border-[#2D1D49] text-[#A78BFA]')
                      }
                    >
                      #{tr}
                    </button>
                  );
                })}
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs uppercase"
              >
                {lang === 'en' ? 'Add to Bookshelf' : 'Guardar na Estante'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================================
          MODAL: EDITAR LIVRO & RETIRAR DA ESTANTE
         ====================================================================== */}
      {editingBookModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#181028] border border-[#E879F9]/50 rounded-3xl w-full max-w-lg p-6 space-y-4 my-8">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-black text-[#FAF5FF]">Editar Livro</h3>
              <button
                type="button"
                onClick={() => setEditingBookModal(null)}
                className="p-1 text-[#A78BFA]"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBookEdits} className="space-y-3">
              <input
                type="text"
                value={editingBookModal.title}
                onChange={(e) =>
                  setEditingBookModal({ ...editingBookModal, title: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
              />
              <input
                type="text"
                value={editingBookModal.author}
                onChange={(e) =>
                  setEditingBookModal({ ...editingBookModal, author: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  value={editingBookModal.totalPages}
                  onChange={(e) =>
                    setEditingBookModal({ ...editingBookModal, totalPages: e.target.value })
                  }
                  className="px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
                />
                <select
                  value={editingBookModal.status}
                  onChange={(e) =>
                    setEditingBookModal({ ...editingBookModal, status: e.target.value })
                  }
                  className="px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
                >
                  <option value="tbr">TBR</option>
                  <option value="reading">A Ler</option>
                  <option value="read">Lido</option>
                  <option value="dnf">DNF</option>
                </select>
              </div>
              <input
                type="url"
                placeholder="URL da Capa"
                value={editingBookModal.coverUrl || ''}
                onChange={(e) =>
                  setEditingBookModal({ ...editingBookModal, coverUrl: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs uppercase"
                >
                  Guardar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = editingBookModal;
                    setEditingBookModal(null);
                    setBookToDelete(target);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#0E0918] border border-[#F472B6] text-[#F472B6] font-bold text-xs"
                >
                  Retirar da Estante
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CONFIRMAR RETIRAR LIVRO DA ESTANTE */}
      {bookToDelete && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#181028] border border-[#F472B6]/60 rounded-3xl w-full max-w-sm p-6 space-y-4 text-center">
            <h3 className="font-serif text-lg font-black text-[#FAF5FF]">
              Retirar livro da estante?
            </h3>
            <p className="text-xs text-[#C4B5FD]">
              Tens a certeza que queres remover <strong>"{bookToDelete.title}"</strong> da tua
              estante?
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setBookToDelete(null)}
                className="flex-1 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs font-bold"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteBook}
                className="flex-1 py-2 rounded-xl bg-[#EC4899] text-white font-black text-xs uppercase"
              >
                Sim, Retirar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: REGISTAR PROGRESSO */}
      {progressModalBook && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#181028] border border-[#E879F9]/50 rounded-3xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-black text-[#FAF5FF]">
                {progressModalBook.title}
              </h3>
              <button
                type="button"
                onClick={() => setProgressModalBook(null)}
                className="p-1 text-[#A78BFA]"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProgress} className="space-y-3">
              <div>
                <label className="block font-mono text-[10px] text-[#A78BFA] mb-1">
                  Página Atual (Total: {progressModalBook.totalPages})
                </label>
                <input
                  type="number"
                  min="0"
                  max={progressModalBook.totalPages}
                  value={progressInputPage}
                  onChange={(e) => setProgressInputPage(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] font-mono text-sm font-bold"
                />
              </div>

              <textarea
                rows="2"
                placeholder="Citação favorita ou nota de leitura..."
                value={progressInputQuote}
                onChange={(e) => setProgressInputQuote(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
              />

              <label className="flex items-center gap-2 text-xs text-[#C4B5FD]">
                <input
                  type="checkbox"
                  checked={progressShareFeed}
                  onChange={(e) => setProgressShareFeed(e.target.checked)}
                  className="accent-[#EC4899]"
                />
                <span>Partilhar progresso no Feed do Clube</span>
              </label>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs uppercase"
              >
                Guardar Progresso
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ROLETA TBR JAR */}
      {showTbrJarModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#181028] border border-[#38BDF8]/50 rounded-3xl w-full max-w-md p-6 space-y-4 text-center">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-black text-[#FAF5FF]">🎲 Roleta TBR Jar</h3>
              <button
                type="button"
                onClick={() => setShowTbrJarModal(false)}
                className="p-1 text-[#A78BFA]"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-left">
              <div>
                <label className="block font-mono text-[10px] text-[#A78BFA] mb-1">
                  Máx. Páginas: {tbrMaxPages}
                </label>
                <input
                  type="range"
                  min="150"
                  max="800"
                  step="50"
                  value={tbrMaxPages}
                  onChange={(e) => setTbrMaxPages(Number(e.target.value))}
                  className="w-full accent-[#EC4899]"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] text-[#A78BFA] mb-1">Trope</label>
                <select
                  value={tbrTropeFilter}
                  onChange={(e) => setTbrTropeFilter(e.target.value)}
                  className="w-full px-2 py-1.5 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
                >
                  <option value="">Qualquer Trope</option>
                  {TROPES_LIST.map((tr) => (
                    <option key={tr} value={tr}>
                      {tr}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSpinTbrJar}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs uppercase"
            >
              {isSpinningTbr ? 'A girar o disco...' : '🎲 Sortear Próxima Leitura'}
            </button>

            {tbrPickedBook && (
              <div className="p-4 rounded-2xl bg-[#0E0918] border border-[#E879F9] space-y-2">
                <p className="font-mono text-[10px] text-[#38BDF8] uppercase">Livro Sorteado!</p>
                <h4 className="font-serif text-lg font-black text-[#FAF5FF]">
                  {tbrPickedBook.title}
                </h4>
                <p className="text-xs text-[#C4B5FD]">
                  {tbrPickedBook.author} • {tbrPickedBook.totalPages} pág.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    handleToggleBookStatus(tbrPickedBook.id, 'reading');
                    setShowTbrJarModal(false);
                    showNotification('"' + tbrPickedBook.title + '" movido para A Ler! 📖');
                  }}
                  className="px-4 py-2 rounded-xl bg-[#38BDF8] text-[#0E0918] font-black text-xs uppercase"
                >
                  Começar a Ler Agora
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL: EDITAR META ANUAL */}
      {showGoalModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#181028] border border-[#E879F9]/50 rounded-3xl w-full max-w-xs p-6 space-y-4">
            <h3 className="font-serif text-lg font-black text-[#FAF5FF]">Objetivo Anual</h3>
            <input
              type="number"
              min="1"
              value={goalInputValue}
              onChange={(e) => setGoalInputValue(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] font-mono text-sm font-bold"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowGoalModal(false)}
                className="flex-1 py-2 rounded-xl bg-[#0E0918] text-xs"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  setAppState((prev) => ({
                    ...prev,
                    users: prev.users.map((u) =>
                      u.id === currentUser.id
                        ? { ...u, annualGoal: Math.max(1, Number(goalInputValue) || 25) }
                        : u
                    )
                  }));
                  setShowGoalModal(false);
                  showNotification('Objetivo anual atualizado!');
                }}
                className="flex-1 py-2 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs"
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: NOVA LISTA TEMÁTICA */}
      {showNewListModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#181028] border border-[#E879F9]/50 rounded-3xl w-full max-w-xs p-6 space-y-4">
            <h3 className="font-serif text-lg font-black text-[#FAF5FF]">Nova Lista Temática</h3>
            <input
              type="text"
              placeholder="ex: Favoritos BookTok"
              value={newListName}
              onChange={(e) => setNewListName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowNewListModal(false)}
                className="flex-1 py-2 rounded-xl bg-[#0E0918] text-xs"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!newListName.trim()) return;
                  setAppState((prev) => ({
                    ...prev,
                    users: prev.users.map((u) =>
                      u.id === currentUser.id
                        ? {
                            ...u,
                            customLists: [...(u.customLists || []), newListName.trim()]
                          }
                        : u
                    )
                  }));
                  setNewListName('');
                  setShowNewListModal(false);
                }}
                className="flex-1 py-2 rounded-xl bg-[#38BDF8] text-[#0E0918] font-black text-xs"
              >
                Criar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================================
          MODAL: PERFIL PÚBLICO COMPLETO DE OUTRO MEMBRO
         ====================================================================== */}
      {selectedMemberProfile &&
        (() => {
          const memberAvatar =
            AVATARS.find((a) => a.id === selectedMemberProfile.avatarId) || AVATARS[0];
          const memberBooks = appState.books.filter(
            (b) => b.userId === selectedMemberProfile.id && !b.isPrivate
          );
          const memberReadCount = memberBooks.filter((b) => b.status === 'read').length;
          const memberPagesCount = memberBooks.reduce(
            (acc, b) =>
              acc + (b.status === 'read' ? Number(b.totalPages) || 0 : Number(b.currentPage) || 0),
            0
          );
          const memberFeedComments = appState.feedPosts.flatMap((post) =>
            (post.comments || [])
              .filter((cm) => cm.userName === selectedMemberProfile.name)
              .map((cm) => ({ ...cm, bookTitle: post.bookTitle }))
          );
          const memberBuddyReads = appState.buddyReads.filter(
            (br) =>
              br.hostId === selectedMemberProfile.id ||
              (br.invitedHandle || '').toLowerCase() ===
                (selectedMemberProfile.handle || '').toLowerCase() ||
              (br.comments || []).some((c) => c.userName === selectedMemberProfile.name)
          );
          const memberClubs = (appState.readingClubs || []).filter(
            (c) =>
              c.creatorId === selectedMemberProfile.id ||
              (c.members || []).includes(selectedMemberProfile.handle)
          );

          return (
            <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
              <div className="bg-[#181028] border border-[#E879F9]/50 rounded-3xl w-full max-w-2xl p-6 space-y-5 my-8 shadow-[0_0_40px_rgba(232,121,249,0.25)] max-h-[90vh] overflow-y-auto">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div
                      className={
                        'w-14 h-14 rounded-2xl bg-gradient-to-br ' +
                        memberAvatar.bg +
                        ' flex items-center justify-center text-3xl shrink-0'
                      }
                    >
                      {memberAvatar.emoji}
                    </div>
                    <div>
                      <h3 className="font-serif text-xl font-black text-[#FAF5FF]">
                        {selectedMemberProfile.name}
                      </h3>
                      <p className="font-mono text-xs text-[#E879F9]">
                        {selectedMemberProfile.handle}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedMemberProfile(null)}
                    className="p-1 text-[#A78BFA]"
                  >
                    <XCircle className="w-5 h-5" />
                  </button>
                </div>

                <p className="text-xs text-[#C4B5FD]">{selectedMemberProfile.bio}</p>

                {(selectedMemberProfile.instagramHandle ||
                  selectedMemberProfile.tiktokHandle ||
                  selectedMemberProfile.youtubeHandle) && (
                  <div className="flex flex-wrap gap-2 font-mono text-[11px] text-[#38BDF8]">
                    {selectedMemberProfile.instagramHandle && (
                      <span className="px-2.5 py-1 rounded-lg bg-[#0E0918] border border-[#2D1D49]">
                        📸 {selectedMemberProfile.instagramHandle}
                      </span>
                    )}
                    {selectedMemberProfile.tiktokHandle && (
                      <span className="px-2.5 py-1 rounded-lg bg-[#0E0918] border border-[#2D1D49]">
                        🎵 {selectedMemberProfile.tiktokHandle}
                      </span>
                    )}
                    {selectedMemberProfile.youtubeHandle && (
                      <span className="px-2.5 py-1 rounded-lg bg-[#0E0918] border border-[#2D1D49]">
                        ▶️ {selectedMemberProfile.youtubeHandle}
                      </span>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2 font-mono text-center">
                  <div className="bg-[#0E0918] border border-[#2D1D49] p-3 rounded-2xl">
                    <span className="block text-base font-black text-[#FAF5FF]">
                      {memberReadCount}
                    </span>
                    <span className="text-[10px] text-[#A78BFA]">{t.booksRead}</span>
                  </div>
                  <div className="bg-[#0E0918] border border-[#2D1D49] p-3 rounded-2xl">
                    <span className="block text-base font-black text-[#FAF5FF]">
                      {memberPagesCount}
                    </span>
                    <span className="text-[10px] text-[#A78BFA]">{t.pagesRead}</span>
                  </div>
                  <div className="bg-[#0E0918] border border-[#2D1D49] p-3 rounded-2xl">
                    <span className="block text-base font-black text-[#EC4899]">
                      {(selectedMemberProfile.readingDays || []).length}d
                    </span>
                    <span className="text-[10px] text-[#A78BFA]">Streak</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="font-mono text-[10px] uppercase text-[#E879F9] font-bold">
                    📚 {lang === 'en' ? 'Public Bookshelf' : 'Estante Pública'} ({memberBooks.length})
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                    {memberBooks.map((b) => (
                      <div
                        key={b.id}
                        className="p-2.5 rounded-xl bg-[#0E0918] border border-[#2D1D49] flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <RetroBookCover
                            title={b.title}
                            author={b.author}
                            coverUrl={b.coverUrl}
                            paletteIndex={b.paletteIndex}
                            size="xs"
                          />
                          <div className="min-w-0">
                            <p className="font-serif text-xs font-bold text-[#FAF5FF] truncate">
                              {b.title}
                            </p>
                            <p className="text-[10px] text-[#A78BFA] truncate">{b.author}</p>
                          </div>
                        </div>
                        <span className="font-mono text-[9px] px-2 py-0.5 rounded-md bg-[#181028] text-[#E879F9] uppercase shrink-0">
                          {b.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-[#0E0918] border border-[#2D1D49] rounded-2xl p-3 space-y-1.5">
                    <h4 className="font-mono text-[10px] uppercase text-[#38BDF8] font-bold">
                      📖 Buddy Reads ({memberBuddyReads.length})
                    </h4>
                    {memberBuddyReads.length > 0 ? (
                      memberBuddyReads.map((br) => (
                        <p key={br.id} className="text-xs text-[#FAF5FF] truncate">
                          • {br.bookTitle}
                        </p>
                      ))
                    ) : (
                      <p className="text-[11px] text-[#A78BFA]">Sem Buddy Reads ativos.</p>
                    )}
                  </div>

                  <div className="bg-[#0E0918] border border-[#2D1D49] rounded-2xl p-3 space-y-1.5">
                    <h4 className="font-mono text-[10px] uppercase text-[#F472B6] font-bold">
                      🏛️ Clubes de Leitura ({memberClubs.length})
                    </h4>
                    {memberClubs.length > 0 ? (
                      memberClubs.map((c) => (
                        <p key={c.id} className="text-xs text-[#FAF5FF] truncate">
                          • {c.name} ({c.currentBookTitle})
                        </p>
                      ))
                    ) : (
                      <p className="text-[11px] text-[#A78BFA]">Ainda não participa em clubes.</p>
                    )}
                  </div>
                </div>

                <div className="bg-[#0E0918] border border-[#2D1D49] rounded-2xl p-3 space-y-1.5">
                  <h4 className="font-mono text-[10px] uppercase text-[#E879F9] font-bold">
                    💬{' '}
                    {lang === 'en'
                      ? 'Comments on Reading Updates'
                      : 'Comentários nas Atualizações de Leitura'}
                  </h4>
                  {memberFeedComments.length > 0 ? (
                    memberFeedComments.map((cm) => (
                      <p key={cm.id} className="text-xs text-[#C4B5FD]">
                        <strong className="text-[#FAF5FF]">[{cm.bookTitle}]</strong> "{cm.text}"
                      </p>
                    ))
                  ) : (
                    <p className="text-[11px] text-[#A78BFA]">
                      Ainda sem comentários no feed do clube.
                    </p>
                  )}
                </div>

                {selectedMemberProfile.id !== currentUser.id && (
                  <button
                    type="button"
                    onClick={() => {
                      const target = selectedMemberProfile;
                      setSelectedMemberProfile(null);
                      setNewBuddyForm({
                        bookTitle: '',
                        bookAuthor: '',
                        coverUrl: '',
                        invitedHandle: target.handle
                      });
                      setShowCreateBuddyModal(true);
                    }}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs uppercase"
                  >
                    📖{' '}
                    {lang === 'en'
                      ? 'Start Buddy Read with ' + selectedMemberProfile.handle
                      : 'Convidar ' + selectedMemberProfile.handle + ' para Buddy Read'}
                  </button>
                )}
              </div>
            </div>
          );
        })()}

      {/* ======================================================================
          MODAL: CRIAR NOVO BUDDY READ (APENAS LIVROS EM COMUM NA ESTANTE "A LER")
         ====================================================================== */}
      {showCreateBuddyModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#181028] border border-[#E879F9]/50 rounded-3xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-black text-[#FAF5FF]">
                {lang === 'en' ? 'Create New Buddy Read' : 'Criar Novo Buddy Read'}
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateBuddyModal(false)}
                className="p-1 text-[#A78BFA]"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newBuddyForm.bookTitle.trim()) {
                  showNotification(
                    lang === 'en'
                      ? 'Pick a shared book from your "Reading" shelf.'
                      : 'Escolhe um livro em comum na estante "A Ler".'
                  );
                  return;
                }
                const createdBr = {
                  id: 'br-' + Date.now(),
                  hostId: currentUser.id,
                  hostName: currentUser.name,
                  invitedHandle: formatSocialHandle(newBuddyForm.invitedHandle),
                  bookTitle: newBuddyForm.bookTitle.trim(),
                  bookAuthor: newBuddyForm.bookAuthor.trim() || 'Autor(a)',
                  coverUrl: newBuddyForm.coverUrl.trim(),
                  affiliateUrl: '',
                  affiliateStore: '',
                  comments: [
                    {
                      id: 'brc-' + Date.now(),
                      userName: currentUser.name,
                      page: 1,
                      text: newBuddyForm.invitedHandle
                        ? 'Sala criada com ' +
                          formatSocialHandle(newBuddyForm.invitedHandle) +
                          '! Vamos ler juntos ✨'
                        : 'Sala aberta para leitura conjunta! Comentem indicando a página 📖',
                      createdAt: 'Agora mesmo'
                    }
                  ]
                };
                setAppState((prev) => ({
                  ...prev,
                  buddyReads: [createdBr, ...prev.buddyReads]
                }));
                setShowCreateBuddyModal(false);
                showNotification(
                  lang === 'en'
                    ? 'Buddy Read created!'
                    : 'Sala de Buddy Read criada com sucesso! 💜'
                );
              }}
              className="space-y-3"
            >
              <div>
                <label className="block font-mono text-[10px] text-[#A78BFA] mb-1">
                  {lang === 'en'
                    ? 'Friend @handle (optional filter)'
                    : 'Convidar amigo pelo @ (opcional)'}
                </label>
                <input
                  type="text"
                  placeholder="ex: @clarapaginas"
                  value={newBuddyForm.invitedHandle}
                  onChange={(e) =>
                    setNewBuddyForm({
                      ...newBuddyForm,
                      invitedHandle: e.target.value,
                      bookTitle: ''
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] font-mono text-xs text-[#E879F9]"
                />
              </div>

              <div className="space-y-2">
                <label className="block font-mono text-[10px] text-[#38BDF8] font-bold">
                  {lang === 'en'
                    ? 'Shared Books on "Reading" Shelf'
                    : 'Livros em Comum na Estante "A Ler"'}
                </label>

                {sharedReadingBooksForBuddy.length > 0 ? (
                  <div className="space-y-1.5 max-h-48 overflow-y-auto">
                    {sharedReadingBooksForBuddy.map((sb) => {
                      const selected = newBuddyForm.bookTitle === sb.title;
                      return (
                        <button
                          key={sb.id}
                          type="button"
                          onClick={() =>
                            setNewBuddyForm({
                              ...newBuddyForm,
                              bookTitle: sb.title,
                              bookAuthor: sb.author,
                              coverUrl: sb.coverUrl || ''
                            })
                          }
                          className={
                            'w-full p-2.5 rounded-xl border flex items-center gap-3 text-left transition-all ' +
                            (selected
                              ? 'bg-[#24163D] border-[#E879F9]'
                              : 'bg-[#0E0918] border-[#2D1D49] hover:border-[#3B265E]')
                          }
                        >
                          <RetroBookCover
                            title={sb.title}
                            author={sb.author}
                            coverUrl={sb.coverUrl}
                            paletteIndex={sb.paletteIndex}
                            size="xs"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="font-serif text-xs font-black text-[#FAF5FF] truncate">
                              {sb.title}
                            </p>
                            <p className="text-[10px] text-[#A78BFA] truncate">{sb.author}</p>
                          </div>
                          {selected && <span className="text-xs text-[#E879F9] font-bold">✓</span>}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-3 rounded-2xl bg-[#0E0918] border border-[#EC4899]/40 text-xs text-[#F472B6]">
                    {lang === 'en'
                      ? 'No books in common on the "Reading" shelf yet. Both readers must mark the book as "Reading" first!'
                      : 'Ainda não têm nenhum livro em comum na estante "A Ler". Ambos os leitores precisam de ter o mesmo livro marcado como "A Ler"!'}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={sharedReadingBooksForBuddy.length === 0}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] disabled:opacity-40 text-white font-black text-xs uppercase"
              >
                {lang === 'en' ? 'Open Buddy Read Room' : 'Abrir Sala de Buddy Read'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================================
          MODAL: CRIAR / GERIR CLUBE DE LEITURA (ESTILO FABLE)
         ====================================================================== */}
      {(showCreateClubModal || editingClubModal) && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#181028] border border-[#E879F9]/50 rounded-3xl w-full max-w-md p-6 space-y-4 my-8">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-black text-[#FAF5FF]">
                {editingClubModal
                  ? lang === 'en'
                    ? 'Manage Reading Club'
                    : 'Gerir Clube de Leitura'
                  : lang === 'en'
                  ? 'New Reading Club'
                  : 'Novo Clube de Leitura'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowCreateClubModal(false);
                  setEditingClubModal(null);
                }}
                className="p-1 text-[#A78BFA]"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (editingClubModal) {
                  setAppState((prev) => ({
                    ...prev,
                    readingClubs: (prev.readingClubs || []).map((c) =>
                      c.id === editingClubModal.id ? editingClubModal : c
                    )
                  }));
                  setEditingClubModal(null);
                  showNotification(
                    lang === 'en' ? 'Club updated!' : 'Clube de leitura atualizado!'
                  );
                } else {
                  if (!newClubForm.name.trim() || !newClubForm.currentBookTitle.trim()) return;
                  const createdClub = {
                    id: 'club-' + Date.now(),
                    creatorId: currentUser.id,
                    creatorName: currentUser.name,
                    creatorHandle: currentUser.handle,
                    name: newClubForm.name.trim(),
                    description: newClubForm.description.trim(),
                    currentBookTitle: newClubForm.currentBookTitle.trim(),
                    currentBookAuthor: newClubForm.currentBookAuthor.trim() || 'Autor(a)',
                    currentBookCover: newClubForm.currentBookCover.trim(),
                    readingGoal: newClubForm.readingGoal.trim(),
                    deadlineDate: newClubForm.deadlineDate,
                    members: [currentUser.handle],
                    discussions: [
                      {
                        id: 'cd-' + Date.now(),
                        userName: currentUser.name,
                        text: 'Clube criado! Leitura atual: ' + newClubForm.currentBookTitle + ' ✨',
                        createdAt: 'Agora'
                      }
                    ]
                  };
                  setAppState((prev) => ({
                    ...prev,
                    readingClubs: [createdClub, ...(prev.readingClubs || [])]
                  }));
                  setShowCreateClubModal(false);
                  showNotification(
                    lang === 'en' ? 'Reading club created!' : 'Clube de leitura criado! 🏛️'
                  );
                }
              }}
              className="space-y-3"
            >
              <input
                type="text"
                required
                placeholder={lang === 'en' ? 'Club Name' : 'Nome do Clube de Leitura'}
                value={editingClubModal ? editingClubModal.name : newClubForm.name}
                onChange={(e) =>
                  editingClubModal
                    ? setEditingClubModal({ ...editingClubModal, name: e.target.value })
                    : setNewClubForm({ ...newClubForm, name: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
              />
              <textarea
                rows="2"
                placeholder={lang === 'en' ? 'Club Description' : 'Descrição / Tema do Clube'}
                value={editingClubModal ? editingClubModal.description : newClubForm.description}
                onChange={(e) =>
                  editingClubModal
                    ? setEditingClubModal({ ...editingClubModal, description: e.target.value })
                    : setNewClubForm({ ...newClubForm, description: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  placeholder={lang === 'en' ? 'Current Book Title' : 'Leitura Atual (Título)'}
                  value={
                    editingClubModal
                      ? editingClubModal.currentBookTitle
                      : newClubForm.currentBookTitle
                  }
                  onChange={(e) =>
                    editingClubModal
                      ? setEditingClubModal({
                          ...editingClubModal,
                          currentBookTitle: e.target.value
                        })
                      : setNewClubForm({ ...newClubForm, currentBookTitle: e.target.value })
                  }
                  className="px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
                />
                <input
                  type="text"
                  placeholder={lang === 'en' ? 'Book Author' : 'Autor(a) do Livro'}
                  value={
                    editingClubModal
                      ? editingClubModal.currentBookAuthor
                      : newClubForm.currentBookAuthor
                  }
                  onChange={(e) =>
                    editingClubModal
                      ? setEditingClubModal({
                          ...editingClubModal,
                          currentBookAuthor: e.target.value
                        })
                      : setNewClubForm({ ...newClubForm, currentBookAuthor: e.target.value })
                  }
                  className="px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
                />
              </div>
              <input
                type="text"
                placeholder={
                  lang === 'en'
                    ? 'Reading Goal (e.g. Read Chapters 1-10)'
                    : 'Meta de Leitura (ex: Ler até ao Cap. 12)'
                }
                value={editingClubModal ? editingClubModal.readingGoal : newClubForm.readingGoal}
                onChange={(e) =>
                  editingClubModal
                    ? setEditingClubModal({ ...editingClubModal, readingGoal: e.target.value })
                    : setNewClubForm({ ...newClubForm, readingGoal: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
              />
              <div>
                <label className="block font-mono text-[10px] text-[#A78BFA] mb-1">
                  {lang === 'en' ? 'Reading Deadline Date' : 'Data Limite de Leitura'}
                </label>
                <input
                  type="date"
                  value={
                    editingClubModal ? editingClubModal.deadlineDate : newClubForm.deadlineDate
                  }
                  onChange={(e) =>
                    editingClubModal
                      ? setEditingClubModal({ ...editingClubModal, deadlineDate: e.target.value })
                      : setNewClubForm({ ...newClubForm, deadlineDate: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs uppercase"
              >
                {editingClubModal
                  ? lang === 'en'
                    ? 'Save Club Settings'
                    : 'Guardar Alterações do Clube'
                  : lang === 'en'
                  ? 'Create Reading Club'
                  : 'Criar Clube de Leitura'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================================
          MODAL: NOVO LINK DE AFILIADA (COM PESQUISA GOOGLE BOOKS + OPEN LIBRARY)
         ====================================================================== */}
      {showAddAffiliateModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#181028] border border-[#E879F9]/50 rounded-3xl w-full max-w-md p-6 space-y-4 my-8">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-black text-[#FAF5FF]">
                {lang === 'en' ? 'Add Affiliate Book Link' : 'Novo Link de Afiliada'}
              </h3>
              <button
                type="button"
                onClick={() => setShowAddAffiliateModal(false)}
                className="p-1 text-[#A78BFA]"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 bg-[#0E0918] p-3 rounded-2xl border border-[#2D1D49]">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={affiliateCatalogQuery}
                  onChange={(e) => setAffiliateCatalogQuery(e.target.value)}
                  placeholder={t.searchCatalogPlaceholder}
                  className="flex-1 px-3 py-2 rounded-xl bg-[#181028] border border-[#3B265E] text-xs text-[#FAF5FF]"
                />
                <button
                  type="button"
                  onClick={() => handleSearchCatalogBooks(affiliateCatalogQuery, 'affiliate')}
                  className="px-3 py-2 rounded-xl bg-[#A855F7] text-white text-xs font-bold"
                >
                  {isSearchingAffiliateCatalog ? t.searching : t.searchBtn}
                </button>
              </div>
              {affiliateCatalogResults.length > 0 && (
                <div className="space-y-1.5 max-h-36 overflow-y-auto pt-1">
                  {affiliateCatalogResults.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        setNewAffiliateForm((prev) => ({
                          ...prev,
                          title: item.title,
                          author: item.author,
                          coverUrl: item.coverUrl || prev.coverUrl
                        }))
                      }
                      className="w-full text-left p-2 rounded-xl bg-[#181028] hover:bg-[#24163D] flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="font-bold truncate">
                        {item.title} — <span className="text-[#A78BFA]">{item.author}</span>
                      </span>
                      <span className="font-mono text-[9px] text-[#38BDF8] shrink-0">
                        {item.source}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (
                  !currentUser ||
                  !newAffiliateForm.title.trim() ||
                  !newAffiliateForm.affiliateUrl.trim()
                )
                  return;
                const createdAff = {
                  id: 'aff-' + Date.now(),
                  creatorId: currentUser.id,
                  creatorName: currentUser.name,
                  title: newAffiliateForm.title.trim(),
                  author: newAffiliateForm.author.trim() || 'Autor(a)',
                  coverUrl: newAffiliateForm.coverUrl.trim(),
                  curatorNote: newAffiliateForm.curatorNote.trim(),
                  affiliateUrl: newAffiliateForm.affiliateUrl.trim(),
                  affiliateStore: newAffiliateForm.affiliateStore || 'Comprar Livro',
                  featuredTag: newAffiliateForm.featuredTag || 'Recomendação'
                };
                setAppState((prev) => ({
                  ...prev,
                  creatorAffiliates: [createdAff, ...prev.creatorAffiliates]
                }));
                setShowAddAffiliateModal(false);
                setNewAffiliateForm({
                  title: '',
                  author: '',
                  coverUrl: '',
                  curatorNote: '',
                  affiliateUrl: '',
                  affiliateStore: 'Comprar na Wook',
                  featuredTag: 'Recomendação'
                });
                showNotification(
                  lang === 'en' ? 'Affiliate link added!' : 'Link de afiliada publicado! ✨'
                );
              }}
              className="space-y-3"
            >
              <input
                type="text"
                required
                placeholder="Título do Livro"
                value={newAffiliateForm.title}
                onChange={(e) =>
                  setNewAffiliateForm({ ...newAffiliateForm, title: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
              />
              <input
                type="text"
                placeholder="Autor(a)"
                value={newAffiliateForm.author}
                onChange={(e) =>
                  setNewAffiliateForm({ ...newAffiliateForm, author: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
              />
              <input
                type="url"
                required
                placeholder="URL de Afiliada (Wook, Bertrand, Amazon...)"
                value={newAffiliateForm.affiliateUrl}
                onChange={(e) =>
                  setNewAffiliateForm({ ...newAffiliateForm, affiliateUrl: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
              />
              <input
                type="text"
                placeholder="Texto do botão (ex: Comprar na Wook)"
                value={newAffiliateForm.affiliateStore}
                onChange={(e) =>
                  setNewAffiliateForm({ ...newAffiliateForm, affiliateStore: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
              />
              <textarea
                rows="2"
                placeholder="Porque recomendas este livro?"
                value={newAffiliateForm.curatorNote}
                onChange={(e) =>
                  setNewAffiliateForm({ ...newAffiliateForm, curatorNote: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs uppercase"
              >
                Publicar na Livraria
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================================
          MODAL: CARTÃO STORIES / WRAPPED PNG
         ====================================================================== */}
      {socialCardModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#181028] border border-[#E879F9]/50 rounded-3xl w-full max-w-md p-6 space-y-4 my-8">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-black text-[#FAF5FF]">
                Estúdio Stories / TikTok (PNG)
              </h3>
              <button
                type="button"
                onClick={() => setSocialCardModal(null)}
                className="p-1 text-[#A78BFA]"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1.5 font-mono text-[10px]">
              {[
                { id: 'neon80s', label: '💜 Roxo Neon' },
                { id: 'cyberBlue', label: '💎 Cyber Blue' },
                { id: 'amberRetro', label: '📼 Retro 70s' }
              ].map((th) => (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => setCardTheme(th.id)}
                  className={
                    'py-2 rounded-xl border font-bold ' +
                    (cardTheme === th.id
                      ? 'bg-[#24163D] border-[#E879F9] text-[#FAF5FF]'
                      : 'bg-[#0E0918] border-[#2D1D49] text-[#A78BFA]')
                  }
                >
                  {th.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-1.5 font-mono text-[10px]">
              <button
                type="button"
                onClick={() => setCardFormat('story')}
                className={
                  'py-1.5 rounded-xl border ' +
                  (cardFormat === 'story'
                    ? 'bg-[#E879F9] text-[#0E0918] font-bold'
                    : 'bg-[#0E0918] border-[#2D1D49] text-[#C4B5FD]')
                }
              >
                Story / TikTok (9:16)
              </button>
              <button
                type="button"
                onClick={() => setCardFormat('post')}
                className={
                  'py-1.5 rounded-xl border ' +
                  (cardFormat === 'post'
                    ? 'bg-[#E879F9] text-[#0E0918] font-bold'
                    : 'bg-[#0E0918] border-[#2D1D49] text-[#C4B5FD]')
                }
              >
                Feed (4:5)
              </button>
            </div>

            <div className="flex justify-center bg-[#0E0918] p-3 rounded-2xl border border-[#2D1D49]">
              <canvas ref={canvasRef} className="max-h-72 w-auto rounded-xl" />
            </div>

            <button
              type="button"
              onClick={handleDownloadSocialCard}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs uppercase flex items-center justify-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              {lang === 'en' ? 'Download PNG' : 'Descarregar PNG'}
            </button>
          </div>
        </div>
      )}

      {/* ======================================================================
          MODAL: INSTALAR APP NO TELEMÓVEL
         ====================================================================== */}
      {showInstallMobileModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#181028] border border-[#E879F9]/50 rounded-3xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-black text-[#FAF5FF]">
                📱{' '}
                {lang === 'en' ? 'Install GroovyReads on Mobile' : 'Instalar App no Telemóvel'}
              </h3>
              <button
                type="button"
                onClick={() => setShowInstallMobileModal(false)}
                className="p-1 text-[#A78BFA]"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-xs text-[#C4B5FD]">
              <div className="p-3 rounded-2xl bg-[#0E0918] border border-[#2D1D49]">
                <strong className="text-[#E879F9] block mb-1">🍎 iPhone (Safari):</strong>
                Toca no ícone <strong>Partilhar</strong> (quadrado com seta para cima) e escolhe{' '}
                <strong>"Adicionar ao Ecrã Principal"</strong>.
              </div>
              <div className="p-3 rounded-2xl bg-[#0E0918] border border-[#2D1D49]">
                <strong className="text-[#38BDF8] block mb-1">🤖 Android (Chrome):</strong>
                Toca nos <strong>3 pontinhos (⋮)</strong> no canto superior direito e escolhe{' '}
                <strong>"Instalar aplicação"</strong> ou{' '}
                <strong>"Adicionar ao ecrã principal"</strong>.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
