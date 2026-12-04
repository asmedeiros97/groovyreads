```react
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
// FOLHA DE ESTILOS GARANTIDA (ROXO NEON / SYNTHWAVE DISCO 80s)
// ============================================================================
const NEON_GLOBAL_CSS = `
  .groovy-neon-root {
    background-color: #0E0918 !important;
    color: #FAF5FF !important;
    font-family: 'Inter', system-ui, -apple-system, sans-serif;
  }
  .groovy-neon-root input,
  .groovy-neon-root select,
  .groovy-neon-root textarea {
    background-color: #0E0918 !important;
    color: #FAF5FF !important;
    border-color: #3B265E !important;
  }
  .groovy-neon-root input::placeholder,
  .groovy-neon-root textarea::placeholder {
    color: #A78BFA !important;
    opacity: 1 !important;
  }
  .groovy-neon-root .bg-\\[\\#0E0918\\] { background-color: #0E0918 !important; }
  .groovy-neon-root .bg-\\[\\#181028\\] { background-color: #181028 !important; }
  .groovy-neon-root .bg-\\[\\#24163D\\] { background-color: #24163D !important; }
  .groovy-neon-root .text-\\[\\#FAF5FF\\] { color: #FAF5FF !important; }
  .groovy-neon-root .text-\\[\\#C4B5FD\\] { color: #C4B5FD !important; }
  .groovy-neon-root .text-\\[\\#A78BFA\\] { color: #A78BFA !important; }
  .groovy-neon-root .text-\\[\\#E879F9\\] { color: #E879F9 !important; }
  .groovy-neon-root .text-\\[\\#38BDF8\\] { color: #38BDF8 !important; }
  .groovy-neon-root .text-\\[\\#F472B6\\] { color: #F472B6 !important; }
  .groovy-neon-root .border-\\[\\#2D1D49\\] { border-color: #2D1D49 !important; }
  .groovy-neon-root .border-\\[\\#3B265E\\] { border-color: #3B265E !important; }
  .groovy-neon-root .border-\\[\\#26183E\\] { border-color: #26183E !important; }
`;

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

const EMOTION_REACTIONS = [
  { id: 'heartbreak', emoji: '😭', label: 'Destruída' },
  { id: 'swooning', emoji: '🦋', label: 'Borboletas' },
  { id: 'shocked', emoji: '😱', label: 'Plot Twist' },
  { id: 'fire', emoji: '🔥', label: 'Tensão' },
  { id: 'laughing', emoji: '😂', label: 'A rir alto' }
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
        className={`${sizeClasses} shrink-0 overflow-hidden border border-[#E879F9]/40 bg-[#0E0918] shadow-[0_6px_20px_rgba(168,85,247,0.3)]`}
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
      className={`${sizeClasses} shrink-0 bg-gradient-to-br ${palette.bg} ${palette.border} border p-2 flex flex-col justify-between text-white shadow-[0_6px_20px_rgba(236,72,153,0.3)] select-none`}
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
      