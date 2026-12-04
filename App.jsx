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
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register' | 'forgot' | 'reset'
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

  // Modais de Livros (Adicionar, Editar, Progresso, Apagar, Sortear TBR, Cartão PNG)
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
  const [coverEditionQuery, setCoverEditionQuery] = useState('');
  const [coverEditionResults, setCoverEditionResults] = useState([]);
  const [isSearchingCoverEditions, setIsSearchingCoverEditions] = useState(false);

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
      setPublicBioHandle(bioParam.startsWith('@') ? bioParam : `@${bioParam}`);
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
    return `${m}:${s}`;
  };

  const userProfileBioUrl = useMemo(() => {
    if (!currentUser) return '';
    const base =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}`
        : 'https://groovyreads.vercel.app';
    return `${base}?bio=${encodeURIComponent(currentUser.handle)}`;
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
    return clean.startsWith('@') ? clean : `@${clean}`;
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
            id: res.data?.user?.id || `user-${Date.now()}`,
            name: normalizedEmail.split('@')[0],
            handle: `@${normalizedEmail.split('@')[0].replace(/[^a-z0-9]/g, '')}`,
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
        ? `Welcome back, ${foundUser.name}!`
        : `Bem-vindo(a) de volta, ${foundUser.name}!`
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
    const baseHandle = `@${registerForm.name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '') || 'leitor'}`;

    const newUser = {
      id: `user-${Date.now()}`,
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
        ? `Welcome to GroovyReads, ${newUser.name}!`
        : `Cartão criado! Bem-vindo(a), ${newUser.name}!`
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
          ? `${window.location.origin}${window.location.pathname}`
          : '';
      const res = await supabase.auth.resetPasswordForEmail(targetEmail, redirectUrl);
      sentViaSupabase = Boolean(res?.ok);
    }

    setForgotFeedback(
      sentViaSupabase
        ? lang === 'en'
          ? `Recovery email sent to ${targetEmail}! Check your inbox/spam or set a new strong password below:`
          : `Email de recuperação enviado para ${targetEmail}! Verifica a caixa de entrada/spam ou define já uma nova palavra-passe segura abaixo:`
        : lang === 'en'
        ? `Define your new strong password below for ${targetEmail}:`
        : `Para ${targetEmail}, define já a tua nova palavra-passe segura abaixo:`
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
    if (target === 'coverPicker') {
      setIsSearchingCoverEditions(true);
    } else if (target === 'affiliate') {
      setIsSearchingAffiliateCatalog(true);
    } else {
      setIsSearchingCatalog(true);
    }

    try {
      const [gbRes, olRes] = await Promise.allSettled([
        fetch(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}&maxResults=5`),
        fetch(`https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&limit=5`)
      ]);

      const combined = [];

      if (gbRes.status === 'fulfilled' && gbRes.value.ok) {
        const gbData = await gbRes.value.json();
        (gbData.items || []).forEach((item, idx) => {
          const info = item.volumeInfo || {};
          const rawThumb =
            info.imageLinks?.thumbnail || info.imageLinks?.smallThumbnail || '';
          combined.push({
            id: item.id || `gb-${idx}`,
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
            id: doc.key || `ol-${idx}`,
            title: doc.title || q,
            author: (doc.author_name && doc.author_name[0]) || 'Autor(a)',
            pages: doc.number_of_pages_median || 320,
            coverUrl: doc.cover_i
              ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg`
              : '',
            source: 'Open Library'
          });
        });
      }

      if (target === 'coverPicker') {
        setCoverEditionResults(combined);
      } else if (target === 'affiliate') {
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
      if (target === 'coverPicker') {
        setIsSearchingCoverEditions(false);
      } else if (target === 'affiliate') {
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
      id: `book-${Date.now()}`,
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
          id: `post-${Date.now()}`,
          userId: currentUser.id,
          userName: currentUser.name,
          bookTitle: progressModalBook.title,
          coverUrl: progressModalBook.coverUrl,
          actionText: finished
            ? 'terminou o livro! 🎉'
            : `chegou à página ${nextPage} (${pct}%)`,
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
        : `Progresso registado: pág. ${nextPage} (${pct}%)`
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
      ctx.fillText(`${readBooksCount} LIVROS`, 48, 300);
      ctx.fillText(`${totalPagesRead} PÁGS.`, 48, 385);

      ctx.fillStyle = '#F472B6';
      ctx.font = 'bold 26px monospace';
      ctx.fillText(`META ANUAL: ${goalPercent}% CONCLUÍDA`, 48, 465);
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
      ctx.fillText(`${pct}% LIDO`, 48, 305);

      ctx.fillStyle = '#FAF5FF';
      ctx.font = '20px monospace';
      ctx.fillText(`Página ${b.currentPage} de ${b.totalPages}`, 48, 350);

      if (b.favoriteQuote) {
        ctx.fillStyle = '#F472B6';
        ctx.font = 'italic 20px Georgia, serif';
        ctx.fillText(`"${b.favoriteQuote.slice(0, 44)}..."`, 48, 430);
      }
    }

    ctx.fillStyle = 'rgba(250, 245, 255, 0.75)';
    ctx.font = '16px monospace';
    ctx.fillText(`@${currentUser.handle.replace('@', '')} • groovyreads`, 48, height - 52);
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
                className={`w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br ${bioAvatar.bg} flex items-center justify-center text-4xl`}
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
                className={`py-2 rounded-xl text-xs font-black transition-all ${
                  authMode === 'login'
                    ? 'bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white'
                    : 'text-[#C4B5FD]'
                }`}
              >
                {lang === 'en' ? 'Sign In' : 'Entrar no Clube'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthError('');
                  setAuthMode('register');
                }}
                className={`py-2 rounded-xl text-xs font-black transition-all ${
                  authMode === 'register'
                    ? 'bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white'
                    : 'text-[#C4B5FD]'
                }`}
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
                    className={`py-2 rounded-xl text-xs font-bold border ${
                      !registerForm.isCreator
                        ? 'bg-[#24163D] border-[#E879F9] text-[#FAF5FF]'
                        : 'bg-[#181028] border-[#2D1D49] text-[#A78BFA]'
                    }`}
                  >
                    {lang === 'en' ? 'No (Reader)' : 'Não (Leitor/a)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRegisterForm({ ...registerForm, isCreator: true })}
                    className={`py-2 rounded-xl text-xs font-bold border ${
                      registerForm.isCreator
                        ? 'bg-gradient-to-r from-[#A855F7] to-[#EC4899] border-[#E879F9] text-white'
                        : 'bg-[#181028] border-[#2D1D49] text-[#A78BFA]'
                    }`}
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
            className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 shrink-0 transition-all ${
              activeTab === 'shelf'
                ? 'bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]'
                : 'bg-[#181028] border border-[#2D1D49] text-[#C4B5FD] hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>{t.myShelf}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('club')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 shrink-0 transition-all ${
              activeTab === 'club'
                ? 'bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]'
                : 'bg-[#181028] border border-[#2D1D49] text-[#C4B5FD] hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>{t.clubAndBuddies}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('bookstore')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 shrink-0 transition-all ${
              activeTab === 'bookstore'
                ? 'bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]'
                : 'bg-[#181028] border border-[#2D1D49] text-[#C4B5FD] hover:text-white'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>{t.bookstoreLinks}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 shrink-0 transition-all ${
              activeTab === 'profile'
                ? 'bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]'
                : 'bg-[#181028] border border-[#2D1D49] text-[#C4B5FD] hover:text-white'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>{t.myProfile}</span>
          </button>

          {isFounder && (
            <button
              type="button"
              onClick={() => setActiveTab('admin')}
              className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 shrink-0 transition-all ${
                activeTab === 'admin'
                  ? 'bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]'
                  : 'bg-[#181028] border border-[#E879F9]/40 text-[#E879F9]'
              }`}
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
            {/* Cartão Resumo do Leitor & Meta Anual */}
            <section className="bg-[#181028] border border-[#E879F9]/35 rounded-3xl p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5 shadow-[0_0_30px_rgba(168,85,247,0.18)]">
              <div className="flex items-start sm:items-center gap-4">
                <div
                  className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${userAvatar.bg} flex items-center justify-center text-3xl shrink-0 shadow-[0_0_20px_rgba(236,72,153,0.35)]`}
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
                      🔥 <strong className="text-[#EC4899]">{(currentUser.readingDays || []).length} dias</strong>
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
                    style={{ width: `${goalPercent}%` }}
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
                        className={`p-2.5 rounded-2xl border text-left transition-all ${
                          active
                            ? 'bg-[#24163D] border-[#E879F9] shadow-[0_0_15px_rgba(232,121,249,0.3)]'
                            : 'bg-[#0E0918] border-[#2D1D49] hover:border-[#3B265E]'
                        }`}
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
                    { id: 'all', label: `${t.allBooks} (${userBooks.length})` },
                    {
                      id: 'reading',
                      label: `${t.readingNow} (${userBooks.filter((b) => b.status === 'reading').length})`
                    },
                    {
                      id: 'read',
                      label: `${t.readDone} (${userBooks.filter((b) => b.status === 'read').length})`
                    },
                    {
                      id: 'tbr',
                      label: `${t.tbrWant} (${userBooks.filter((b) => b.status === 'tbr').length})`
                    },
                    {
                      id: 'dnf',
                      label: `${t.dnfShelved} (${userBooks.filter((b) => b.status === 'dnf').length})`
                    }
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setShelfFilter(tab.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                        shelfFilter === tab.id
                          ? 'bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white'
                          : 'bg-[#0E0918] border border-[#2D1D49] text-[#C4B5FD]'
                      }`}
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
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                        active
                          ? 'bg-[#E879F9] text-[#0E0918] border-[#E879F9]'
                          : 'bg-[#0E0918] border-[#2D1D49] text-[#E879F9]'
                      }`}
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
                     