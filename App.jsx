import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  BookOpen,
  Users,
  Sparkles,
  Plus,
  Share2,
  Download,
  Lock,
  Unlock,
  XCircle,
  Mail,
  LogOut,
  Link2,
  FileSpreadsheet,
  Play,
  Pause,
  Disc,
  BarChart3,
  Camera,
  Image as ImageIcon,
  Search,
  Edit3,
  Trash2,
  ExternalLink,
  ShoppingBag,
  Flame,
  Heart,
  Dices,
  MessageCircle,
  UserPlus,
  Send,
  Smartphone
} from 'lucide-react';

// ============================================================================
// CONFIGURAÇÃO SUPABASE (CLIENT REST NATIVO COMPATÍVEL COM PREVIEW E VERCEL)
// ============================================================================
const SUPABASE_URL =
  (typeof window !== 'undefined' && window.__VITE_SUPABASE_URL) || '';
const SUPABASE_ANON_KEY =
  (typeof window !== 'undefined' && window.__VITE_SUPABASE_ANON_KEY) || '';

const createSupabaseRestClient = (url, key) => {
  if (!url || !key) return null;
  let accessToken = key;
  const headers = () => ({
    apikey: key,
    Authorization: `Bearer ${accessToken}`,
    'Content-Type': 'application/json',
    Prefer: 'return=representation'
  });

  return {
    auth: {
      async getSession() {
        return { data: { session: null } };
      },
      async resetPasswordForEmail(email, redirectTo) {
        const res = await fetch(`${url}/auth/v1/recover`, {
          method: 'POST',
          headers: { apikey: key, 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, redirect_to: redirectTo })
        });
        return { ok: res.ok };
      },
      async updateUserPassword(newPassword, token) {
        const res = await fetch(`${url}/auth/v1/user`, {
          method: 'PUT',
          headers: {
            apikey: key,
            Authorization: `Bearer ${token || accessToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ password: newPassword })
        });
        return { ok: res.ok };
      },
      async signOut() {
        accessToken = key;
      }
    },
    from(table) {
      return {
        select() {
          return {
            async order(col, { ascending = true } = {}) {
              const res = await fetch(
                `${url}/rest/v1/${table}?select=*&order=${col}.${ascending ? 'asc' : 'desc'}`,
                { headers: headers() }
              );
              const data = res.ok ? await res.json() : [];
              return { data };
            }
          };
        },
        async insert(payload) {
          const res = await fetch(`${url}/rest/v1/${table}`, {
            method: 'POST',
            headers: headers(),
            body: JSON.stringify(payload)
          });
          return { data: res.ok ? await res.json() : null };
        },
        async upsert(payload) {
          const res = await fetch(`${url}/rest/v1/${table}`, {
            method: 'POST',
            headers: { ...headers(), Prefer: 'resolution=merge-duplicates,return=representation' },
            body: JSON.stringify(payload)
          });
          return { data: res.ok ? await res.json() : null };
        },
        update(payload) {
          return {
            async eq(col, val) {
              const res = await fetch(`${url}/rest/v1/${table}?${col}=eq.${val}`, {
                method: 'PATCH',
                headers: headers(),
                body: JSON.stringify(payload)
              });
              return { data: res.ok ? await res.json() : null };
            }
          };
        }
      };
    }
  };
};

const supabase = createSupabaseRestClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ============================================================================
// GROOVYREADS (EDIÇÃO SYNTHWAVE / ROXO NEON 80s - PT / EN)
// ============================================================================

const STORAGE_KEY = 'groovyreads_neon_purple_80s_v4';
const SESSION_STORAGE_KEY = 'groovyreads_active_session_v1';

// Email exclusivo com privilégios de Administração / Fundadora
const FOUNDER_ADMIN_EMAIL = 's0fialibrary.bookreviews@gmail.com';

const VINTAGE_PALETTES = [
  { bg: 'from-[#9333EA] to-[#4C1D95]', accent: '#E879F9', text: '#FAF5FF' },
  { bg: 'from-[#EC4899] to-[#831843]', accent: '#F472B6', text: '#FDF2F8' },
  { bg: 'from-[#7C3AED] to-[#1E1B4B]', accent: '#C084FC', text: '#F3E8FF' },
  { bg: 'from-[#06B6D4] to-[#1E3A8A]', accent: '#38BDF8', text: '#ECFEFF' },
  { bg: 'from-[#D946EF] to-[#701A75]', accent: '#F0ABFC', text: '#FDF4FF' }
];

const NEON_GLOBAL_CSS = `
  .groovy-neon-root { background-color: #0E0918 !important; color: #FAF5FF !important; }
  .groovy-neon-root header { background-color: rgba(14, 9, 24, 0.96) !important; border-color: #3B265E !important; }
  .groovy-neon-root .bg-\\[\\#0E0918\\] { background-color: #0E0918 !important; }
  .groovy-neon-root .bg-\\[\\#181028\\] { background-color: #181028 !important; }
  .groovy-neon-root .bg-\\[\\#24163D\\] { background-color: #24163D !important; }
  .groovy-neon-root .text-\\[\\#FAF5FF\\] { color: #FAF5FF !important; }
  .groovy-neon-root .text-\\[\\#C4B5FD\\] { color: #C4B5FD !important; }
  .groovy-neon-root .text-\\[\\#E879F9\\] { color: #E879F9 !important; }
  .groovy-neon-root .text-\\[\\#A78BFA\\] { color: #C4B5FD !important; }
  .groovy-neon-root .text-\\[\\#F472B6\\] { color: #F472B6 !important; }
  .groovy-neon-root .text-\\[\\#38BDF8\\] { color: #38BDF8 !important; }
  .groovy-neon-root .text-\\[\\#EC4899\\] { color: #EC4899 !important; }
  .groovy-neon-root .border-\\[\\#2D1D49\\] { border-color: #3B265E !important; }
  .groovy-neon-root .border-\\[\\#3B265E\\] { border-color: #4C317A !important; }
  .groovy-neon-root h1, .groovy-neon-root h2, .groovy-neon-root h3, .groovy-neon-root h4, .groovy-neon-root strong { color: #FAF5FF; }
  .groovy-neon-root input, .groovy-neon-root select, .groovy-neon-root textarea {
    background-color: #0E0918 !important;
    color: #FAF5FF !important;
    border-color: #4C317A !important;
  }
  .groovy-neon-root input::placeholder, .groovy-neon-root textarea::placeholder {
    color: #A78BFA !important;
  }
`;

const UI_TEXT = {
  pt: {
    tagline: 'Clube Literário & Diário de Leitura • Edição Neon 80s',
    myShelf: 'A Minha Estante',
    clubCommunity: 'Clube & Buddy Reads',
    bookshop: 'Livraria & Links',
    myProfile: 'O Meu Perfil',
    newsletterAdmin: 'Newsletter & Admin',
    statsStreak: 'Estatísticas & Streak',
    creatorStudio: 'Estúdio Criador',
    buddyReads: 'Buddy Reads',
    clubFeed: 'Feed do Clube',
    newBook: 'Novo Livro',
    inviteFriends: 'Convidar',
    installAppBtn: 'App Telemóvel',
    tbrJarBtn: 'Sortear TBR',
    logout: 'Sair',
    annualGoal: 'Objetivo Anual',
    editGoal: 'Editar Meta',
    booksRead: 'Lidos',
    pagesRead: 'Páginas',
    currentStreak: 'Streak Atual',
    days: 'dias',
    avgSpeed: 'Ritmo Médio',
    pagesPerHour: 'pág/h',
    vinylTimerTitle: 'Modo Vinil Neon • Temporizador de Leitura',
    vinylTimerSub: 'Liga o disco enquanto lês para medir o teu ritmo e estimar o tempo restante.',
    startSession: 'Iniciar Leitura',
    pauseSession: 'Pausar',
    finishSession: 'Registar Sessão',
    selectBookToTime: 'Escolhe o livro que estás a ler...',
    estTimeLeft: 'Tempo estimado restante',
    moodFilterTitle: 'O que te apetece ler hoje?',
    clearFilter: 'Limpar filtro',
    allBooks: 'Todos',
    reading: 'A Ler',
    read: 'Lidos',
    tbr: 'TBR (Quero Ler)',
    dnf: 'DNF (Sem Culpa)',
    customLists: 'Listas Temáticas',
    newList: '+ Lista',
    logProgress: 'Registar Progresso',
    shareCard: 'Cartão Stories',
    moveToDnf: 'Mover para DNF',
    buyBook: 'Comprar Livro',
    privateBadge: 'Privado',
    publicBadge: 'Público',
    privacyLabel: 'Privacidade da Leitura',
    privacyHint: 'Livros privados não aparecem no Feed da Comunidade nem no Link-in-Bio.',
    formatLabel: 'Formato',
    formats: {
      physical: 'Livro Físico',
      ebook: 'E-book / Kobo',
      audiobook: 'Audiolivro'
    },
    emotionPrompt: 'Como te sentiste nesta página? (Diário de Emoções)',
    statsTitle: 'Equalizador de Leitura 2026',
    habitCalendar: 'Calendário de Hábito Diário',
    monthlyBooks: 'Livros Lidos por Mês',
    starDist: 'Distribuição de Estrelas',
    formatSplit: 'Formatos Favoritos',
    exportWrapped: 'Exportar 2026 Wrapped (PNG)',
    searchCatalogPlaceholder: 'Pesquisar livro ou autor (Google Books + Open Library)...',
    searchBtn: 'Procurar',
    searching: 'A procurar...',
    changeCover: 'Alterar Capa',
    coverModalTitle: 'Escolher ou Carregar Capa do Livro',
    coverSearchTab: 'Procurar Edição Online',
    coverUrlTab: 'Colar Link (URL)',
    coverUploadTab: 'Carregar Foto do Dispositivo',
    arcShelf: 'ARC / Leitura Antecipada',
    creatorLinksTitle: 'Os Meus Links de Afiliada & Códigos',
    linkInBioTitle: 'Página Pública Link-in-Bio',
    newsletterTitle: 'Base de Subscritores da Newsletter',
    exportCsv: 'Exportar Lista (.CSV)'
  },
  en: {
    tagline: 'Book Club & Reading Journal • 80s Neon Edition',
    myShelf: 'My Bookshelf',
    clubCommunity: 'Club & Buddy Reads',
    bookshop: 'Bookshop & Links',
    myProfile: 'My Profile',
    newsletterAdmin: 'Newsletter & Admin',
    statsStreak: 'Stats & Streak',
    creatorStudio: 'Creator Studio',
    buddyReads: 'Buddy Reads',
    clubFeed: 'Club Feed',
    newBook: 'Add Book',
    inviteFriends: 'Invite',
    installAppBtn: 'Mobile App',
    tbrJarBtn: 'TBR Jar',
    logout: 'Log Out',
    annualGoal: 'Annual Goal',
    editGoal: 'Edit Goal',
    booksRead: 'Read',
    pagesRead: 'Pages',
    currentStreak: 'Current Streak',
    days: 'days',
    avgSpeed: 'Reading Pace',
    pagesPerHour: 'pgs/hr',
    vinylTimerTitle: 'Neon Vinyl Mode • Reading Timer',
    vinylTimerSub: 'Spin the record while reading to track your speed and estimate time left.',
    startSession: 'Start Reading',
    pauseSession: 'Pause',
    finishSession: 'Log Session',
    selectBookToTime: 'Pick the book you are reading...',
    estTimeLeft: 'Est. time remaining',
    moodFilterTitle: 'What are you in the mood for today?',
    clearFilter: 'Clear filter',
    allBooks: 'All',
    reading: 'Reading',
    read: 'Read',
    tbr: 'TBR (Want to Read)',
    dnf: 'DNF (Guilt-Free)',
    customLists: 'Themed Lists',
    newList: '+ List',
    logProgress: 'Log Progress',
    shareCard: 'Stories Card',
    moveToDnf: 'Move to DNF',
    buyBook: 'Buy Book',
    privateBadge: 'Private',
    publicBadge: 'Public',
    privacyLabel: 'Reading Privacy',
    privacyHint: 'Private books stay hidden from the Club Feed and your Link-in-Bio.',
    formatLabel: 'Format',
    formats: {
      physical: 'Physical Book',
      ebook: 'E-book / Kindle',
      audiobook: 'Audiobook'
    },
    emotionPrompt: 'How did this page make you feel? (Emotion Log)',
    statsTitle: '2026 Reading Equalizer',
    habitCalendar: 'Daily Reading Habit Calendar',
    monthlyBooks: 'Books Read per Month',
    starDist: 'Star Rating Breakdown',
    formatSplit: 'Favorite Formats',
    exportWrapped: 'Export 2026 Wrapped (PNG)',
    searchCatalogPlaceholder: 'Search book or author (Google Books + Open Library)...',
    searchBtn: 'Search',
    searching: 'Searching...',
    changeCover: 'Change Cover',
    coverModalTitle: 'Choose or Upload Book Cover',
    coverSearchTab: 'Search Online Editions',
    coverUrlTab: 'Paste Image URL',
    coverUploadTab: 'Upload from Device',
    arcShelf: 'ARC / Advance Copy',
    creatorLinksTitle: 'My Affiliate Links & Promo Codes',
    linkInBioTitle: 'Public Link-in-Bio Page',
    newsletterTitle: 'Newsletter Subscriber Database',
    exportCsv: 'Export List (.CSV)'
  }
};

const MOODS = [
  {
    id: 'lareira',
    emoji: '🕯️',
    label: { pt: 'Leitura de Lareira', en: 'Cozy Fireplace Read' },
    desc: { pt: 'Aconchegante e envolvente', en: 'Warm & comforting' }
  },
  {
    id: 'viciante',
    emoji: '⚡',
    label: { pt: 'Impossível Largar', en: 'Unputdownable' },
    desc: { pt: 'Ritmo rápido e tensão', en: 'Fast-paced & gripping' }
  },
  {
    id: 'leve',
    emoji: '🛼',
    label: { pt: 'Leve & Divertido', en: 'Light & Fun' },
    desc: { pt: 'Rom-com ou leitura fluida', en: 'Rom-com & breezy' }
  },
  {
    id: 'fantasia',
    emoji: '🔮',
    label: { pt: 'Fantasia Imersiva', en: 'Immersive Fantasy' },
    desc: { pt: 'Magia, mundos e intriga', en: 'Magic, worlds & intrigue' }
  },
  {
    id: 'dramatico',
    emoji: '💔',
    label: { pt: 'Emoções Fortes', en: 'Emotional Rollercoaster' },
    desc: { pt: 'Para suspirar e chorar', en: 'Swoon & cry worthy' }
  }
];

const TROPES_LIST = [
  'Enemies to Lovers',
  'He Falls First',
  'One Bed',
  'Slow Burn',
  'Found Family',
  'Fake Dating',
  'Grumpy x Sunshine',
  'Small Town',
  'Touch Her & Die',
  'Plot Twist'
];

const EMOTION_REACTIONS = [
  { id: 'twist', emoji: '😱', label: { pt: 'Plot Twist!', en: 'Plot Twist!' } },
  { id: 'cry', emoji: '😭', label: { pt: 'Chorei', en: 'Cried' } },
  { id: 'tension', emoji: '🔥', label: { pt: 'Tensão', en: 'Tension' } },
  { id: 'swoon', emoji: '🦋', label: { pt: 'Suspiros', en: 'Butterflies' } },
  { id: 'rage', emoji: '😡', label: { pt: 'Raiva', en: 'Screaming' } }
];

const DNF_REASONS = [
  { pt: 'Ritmo demasiado lento para mim', en: 'Pacing felt too slow for me' },
  { pt: 'Não conectei com as personagens', en: 'Could not connect with the characters' },
  { pt: 'Não é o momento certo (Pausa)', en: 'Right book, wrong time (Pause)' },
  { pt: 'Escrita ou tradução não funcionou', en: 'Writing style did not click' }
];

const AVATARS = [
  { id: 'cassette', label: 'Cassete 80s', emoji: '📼', bg: 'from-[#A855F7] to-[#EC4899]' },
  { id: 'vinyl', label: 'Vinil Neon', emoji: '🪩', bg: 'from-[#C084FC] to-[#EC4899]' },
  { id: 'book', label: 'Livraria Indie', emoji: '📚', bg: 'from-[#38BDF8] to-[#8B5CF6]' },
  { id: 'coffee', label: 'Café & Páginas', emoji: '☕', bg: 'from-[#9333EA] to-[#4C1D95]' },
  { id: 'stars', label: 'Noite Estrelada', emoji: '✨', bg: 'from-[#E879F9] to-[#7C3AED]' }
];

const INITIAL_DATA = {
  users: [
    {
      id: 'user-founder',
      name: 'Sofia (Fundadora)',
      handle: '@s0fialibrary',
      email: 's0fialibrary.bookreviews@gmail.com',
      password: '123',
      role: 'founder',
      newsletterOptIn: true,
      avatarId: 'vinyl',
      bio: 'Criadora da GroovyReads ✨ Romantasy, Enemies to Lovers e leituras noturnas ao som de vinil.',
      annualGoal: 35,
      pagesPerHour: 44,
      readingDays: [
        '2026-11-25',
        '2026-11-26',
        '2026-11-27',
        '2026-11-29',
        '2026-11-30',
        '2026-12-01',
        '2026-12-02'
      ],
      customLists: ['Leitura de Inverno', 'Favoritos 5 Estrelas', 'Romantasy Viciante'],
      promoCodes: [
        { id: 'pc-1', brand: 'Wook / Editorial', code: 'GROOVY10', desc: '10% extra em selecionados' }
      ],
      joinedAt: '2026-01-10'
    },
    {
      id: 'user-creator',
      name: 'Clara Páginas',
      handle: '@clarapaginas',
      email: 'clara@booktok.pt',
      password: '123',
      role: 'creator',
      newsletterOptIn: true,
      avatarId: 'cassette',
      bio: 'BookToker & curadora de romances contemporâneos e thrillers.',
      annualGoal: 40,
      pagesPerHour: 50,
      readingDays: ['2026-11-28', '2026-11-30', '2026-12-01', '2026-12-02'],
      customLists: ['Leitura de Inverno', 'ARCs Editoras'],
      promoCodes: [
        { id: 'pc-2', brand: 'Bertrand Online', code: 'CLARA15', desc: 'Portes grátis + 15%' }
      ],
      joinedAt: '2026-02-14'
    },
    {
      id: 'user-reader',
      name: 'Tiago Leituras',
      handle: '@tiagoleituras',
      email: 'tiago@leitor.pt',
      password: '123',
      role: 'reader',
      newsletterOptIn: true,
      avatarId: 'coffee',
      bio: 'A tentar vencer a TBR infinita uma chávena de café de cada vez.',
      annualGoal: 24,
      pagesPerHour: 36,
      readingDays: ['2026-12-01', '2026-12-02'],
      customLists: ['Leitura de Inverno'],
      promoCodes: [],
      joinedAt: '2026-03-02'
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
      favoriteQuote: 'Escrevo-te no escuro na esperança de que as minhas palavras encontrem luz.',
      affiliateUrl: 'https://www.wook.pt/pesquisa?keyword=Divine+Rivals+Rebecca+Ross',
      affiliateStore: 'Comprar na Wook',
      isArc: false,
      arcDeadline: '',
      arcDeliverable: '',
      paletteIndex: 0,
      emotionLogs: [
        { id: 'em-1', page: 112, emotionId: 'swoon', note: 'As cartas na máquina de escrever!' },
        { id: 'em-2', page: 210, emotionId: 'tension', note: 'A frente de batalha está cada vez mais intensa.' }
      ],
      updatedAt: Date.now() - 3600000
    },
    {
      id: 'book-2',
      userId: 'user-founder',
      title: 'The Serpent and the Wings of Night',
      author: 'Carissa Broadbent',
      coverUrl: 'https://covers.openlibrary.org/b/isbn/9781250343192-L.jpg',
      totalPages: 492,
      currentPage: 492,
      status: 'read',
      format: 'ebook',
      isPrivate: false,
      rating: 5,
      mood: 'viciante',
      tropes: ['Enemies to Lovers', 'He Falls First', 'Touch Her & Die'],
      customLists: ['Favoritos 5 Estrelas', 'Romantasy Viciante'],
      favoriteQuote: 'Ela era feita de sombras e lâminas, mas ainda assim escolheu lutar.',
      affiliateUrl: 'https://www.bertrand.pt/pesquisa/The+Serpent+and+the+Wings+of+Night',
      affiliateStore: 'Comprar na Bertrand',
      isArc: false,
      arcDeadline: '',
      arcDeliverable: '',
      paletteIndex: 1,
      emotionLogs: [
        { id: 'em-3', page: 460, emotionId: 'twist', note: 'Aquele final deixou-me sem palavras!' }
      ],
      updatedAt: Date.now() - 86400000 * 4
    },
    {
      id: 'book-3',
      userId: 'user-founder',
      title: 'Book Lovers',
      author: 'Emily Henry',
      coverUrl: 'https://covers.openlibrary.org/b/isbn/9780593334836-L.jpg',
      totalPages: 377,
      currentPage: 377,
      status: 'read',
      format: 'physical',
      isPrivate: false,
      rating: 5,
      mood: 'leve',
      tropes: ['Enemies to Lovers', 'Small Town'],
      customLists: ['Favoritos 5 Estrelas'],
      favoriteQuote: 'Às vezes, o final feliz não é mudar de cidade, é encontrar quem lê a mesma página.',
      affiliateUrl: 'https://www.wook.pt/pesquisa?keyword=Book+Lovers+Emily+Henry',
      affiliateStore: 'Comprar na Wook',
      isArc: false,
      arcDeadline: '',
      arcDeliverable: '',
      paletteIndex: 2,
      emotionLogs: [],
      updatedAt: Date.now() - 86400000 * 12
    },
    {
      id: 'book-4',
      userId: 'user-founder',
      title: 'Better Than the Movies',
      author: 'Lynn Painter',
      coverUrl: 'https://covers.openlibrary.org/b/isbn/9781534467637-L.jpg',
      totalPages: 352,
      currentPage: 0,
      status: 'tbr',
      format: 'physical',
      isPrivate: false,
      rating: 0,
      mood: 'leve',
      tropes: ['Enemies to Lovers', 'Fake Dating', 'He Falls First'],
      customLists: ['Leitura de Inverno'],
      favoriteQuote: '',
      affiliateUrl: 'https://www.wook.pt/pesquisa?keyword=Better+Than+the+Movies+Lynn+Painter',
      affiliateStore: 'Comprar na Wook',
      isArc: false,
      arcDeadline: '',
      arcDeliverable: '',
      paletteIndex: 3,
      emotionLogs: [],
      updatedAt: Date.now() - 86400000 * 2
    },
    {
      id: 'book-5',
      userId: 'user-founder',
      title: 'Heartless',
      author: 'Elsie Silver',
      coverUrl: 'https://covers.openlibrary.org/b/isbn/9781728295237-L.jpg',
      totalPages: 416,
      currentPage: 0,
      status: 'tbr',
      format: 'ebook',
      isPrivate: true,
      rating: 0,
      mood: 'lareira',
      tropes: ['Grumpy x Sunshine', 'Small Town', 'One Bed'],
      customLists: ['Leitura de Inverno'],
      favoriteQuote: '',
      affiliateUrl: '',
      affiliateStore: '',
      isArc: false,
      arcDeadline: '',
      arcDeliverable: '',
      paletteIndex: 4,
      emotionLogs: [],
      updatedAt: Date.now() - 86400000 * 1
    },
    {
      id: 'book-6',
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
    }
  ],
  creatorAffiliates: [
    {
      id: 'aff-1',
      creatorId: 'user-founder',
      creatorName: 'Sofia (Fundadora)',
      creatorHandle: '@s0fialibrary',
      title: 'Divine Rivals',
      author: 'Rebecca Ross',
      coverUrl: 'https://covers.openlibrary.org/b/isbn/9781250857439-L.jpg',
      curatorNote: 'A minha leitura atual! Dois jornalistas rivais, cartas mágicas e um He Falls First irresistível.',
      affiliateUrl: 'https://www.wook.pt/pesquisa?keyword=Divine+Rivals+Rebecca+Ross',
      affiliateStore: 'Comprar na Wook',
      paletteIndex: 0,
      featuredTag: 'Destaque da Fundadora',
      clicks: 48
    },
    {
      id: 'aff-2',
      creatorId: 'user-founder',
      creatorName: 'Sofia (Fundadora)',
      creatorHandle: '@s0fialibrary',
      title: 'The Serpent and the Wings of Night',
      author: 'Carissa Broadbent',
      coverUrl: 'https://covers.openlibrary.org/b/isbn/9781250343192-L.jpg',
      curatorNote: 'Para quem adora Sarah J. Maas e torneios mortais com tensão romântica do início ao fim.',
      affiliateUrl: 'https://www.bertrand.pt/pesquisa/The+Serpent+and+the+Wings+of+Night',
      affiliateStore: 'Comprar na Bertrand',
      paletteIndex: 1,
      featuredTag: '5 Estrelas Absoluto',
      clicks: 63
    },
    {
      id: 'aff-3',
      creatorId: 'user-creator',
      creatorName: 'Clara Páginas',
      creatorHandle: '@clarapaginas',
      title: 'The Fine Print',
      author: 'Lauren Asher',
      coverUrl: 'https://covers.openlibrary.org/b/isbn/9781737507710-L.jpg',
      curatorNote: 'Grumpy x Sunshine perfeito para ler num fim de semana!',
      affiliateUrl: 'https://www.bertrand.pt/pesquisa/The+Fine+Print+Lauren+Asher',
      affiliateStore: 'Comprar na Bertrand',
      paletteIndex: 2,
      featuredTag: 'Curadoria BookTok',
      clicks: 29
    }
  ],
  buddyReads: [
    {
      id: 'br-1',
      hostId: 'user-founder',
      hostName: 'Sofia (Fundadora)',
      bookTitle: 'Divine Rivals',
      bookAuthor: 'Rebecca Ross',
      coverUrl: 'https://covers.openlibrary.org/b/isbn/9781250857439-L.jpg',
      affiliateUrl: 'https://www.wook.pt/pesquisa?keyword=Divine+Rivals+Rebecca+Ross',
      affiliateStore: 'Comprar Livro do Mês',
      comments: [
        {
          id: 'brc-1',
          userName: 'Tiago Leituras',
          page: 65,
          text: 'A dinâmica entre a Iris e o Roman na redação do jornal já me conquistou!',
          createdAt: 'Há 2 dias'
        },
        {
          id: 'brc-2',
          userName: 'Clara Páginas',
          page: 140,
          text: 'Quando ela descobre quem está do outro lado da máquina de escrever... arrepiei-me!',
          createdAt: 'Ontem'
        },
        {
          id: 'brc-3',
          userName: 'Sofia (Fundadora)',
          page: 245,
          text: 'SPOILER PÁG. 245: Aquela cena na trincheira partiu-me o coração em mil pedaços!',
          createdAt: 'Hoje'
        }
      ]
    }
  ],
  feedPosts: [
    {
      id: 'post-1',
      userId: 'user-founder',
      userName: 'Sofia (Fundadora)',
      userRole: 'founder',
      avatarId: 'vinyl',
      bookTitle: 'Divine Rivals',
      bookAuthor: 'Rebecca Ross',
      coverUrl: 'https://covers.openlibrary.org/b/isbn/9781250857439-L.jpg',
      paletteIndex: 0,
      actionText: 'avançou para a página 245 (69%)',
      note: 'Não consigo largar este livro! A troca de cartas entre os dois é pura magia.',
      emotionEmoji: '🦋',
      isQuote: false,
      affiliateUrl: 'https://www.wook.pt/pesquisa?keyword=Divine+Rivals+Rebecca+Ross',
      affiliateStore: 'Comprar na Wook',
      likes: 14,
      comments: [
        {
          id: 'fc-1',
          userName: 'Clara Páginas',
          text: 'Esse livro é perfeito! Prepara os lenços para o final 😭✨'
        }
      ],
      createdAt: 'Há 1 hora'
    },
    {
      id: 'post-2',
      userId: 'user-creator',
      userName: 'Clara Páginas',
      userRole: 'creator',
      avatarId: 'cassette',
      bookTitle: 'The Fine Print',
      bookAuthor: 'Lauren Asher',
      coverUrl: 'https://covers.openlibrary.org/b/isbn/9781737507710-L.jpg',
      paletteIndex: 1,
      actionText: 'avançou para a página 290 (71%)',
      note: 'Criar sonhos para os outros é fácil; difícil é admitir o que nós próprios queremos.',
      emotionEmoji: '🔥',
      isQuote: true,
      affiliateUrl: 'https://www.bertrand.pt/pesquisa/The+Fine+Print+Lauren+Asher',
      affiliateStore: 'Comprar na Bertrand',
      likes: 9,
      comments: [],
      createdAt: 'Há 3 horas'
    }
  ]
};

// ============================================================================
// COMPONENTE DE CAPA RETRO COM FALLBACK AUTOMÁTICO
// ============================================================================
function RetroBookCover({ title, author, coverUrl, paletteIndex = 0, size = 'md', onEditCover }) {
  const [imgError, setImgError] = useState(false);
  const palette = VINTAGE_PALETTES[paletteIndex % VINTAGE_PALETTES.length];

  useEffect(() => {
    setImgError(false);
  }, [coverUrl]);

  const dimensions = {
    xs: 'w-11 h-16',
    sm: 'w-16 h-24',
    md: 'w-24 h-36',
    lg: 'w-28 h-40'
  }[size] || 'w-24 h-36';

  return (
    <div
      className={`relative ${dimensions} rounded-lg overflow-hidden shadow-md border border-white/15 shrink-0 select-none group`}
    >
      {coverUrl && !imgError ? (
        <img
          src={coverUrl}
          alt={title}
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <div
          className={`w-full h-full bg-gradient-to-br ${palette.bg} p-2 flex flex-col justify-between relative`}
        >
          <div className="absolute left-1.5 top-0 bottom-0 w-[1px] bg-black/25" />
          <div className="pl-1">
            <span className="block font-mono text-[7px] uppercase tracking-widest opacity-75 text-white">
              Groovy Edition
            </span>
            <p className="font-serif font-bold text-[10px] leading-tight text-white line-clamp-3 mt-0.5">
              {title}
            </p>
          </div>
          <p className="pl-1 font-mono text-[8px] text-white/85 truncate">{author}</p>
        </div>
      )}

      {onEditCover && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onEditCover();
          }}
          title="Alterar Capa"
          className="absolute inset-0 bg-black/65 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 text-white text-[10px] font-bold"
        >
          <Camera className="w-4 h-4 text-[#E879F9]" />
          <span>Capa</span>
        </button>
      )}
    </div>
  );
}

// ============================================================================
// APLICAÇÃO PRINCIPAL
// ============================================================================
export default function App() {
  const [lang, setLang] = useState('pt');
  const t = UI_TEXT[lang];

  const [appState, setAppState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      // ignora erro de leitura
    }
    return INITIAL_DATA;
  });

  // Mantém a sessão guardada no dispositivo até o utilizador clicar em "Sair"
  const [currentUserId, setCurrentUserId] = useState(() => {
    try {
      const savedSession = localStorage.getItem(SESSION_STORAGE_KEY);
      return savedSession || null;
    } catch (e) {
      return null;
    }
  });
  const [showInstallMobileModal, setShowInstallMobileModal] = useState(false);
  const [activeTab, setActiveTab] = useState('shelf');
  const [toastMessage, setToastMessage] = useState('');

  // Estados de Autenticação & Recuperação de Palavra-passe
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register' | 'forgot' | 'reset'
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotFeedback, setForgotFeedback] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [resetConfirmPassword, setResetConfirmPassword] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [registerForm, setRegisterForm] = useState({
    name: '',
    email: '',
    password: '',
    isCreator: false,
    instagramHandle: '',
    tiktokHandle: '',
    youtubeHandle: '',
    newsletterOptIn: true,
    avatarId: 'vinyl'
  });

  // Estados da Estante & Filtros
  const [shelfFilter, setShelfFilter] = useState('all');
  const [selectedMoodFilter, setSelectedMoodFilter] = useState('');
  const [selectedCustomList, setSelectedCustomList] = useState('');
  const [searchShelfQuery, setSearchShelfQuery] = useState('');

  // Roleta TBR Jar
  const [showTbrJarModal, setShowTbrJarModal] = useState(false);
  const [tbrJarMaxPages, setTbrJarMaxPages] = useState('');
  const [tbrJarTrope, setTbrJarTrope] = useState('');
  const [tbrJarPickedBook, setTbrJarPickedBook] = useState(null);
  const [tbrJarSpinning, setTbrJarSpinning] = useState(false);

  // Comentários no Feed
  const [feedCommentDrafts, setFeedCommentDrafts] = useState({});

  // Estados do Temporizador Vinil
  const [timerBookId, setTimerBookId] = useState('book-1');
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);

  // Estados de Modais de Livro & Progresso
  const [showBookModal, setShowBookModal] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [catalogSearchQuery, setCatalogSearchQuery] = useState('');
  const [catalogResults, setCatalogResults] = useState([]);
  const [isSearchingCatalog, setIsSearchingCatalog] = useState(false);
  const [bookForm, setBookForm] = useState({
    title: '',
    author: '',
    coverUrl: '',
    totalPages: 320,
    currentPage: 0,
    status: 'reading',
    format: 'physical',
    isPrivate: false,
    rating: 0,
    mood: 'fantasia',
    tropes: [],
    customLists: [],
    favoriteQuote: '',
    affiliateUrl: '',
    affiliateStore: '',
    isArc: false,
    arcDeadline: '',
    arcDeliverable: ''
  });

  // Modal de Capa
  const [coverPickerBook, setCoverPickerBook] = useState(null);
  const [coverPickerTab, setCoverPickerTab] = useState('search');
  const [coverSearchQuery, setCoverSearchQuery] = useState('');
  const [coverEditionResults, setCoverEditionResults] = useState([]);
  const [isSearchingCoverEditions, setIsSearchingCoverEditions] = useState(false);
  const [customCoverUrlInput, setCustomCoverUrlInput] = useState('');

  // Modal de Progresso
  const [progressBook, setProgressBook] = useState(null);
  const [progressForm, setProgressForm] = useState({
    page: 0,
    note: '',
    emotionId: '',
    isQuote: false,
    affiliateUrl: '',
    affiliateStore: ''
  });

  // Modal DNF
  const [dnfBookModal, setDnfBookModal] = useState(null);
  const [dnfForm, setDnfForm] = useState({ stoppedPage: 0, reason: DNF_REASONS[0].pt });

  // Modal Nova Lista Temática & Objetivo
  const [showNewListModal, setShowNewListModal] = useState(false);
  const [newListName, setNewListName] = useState('');
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [goalInput, setGoalInput] = useState(25);

  // Buddy Reads
  const [buddySpoilerLimit, setBuddySpoilerLimit] = useState(150);
  const [buddyCommentInput, setBuddyCommentInput] = useState({ page: 50, text: '' });
  const [revealedSpoilers, setRevealedSpoilers] = useState({});

  // Estúdio Criador & Afiliados
  const [showAddAffiliateModal, setShowAddAffiliateModal] = useState(false);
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

  // Estados da aba "O Meu Perfil" & Alteração de Palavra-passe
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

  // Estúdio de Cartões Sociais PNG
  const [socialCardModal, setSocialCardModal] = useState(null);
  const [socialCardFormat, setSocialCardFormat] = useState('story');
  const [socialCardTheme, setSocialCardTheme] = useState('neon80s');
  const canvasRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    } catch (e) {
      // ignora erro de quota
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
      // ignora erro de storage
    }
  }, [currentUserId]);

  // Deteta se o utilizador abriu o link de recuperação de palavra-passe do Supabase
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const hash = window.location.hash || '';
    const search = window.location.search || '';
    if (hash.includes('type=recovery') || search.includes('type=recovery')) {
      const params = new URLSearchParams(hash.replace(/^#/, ''));
      const token = params.get('access_token') || '';
      setResetToken(token);
      setAuthMode('reset');
    }
  }, []);

  // Sincronização inicial com Supabase (quando configurado na Vercel)
  useEffect(() => {
    if (!supabase) return;
    let isMounted = true;
    (async () => {
      try {
        const [{ data: dbProfiles }, { data: dbBooks }, { data: dbAffs }, { data: dbPosts }] =
          await Promise.all([
            supabase.from('profiles').select().order('created_at', { ascending: true }),
            supabase.from('books').select().order('updated_at', { ascending: false }),
            supabase.from('affiliate_links').select().order('created_at', { ascending: false }),
            supabase.from('feed_posts').select().order('created_at', { ascending: false })
          ]);
        if (!isMounted) return;
        setAppState((prev) => ({
          ...prev,
          users:
            dbProfiles && dbProfiles.length > 0
              ? dbProfiles.map((p) => ({
                  id: p.id,
                  name: p.name,
                  handle: p.handle,
                  email: p.email,
                  password: '123',
                  role:
                    p.email?.toLowerCase() === FOUNDER_ADMIN_EMAIL.toLowerCase()
                      ? 'founder'
                      : p.role || 'reader',
                  newsletterOptIn: p.newsletter_opt_in ?? true,
                  avatarId: p.avatar_id || 'vinyl',
                  bio: p.bio || '',
                  annualGoal: p.annual_goal || 20,
                  pagesPerHour: 40,
                  readingDays: [],
                  customLists: p.custom_lists || ['Leitura de Inverno'],
                  promoCodes: []
                }))
              : prev.users,
          books:
            dbBooks && dbBooks.length > 0
              ? dbBooks.map((b) => ({
                  id: b.id,
                  userId: b.user_id,
                  title: b.title,
                  author: b.author,
                  coverUrl: b.cover_url || '',
                  totalPages: b.total_pages || 300,
                  currentPage: b.current_page || 0,
                  status: b.status || 'tbr',
                  format: 'physical',
                  isPrivate: b.is_private ?? false,
                  rating: b.rating || 0,
                  mood: b.mood || 'fantasia',
                  tropes: b.tropes || [],
                  customLists: b.custom_lists || [],
                  favoriteQuote: '',
                  affiliateUrl: b.affiliate_url || '',
                  affiliateStore: b.affiliate_store || '',
                  paletteIndex: 0,
                  emotionLogs: [],
                  updatedAt: Date.now()
                }))
              : prev.books,
          creatorAffiliates:
            dbAffs && dbAffs.length > 0
              ? dbAffs.map((a) => ({
                  id: a.id,
                  creatorId: a.creator_id,
                  creatorName: 'Curadoria do Clube',
                  creatorHandle: '@groovyreads',
                  title: a.title,
                  author: a.author || '',
                  coverUrl: a.cover_url || '',
                  curatorNote: a.curator_note || '',
                  affiliateUrl: a.affiliate_url,
                  affiliateStore: a.affiliate_store || 'Comprar',
                  paletteIndex: 0,
                  featuredTag: 'Destaque',
                  clicks: 0
                }))
              : prev.creatorAffiliates,
          feedPosts:
            dbPosts && dbPosts.length > 0
              ? dbPosts.map((fp) => ({
                  id: fp.id,
                  userId: fp.user_id,
                  userName: fp.user_name || 'Membro do Clube',
                  userRole: 'reader',
                  avatarId: 'vinyl',
                  bookTitle: fp.book_title,
                  bookAuthor: '',
                  coverUrl: fp.cover_url || '',
                  paletteIndex: 0,
                  actionText: fp.action_text,
                  note: fp.note || '',
                  emotionEmoji: '',
                  isQuote: false,
                  affiliateUrl: fp.affiliate_url || '',
                  affiliateStore: fp.affiliate_store || '',
                  likes: fp.likes || 1,
                  comments: [],
                  createdAt: 'Recentemente'
                }))
              : prev.feedPosts
        }));
      } catch (err) {
        // fallback silencioso
      }
    })();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!timerRunning) return;
    const interval = setInterval(() => {
      setTimerSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning]);

  const showNotification = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3500);
  };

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
    currentUser?.role === 'founder' &&
    currentUser?.email?.toLowerCase() === FOUNDER_ADMIN_EMAIL.toLowerCase();
  const isCreatorOrFounder = currentUser?.role === 'creator' || isFounder;

  const userBooks = useMemo(
    () => (currentUser ? appState.books.filter((b) => b.userId === currentUser.id) : []),
    [appState.books, currentUser]
  );

  const readBooksCount = useMemo(
    () => userBooks.filter((b) => b.status === 'read').length,
    [userBooks]
  );

  const totalPagesRead = useMemo(
    () => userBooks.reduce((acc, b) => acc + (Number(b.currentPage) || 0), 0),
    [userBooks]
  );

  const filteredBooks = useMemo(() => {
    return userBooks.filter((b) => {
      if (shelfFilter !== 'all' && b.status !== shelfFilter) return false;
      if (selectedMoodFilter && b.mood !== selectedMoodFilter) return false;
      if (selectedCustomList && !(b.customLists || []).includes(selectedCustomList)) return false;
      if (searchShelfQuery.trim()) {
        const q = searchShelfQuery.toLowerCase();
        const inTitle = b.title.toLowerCase().includes(q);
        const inAuthor = b.author.toLowerCase().includes(q);
        const inTropes = (b.tropes || []).some((tr) => tr.toLowerCase().includes(q));
        if (!inTitle && !inAuthor && !inTropes) return false;
      }
      return true;
    });
  }, [userBooks, shelfFilter, selectedMoodFilter, selectedCustomList, searchShelfQuery]);

  // ==========================================================================
  // HANDLERS DE AUTENTICAÇÃO & RECUPERAÇÃO DE PALAVRA-PASSE
  // ==========================================================================
  const handleLogin = (e) => {
    e.preventDefault();
    setAuthError('');
    const emailClean = loginEmail.trim().toLowerCase();
    const found = appState.users.find((u) => u.email.toLowerCase() === emailClean);
    if (!found) {
      setAuthError(
        lang === 'en'
          ? 'Email not found. Create your membership card first.'
          : 'Email não encontrado. Cria primeiro o teu cartão de sócio.'
      );
      return;
    }
    if (found.password && found.password !== loginPassword) {
      setAuthError(
        lang === 'en' ? 'Incorrect password. Please try again.' : 'Palavra-passe incorreta.'
      );
      return;
    }
    const normalizedRole =
      found.email.toLowerCase() === FOUNDER_ADMIN_EMAIL.toLowerCase()
        ? 'founder'
        : found.role === 'founder'
        ? 'reader'
        : found.role;

    if (normalizedRole !== found.role) {
      setAppState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === found.id ? { ...u, role: normalizedRole } : u))
      }));
    }
    setCurrentUserId(found.id);
    setActiveTab('shelf');
    showNotification(
      lang === 'en' ? `Welcome back, ${found.name}!` : `Bem-vindo(a) de volta, ${found.name}!`
    );
  };

  const handleForgotPasswordSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setForgotFeedback('');
    const targetEmail = forgotEmail.trim().toLowerCase();
    if (!targetEmail) return;

    const existingUser = appState.users.find((u) => u.email.toLowerCase() === targetEmail);
    const redirectUrl = typeof window !== 'undefined' ? window.location.origin : '';

    if (supabase) {
      try {
        await supabase.auth.resetPasswordForEmail(targetEmail, redirectUrl);
      } catch (err) {
        // continua com feedback seguro
      }
    }

    if (!existingUser) {
      setForgotFeedback(
        lang === 'en'
          ? 'If this email is registered, you will receive a password reset link shortly.'
          : 'Se este email estiver registado no clube, receberás um link de redefinição em instantes.'
      );
      return;
    }

    setForgotFeedback(
      lang === 'en'
        ? `Recovery link sent to ${targetEmail}! Check your inbox (and spam folder).`
        : `Link de recuperação enviado para ${targetEmail}! Verifica a tua caixa de entrada (e spam).`
    );
  };

  const handleCompletePasswordReset = async (e) => {
    e.preventDefault();
    setAuthError('');
    if (resetNewPassword.trim().length < 3) {
      setAuthError(
        lang === 'en'
          ? 'Password must have at least 3 characters.'
          : 'A palavra-passe deve ter pelo menos 3 caracteres.'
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
      try {
        await supabase.auth.updateUserPassword(resetNewPassword.trim(), resetToken);
      } catch (err) {
        // fallback local
      }
    }

    const emailToUpdate = forgotEmail.trim().toLowerCase() || loginEmail.trim().toLowerCase();
    if (emailToUpdate) {
      setAppState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.email.toLowerCase() === emailToUpdate
            ? { ...u, password: resetNewPassword.trim() }
            : u
        )
      }));
    }

    setResetNewPassword('');
    setResetConfirmPassword('');
    setAuthMode('login');
    showNotification(
      lang === 'en'
        ? 'Password updated! You can now log in.'
        : 'Palavra-passe atualizada! Já podes entrar na conta.'
    );
  };

  const formatSocialHandle = (raw) => {
    const clean = (raw || '').trim();
    if (!clean) return '';
    return clean.startsWith('@') ? clean : `@${clean}`;
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setAuthError('');
    if (!registerForm.name.trim() || !registerForm.email.trim()) return;
    const emailClean = registerForm.email.trim().toLowerCase();

    if (appState.users.some((u) => u.email.toLowerCase() === emailClean)) {
      setAuthError(
        lang === 'en'
          ? 'This email is already registered. Please log in.'
          : 'Este email já está registado. Inicia sessão na aba ao lado.'
      );
      return;
    }

    const ig = registerForm.isCreator ? formatSocialHandle(registerForm.instagramHandle) : '';
    const tt = registerForm.isCreator ? formatSocialHandle(registerForm.tiktokHandle) : '';
    const yt = registerForm.isCreator ? formatSocialHandle(registerForm.youtubeHandle) : '';
    const primaryHandle =
      ig || tt || yt || `@${registerForm.name.toLowerCase().replace(/[^a-z0-9]/g, '')}`;

    const assignedRole =
      emailClean === FOUNDER_ADMIN_EMAIL.toLowerCase()
        ? 'founder'
        : registerForm.isCreator
        ? 'creator'
        : 'reader';

    const newUser = {
      id: `user-${Date.now()}`,
      name: registerForm.name.trim(),
      handle: primaryHandle,
      instagramHandle: ig,
      tiktokHandle: tt,
      youtubeHandle: yt,
      email: emailClean,
      password: registerForm.password.trim() || '123',
      role: assignedRole,
      newsletterOptIn: registerForm.newsletterOptIn,
      avatarId: registerForm.avatarId,
      bio: registerForm.isCreator
        ? 'Criador(a) de conteúdo literário na GroovyReads ✨'
        : 'Novo membro do clube literário GroovyReads!',
      annualGoal: 20,
      pagesPerHour: 40,
      readingDays: [new Date().toISOString().slice(0, 10)],
      customLists: ['Leitura de Inverno'],
      promoCodes: [],
      joinedAt: new Date().toISOString().slice(0, 10)
    };

    setAppState((prev) => ({ ...prev, users: [...prev.users, newUser] }));
    setCurrentUserId(newUser.id);
    setActiveTab('shelf');
    showNotification(
      lang === 'en' ? 'Membership card created!' : 'Cartão de sócio criado com sucesso!'
    );
  };

  // ==========================================================================
  // ROLETA TBR JAR & CONVITE
  // ==========================================================================
  const handleSpinTbrJar = () => {
    const tbrPool = userBooks.filter((b) => {
      if (b.status !== 'tbr') return false;
      if (tbrJarMaxPages && Number(b.totalPages) > Number(tbrJarMaxPages)) return false;
      if (tbrJarTrope && !(b.tropes || []).includes(tbrJarTrope)) return false;
      return true;
    });

    if (tbrPool.length === 0) {
      showNotification(
        lang === 'en'
          ? 'No TBR books match those filters!'
          : 'Nenhum livro na tua TBR corresponde a esses filtros!'
      );
      return;
    }

    setTbrJarSpinning(true);
    setTbrJarPickedBook(null);
    setTimeout(() => {
      const randomBook = tbrPool[Math.floor(Math.random() * tbrPool.length)];
      setTbrJarPickedBook(randomBook);
      setTbrJarSpinning(false);
    }, 650);
  };

  const handleCopyInviteLink = () => {
    const url = typeof window !== 'undefined' ? window.location.href : 'https://groovyreads.vercel.app';
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    showNotification(
      lang === 'en'
        ? 'Invite link copied to clipboard!'
        : 'Link de convite copiado! Partilha com os teus amigos 💜'
    );
  };

  // ==========================================================================
  // PESQUISA DE LIVROS & EDIÇÕES DE CAPAS (GOOGLE BOOKS + OPEN LIBRARY)
  // ==========================================================================
  const fetchBookEditions = async (queryText) => {
    const q = encodeURIComponent(queryText.trim());
    const results = [];
    try {
      const gbRes = await fetch(`https://www.googleapis.com/books/v1/volumes?q=${q}&maxResults=8`);
      if (gbRes.ok) {
        const gbData = await gbRes.json();
        (gbData.items || []).forEach((item) => {
          const info = item.volumeInfo || {};
          const rawThumb = info.imageLinks?.thumbnail || info.imageLinks?.smallThumbnail || '';
          const cleanThumb = rawThumb.replace(/^http:\/\//i, 'https://');
          results.push({
            key: `gb-${item.id}`,
            title: info.title || 'Sem título',
            author: (info.authors && info.authors.join(', ')) || 'Autor desconhecido',
            pages: info.pageCount || 320,
            coverUrl: cleanThumb,
            source: 'Google Books'
          });
        });
      }
    } catch (e) {
      // ignora erro de rede
    }

    try {
      const olRes = await fetch(`https://openlibrary.org/search.json?q=${q}&limit=8`);
      if (olRes.ok) {
        const olData = await olRes.json();
        (olData.docs || []).forEach((doc, idx) => {
          const coverUrl = doc.cover_i
            ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-L.jpg`
            : '';
          results.push({
            key: `ol-${doc.key || idx}`,
            title: doc.title || 'Sem título',
            author: (doc.author_name && doc.author_name[0]) || 'Autor desconhecido',
            pages: doc.number_of_pages_median || 320,
            coverUrl,
            source: 'Open Library'
          });
        });
      }
    } catch (e) {
      // ignora erro de rede
    }
    return results;
  };

  const handleCatalogSearch = async (e) => {
    e.preventDefault();
    if (!catalogSearchQuery.trim()) return;
    setIsSearchingCatalog(true);
    const items = await fetchBookEditions(catalogSearchQuery);
    setCatalogResults(items);
    setIsSearchingCatalog(false);
  };

  const openCoverPicker = async (book) => {
    setCoverPickerBook(book);
    setCoverPickerTab('search');
    setCustomCoverUrlInput(book.coverUrl || '');
    const initialQuery = `${book.title} ${book.author}`;
    setCoverSearchQuery(initialQuery);
    setIsSearchingCoverEditions(true);
    const items = await fetchBookEditions(initialQuery);
    setCoverEditionResults(items.filter((i) => i.coverUrl));
    setIsSearchingCoverEditions(false);
  };

  const handleSearchCoverEditions = async (e) => {
    e.preventDefault();
    if (!coverSearchQuery.trim()) return;
    setIsSearchingCoverEditions(true);
    const items = await fetchBookEditions(coverSearchQuery);
    setCoverEditionResults(items.filter((i) => i.coverUrl));
    setIsSearchingCoverEditions(false);
  };

  const applyCoverToBook = (newUrl) => {
    if (!coverPickerBook) return;
    setAppState((prev) => ({
      ...prev,
      books: prev.books.map((b) =>
        b.id === coverPickerBook.id ? { ...b, coverUrl: newUrl, updatedAt: Date.now() } : b
      )
    }));
    setCoverPickerBook(null);
    showNotification(lang === 'en' ? 'Book cover updated!' : 'Capa do livro atualizada!');
  };

  const handleCoverFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        applyCoverToBook(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // ==========================================================================
  // CRUD DE LIVROS & PROGRESSO
  // ==========================================================================
  const openNewBookModal = () => {
    setEditingBook(null);
    setCatalogSearchQuery('');
    setCatalogResults([]);
    setBookForm({
      title: '',
      author: '',
      coverUrl: '',
      totalPages: 320,
      currentPage: 0,
      status: 'reading',
      format: 'physical',
      isPrivate: false,
      rating: 0,
      mood: 'fantasia',
      tropes: [],
      customLists: [],
      favoriteQuote: '',
      affiliateUrl: '',
      affiliateStore: '',
      isArc: false,
      arcDeadline: '',
      arcDeliverable: ''
    });
    setShowBookModal(true);
  };

  const openEditBook = (book) => {
    setEditingBook(book);
    setCatalogSearchQuery('');
    setCatalogResults([]);
    setBookForm({
      title: book.title,
      author: book.author,
      coverUrl: book.coverUrl || '',
      totalPages: book.totalPages || 320,
      currentPage: book.currentPage || 0,
      status: book.status || 'reading',
      format: book.format || 'physical',
      isPrivate: Boolean(book.isPrivate),
      rating: book.rating || 0,
      mood: book.mood || 'fantasia',
      tropes: book.tropes || [],
      customLists: book.customLists || [],
      favoriteQuote: book.favoriteQuote || '',
      affiliateUrl: book.affiliateUrl || '',
      affiliateStore: book.affiliateStore || '',
      isArc: Boolean(book.isArc),
      arcDeadline: book.arcDeadline || '',
      arcDeliverable: book.arcDeliverable || ''
    });
    setShowBookModal(true);
  };

  const handleSaveBook = (e) => {
    e.preventDefault();
    if (!bookForm.title.trim() || !bookForm.author.trim() || !currentUser) return;

    const total = Math.max(1, Number(bookForm.totalPages) || 300);
    let current = Math.min(total, Math.max(0, Number(bookForm.currentPage) || 0));
    if (bookForm.status === 'read') current = total;

    const cleanAffiliateUrl = isCreatorOrFounder ? bookForm.affiliateUrl.trim() : '';
    const cleanAffiliateStore = isCreatorOrFounder
      ? bookForm.affiliateStore.trim() || (cleanAffiliateUrl ? 'Comprar Livro' : '')
      : '';

    const payload = {
      title: bookForm.title.trim(),
      author: bookForm.author.trim(),
      coverUrl: bookForm.coverUrl.trim(),
      totalPages: total,
      currentPage: current,
      status: bookForm.status,
      format: bookForm.format,
      isPrivate: bookForm.isPrivate,
      rating: Number(bookForm.rating) || 0,
      mood: bookForm.mood,
      tropes: bookForm.tropes,
      customLists: bookForm.customLists,
      favoriteQuote: bookForm.favoriteQuote.trim(),
      affiliateUrl: cleanAffiliateUrl,
      affiliateStore: cleanAffiliateStore,
      isArc: isCreatorOrFounder ? bookForm.isArc : false,
      arcDeadline: isCreatorOrFounder ? bookForm.arcDeadline : '',
      arcDeliverable: isCreatorOrFounder ? bookForm.arcDeliverable : '',
      updatedAt: Date.now()
    };

    if (editingBook) {
      setAppState((prev) => ({
        ...prev,
        books: prev.books.map((b) => (b.id === editingBook.id ? { ...b, ...payload } : b))
      }));
      showNotification(lang === 'en' ? 'Book updated!' : 'Livro atualizado!');
    } else {
      const newBook = {
        id: `book-${Date.now()}`,
        userId: currentUser.id,
        ...payload,
        paletteIndex: Math.floor(Math.random() * VINTAGE_PALETTES.length),
        emotionLogs: []
      };
      setAppState((prev) => ({
        ...prev,
        books: [newBook, ...prev.books]
      }));
      showNotification(lang === 'en' ? 'Added to your bookshelf!' : 'Adicionado à tua estante!');
    }

    setShowBookModal(false);
  };

  const openProgressModal = (book) => {
    setProgressBook(book);
    setProgressForm({
      page: book.currentPage || 0,
      note: '',
      emotionId: '',
      isQuote: false,
      affiliateUrl: book.affiliateUrl || '',
      affiliateStore: book.affiliateStore || 'Comprar Livro'
    });
  };

  const handleSaveProgress = (e) => {
    e.preventDefault();
    if (!progressBook || !currentUser) return;

    const newPage = Math.min(
      progressBook.totalPages,
      Math.max(0, Number(progressForm.page) || 0)
    );
    const finished = newPage >= progressBook.totalPages;
    const newStatus = finished ? 'read' : newPage > 0 ? 'reading' : progressBook.status;

    const cleanAffUrl = isCreatorOrFounder
      ? progressForm.affiliateUrl.trim()
      : progressBook.affiliateUrl || '';
    const cleanAffStore = isCreatorOrFounder
      ? progressForm.affiliateStore.trim() || (cleanAffUrl ? 'Comprar Livro' : '')
      : progressBook.affiliateStore || '';

    const newEmotionLog =
      progressForm.emotionId || progressForm.note.trim()
        ? [
            ...(progressBook.emotionLogs || []),
            {
              id: `em-${Date.now()}`,
              page: newPage,
              emotionId: progressForm.emotionId || 'swoon',
              note: progressForm.note.trim()
            }
          ]
        : progressBook.emotionLogs || [];

    const todayStr = new Date().toISOString().slice(0, 10);

    setAppState((prev) => {
      const updatedBooks = prev.books.map((b) =>
        b.id === progressBook.id
          ? {
              ...b,
              currentPage: newPage,
              status: newStatus,
              affiliateUrl: cleanAffUrl,
              affiliateStore: cleanAffStore,
              emotionLogs: newEmotionLog,
              favoriteQuote:
                progressForm.isQuote && progressForm.note.trim()
                  ? progressForm.note.trim()
                  : b.favoriteQuote,
              updatedAt: Date.now()
            }
          : b
      );

      const updatedUsers = prev.users.map((u) => {
        if (u.id !== currentUser.id) return u;
        const daysSet = new Set([...(u.readingDays || []), todayStr]);
        return { ...u, readingDays: Array.from(daysSet) };
      });

      const pct = Math.round((newPage / Math.max(1, progressBook.totalPages)) * 100);
      const emotionObj = EMOTION_REACTIONS.find((em) => em.id === progressForm.emotionId);

      const newPost = !progressBook.isPrivate
        ? [
            {
              id: `post-${Date.now()}`,
              userId: currentUser.id,
              userName: currentUser.name,
              userRole: currentUser.role,
              avatarId: currentUser.avatarId,
              bookTitle: progressBook.title,
              bookAuthor: progressBook.author,
              coverUrl: progressBook.coverUrl,
              paletteIndex: progressBook.paletteIndex,
              actionText: finished
                ? 'terminou de ler este livro! 🎉'
                : `avançou para a página ${newPage} (${pct}%)`,
              note: progressForm.note.trim(),
              emotionEmoji: emotionObj ? emotionObj.emoji : '',
              isQuote: progressForm.isQuote,
              affiliateUrl: cleanAffUrl,
              affiliateStore: cleanAffStore,
              likes: 1,
              comments: [],
              createdAt: 'Agora mesmo'
            },
            ...prev.feedPosts
          ]
        : prev.feedPosts;

      return {
        ...prev,
        books: updatedBooks,
        users: updatedUsers,
        feedPosts: newPost
      };
    });

    setProgressBook(null);
    showNotification(
      finished
        ? 'Parabéns! Livro concluído 🎉'
        : progressBook.isPrivate
        ? 'Progresso privado guardado!'
        : 'Progresso partilhado com o clube!'
    );
  };

  const triggerDnfModal = (book) => {
    setDnfBookModal(book);
    setDnfForm({ stoppedPage: book.currentPage || 0, reason: DNF_REASONS[0][lang] });
  };

  const handleSaveDnf = (e) => {
    e.preventDefault();
    if (!dnfBookModal) return;
    setAppState((prev) => ({
      ...prev,
      books: prev.books.map((b) =>
        b.id === dnfBookModal.id
          ? {
              ...b,
              status: 'dnf',
              dnfInfo: { stoppedPage: Number(dnfForm.stoppedPage) || 0, reason: dnfForm.reason },
              updatedAt: Date.now()
            }
          : b
      )
    }));
    setDnfBookModal(null);
    showNotification('Movido para DNF sem culpa 💜');
  };

  // ==========================================================================
  // GERADOR DE CARTÕES PNG PARA INSTAGRAM / TIKTOK
  // ==========================================================================
  useEffect(() => {
    if (!socialCardModal || !canvasRef.current || !currentUser) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 1080;
    const height = socialCardFormat === 'story' ? 1920 : 1350;
    canvas.width = width;
    canvas.height = height;

    const themes = {
      neon80s: { bg1: '#0E0918', bg2: '#3B0764', accent: '#E879F9', text: '#FAF5FF', sub: '#C4B5FD' },
      cybercyan: { bg1: '#090D16', bg2: '#1E1B4B', accent: '#38BDF8', text: '#F0F9FF', sub: '#BAE6FD' },
      retroamber: { bg1: '#140F0B', bg2: '#2B1F16', accent: '#F59E0B', text: '#FDF8F2', sub: '#D6C7B2' }
    };
    const pal = themes[socialCardTheme] || themes.neon80s;

    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, pal.bg1);
    grad.addColorStop(1, pal.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 8;
    ctx.strokeRect(48, 48, width - 96, height - 96);

    ctx.fillStyle = pal.accent;
    ctx.font = 'bold 34px monospace';
    ctx.fillText('GROOVYREADS • NEON 80s CLUB', 96, 130);

    if (socialCardModal.type === 'wrapped') {
      ctx.fillStyle = pal.text;
      ctx.font = 'bold 74px Georgia, serif';
      ctx.fillText('2026 READING', 96, 260);
      ctx.fillText('WRAPPED', 96, 345);

      ctx.fillStyle = pal.sub;
      ctx.font = '32px monospace';
      ctx.fillText(`${currentUser.name} (${currentUser.handle})`, 96, 420);

      const boxes = [
        { label: 'LIVROS LIDOS', val: `${readBooksCount} / ${currentUser.annualGoal}` },
        { label: 'PÁGINAS LIDAS', val: `${totalPagesRead}` },
        { label: 'STREAK ATIVO', val: `${(currentUser.readingDays || []).length} DIAS` }
      ];

      boxes.forEach((box, idx) => {
        const y = 510 + idx * 230;
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.fillRect(96, y, width - 192, 185);
        ctx.fillStyle = pal.accent;
        ctx.font = 'bold 28px monospace';
        ctx.fillText(box.label, 135, y + 60);
        ctx.fillStyle = pal.text;
        ctx.font = 'bold 68px Georgia, serif';
        ctx.fillText(box.val, 135, y + 140);
      });
    } else if (socialCardModal.book) {
      const b = socialCardModal.book;
      const pct = Math.min(100, Math.round(((b.currentPage || 0) / Math.max(1, b.totalPages)) * 100));

      ctx.fillStyle = pal.text;
      ctx.font = 'bold 66px Georgia, serif';
      ctx.fillText(b.title.slice(0, 26), 96, 280);

      ctx.fillStyle = pal.sub;
      ctx.font = '36px sans-serif';
      ctx.fillText(b.author, 96, 345);

      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.fillRect(96, 430, width - 192, 36);
      ctx.fillStyle = pal.accent;
      ctx.fillRect(96, 430, ((width - 192) * pct) / 100, 36);

      ctx.fillStyle = pal.text;
      ctx.font = 'bold 34px monospace';
      ctx.fillText(`PROGRESSO: ${pct}% (${b.currentPage}/${b.totalPages} PÁG.)`, 96, 525);

      if (b.favoriteQuote) {
        ctx.fillStyle = pal.sub;
        ctx.font = 'italic 34px Georgia, serif';
        ctx.fillText(`"${b.favoriteQuote.slice(0, 58)}..."`, 96, 650);
      }
    }

    ctx.fillStyle = pal.sub;
    ctx.font = '26px monospace';
    ctx.fillText(`groovyreads.pt/${currentUser.handle}`, 96, height - 95);
  }, [socialCardModal, socialCardFormat, socialCardTheme, currentUser, readBooksCount, totalPagesRead]);

  const downloadSocialCardPng = () => {
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = `groovyreads-${socialCardTheme}.png`;
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
    showNotification('Cartão PNG descarregado!');
  };

  const handleSaveProfileSettings = (e) => {
    e.preventDefault();
    if (!currentUser || !profileForm.name.trim()) return;
    const ig = profileForm.isCreator ? formatSocialHandle(profileForm.instagramHandle) : '';
    const tt = profileForm.isCreator ? formatSocialHandle(profileForm.tiktokHandle) : '';
    const yt = profileForm.isCreator ? formatSocialHandle(profileForm.youtubeHandle) : '';
    const updatedHandle =
      ig || tt || yt || currentUser.handle;
    const updatedRole = isFounder
      ? 'founder'
      : profileForm.isCreator
      ? 'creator'
      : 'reader';

    setAppState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUser.id
          ? {
              ...u,
              name: profileForm.name.trim(),
              bio: profileForm.bio.trim(),
              avatarId: profileForm.avatarId,
              role: updatedRole,
              handle: updatedHandle,
              instagramHandle: ig,
              tiktokHandle: tt,
              youtubeHandle: yt
            }
          : u
      )
    }));
    showNotification(
      lang === 'en' ? 'Profile updated!' : 'Perfil atualizado com sucesso! 💜'
    );
  };

  const handleChangeOwnPassword = async (e) => {
    e.preventDefault();
    if (!currentUser) return;
    if (passwordChangeForm.newPassword.trim().length < 3) {
      showNotification(
        lang === 'en'
          ? 'Password must have at least 3 characters.'
          : 'A palavra-passe deve ter pelo menos 3 caracteres.'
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
      try {
        await supabase.auth.updateUserPassword(passwordChangeForm.newPassword.trim());
      } catch (err) {
        // fallback local
      }
    }

    setAppState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUser.id
          ? { ...u, password: passwordChangeForm.newPassword.trim() }
          : u
      )
    }));
    setPasswordChangeForm({ newPassword: '', confirmPassword: '' });
    showNotification(
      lang === 'en'
        ? 'Your password has been updated!'
        : 'A tua palavra-passe foi alterada com sucesso! 🔐'
    );
  };

  // ==========================================================================
  // ECRÃ DE LOGIN / REGISTO / RECUPERAÇÃO DE PALAVRA-PASSE
  // ==========================================================================
  if (!currentUser) {
    return (
      <div
        style={{ backgroundColor: '#0E0918', color: '#FAF5FF', minHeight: '100vh' }}
        className="groovy-neon-root min-h-screen bg-[#0E0918] text-[#FAF5FF] flex flex-col items-center justify-center p-4"
      >
        <style>{NEON_GLOBAL_CSS}</style>
        <div className="w-full max-w-md bg-[#181028] border border-[#3B265E] rounded-3xl p-6 sm:p-8 shadow-[0_0_50px_rgba(168,85,247,0.28)] space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#A855F7] to-[#EC4899] flex items-center justify-center text-white shadow-[0_0_20px_rgba(236,72,153,0.5)]">
                <Disc className="w-6 h-6 animate-spin" style={{ animationDuration: '8s' }} />
              </div>
              <div>
                <h1 className="font-serif text-2xl font-black tracking-tight text-[#FAF5FF]">
                  GroovyReads
                </h1>
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#E879F9]">
                  {t.tagline}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setLang((l) => (l === 'pt' ? 'en' : 'pt'))}
              className="px-2.5 py-1 rounded-lg bg-[#0E0918] border border-[#3B265E] font-mono text-xs font-bold text-[#E879F9]"
            >
              {lang === 'pt' ? 'PT 🇵🇹' : 'EN 🇬🇧'}
            </button>
          </div>

          {authMode !== 'forgot' && authMode !== 'reset' && (
            <div className="flex gap-2 bg-[#0E0918] p-1 rounded-xl border border-[#2D1D49]">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAuthError('');
                }}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${
                  authMode === 'login'
                    ? 'bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white shadow-md'
                    : 'text-[#C4B5FD]'
                }`}
              >
                {lang === 'en' ? 'Club Login' : 'Entrar no Clube'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode('register');
                  setAuthError('');
                }}
                className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${
                  authMode === 'register'
                    ? 'bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white shadow-md'
                    : 'text-[#C4B5FD]'
                }`}
              >
                {lang === 'en' ? 'Create Account' : 'Criar Cartão de Sócio'}
              </button>
            </div>
          )}

          {authError && (
            <div className="p-3 rounded-xl bg-[#EC4899]/15 border border-[#EC4899] text-xs font-semibold text-[#F472B6]">
              {authError}
            </div>
          )}

          {authMode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <input
                type="email"
                required
                placeholder="Email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[#0E0918] border border-[#3B265E] text-sm text-[#FAF5FF] placeholder-[#A78BFA] focus:outline-none focus:border-[#E879F9]"
              />
              <div className="space-y-1.5">
                <input
                  type="password"
                  required
                  placeholder={lang === 'en' ? 'Password' : 'Palavra-passe'}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[#0E0918] border border-[#3B265E] text-sm text-[#FAF5FF] placeholder-[#A78BFA] focus:outline-none focus:border-[#E879F9]"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setForgotEmail(loginEmail);
                      setForgotFeedback('');
                      setAuthError('');
                      setAuthMode('forgot');
                    }}
                    className="text-xs font-semibold text-[#38BDF8] hover:text-[#E879F9] underline"
                  >
                    {lang === 'en' ? 'Forgot password?' : 'Esqueci-me da palavra-passe'}
                  </button>
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-[#A855F7] to-[#EC4899] hover:opacity-95 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-[0_0_20px_rgba(236,72,153,0.4)]"
              >
                {lang === 'en' ? 'Enter Club' : 'Entrar'}
              </button>
            </form>
          )}

          {authMode === 'forgot' && (
            <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
              <div className="space-y-1">
                <h2 className="font-serif text-lg font-black text-[#FAF5FF]">
                  {lang === 'en' ? 'Reset Your Password' : 'Recuperar Palavra-passe'}
                </h2>
                <p className="text-xs text-[#C4B5FD]">
                  {lang === 'en'
                    ? 'Enter your email and we will send you a link to set a new password.'
                    : 'Introduz o teu email e enviamos-te um link para definires uma nova palavra-passe.'}
                </p>
              </div>

              <input
                type="email"
                required
                placeholder="Email"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[#0E0918] border border-[#3B265E] text-sm text-[#FAF5FF] placeholder-[#A78BFA] focus:outline-none focus:border-[#E879F9]"
              />

              {forgotFeedback && (
                <div className="p-3 rounded-xl bg-[#38BDF8]/15 border border-[#38BDF8] text-xs text-[#FAF5FF] space-y-2">
                  <p>{forgotFeedback}</p>
                  <button
                    type="button"
                    onClick={() => setAuthMode('reset')}
                    className="text-[11px] font-bold text-[#38BDF8] underline"
                  >
                    {lang === 'en'
                      ? 'Set new password now →'
                      : 'Definir nova palavra-passe agora →'}
                  </button>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs uppercase tracking-wider rounded-xl"
              >
                {lang === 'en' ? 'Send Recovery Link' : 'Enviar Link de Recuperação'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setAuthError('');
                }}
                className="w-full py-2 text-xs text-[#C4B5FD] hover:text-[#FAF5FF] underline"
              >
                {lang === 'en' ? '← Back to Login' : '← Voltar ao Login'}
              </button>
            </form>
          )}

          {authMode === 'reset' && (
            <form onSubmit={handleCompletePasswordReset} className="space-y-4">
              <div className="space-y-1">
                <h2 className="font-serif text-lg font-black text-[#FAF5FF]">
                  {lang === 'en' ? 'Choose New Password' : 'Definir Nova Palavra-passe'}
                </h2>
                <p className="text-xs text-[#C4B5FD]">
                  {lang === 'en'
                    ? 'Enter and confirm your new password below.'
                    : 'Escreve e confirma a tua nova palavra-passe abaixo.'}
                </p>
              </div>

              <input
                type="password"
                required
                placeholder={lang === 'en' ? 'New Password' : 'Nova Palavra-passe'}
                value={resetNewPassword}
                onChange={(e) => setResetNewPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[#0E0918] border border-[#3B265E] text-sm text-[#FAF5FF] placeholder-[#A78BFA]"
              />
              <input
                type="password"
                required
                placeholder={lang === 'en' ? 'Confirm New Password' : 'Confirmar Nova Palavra-passe'}
                value={resetConfirmPassword}
                onChange={(e) => setResetConfirmPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[#0E0918] border border-[#3B265E] text-sm text-[#FAF5FF] placeholder-[#A78BFA]"
              />

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs uppercase tracking-wider rounded-xl"
              >
                {lang === 'en' ? 'Save New Password' : 'Guardar Nova Palavra-passe'}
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
                className="w-full px-4 py-2.5 rounded-xl bg-[#0E0918] border border-[#3B265E] text-sm text-[#FAF5FF] placeholder-[#A78BFA] focus:outline-none focus:border-[#E879F9]"
              />
              <input
                type="email"
                required
                placeholder="Email"
                value={registerForm.email}
                onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-[#0E0918] border border-[#3B265E] text-sm text-[#FAF5FF] placeholder-[#A78BFA] focus:outline-none focus:border-[#E879F9]"
              />
              <input
                type="password"
                required
                placeholder={lang === 'en' ? 'Create Password' : 'Cria uma Palavra-passe'}
                value={registerForm.password}
                onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-[#0E0918] border border-[#3B265E] text-sm text-[#FAF5FF] placeholder-[#A78BFA] focus:outline-none focus:border-[#E879F9]"
              />

              <div className="bg-[#0E0918] border border-[#2D1D49] rounded-2xl p-3.5 space-y-2.5">
                <label className="block text-xs font-bold text-[#FAF5FF]">
                  {lang === 'en'
                    ? 'Are you a book content creator? (Bookstagram / BookTok / BookTube)'
                    : 'És criador(a) de conteúdo literário?'}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRegisterForm({ ...registerForm, isCreator: false })}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                      !registerForm.isCreator
                        ? 'bg-[#E879F9] text-[#0E0918] border-[#E879F9]'
                        : 'bg-[#181028] text-[#C4B5FD] border-[#2D1D49]'
                    }`}
                  >
                    {lang === 'en' ? 'No (Reader)' : 'Não (Leitor/a)'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setRegisterForm({ ...registerForm, isCreator: true })}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                      registerForm.isCreator
                        ? 'bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white border-[#EC4899]'
                        : 'bg-[#181028] text-[#C4B5FD] border-[#2D1D49]'
                    }`}
                  >
                    {lang === 'en' ? 'Yes (Creator)' : 'Sim (Criador/a)'}
                  </button>
                </div>

                {registerForm.isCreator && (
                  <div className="pt-2 border-t border-[#26183E] space-y-2">
                    <p className="font-mono text-[10px] uppercase text-[#E879F9]">
                      {lang === 'en'
                        ? 'Add your @ handles (Instagram, TikTok or YouTube):'
                        : 'Adiciona os teus @ (Instagram, TikTok ou YouTube):'}
                    </p>
                    <input
                      type="text"
                      placeholder="📸 Instagram (@teu_user)"
                      value={registerForm.instagramHandle}
                      onChange={(e) =>
                        setRegisterForm({ ...registerForm, instagramHandle: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#181028] border border-[#3B265E] text-xs text-[#FAF5FF] placeholder-[#A78BFA]"
                    />
                    <input
                      type="text"
                      placeholder="🎵 TikTok (@teu_user)"
                      value={registerForm.tiktokHandle}
                      onChange={(e) =>
                        setRegisterForm({ ...registerForm, tiktokHandle: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#181028] border border-[#3B265E] text-xs text-[#FAF5FF] placeholder-[#A78BFA]"
                    />
                    <input
                      type="text"
                      placeholder="▶️ YouTube (@teu_canal)"
                      value={registerForm.youtubeHandle}
                      onChange={(e) =>
                        setRegisterForm({ ...registerForm, youtubeHandle: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-[#181028] border border-[#3B265E] text-xs text-[#FAF5FF] placeholder-[#A78BFA]"
                    />
                  </div>
                )}
              </div>

              <label className="flex items-center gap-2 text-xs text-[#C4B5FD] cursor-pointer">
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
                    ? 'Join the GroovyReads weekly book newsletter'
                    : 'Subscrever a newsletter literária semanal da GroovyReads'}
                </span>
              </label>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-[#A855F7] to-[#EC4899] hover:opacity-95 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-[0_0_20px_rgba(236,72,153,0.4)]"
              >
                {lang === 'en' ? 'Join GroovyReads' : 'Criar Conta'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  const userAvatar = AVATARS.find((a) => a.id === currentUser.avatarId) || AVATARS[0];
  const goalPercent = Math.min(
    100,
    Math.round((readBooksCount / Math.max(1, currentUser.annualGoal || 1)) * 100)
  );
  const timerBook = userBooks.find((b) => b.id === timerBookId) || userBooks[0];
  const formatTimer = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div
      style={{ backgroundColor: '#0E0918', color: '#FAF5FF', minHeight: '100vh' }}
      className="groovy-neon-root min-h-screen bg-[#0E0918] text-[#FAF5FF] pb-20 selection:bg-[#EC4899] selection:text-white"
    >
      <style>{NEON_GLOBAL_CSS}</style>

      {/* NOTIFICAÇÃO FLUTUANTE */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#181028] border border-[#E879F9] text-[#FAF5FF] px-4 py-3 rounded-2xl shadow-[0_0_25px_rgba(232,121,249,0.4)] flex items-center gap-2 text-xs font-bold">
          <Sparkles className="w-4 h-4 text-[#E879F9]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* CABEÇALHO PRINCIPAL */}
      <header className="sticky top-0 z-30 bg-[#0E0918]/95 backdrop-blur-md border-b border-[#2D1D49]">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#A855F7] to-[#EC4899] flex items-center justify-center text-white shadow-[0_0_18px_rgba(168,85,247,0.5)]">
              <Disc className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-serif text-xl sm:text-2xl font-black tracking-tight text-[#FAF5FF]">
                  GroovyReads
                </h1>
                <span className="px-2 py-0.5 rounded-full bg-[#24163D] border border-[#E879F9]/50 font-mono text-[10px] text-[#E879F9]">
                  NEON 80s
                </span>
              </div>
              <p className="hidden sm:block font-mono text-[10px] text-[#A78BFA]">{t.tagline}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowInstallMobileModal(true)}
              className="px-2.5 py-1.5 rounded-xl bg-[#181028] hover:bg-[#24163D] border border-[#E879F9]/50 text-xs font-bold text-[#E879F9] flex items-center gap-1"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.installAppBtn}</span>
            </button>

            <button
              type="button"
              onClick={handleCopyInviteLink}
              className="px-2.5 py-1.5 rounded-xl bg-[#181028] hover:bg-[#24163D] border border-[#3B265E] text-xs font-bold text-[#38BDF8] flex items-center gap-1"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.inviteFriends}</span>
            </button>

            <button
              type="button"
              onClick={() => setLang((l) => (l === 'pt' ? 'en' : 'pt'))}
              className="px-2.5 py-1.5 rounded-xl bg-[#181028] hover:bg-[#24163D] border border-[#3B265E] font-mono text-xs font-bold text-[#E879F9]"
            >
              {lang === 'pt' ? 'PT 🇵🇹' : 'EN 🇬🇧'}
            </button>

            <button
              type="button"
              onClick={openNewBookModal}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs uppercase tracking-wider flex items-center gap-1.5 shadow-[0_0_18px_rgba(236,72,153,0.4)]"
            >
              <Plus className="w-4 h-4" />
              <span>{t.newBook}</span>
            </button>

            <button
              type="button"
              onClick={async () => {
                if (supabase) {
                  await supabase.auth.signOut();
                }
                setCurrentUserId(null);
              }}
              title={t.logout}
              className="p-2 rounded-xl bg-[#181028] hover:bg-[#24163D] border border-[#3B265E] text-[#C4B5FD]"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* BARRA DE NAVEGAÇÃO SIMPLIFICADA */}
        <nav className="max-w-6xl mx-auto px-4 pb-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {[
            { id: 'shelf', label: t.myShelf, icon: BookOpen },
            { id: 'community', label: t.clubCommunity, icon: Users },
            { id: 'bookshop', label: t.bookshop, icon: ShoppingBag },
            { id: 'profile', label: t.myProfile, icon: Sparkles },
            ...(isFounder
              ? [{ id: 'admin', label: t.newsletterAdmin, icon: Mail }]
              : [])
          ].map((navItem) => {
            const Icon = navItem.icon;
            const active = activeTab === navItem.id;
            return (
              <button
                key={navItem.id}
                type="button"
                onClick={() => setActiveTab(navItem.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition-all ${
                  active
                    ? 'bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white shadow-[0_0_15px_rgba(168,85,247,0.45)]'
                    : 'bg-[#181028] text-[#C4B5FD] hover:bg-[#24163D] border border-[#2D1D49]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{navItem.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-6 space-y-6">
        {/* CARTÃO DE PERFIL & OBJETIVO ANUAL */}
        <section className="bg-[#181028] border border-[#2D1D49] rounded-3xl p-5 sm:p-6 shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div
                className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${userAvatar.bg} flex items-center justify-center text-3xl shadow-[0_0_20px_rgba(168,85,247,0.4)] shrink-0`}
              >
                {userAvatar.emoji}
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-serif text-xl sm:text-2xl font-black text-[#FAF5FF]">
                    {currentUser.name}
                  </h2>
                  <span className="font-mono text-xs text-[#E879F9]">{currentUser.handle}</span>
                  {currentUser.role === 'founder' && (
                    <span className="px-2 py-0.5 rounded-full bg-[#E879F9]/20 border border-[#E879F9] text-[#E879F9] font-mono text-[10px] font-bold">
                      👑 Fundadora
                    </span>
                  )}
                  {currentUser.role === 'creator' && (
                    <span className="px-2 py-0.5 rounded-full bg-[#38BDF8]/20 border border-[#38BDF8] text-[#38BDF8] font-mono text-[10px] font-bold">
                      🎙️ Criador(a)
                    </span>
                  )}
                </div>
                {(currentUser.instagramHandle ||
                  currentUser.tiktokHandle ||
                  currentUser.youtubeHandle) && (
                  <div className="flex flex-wrap items-center gap-2 pt-0.5 font-mono text-[11px] text-[#E879F9]">
                    {currentUser.instagramHandle && (
                      <span className="px-2 py-0.5 rounded-md bg-[#0E0918] border border-[#2D1D49]">
                        📸 IG: {currentUser.instagramHandle}
                      </span>
                    )}
                    {currentUser.tiktokHandle && (
                      <span className="px-2 py-0.5 rounded-md bg-[#0E0918] border border-[#2D1D49]">
                        🎵 TikTok: {currentUser.tiktokHandle}
                      </span>
                    )}
                    {currentUser.youtubeHandle && (
                      <span className="px-2 py-0.5 rounded-md bg-[#0E0918] border border-[#2D1D49]">
                        ▶️ YT: {currentUser.youtubeHandle}
                      </span>
                    )}
                  </div>
                )}
                <p className="text-xs text-[#C4B5FD] max-w-xl">{currentUser.bio}</p>

                <div className="flex flex-wrap items-center gap-3 pt-2 font-mono text-[11px] text-[#A78BFA]">
                  <span>
                    📚 <strong className="text-[#FAF5FF]">{readBooksCount}</strong> {t.booksRead}
                  </span>
                  <span>
                    📄 <strong className="text-[#FAF5FF]">{totalPagesRead}</strong> {t.pagesRead}
                  </span>
                  <span>
                    🔥 <strong className="text-[#EC4899]">{(currentUser.readingDays || []).length}</strong>{' '}
                    {t.days}
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('profile')}
                    className="text-[#E879F9] hover:underline flex items-center gap-1 font-bold"
                  >
                    <Edit3 className="w-3 h-3" />{' '}
                    {lang === 'en' ? 'Edit Profile & Password' : 'Editar Perfil & Palavra-passe'}
                  </button>
                </div>
              </div>
            </div>

            {/* FICHA DO OBJETIVO ANUAL */}
            <div className="bg-[#0E0918] border border-[#C084FC]/35 rounded-2xl p-4 min-w-[250px] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase font-bold text-[#E879F9]">
                  {t.annualGoal} 2026
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setGoalInput(currentUser.annualGoal || 25);
                    setShowGoalModal(true);
                  }}
                  className="font-mono text-[10px] text-[#A78BFA] hover:text-[#FAF5FF] underline"
                >
                  {t.editGoal}
                </button>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="font-serif text-2xl font-black text-[#FAF5FF]">
                  {readBooksCount}{' '}
                  <span className="text-sm font-normal text-[#A78BFA]">
                    / {currentUser.annualGoal}
                  </span>
                </span>
                <span className="font-mono text-sm font-bold text-[#EC4899]">{goalPercent}%</span>
              </div>
              <div className="w-full h-2.5 bg-[#24163D] rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#A855F7] via-[#EC4899] to-[#38BDF8] rounded-full transition-all duration-500"
                  style={{ width: `${goalPercent}%` }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* ====================================================================
            TAB 1: A MINHA ESTANTE + ESTATÍSTICAS & STREAK INTEGRADOS
           ==================================================================== */}
        {activeTab === 'shelf' && (
          <div className="space-y-6">
            {/* MODO VINIL NEON + FILTRO POR MOOD */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Temporizador Vinil */}
              <div className="bg-[#181028] border border-[#2D1D49] rounded-2xl p-4 flex flex-col justify-between gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Disc
                      className={`w-5 h-5 text-[#EC4899] ${timerRunning ? 'animate-spin' : ''}`}
                    />
                    <span className="font-mono text-xs font-bold text-[#E879F9]">
                      {t.vinylTimerTitle}
                    </span>
                  </div>
                  <span className="font-mono text-lg font-black text-[#FAF5FF]">
                    {formatTimer(timerSeconds)}
                  </span>
                </div>

                <select
                  value={timerBook?.id || ''}
                  onChange={(e) => setTimerBookId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs text-[#FAF5FF]"
                >
                  {userBooks.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.title} ({b.currentPage}/{b.totalPages})
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setTimerRunning((r) => !r)}
                    className="flex-1 py-2 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs uppercase flex items-center justify-center gap-1"
                  >
                    {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    {timerRunning ? t.pauseSession : t.startSession}
                  </button>
                  {timerSeconds > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setTimerRunning(false);
                        setTimerSeconds(0);
                        if (timerBook) openProgressModal(timerBook);
                      }}
                      className="px-3 py-2 rounded-xl bg-[#0E0918] border border-[#38BDF8] text-[#38BDF8] text-xs font-bold"
                    >
                      {t.finishSession}
                    </button>
                  )}
                </div>
              </div>

              {/* Filtro por Mood */}
              <div className="lg:col-span-2 bg-[#181028] border border-[#2D1D49] rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-serif text-base font-bold text-[#FAF5FF]">
                    {t.moodFilterTitle}
                  </span>
                  {selectedMoodFilter && (
                    <button
                      type="button"
                      onClick={() => setSelectedMoodFilter('')}
                      className="font-mono text-[10px] text-[#EC4899] underline"
                    >
                      {t.clearFilter}
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {MOODS.map((m) => {
                    const isSel = selectedMoodFilter === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSelectedMoodFilter(isSel ? '' : m.id)}
                        className={`p-2.5 rounded-xl border text-left transition-all ${
                          isSel
                            ? 'bg-[#A855F7]/25 border-[#E879F9] text-[#FAF5FF] shadow-[0_0_12px_rgba(232,121,249,0.25)]'
                            : 'bg-[#0E0918] border-[#2D1D49] text-[#C4B5FD] hover:border-[#3B265E]'
                        }`}
                      >
                        <div className="text-lg">{m.emoji}</div>
                        <div className="text-[11px] font-bold leading-tight mt-1">
                          {m.label[lang]}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* BARRA DE ESTANTES & LISTAS TEMÁTICAS + TBR JAR */}
            <div className="bg-[#181028] border border-[#2D1D49] rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { id: 'all', label: `${t.allBooks} (${userBooks.length})` },
                    {
                      id: 'reading',
                      label: `${t.reading} (${userBooks.filter((b) => b.status === 'reading').length})`
                    },
                    {
                      id: 'read',
                      label: `${t.read} (${userBooks.filter((b) => b.status === 'read').length})`
                    },
                    {
                      id: 'tbr',
                      label: `${t.tbr} (${userBooks.filter((b) => b.status === 'tbr').length})`
                    },
                    {
                      id: 'dnf',
                      label: `${t.dnf} (${userBooks.filter((b) => b.status === 'dnf').length})`
                    }
                  ].map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setShelfFilter(st.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                        shelfFilter === st.id
                          ? 'bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white'
                          : 'bg-[#0E0918] text-[#C4B5FD] border border-[#2D1D49]'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}

                  <button
                    type="button"
                    onClick={() => {
                      setTbrJarPickedBook(null);
                      setShowTbrJarModal(true);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-[#38BDF8]/15 hover:bg-[#38BDF8]/25 border border-[#38BDF8]/50 text-[#38BDF8] text-xs font-black flex items-center gap-1"
                  >
                    <Dices className="w-3.5 h-3.5" />
                    <span>{t.tbrJarBtn}</span>
                  </button>
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="w-3.5 h-3.5 text-[#A78BFA] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchShelfQuery}
                    onChange={(e) => setSearchShelfQuery(e.target.value)}
                    placeholder={
                      lang === 'en' ? 'Filter title, author, trope...' : 'Filtrar título, autor, trope...'
                    }
                    className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs text-[#FAF5FF]"
                  />
                </div>
              </div>

              {/* Listas Temáticas */}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#26183E]">
                <span className="font-mono text-[10px] uppercase text-[#A78BFA]">
                  {t.customLists}:
                </span>
                {(currentUser.customLists || []).map((listName) => {
                  const active = selectedCustomList === listName;
                  return (
                    <button
                      key={listName}
                      type="button"
                      onClick={() => setSelectedCustomList(active ? '' : listName)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                        active
                          ? 'bg-[#E879F9] text-[#0E0918]'
                          : 'bg-[#0E0918] text-[#E879F9] border border-[#E879F9]/30'
                      }`}
                    >
                      🏷️ {listName}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    setNewListName('');
                    setShowNewListModal(true);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-[#24163D] hover:bg-[#3B265E] text-[11px] font-bold text-[#FAF5FF]"
                >
                  {t.newList}
                </button>
              </div>
            </div>

            {/* GRELHA DE LIVROS */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredBooks.map((book) => {
                const pct = Math.min(
                  100,
                  Math.round(((book.currentPage || 0) / Math.max(1, book.totalPages || 1)) * 100)
                );
                const moodObj = MOODS.find((m) => m.id === book.mood);

                return (
                  <article
                    key={book.id}
                    className="bg-[#181028] border border-[#2D1D49] hover:border-[#E879F9]/50 rounded-2xl p-4 flex gap-4 transition-all shadow-lg"
                  >
                    <RetroBookCover
                      title={book.title}
                      author={book.author}
                      coverUrl={book.coverUrl}
                      paletteIndex={book.paletteIndex}
                      size="md"
                      onEditCover={() => openCoverPicker(book)}
                    />

                    <div className="flex-1 min-w-0 flex flex-col justify-between space-y-2.5">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="font-serif text-base font-black text-[#FAF5FF] truncate">
                              {book.title}
                            </h3>
                            <p className="text-xs text-[#A78BFA] truncate">{book.author}</p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {book.isPrivate && (
                              <span
                                title={t.privateBadge}
                                className="p-1 rounded-lg bg-[#0E0918] text-[#A78BFA]"
                              >
                                <Lock className="w-3 h-3" />
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => openEditBook(book)}
                              className="p-1.5 rounded-lg bg-[#0E0918] hover:bg-[#24163D] text-[#C4B5FD]"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Tropes & Mood */}
                        <div className="flex flex-wrap items-center gap-1 mt-2">
                          {moodObj && (
                            <span className="px-2 py-0.5 rounded-md bg-[#0E0918] text-[10px] text-[#38BDF8]">
                              {moodObj.emoji} {moodObj.label[lang]}
                            </span>
                          )}
                          {(book.tropes || []).slice(0, 2).map((tr) => (
                            <span
                              key={tr}
                              className="px-2 py-0.5 rounded-md bg-[#24163D] text-[10px] text-[#F472B6]"
                            >
                              #{tr}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Barra de progresso ou DNF */}
                      {book.status === 'dnf' ? (
                        <div className="bg-[#0E0918] border border-[#EC4899]/35 rounded-xl p-2 text-[11px] text-[#F472B6]">
                          <strong>DNF (pág. {book.dnfInfo?.stoppedPage || book.currentPage}):</strong>{' '}
                          {book.dnfInfo?.reason || DNF_REASONS[0][lang]}
                        </div>
                      ) : (
                        <div className="space-y-1">
                          <div className="flex items-center justify-between font-mono text-[10px] text-[#C4B5FD]">
                            <span>
                              {book.currentPage} / {book.totalPages} pág.
                            </span>
                            <span className="text-[#E879F9] font-bold">{pct}%</span>
                          </div>
                          <div className="w-full h-2 bg-[#0E0918] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-[#A855F7] via-[#EC4899] to-[#38BDF8]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      )}

                      {/* Ações do livro */}
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => openProgressModal(book)}
                          className="px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-[10px] uppercase"
                        >
                          {t.logProgress}
                        </button>
                        <button
                          type="button"
                          onClick={() => setSocialCardModal({ type: 'book', book })}
                          className="px-2.5 py-1.5 rounded-lg bg-[#0E0918] hover:bg-[#24163D] border border-[#2D1D49] text-[10px] font-bold text-[#E879F9] flex items-center gap-1"
                        >
                          <Share2 className="w-3 h-3" /> {t.shareCard}
                        </button>
                        {book.status !== 'dnf' && (
                          <button
                            type="button"
                            onClick={() => triggerDnfModal(book)}
                            className="px-2 py-1.5 rounded-lg bg-[#0E0918] hover:bg-[#24163D] text-[10px] text-[#A78BFA]"
                          >
                            DNF
                          </button>
                        )}
                        {book.affiliateUrl && (
                          <a
                            href={book.affiliateUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="ml-auto px-2.5 py-1.5 rounded-lg bg-[#38BDF8]/15 border border-[#38BDF8]/50 text-[#38BDF8] text-[10px] font-bold flex items-center gap-1"
                          >
                            <ExternalLink className="w-3 h-3" />
                            {book.affiliateStore || t.buyBook}
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* SECÇÃO INTEGRADA: ESTATÍSTICAS & STREAK */}
            <section className="bg-[#181028] border border-[#2D1D49] rounded-3xl p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="font-mono text-[10px] uppercase text-[#38BDF8] font-bold">
                    {t.statsStreak}
                  </span>
                  <h2 className="font-serif text-xl sm:text-2xl font-black text-[#FAF5FF]">
                    {t.statsTitle}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSocialCardModal({ type: 'wrapped' })}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs uppercase flex items-center gap-1.5"
                >
                  <Download className="w-4 h-4" />
                  {t.exportWrapped}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Equalizador Mensal */}
                <div className="bg-[#0E0918] border border-[#2D1D49] rounded-2xl p-4 space-y-4">
                  <h3 className="font-mono text-xs uppercase font-bold text-[#E879F9]">
                    {t.monthlyBooks}
                  </h3>
                  <div className="flex items-end justify-between gap-2 h-40 pt-4">
                    {[2, 3, 1, 4, 2, 3, 5, 2, 3, 4, 2, readBooksCount].map((val, idx) => (
                      <div key={idx} className="flex-1 flex flex-col items-center gap-1.5">
                        <div
                          className="w-full rounded-t-md bg-gradient-to-t from-[#A855F7] via-[#EC4899] to-[#38BDF8] transition-all"
                          style={{ height: `${Math.min(100, val * 18)}%` }}
                        />
                        <span className="font-mono text-[9px] text-[#A78BFA]">M{idx + 1}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Calendário de Streak */}
                <div className="bg-[#0E0918] border border-[#2D1D49] rounded-2xl p-4 space-y-4">
                  <h3 className="font-mono text-xs uppercase font-bold text-[#38BDF8]">
                    {t.habitCalendar}
                  </h3>
                  <div className="grid grid-cols-7 gap-2">
                    {Array.from({ length: 28 }, (_, i) => {
                      const active = i % 2 === 0 || i > 22;
                      return (
                        <div
                          key={i}
                          className={`h-8 rounded-lg flex items-center justify-center font-mono text-[10px] font-bold ${
                            active
                              ? 'bg-gradient-to-br from-[#A855F7] to-[#EC4899] text-white'
                              : 'bg-[#181028] text-[#A78BFA] border border-[#26183E]'
                          }`}
                        >
                          {i + 1}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ====================================================================
            TAB 2: CLUBE & BUDDY READS (BUDDY READS + FEED DA COMUNIDADE JUNTOS)
           ==================================================================== */}
        {activeTab === 'community' && (
          <div className="space-y-8">
            {/* Bloco 1: Buddy Reads com Escudo Anti-Spoiler */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl sm:text-2xl font-black text-[#FAF5FF]">
                  📖 {t.buddyReads}
                </h2>
                <span className="font-mono text-[11px] text-[#E879F9]">
                  Leitura Conjunta com Escudo Anti-Spoiler
                </span>
              </div>

              {appState.buddyReads.map((br) => (
                <div
                  key={br.id}
                  className="bg-[#181028] border border-[#2D1D49] rounded-3xl p-6 space-y-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <RetroBookCover
                        title={br.bookTitle}
                        author={br.bookAuthor}
                        coverUrl={br.coverUrl}
                        size="sm"
                      />
                      <div>
                        <span className="font-mono text-[10px] uppercase text-[#EC4899] font-bold">
                          Buddy Read Oficial • Host: {br.hostName}
                        </span>
                        <h3 className="font-serif text-xl font-black text-[#FAF5FF]">
                          {br.bookTitle}
                        </h3>
                        <p className="text-xs text-[#A78BFA]">{br.bookAuthor}</p>
                      </div>
                    </div>

                    {br.affiliateUrl && (
                      <a
                        href={br.affiliateUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs uppercase flex items-center gap-1.5"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        {br.affiliateStore}
                      </a>
                    )}
                  </div>

                  {/* Escudo Anti-Spoiler */}
                  <div className="bg-[#0E0918] border border-[#E879F9]/35 rounded-2xl p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-[#E879F9]">
                        🛡️ Escudo Anti-Spoiler — Estou na página: {buddySpoilerLimit}
                      </span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="400"
                      value={buddySpoilerLimit}
                      onChange={(e) => setBuddySpoilerLimit(Number(e.target.value))}
                      className="w-full accent-[#EC4899]"
                    />
                  </div>

                  {/* Comentários */}
                  <div className="space-y-3">
                    {br.comments.map((c) => {
                      const isSpoiler = c.page > buddySpoilerLimit && !revealedSpoilers[c.id];
                      return (
                        <div
                          key={c.id}
                          className="bg-[#0E0918] border border-[#2D1D49] rounded-2xl p-3.5 space-y-1.5"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-[#FAF5FF]">{c.userName}</span>
                            <span className="font-mono text-[10px] text-[#EC4899]">
                              Pág. {c.page} • {c.createdAt}
                            </span>
                          </div>
                          {isSpoiler ? (
                            <div className="flex items-center justify-between bg-[#181028] p-2.5 rounded-xl">
                              <span className="font-mono text-[11px] text-[#A78BFA]">
                                🔒 Comentário bloqueado (acima da pág. {buddySpoilerLimit})
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  setRevealedSpoilers((prev) => ({ ...prev, [c.id]: true }))
                                }
                                className="text-[11px] font-bold text-[#E879F9] underline"
                              >
                                Espreitar
                              </button>
                            </div>
                          ) : (
                            <p className="text-xs text-[#C4B5FD]">{c.text}</p>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!buddyCommentInput.text.trim()) return;
                      const newC = {
                        id: `brc-${Date.now()}`,
                        userName: currentUser.name,
                        page: Number(buddyCommentInput.page) || 1,
                        text: buddyCommentInput.text.trim(),
                        createdAt: 'Agora'
                      };
                      setAppState((prev) => ({
                        ...prev,
                        buddyReads: prev.buddyReads.map((item) =>
                          item.id === br.id
                            ? { ...item, comments: [...item.comments, newC] }
                            : item
                        )
                      }));
                      setBuddyCommentInput({ ...buddyCommentInput, text: '' });
                    }}
                    className="flex flex-col sm:flex-row gap-2"
                  >
                    <input
                      type="number"
                      min="1"
                      value={buddyCommentInput.page}
                      onChange={(e) =>
                        setBuddyCommentInput({ ...buddyCommentInput, page: e.target.value })
                      }
                      className="w-24 px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] font-mono text-xs"
                      placeholder="Pág."
                    />
                    <input
                      type="text"
                      value={buddyCommentInput.text}
                      onChange={(e) =>
                        setBuddyCommentInput({ ...buddyCommentInput, text: e.target.value })
                      }
                      placeholder="Comenta sem medo de dar spoilers..."
                      className="flex-1 px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs uppercase"
                    >
                      Enviar
                    </button>
                  </form>
                </div>
              ))}
            </section>

            {/* Bloco 2: Feed de Atividade do Clube */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl sm:text-2xl font-black text-[#FAF5FF]">
                  🔥 {t.clubFeed}
                </h2>
                <span className="font-mono text-[11px] text-[#38BDF8]">
                  Atualizações e notas dos membros
                </span>
              </div>

              {appState.feedPosts.map((post) => {
                const postComments = post.comments || [];
                const draftText = feedCommentDrafts[post.id] || '';
                return (
                  <article
                    key={post.id}
                    className="bg-[#181028] border border-[#2D1D49] rounded-2xl p-4 flex gap-4"
                  >
                    <RetroBookCover
                      title={post.bookTitle}
                      author={post.bookAuthor}
                      coverUrl={post.coverUrl}
                      paletteIndex={post.paletteIndex}
                      size="sm"
                    />
                    <div className="flex-1 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs text-[#C4B5FD]">
                          <strong className="text-[#FAF5FF]">{post.userName}</strong>{' '}
                          {post.actionText} em{' '}
                          <strong className="text-[#E879F9]">{post.bookTitle}</strong>
                        </p>
                        <span className="font-mono text-[10px] text-[#A78BFA]">
                          {post.createdAt}
                        </span>
                      </div>

                      {post.note && (
                        <p
                          className={`text-xs p-3 rounded-xl bg-[#0E0918] border border-[#26183E] ${
                            post.isQuote ? 'italic font-serif text-[#E879F9]' : 'text-[#FAF5FF]'
                          }`}
                        >
                          {post.emotionEmoji && <span className="mr-1.5">{post.emotionEmoji}</span>}
                          {post.isQuote ? `"${post.note}"` : post.note}
                        </p>
                      )}

                      <div className="flex items-center justify-between pt-1">
                        <div className="flex items-center gap-4">
                          <button
                            type="button"
                            onClick={() =>
                              setAppState((prev) => ({
                                ...prev,
                                feedPosts: prev.feedPosts.map((p) =>
                                  p.id === post.id ? { ...p, likes: p.likes + 1 } : p
                                )
                              }))
                            }
                            className="flex items-center gap-1 text-xs text-[#EC4899] font-bold"
                          >
                            <Heart className="w-3.5 h-3.5 fill-current" /> {post.likes}
                          </button>
                          <span className="flex items-center gap-1 text-xs text-[#A78BFA]">
                            <MessageCircle className="w-3.5 h-3.5" /> {postComments.length}
                          </span>
                        </div>

                        {post.affiliateUrl && (
                          <a
                            href={post.affiliateUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1 rounded-lg bg-[#38BDF8]/15 border border-[#38BDF8]/40 text-[#38BDF8] text-[11px] font-bold flex items-center gap-1"
                          >
                            <ExternalLink className="w-3 h-3" />
                            {post.affiliateStore || t.buyBook}
                          </a>
                        )}
                      </div>

                      {postComments.length > 0 && (
                        <div className="space-y-1.5 pt-1">
                          {postComments.map((cm) => (
                            <div
                              key={cm.id}
                              className="px-3 py-1.5 rounded-xl bg-[#0E0918]/80 text-[11px] text-[#C4B5FD]"
                            >
                              <strong className="text-[#E879F9]">{cm.userName}:</strong> {cm.text}
                            </div>
                          ))}
                        </div>
                      )}

                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!draftText.trim()) return;
                          const newReply = {
                            id: `fc-${Date.now()}`,
                            userName: currentUser.name,
                            text: draftText.trim()
                          };
                          setAppState((prev) => ({
                            ...prev,
                            feedPosts: prev.feedPosts.map((p) =>
                              p.id === post.id
                                ? { ...p, comments: [...(p.comments || []), newReply] }
                                : p
                            )
                          }));
                          setFeedCommentDrafts((prev) => ({ ...prev, [post.id]: '' }));
                        }}
                        className="flex gap-2 pt-1"
                      >
                        <input
                          type="text"
                          value={draftText}
                          onChange={(e) =>
                            setFeedCommentDrafts((prev) => ({
                              ...prev,
                              [post.id]: e.target.value
                            }))
                          }
                          placeholder={
                            lang === 'en' ? 'Reply to this update...' : 'Comentar esta leitura...'
                          }
                          className="flex-1 px-3 py-1.5 rounded-xl bg-[#0E0918] border border-[#2D1D49] text-[11px] text-[#FAF5FF]"
                        />
                        <button
                          type="submit"
                          className="px-3 py-1.5 rounded-xl bg-[#24163D] hover:bg-[#3B265E] text-[#E879F9] text-xs font-bold"
                        >
                          <Send className="w-3 h-3" />
                        </button>
                      </form>
                    </div>
                  </article>
                );
              })}
            </section>
          </div>
        )}

        {/* ====================================================================
            TAB 3: LIVRARIA & LINKS DE AFILIADA
           ==================================================================== */}
        {activeTab === 'bookshop' && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-black text-[#FAF5FF]">{t.bookshop}</h2>
              {isCreatorOrFounder && (
                <button
                  type="button"
                  onClick={() => setShowAddAffiliateModal(true)}
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs uppercase flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" /> Novo Link
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {appState.creatorAffiliates.map((aff) => (
                <div
                  key={aff.id}
                  className="bg-[#181028] border border-[#2D1D49] rounded-2xl p-4 flex flex-col justify-between gap-4"
                >
                  <div className="flex gap-3.5">
                    <RetroBookCover
                      title={aff.title}
                      author={aff.author}
                      coverUrl={aff.coverUrl}
                      paletteIndex={aff.paletteIndex}
                      size="sm"
                    />
                    <div className="space-y-1 min-w-0">
                      <span className="px-2 py-0.5 rounded-full bg-[#EC4899]/20 text-[#F472B6] font-mono text-[9px] font-bold">
                        {aff.featuredTag}
                      </span>
                      <h3 className="font-serif text-base font-black text-[#FAF5FF] truncate">
                        {aff.title}
                      </h3>
                      <p className="text-xs text-[#A78BFA] truncate">{aff.author}</p>
                      <p className="font-mono text-[10px] text-[#E879F9]">
                        Curadoria: {aff.creatorHandle}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-[#C4B5FD] bg-[#0E0918] p-3 rounded-xl">
                    "{aff.curatorNote}"
                  </p>

                  <a
                    href={aff.affiliateUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs uppercase flex items-center justify-center gap-1.5"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    {aff.affiliateStore}
                  </a>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ====================================================================
            TAB 6: ESTÚDIO CRIADOR (LINKS, PROMO CODES & LINK-IN-BIO)
           ==================================================================== */}
        {activeTab === 'creator' && isCreatorOrFounder && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-[#181028] border border-[#2D1D49] rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl font-black text-[#FAF5FF]">
                  {t.creatorLinksTitle}
                </h2>
                <button
                  type="button"
                  onClick={() => setShowAddAffiliateModal(true)}
                  className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs uppercase"
                >
                  + Link Afiliado
                </button>
              </div>

              <div className="space-y-2">
                {appState.creatorAffiliates
                  .filter((a) => a.creatorId === currentUser.id)
                  .map((a) => (
                    <div
                      key={a.id}
                      className="p-3 rounded-xl bg-[#0E0918] border border-[#2D1D49] flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#FAF5FF] truncate">{a.title}</p>
                        <p className="font-mono text-[10px] text-[#E879F9] truncate">
                          {a.affiliateUrl}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setAppState((prev) => ({
                            ...prev,
                            creatorAffiliates: prev.creatorAffiliates.filter((x) => x.id !== a.id)
                          }))
                        }
                        className="p-1.5 text-[#F472B6]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
              </div>

              {/* Códigos Promocionais */}
              <div className="pt-4 border-t border-[#2D1D49] space-y-3">
                <h3 className="font-mono text-xs uppercase font-bold text-[#F472B6]">
                  Códigos de Desconto de Editoras
                </h3>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newPromoForm.code.trim()) return;
                    const newCode = {
                      id: `pc-${Date.now()}`,
                      brand: newPromoForm.brand || 'Editora',
                      code: newPromoForm.code.toUpperCase(),
                      desc: newPromoForm.desc || 'Desconto exclusivo'
                    };
                    setAppState((prev) => ({
                      ...prev,
                      users: prev.users.map((u) =>
                        u.id === currentUser.id
                          ? { ...u, promoCodes: [...(u.promoCodes || []), newCode] }
                          : u
                      )
                    }));
                    setNewPromoForm({ brand: '', code: '', desc: '' });
                  }}
                  className="grid grid-cols-3 gap-2"
                >
                  <input
                    type="text"
                    placeholder="Marca (Wook)"
                    value={newPromoForm.brand}
                    onChange={(e) => setNewPromoForm({ ...newPromoForm, brand: e.target.value })}
                    className="px-2.5 py-1.5 rounded-lg bg-[#0E0918] border border-[#3B265E] text-xs"
                  />
                  <input
                    type="text"
                    placeholder="CÓDIGO"
                    value={newPromoForm.code}
                    onChange={(e) => setNewPromoForm({ ...newPromoForm, code: e.target.value })}
                    className="px-2.5 py-1.5 rounded-lg bg-[#0E0918] border border-[#3B265E] font-mono text-xs"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg bg-[#38BDF8] text-[#0E0918] font-black text-xs uppercase"
                  >
                    Adicionar
                  </button>
                </form>

                <div className="space-y-1.5">
                  {(currentUser.promoCodes || []).map((pc) => (
                    <div
                      key={pc.id}
                      className="px-3 py-2 rounded-xl bg-[#0E0918] border border-[#E879F9]/30 flex items-center justify-between text-xs"
                    >
                      <span>
                        <strong>{pc.brand}:</strong> {pc.desc}
                      </span>
                      <span className="font-mono font-black text-[#E879F9]">{pc.code}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Pré-visualização Link-in-Bio */}
            <div className="bg-[#181028] border border-[#E879F9]/40 rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl font-black text-[#FAF5FF]">{t.linkInBioTitle}</h2>
                <span className="font-mono text-[11px] text-[#EC4899]">
                  groovyreads.pt/{currentUser.handle}
                </span>
              </div>

              <div className="bg-[#0E0918] border border-[#2D1D49] rounded-2xl p-5 space-y-4 text-center">
                <div className="text-4xl">{userAvatar.emoji}</div>
                <div>
                  <h3 className="font-serif text-lg font-black text-[#FAF5FF]">{currentUser.name}</h3>
                  <p className="text-xs text-[#A78BFA]">{currentUser.bio}</p>
                </div>

                <div className="space-y-2 text-left">
                  {appState.creatorAffiliates
                    .filter((a) => a.creatorId === currentUser.id)
                    .map((a) => (
                      <a
                        key={a.id}
                        href={a.affiliateUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block p-3 rounded-xl bg-[#181028] hover:bg-[#24163D] border border-[#E879F9]/30 text-xs font-bold text-[#FAF5FF] flex items-center justify-between"
                      >
                        <span>📚 {a.title}</span>
                        <span className="text-[#38BDF8]">{a.affiliateStore} →</span>
                      </a>
                    ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ====================================================================
            TAB 4: O MEU PERFIL (CARTÃO PÚBLICO, EDIÇÃO, PALAVRA-PASSE & ESTÚDIO CRIADOR)
           ==================================================================== */}
        {activeTab === 'profile' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Cartão Público (Como os outros membros te veem) */}
              <div className="bg-[#181028] border border-[#E879F9]/40 rounded-3xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-xl font-black text-[#FAF5FF]">
                    {lang === 'en' ? 'Public Profile Preview' : 'O Teu Perfil Público'}
                  </h2>
                  <span className="font-mono text-[11px] text-[#38BDF8]">
                    {lang === 'en' ? 'Visible to club members' : 'Visível para o clube'}
                  </span>
                </div>

                <div className="bg-[#0E0918] border border-[#2D1D49] rounded-2xl p-5 space-y-4 text-center">
                  <div
                    className={`w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br ${userAvatar.bg} flex items-center justify-center text-4xl shadow-[0_0_25px_rgba(168,85,247,0.45)]`}
                  >
                    {userAvatar.emoji}
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-serif text-xl font-black text-[#FAF5FF]">
                      {currentUser.name}
                    </h3>
                    <p className="font-mono text-xs text-[#E879F9]">{currentUser.handle}</p>
                    <p className="text-xs text-[#C4B5FD] max-w-md mx-auto pt-1">
                      {currentUser.bio}
                    </p>
                  </div>

                  {(currentUser.instagramHandle ||
                    currentUser.tiktokHandle ||
                    currentUser.youtubeHandle) && (
                    <div className="flex flex-wrap justify-center gap-2 font-mono text-[11px] text-[#E879F9]">
                      {currentUser.instagramHandle && (
                        <span className="px-2.5 py-1 rounded-lg bg-[#181028] border border-[#2D1D49]">
                          📸 {currentUser.instagramHandle}
                        </span>
                      )}
                      {currentUser.tiktokHandle && (
                        <span className="px-2.5 py-1 rounded-lg bg-[#181028] border border-[#2D1D49]">
                          🎵 {currentUser.tiktokHandle}
                        </span>
                      )}
                      {currentUser.youtubeHandle && (
                        <span className="px-2.5 py-1 rounded-lg bg-[#181028] border border-[#2D1D49]">
                          ▶️ {currentUser.youtubeHandle}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#26183E] font-mono text-xs">
                    <div className="bg-[#181028] p-2.5 rounded-xl">
                      <span className="block text-base font-black text-[#FAF5FF]">
                        {readBooksCount}
                      </span>
                      <span className="text-[10px] text-[#A78BFA]">{t.booksRead}</span>
                    </div>
                    <div className="bg-[#181028] p-2.5 rounded-xl">
                      <span className="block text-base font-black text-[#FAF5FF]">
                        {totalPagesRead}
                      </span>
                      <span className="text-[10px] text-[#A78BFA]">{t.pagesRead}</span>
                    </div>
                    <div className="bg-[#181028] p-2.5 rounded-xl">
                      <span className="block text-base font-black text-[#EC4899]">
                        {(currentUser.readingDays || []).length}d
                      </span>
                      <span className="text-[10px] text-[#A78BFA]">Streak</span>
                    </div>
                  </div>
                </div>

                {/* Alterar Palavra-passe da Conta */}
                <form
                  onSubmit={handleChangeOwnPassword}
                  className="bg-[#0E0918] border border-[#38BDF8]/40 rounded-2xl p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-mono text-xs uppercase font-bold text-[#38BDF8]">
                      🔐 {lang === 'en' ? 'Change My Password' : 'Alterar a Minha Palavra-passe'}
                    </h3>
                    <span className="font-mono text-[10px] text-[#A78BFA]">
                      {currentUser.email}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="password"
                      required
                      placeholder={lang === 'en' ? 'New Password' : 'Nova Palavra-passe'}
                      value={passwordChangeForm.newPassword}
                      onChange={(e) =>
                        setPasswordChangeForm({
                          ...passwordChangeForm,
                          newPassword: e.target.value
                        })
                      }
                      className="px-3 py-2 rounded-xl bg-[#181028] border border-[#3B265E] text-xs text-[#FAF5FF]"
                    />
                    <input
                      type="password"
                      required
                      placeholder={lang === 'en' ? 'Confirm Password' : 'Confirmar Palavra-passe'}
                      value={passwordChangeForm.confirmPassword}
                      onChange={(e) =>
                        setPasswordChangeForm({
                          ...passwordChangeForm,
                          confirmPassword: e.target.value
                        })
                      }
                      className="px-3 py-2 rounded-xl bg-[#181028] border border-[#3B265E] text-xs text-[#FAF5FF]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#38BDF8] text-[#0E0918] font-black text-xs uppercase"
                  >
                    {lang === 'en' ? 'Update Password' : 'Guardar Nova Palavra-passe'}
                  </button>
                </form>
              </div>

              {/* Formulário de Edição de Informações Pessoais */}
              <form
                onSubmit={handleSaveProfileSettings}
                className="bg-[#181028] border border-[#2D1D49] rounded-3xl p-6 space-y-4"
              >
                <h2 className="font-serif text-xl font-black text-[#FAF5FF]">
                  {lang === 'en' ? 'Edit Profile Details' : 'Editar as Minhas Informações'}
                </h2>

                <div>
                  <label className="block font-mono text-[11px] text-[#A78BFA] mb-1.5">
                    {lang === 'en' ? 'Choose Avatar' : 'Escolhe o teu Avatar'}
                  </label>
                  <div className="grid grid-cols-5 gap-2">
                    {AVATARS.map((av) => (
                      <button
                        key={av.id}
                        type="button"
                        onClick={() => setProfileForm({ ...profileForm, avatarId: av.id })}
                        className={`p-2 rounded-xl border text-center transition-all ${
                          profileForm.avatarId === av.id
                            ? 'border-[#E879F9] bg-[#24163D] scale-105'
                            : 'border-[#2D1D49] bg-[#0E0918]'
                        }`}
                      >
                        <span className="text-2xl block">{av.emoji}</span>
                        <span className="text-[9px] text-[#C4B5FD] block truncate mt-0.5">
                          {av.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[11px] text-[#A78BFA] mb-1">
                    {lang === 'en' ? 'Display Name' : 'Nome de Exibição'}
                  </label>
                  <input
                    type="text"
                    required
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs text-[#FAF5FF]"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[11px] text-[#A78BFA] mb-1">
                    {lang === 'en' ? 'Literary Bio' : 'Bio Literária'}
                  </label>
                  <textarea
                    rows="2"
                    value={profileForm.bio}
                    onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs text-[#FAF5FF]"
                  />
                </div>

                <div className="bg-[#0E0918] border border-[#2D1D49] rounded-2xl p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#FAF5FF]">
                      {lang === 'en'
                        ? 'Book Content Creator Mode'
                        : 'Perfil de Criador(a) de Conteúdo'}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setProfileForm({ ...profileForm, isCreator: !profileForm.isCreator })
                      }
                      className={`px-3 py-1 rounded-lg text-xs font-bold ${
                        profileForm.isCreator
                          ? 'bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white'
                          : 'bg-[#181028] text-[#C4B5FD]'
                      }`}
                    >
                      {profileForm.isCreator ? 'Ativo ✨' : 'Desativado'}
                    </button>
                  </div>

                  {profileForm.isCreator && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                      <input
                        type="text"
                        placeholder="📸 @instagram"
                        value={profileForm.instagramHandle}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, instagramHandle: e.target.value })
                        }
                        className="px-2.5 py-1.5 rounded-lg bg-[#181028] border border-[#3B265E] text-xs text-[#FAF5FF]"
                      />
                      <input
                        type="text"
                        placeholder="🎵 @tiktok"
                        value={profileForm.tiktokHandle}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, tiktokHandle: e.target.value })
                        }
                        className="px-2.5 py-1.5 rounded-lg bg-[#181028] border border-[#3B265E] text-xs text-[#FAF5FF]"
                      />
                      <input
                        type="text"
                        placeholder="▶️ @youtube"
                        value={profileForm.youtubeHandle}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, youtubeHandle: e.target.value })
                        }
                        className="px-2.5 py-1.5 rounded-lg bg-[#181028] border border-[#3B265E] text-xs text-[#FAF5FF]"
                      />
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs uppercase"
                >
                  {lang === 'en' ? 'Save Profile Changes' : 'Guardar Alterações do Perfil'}
                </button>
              </form>
            </div>

            {/* ESTÚDIO CRIADOR DENTRO DE "O MEU PERFIL" */}
            {isCreatorOrFounder && (
              <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
                <div className="bg-[#181028] border border-[#2D1D49] rounded-3xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-mono text-[10px] uppercase text-[#E879F9] font-bold">
                        {t.creatorStudio}
                      </span>
                      <h2 className="font-serif text-xl font-black text-[#FAF5FF]">
                        {t.creatorLinksTitle}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAddAffiliateModal(true)}
                      className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs uppercase"
                    >
                      + Link Afiliado
                    </button>
                  </div>

                  <div className="space-y-2">
                    {appState.creatorAffiliates
                      .filter((a) => a.creatorId === currentUser.id)
                      .map((a) => (
                        <div
                          key={a.id}
                          className="p-3 rounded-xl bg-[#0E0918] border border-[#2D1D49] flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#FAF5FF] truncate">{a.title}</p>
                            <p className="font-mono text-[10px] text-[#E879F9] truncate">
                              {a.affiliateUrl}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              setAppState((prev) => ({
                                ...prev,
                                creatorAffiliates: prev.creatorAffiliates.filter(
                                  (x) => x.id !== a.id
                                )
                              }))
                            }
                            className="p-1.5 text-[#F472B6]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                  </div>

                  {/* Códigos Promocionais */}
                  <div className="pt-4 border-t border-[#2D1D49] space-y-3">
                    <h3 className="font-mono text-xs uppercase font-bold text-[#F472B6]">
                      Códigos de Desconto de Editoras
                    </h3>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!newPromoForm.code.trim()) return;
                        const newCode = {
                          id: `pc-${Date.now()}`,
                          brand: newPromoForm.brand || 'Editora',
                          code: newPromoForm.code.toUpperCase(),
                          desc: newPromoForm.desc || 'Desconto exclusivo'
                        };
                        setAppState((prev) => ({
                          ...prev,
                          users: prev.users.map((u) =>
                            u.id === currentUser.id
                              ? { ...u, promoCodes: [...(u.promoCodes || []), newCode] }
                              : u
                          )
                        }));
                        setNewPromoForm({ brand: '', code: '', desc: '' });
                      }}
                      className="grid grid-cols-3 gap-2"
                    >
                      <input
                        type="text"
                        placeholder="Marca (Wook)"
                        value={newPromoForm.brand}
                        onChange={(e) => setNewPromoForm({ ...newPromoForm, brand: e.target.value })}
                        className="px-2.5 py-1.5 rounded-lg bg-[#0E0918] border border-[#3B265E] text-xs"
                      />
                      <input
                        type="text"
                        placeholder="CÓDIGO"
                        value={newPromoForm.code}
                        onChange={(e) => setNewPromoForm({ ...newPromoForm, code: e.target.value })}
                        className="px-2.5 py-1.5 rounded-lg bg-[#0E0918] border border-[#3B265E] font-mono text-xs"
                      />
                      <button
                        type="submit"
                        className="px-3 py-1.5 rounded-lg bg-[#38BDF8] text-[#0E0918] font-black text-xs uppercase"
                      >
                        Adicionar
                      </button>
                    </form>

                    <div className="space-y-1.5">
                      {(currentUser.promoCodes || []).map((pc) => (
                        <div
                          key={pc.id}
                          className="px-3 py-2 rounded-xl bg-[#0E0918] border border-[#E879F9]/30 flex items-center justify-between text-xs"
                        >
                          <span>
                            <strong>{pc.brand}:</strong> {pc.desc}
                          </span>
                          <span className="font-mono font-black text-[#E879F9]">{pc.code}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Pré-visualização Link-in-Bio */}
                <div className="bg-[#181028] border border-[#E879F9]/40 rounded-3xl p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-serif text-xl font-black text-[#FAF5FF]">
                      {t.linkInBioTitle}
                    </h2>
                    <span className="font-mono text-[11px] text-[#EC4899]">
                      groovyreads.pt/{currentUser.handle}
                    </span>
                  </div>

                  <div className="bg-[#0E0918] border border-[#2D1D49] rounded-2xl p-5 space-y-4 text-center">
                    <div className="text-4xl">{userAvatar.emoji}</div>
                    <div>
                      <h3 className="font-serif text-lg font-black text-[#FAF5FF]">
                        {currentUser.name}
                      </h3>
                      <p className="text-xs text-[#A78BFA]">{currentUser.bio}</p>
                    </div>

                    <div className="space-y-2 text-left">
                      {appState.creatorAffiliates
                        .filter((a) => a.creatorId === currentUser.id)
                        .map((a) => (
                          <a
                            key={a.id}
                            href={a.affiliateUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block p-3 rounded-xl bg-[#181028] hover:bg-[#24163D] border border-[#E879F9]/30 text-xs font-bold text-[#FAF5FF] flex items-center justify-between"
                          >
                            <span>📚 {a.title}</span>
                            <span className="text-[#38BDF8]">{a.affiliateStore} →</span>
                          </a>
                        ))}
                    </div>
                  </div>
                </div>
              </section>
            )}
          </div>
        )}

        {/* ====================================================================
            TAB 5: NEWSLETTER & ADMIN (FUNDADORA)
           ==================================================================== */}
        {activeTab === 'admin' && isFounder && (
          <section className="bg-[#181028] border border-[#2D1D49] rounded-3xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl font-black text-[#FAF5FF]">{t.newsletterTitle}</h2>
                <p className="text-xs text-[#A78BFA]">
                  Exporta os contactos registados para MailerLite, Brevo ou Substack.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const rows = [
                    ['Nome', 'Handle Principal', 'Instagram', 'TikTok', 'YouTube', 'Email', 'Perfil', 'Newsletter'],
                    ...appState.users.map((u) => [
                      u.name,
                      u.handle,
                      u.instagramHandle || '',
                      u.tiktokHandle || '',
                      u.youtubeHandle || '',
                      u.email,
                      u.role,
                      u.newsletterOptIn ? 'Sim' : 'Não'
                    ])
                  ];
                  const csv = rows.map((r) => r.join(',')).join('\n');
                  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'groovyreads-newsletter.csv';
                  a.click();
                  showNotification('Ficheiro CSV exportado!');
                }}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs uppercase flex items-center gap-1.5"
              >
                <FileSpreadsheet className="w-4 h-4" />
                {t.exportCsv}
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#2D1D49] font-mono text-[#A78BFA]">
                  <tr>
                    <th className="py-2">Nome</th>
                    <th className="py-2">Email</th>
                    <th className="py-2">Tipo</th>
                    <th className="py-2">Redes (@)</th>
                    <th className="py-2">Newsletter</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#26183E]">
                  {appState.users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-2.5 font-bold text-[#FAF5FF]">{u.name}</td>
                      <td className="py-2.5 font-mono text-[#EC4899]">{u.email}</td>
                      <td className="py-2.5 capitalize">{u.role}</td>
                      <td className="py-2.5 font-mono text-[11px] text-[#38BDF8]">
                        {[
                          u.instagramHandle && `IG: ${u.instagramHandle}`,
                          u.tiktokHandle && `TT: ${u.tiktokHandle}`,
                          u.youtubeHandle && `YT: ${u.youtubeHandle}`
                        ]
                          .filter(Boolean)
                          .join(' • ') || u.handle}
                      </td>
                      <td className="py-2.5">{u.newsletterOptIn ? '✅ Subscrito' : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>

      {/* ======================================================================
          MODAL: TBR JAR (ROLETA SORTEADORA DA TBR)
         ====================================================================== */}
      {showTbrJarModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#181028] border border-[#E879F9]/50 rounded-3xl w-full max-w-md p-6 space-y-4 shadow-[0_0_40px_rgba(232,121,249,0.25)]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Dices className="w-5 h-5 text-[#38BDF8]" />
                <h3 className="font-serif text-lg font-black text-[#FAF5FF]">
                  {lang === 'en' ? 'TBR Jar • Pick Next Read' : 'TBR Jar • Sortear Próxima Leitura'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowTbrJarModal(false)}
                className="p-1 text-[#A78BFA]"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-mono text-[10px] text-[#A78BFA] mb-1">
                  {lang === 'en' ? 'Max Pages (optional):' : 'Máx. Páginas (opcional):'}
                </label>
                <input
                  type="number"
                  min="50"
                  placeholder="Ex: 350"
                  value={tbrJarMaxPages}
                  onChange={(e) => setTbrJarMaxPages(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs text-[#FAF5FF]"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] text-[#A78BFA] mb-1">
                  {lang === 'en' ? 'Trope (optional):' : 'Trope (opcional):'}
                </label>
                <select
                  value={tbrJarTrope}
                  onChange={(e) => setTbrJarTrope(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs text-[#FAF5FF]"
                >
                  <option value="">{lang === 'en' ? 'Any Trope' : 'Qualquer Trope'}</option>
                  {TROPES_LIST.map((tr) => (
                    <option key={tr} value={tr}>
                      {tr}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {tbrJarSpinning && (
              <div className="py-8 text-center space-y-2">
                <Disc className="w-10 h-10 text-[#EC4899] animate-spin mx-auto" />
                <p className="font-mono text-xs text-[#E879F9]">
                  {lang === 'en' ? 'Spinning your TBR...' : 'A rodar o frasco da TBR...'}
                </p>
              </div>
            )}

            {!tbrJarSpinning && tbrJarPickedBook && (
              <div className="bg-[#0E0918] border border-[#38BDF8]/50 rounded-2xl p-4 flex items-center gap-4">
                <RetroBookCover
                  title={tbrJarPickedBook.title}
                  author={tbrJarPickedBook.author}
                  coverUrl={tbrJarPickedBook.coverUrl}
                  paletteIndex={tbrJarPickedBook.paletteIndex}
                  size="sm"
                />
                <div className="flex-1 min-w-0 space-y-1">
                  <span className="font-mono text-[10px] uppercase text-[#38BDF8] font-bold">
                    ✨ {lang === 'en' ? 'Chosen Book!' : 'Livro Sorteado!'}
                  </span>
                  <h4 className="font-serif text-base font-black text-[#FAF5FF] truncate">
                    {tbrJarPickedBook.title}
                  </h4>
                  <p className="text-xs text-[#A78BFA] truncate">
                    {tbrJarPickedBook.author} • {tbrJarPickedBook.totalPages} pág.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setAppState((prev) => ({
                        ...prev,
                        books: prev.books.map((b) =>
                          b.id === tbrJarPickedBook.id ? { ...b, status: 'reading' } : b
                        )
                      }));
                      setShowTbrJarModal(false);
                      showNotification(
                        lang === 'en'
                          ? 'Moved to Currently Reading!'
                          : 'Movido para "A Ler"! Boa leitura ✨'
                      );
                    }}
                    className="mt-1 px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-[10px] uppercase"
                  >
                    {lang === 'en' ? 'Start Reading Now' : 'Começar a Ler Agora'}
                  </button>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleSpinTbrJar}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#A855F7] via-[#EC4899] to-[#38BDF8] text-white font-black text-xs uppercase tracking-wider"
            >
              🎲 {lang === 'en' ? 'Spin TBR Jar' : 'Sortear Livro da TBR'}
            </button>
          </div>
        </div>
      )}

      {/* ======================================================================
          MODAL: NOVO LIVRO / EDITAR LIVRO (COM LINK DE AFILIADO)
         ====================================================================== */}
      {showBookModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#181028] border border-[#E879F9]/40 rounded-3xl w-full max-w-xl p-6 space-y-4 my-8 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-black text-[#FAF5FF]">
                {editingBook
                  ? lang === 'en'
                    ? 'Edit Book'
                    : 'Editar Livro'
                  : t.newBook}
              </h3>
              <button
                type="button"
                onClick={() => setShowBookModal(false)}
                className="p-1.5 rounded-xl bg-[#0E0918] text-[#A78BFA]"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Pesquisa Online Automática */}
            <form onSubmit={handleCatalogSearch} className="flex gap-2">
              <input
                type="text"
                value={catalogSearchQuery}
                onChange={(e) => setCatalogSearchQuery(e.target.value)}
                placeholder={t.searchCatalogPlaceholder}
                className="flex-1 px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs text-[#FAF5FF]"
              />
              <button
                type="submit"
                disabled={isSearchingCatalog}
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs uppercase"
              >
                {isSearchingCatalog ? t.searching : t.searchBtn}
              </button>
            </form>

            {catalogResults.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-44 overflow-y-auto p-2 bg-[#0E0918] rounded-xl border border-[#2D1D49]">
                {catalogResults.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      setBookForm((prev) => ({
                        ...prev,
                        title: item.title,
                        author: item.author,
                        totalPages: item.pages || 320,
                        coverUrl: item.coverUrl || prev.coverUrl
                      }));
                      setCatalogResults([]);
                    }}
                    className="p-2 rounded-lg bg-[#181028] hover:border-[#E879F9] border border-[#2D1D49] flex items-center gap-2 text-left"
                  >
                    <RetroBookCover
                      title={item.title}
                      author={item.author}
                      coverUrl={item.coverUrl}
                      size="xs"
                    />
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold text-[#FAF5FF] line-clamp-2">
                        {item.title}
                      </p>
                      <p className="text-[9px] text-[#A78BFA] truncate">{item.author}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}

            <form onSubmit={handleSaveBook} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder={lang === 'en' ? 'Book Title' : 'Título do Livro'}
                  value={bookForm.title}
                  onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs text-[#FAF5FF]"
                />
                <input
                  type="text"
                  required
                  placeholder={lang === 'en' ? 'Author' : 'Autor(a)'}
                  value={bookForm.author}
                  onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs text-[#FAF5FF]"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <select
                  value={bookForm.status}
                  onChange={(e) => setBookForm({ ...bookForm, status: e.target.value })}
                  className="px-2.5 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs font-bold text-[#E879F9]"
                >
                  <option value="reading">{t.reading}</option>
                  <option value="tbr">{t.tbr}</option>
                  <option value="read">{t.read}</option>
                  <option value="dnf">{t.dnf}</option>
                </select>
                <input
                  type="number"
                  min="1"
                  placeholder="Total pág."
                  value={bookForm.totalPages}
                  onChange={(e) => setBookForm({ ...bookForm, totalPages: e.target.value })}
                  className="px-2.5 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Pág. atual"
                  value={bookForm.currentPage}
                  onChange={(e) => setBookForm({ ...bookForm, currentPage: e.target.value })}
                  className="px-2.5 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
                />
              </div>

              <input
                type="url"
                placeholder="URL da Capa (opcional)"
                value={bookForm.coverUrl}
                onChange={(e) => setBookForm({ ...bookForm, coverUrl: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] font-mono text-xs"
              />

              {/* Mood & Tropes */}
              <div className="space-y-2">
                <select
                  value={bookForm.mood}
                  onChange={(e) => setBookForm({ ...bookForm, mood: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
                >
                  {MOODS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.emoji} {m.label[lang]}
                    </option>
                  ))}
                </select>

                <div className="flex flex-wrap gap-1.5">
                  {TROPES_LIST.map((tr) => {
                    const active = bookForm.tropes.includes(tr);
                    return (
                      <button
                        key={tr}
                        type="button"
                        onClick={() =>
                          setBookForm((prev) => ({
                            ...prev,
                            tropes: active
                              ? prev.tropes.filter((x) => x !== tr)
                              : [...prev.tropes, tr]
                          }))
                        }
                        className={`px-2 py-1 rounded-lg text-[10px] font-bold ${
                          active
                            ? 'bg-[#EC4899] text-white'
                            : 'bg-[#0E0918] text-[#A78BFA] border border-[#2D1D49]'
                        }`}
                      >
                        #{tr}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* ARC / Parceria + Link de Afiliada Direto (Exclusivo Criador/Fundadora) */}
              {isCreatorOrFounder && (
                <div className="bg-[#0E0918] border border-[#EC4899]/40 rounded-xl p-3 space-y-3">
                  <div className="space-y-2">
                    <label className="block font-mono text-[11px] font-bold uppercase text-[#E879F9] flex items-center gap-1.5">
                      <Link2 className="w-3.5 h-3.5 text-[#38BDF8]" />
                      {lang === 'en'
                        ? 'Direct Affiliate Link (Wook, Bertrand, Amazon...)'
                        : 'Link de Afiliado Direto (Wook, Bertrand, Amazon...)'}
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="url"
                        value={bookForm.affiliateUrl}
                        onChange={(e) =>
                          setBookForm({ ...bookForm, affiliateUrl: e.target.value })
                        }
                        placeholder="https://www.wook.pt/?a_aid=..."
                        className="sm:col-span-2 px-2.5 py-1.5 rounded-lg bg-[#181028] border border-[#3B265E] font-mono text-xs text-[#FAF5FF]"
                      />
                      <input
                        type="text"
                        value={bookForm.affiliateStore}
                        onChange={(e) =>
                          setBookForm({ ...bookForm, affiliateStore: e.target.value })
                        }
                        placeholder={
                          lang === 'en' ? 'Button (e.g. Buy on Wook)' : 'Botão (ex: Comprar na Wook)'
                        }
                        className="px-2.5 py-1.5 rounded-lg bg-[#181028] border border-[#3B265E] text-xs text-[#FAF5FF]"
                      />
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#26183E] space-y-2">
                    <label className="flex items-center gap-2 text-xs font-bold text-[#F472B6] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={bookForm.isArc}
                        onChange={(e) => setBookForm({ ...bookForm, isArc: e.target.checked })}
                        className="accent-[#EC4899]"
                      />
                      📅 {t.arcShelf}
                    </label>
                    {bookForm.isArc && (
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="date"
                          value={bookForm.arcDeadline}
                          onChange={(e) =>
                            setBookForm({ ...bookForm, arcDeadline: e.target.value })
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-[#181028] border border-[#3B265E] text-xs text-[#FAF5FF]"
                        />
                        <input
                          type="text"
                          placeholder="Ex: 1 Reel + 3 Stories"
                          value={bookForm.arcDeliverable}
                          onChange={(e) =>
                            setBookForm({ ...bookForm, arcDeliverable: e.target.value })
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-[#181028] border border-[#3B265E] text-xs text-[#FAF5FF]"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="bg-[#0E0918] border border-[#2D1D49] rounded-xl p-3 flex items-center justify-between gap-2">
                <span className="text-xs text-[#C4B5FD]">{t.privacyLabel}</span>
                <button
                  type="button"
                  onClick={() =>
                    setBookForm((prev) => ({ ...prev, isPrivate: !prev.isPrivate }))
                  }
                  className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1 ${
                    bookForm.isPrivate
                      ? 'bg-[#24163D] text-[#F472B6]'
                      : 'bg-[#E879F9]/20 text-[#E879F9]'
                  }`}
                >
                  {bookForm.isPrivate ? (
                    <>
                      <Lock className="w-3 h-3" /> {t.privateBadge}
                    </>
                  ) : (
                    <>
                      <Unlock className="w-3 h-3" /> {t.publicBadge}
                    </>
                  )}
                </button>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs uppercase rounded-xl"
              >
                {lang === 'en' ? 'Save to Shelf' : 'Guardar na Estante'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================================
          MODAL: REGISTAR PROGRESSO
         ====================================================================== */}
      {progressBook && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#181028] border border-[#E879F9]/40 rounded-3xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-black text-[#FAF5FF] truncate">
                {progressBook.title}
              </h3>
              <button
                type="button"
                onClick={() => setProgressBook(null)}
                className="p-1 text-[#A78BFA]"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProgress} className="space-y-3">
              <div>
                <label className="block font-mono text-xs text-[#E879F9] mb-1">
                  {lang === 'en'
                    ? `Current Page (of ${progressBook.totalPages}):`
                    : `Página Atual (de ${progressBook.totalPages}):`}
                </label>
                <input
                  type="number"
                  min="0"
                  max={progressBook.totalPages}
                  value={progressForm.page}
                  onChange={(e) => setProgressForm({ ...progressForm, page: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] font-mono text-sm font-bold text-[#FAF5FF]"
                />
              </div>

              {/* Diário de Emoções */}
              <div className="space-y-1.5">
                <span className="block text-xs text-[#C4B5FD]">{t.emotionPrompt}</span>
                <div className="flex flex-wrap gap-1.5">
                  {EMOTION_REACTIONS.map((em) => (
                    <button
                      key={em.id}
                      type="button"
                      onClick={() =>
                        setProgressForm((prev) => ({
                          ...prev,
                          emotionId: prev.emotionId === em.id ? '' : em.id
                        }))
                      }
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border ${
                        progressForm.emotionId === em.id
                          ? 'bg-[#A855F7] text-white border-[#A855F7]'
                          : 'bg-[#0E0918] text-[#C4B5FD] border-[#2D1D49]'
                      }`}
                    >
                      {em.emoji} {em.label[lang]}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <textarea
                  rows="2"
                  value={progressForm.note}
                  onChange={(e) => setProgressForm({ ...progressForm, note: e.target.value })}
                  placeholder={
                    lang === 'en'
                      ? 'Add a note or favorite quote...'
                      : 'Escreve uma nota ou citação favorita...'
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs text-[#FAF5FF]"
                />
              </div>

              {isCreatorOrFounder && (
                <div className="bg-[#0E0918] border border-[#E879F9]/40 rounded-xl p-3 space-y-2">
                  <label className="block font-mono text-[10px] font-bold uppercase text-[#E879F9] flex items-center gap-1">
                    <Link2 className="w-3 h-3 text-[#38BDF8]" />
                    {lang === 'en'
                      ? 'Affiliate Link for this update:'
                      : 'Link de Afiliado nesta leitura:'}
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="url"
                      value={progressForm.affiliateUrl}
                      onChange={(e) =>
                        setProgressForm({ ...progressForm, affiliateUrl: e.target.value })
                      }
                      placeholder="https://..."
                      className="sm:col-span-2 px-2.5 py-1.5 rounded-lg bg-[#181028] border border-[#3B265E] font-mono text-xs text-[#FAF5FF]"
                    />
                    <input
                      type="text"
                      value={progressForm.affiliateStore}
                      onChange={(e) =>
                        setProgressForm({ ...progressForm, affiliateStore: e.target.value })
                      }
                      placeholder="Loja / Botão"
                      className="px-2.5 py-1.5 rounded-lg bg-[#181028] border border-[#3B265E] text-xs text-[#FAF5FF]"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs uppercase rounded-xl"
              >
                {t.logProgress}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================================
          MODAL: ALTERAR CAPA DO LIVRO
         ====================================================================== */}
      {coverPickerBook && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#181028] border border-[#E879F9]/40 rounded-3xl w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-black text-[#FAF5FF]">
                {t.coverModalTitle}
              </h3>
              <button
                type="button"
                onClick={() => setCoverPickerBook(null)}
                className="p-1 text-[#A78BFA]"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="flex gap-2 border-b border-[#2D1D49] pb-3">
              {[
                { id: 'search', label: t.coverSearchTab },
                { id: 'url', label: t.coverUrlTab },
                { id: 'upload', label: t.coverUploadTab }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCoverPickerTab(tab.id)}
                  className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                    coverPickerTab === tab.id
                      ? 'bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white'
                      : 'bg-[#0E0918] text-[#C4B5FD] border border-[#2D1D49]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {coverPickerTab === 'search' && (
              <div className="space-y-3">
                <form onSubmit={handleSearchCoverEditions} className="flex gap-2">
                  <input
                    type="text"
                    value={coverSearchQuery}
                    onChange={(e) => setCoverSearchQuery(e.target.value)}
                    placeholder={t.searchCatalogPlaceholder}
                    className="flex-1 px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs text-[#FAF5FF]"
                  />
                  <button
                    type="submit"
                    disabled={isSearchingCoverEditions}
                    className="px-3.5 py-2 bg-[#A855F7] text-white rounded-xl text-xs font-black uppercase"
                  >
                    {isSearchingCoverEditions ? '...' : t.searchBtn}
                  </button>
                </form>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-64 overflow-y-auto pr-1">
                  {coverEditionResults.map((ed) => (
                    <button
                      key={ed.key}
                      type="button"
                      onClick={() => applyCoverToBook(ed.coverUrl)}
                      className="p-2 rounded-xl bg-[#0E0918] hover:bg-[#24163D] border border-[#2D1D49] hover:border-[#E879F9] flex flex-col items-center text-center gap-1.5 transition-all"
                    >
                      <RetroBookCover
                        title={ed.title}
                        author={ed.author}
                        coverUrl={ed.coverUrl}
                        size="sm"
                      />
                      <span className="text-[10px] font-bold text-[#FAF5FF] line-clamp-1 w-full">
                        {ed.title}
                      </span>
                      <span className="font-mono text-[9px] text-[#EC4899]">{ed.source}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {coverPickerTab === 'url' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  applyCoverToBook(customCoverUrlInput.trim());
                }}
                className="space-y-3"
              >
                <input
                  type="url"
                  required
                  value={customCoverUrlInput}
                  onChange={(e) => setCustomCoverUrlInput(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] font-mono text-xs text-[#FAF5FF]"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs uppercase rounded-xl"
                >
                  Aplicar Link da Capa
                </button>
              </form>
            )}

            {coverPickerTab === 'upload' && (
              <div className="p-6 border-2 border-dashed border-[#3B265E] rounded-2xl text-center space-y-2">
                <ImageIcon className="w-8 h-8 text-[#E879F9] mx-auto" />
                <p className="text-xs text-[#C4B5FD]">
                  Escolhe uma fotografia da capa no teu telemóvel ou computador
                </p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleCoverFileUpload}
                  className="text-xs text-[#E879F9]"
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* ======================================================================
          MODAL: DNF SEM CULPA
         ====================================================================== */}
      {dnfBookModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#181028] border border-[#EC4899]/40 rounded-3xl w-full max-w-md p-6 space-y-4">
            <h3 className="font-serif text-lg font-black text-[#FAF5FF]">
              DNF sem Culpa • {dnfBookModal.title}
            </h3>
            <form onSubmit={handleSaveDnf} className="space-y-3">
              <div>
                <label className="block text-xs text-[#C4B5FD] mb-1">Em que página paraste?</label>
                <input
                  type="number"
                  min="0"
                  max={dnfBookModal.totalPages}
                  value={dnfForm.stoppedPage}
                  onChange={(e) => setDnfForm({ ...dnfForm, stoppedPage: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
                />
              </div>
              <div>
                <label className="block text-xs text-[#C4B5FD] mb-1">Qual foi o motivo?</label>
                <select
                  value={dnfForm.reason}
                  onChange={(e) => setDnfForm({ ...dnfForm, reason: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
                >
                  {DNF_REASONS.map((r, i) => (
                    <option key={i} value={r[lang]}>
                      {r[lang]}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setDnfBookModal(null)}
                  className="flex-1 py-2.5 rounded-xl bg-[#0E0918] text-xs font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#EC4899] text-white font-black text-xs uppercase"
                >
                  Guardar DNF
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================================
          MODAL: NOVA LISTA TEMÁTICA
         ====================================================================== */}
      {showNewListModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#181028] border border-[#E879F9]/40 rounded-3xl w-full max-w-sm p-6 space-y-4">
            <h3 className="font-serif text-lg font-black text-[#FAF5FF]">
              Nova Lista Temática
            </h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newListName.trim()) return;
                setAppState((prev) => ({
                  ...prev,
                  users: prev.users.map((u) =>
                    u.id === currentUser.id
                      ? {
                          ...u,
                          customLists: Array.from(
                            new Set([...(u.customLists || []), newListName.trim()])
                          )
                        }
                      : u
                  )
                }));
                setShowNewListModal(false);
                showNotification('Lista temática criada!');
              }}
              className="space-y-3"
            >
              <input
                type="text"
                required
                placeholder="Ex: Leitura de Inverno"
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
                  type="submit"
                  className="flex-1 py-2 rounded-xl bg-[#E879F9] text-[#0E0918] font-black text-xs uppercase"
                >
                  Criar Lista
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================================
          MODAL: EDITAR OBJETIVO ANUAL
         ====================================================================== */}
      {showGoalModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#181028] border border-[#E879F9]/40 rounded-3xl w-full max-w-sm p-6 space-y-4">
            <h3 className="font-serif text-lg font-black text-[#FAF5FF]">{t.annualGoal} 2026</h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setAppState((prev) => ({
                  ...prev,
                  users: prev.users.map((u) =>
                    u.id === currentUser.id
                      ? { ...u, annualGoal: Math.max(1, Number(goalInput) || 1) }
                      : u
                  )
                }));
                setShowGoalModal(false);
                showNotification('Objetivo anual atualizado!');
              }}
              className="space-y-3"
            >
              <input
                type="number"
                min="1"
                value={goalInput}
                onChange={(e) => setGoalInput(e.target.value)}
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
                  type="submit"
                  className="flex-1 py-2 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs uppercase"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================================
          MODAL: NOVO LINK DE AFILIADA (LIVRARIA / CRIADOR)
         ====================================================================== */}
      {showAddAffiliateModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#181028] border border-[#E879F9]/40 rounded-3xl w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-black text-[#FAF5FF]">
                Novo Link de Afiliado
              </h3>
              <button
                type="button"
                onClick={() => setShowAddAffiliateModal(false)}
                className="p-1 text-[#A78BFA]"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newAffiliateForm.title.trim() || !newAffiliateForm.affiliateUrl.trim()) return;
                const entry = {
                  id: `aff-${Date.now()}`,
                  creatorId: currentUser.id,
                  creatorName: currentUser.name,
                  creatorHandle: currentUser.handle,
                  title: newAffiliateForm.title.trim(),
                  author: newAffiliateForm.author.trim() || 'Autor(a)',
                  coverUrl: newAffiliateForm.coverUrl.trim(),
                  curatorNote:
                    newAffiliateForm.curatorNote.trim() || 'Recomendação especial do clube!',
                  affiliateUrl: newAffiliateForm.affiliateUrl.trim(),
                  affiliateStore: newAffiliateForm.affiliateStore.trim() || 'Comprar Livro',
                  paletteIndex: Math.floor(Math.random() * VINTAGE_PALETTES.length),
                  featuredTag: newAffiliateForm.featuredTag || 'Recomendação',
                  clicks: 0
                };
                setAppState((prev) => ({
                  ...prev,
                  creatorAffiliates: [entry, ...prev.creatorAffiliates]
                }));
                setNewAffiliateForm({
                  title: '',
                  author: '',
                  coverUrl: '',
                  curatorNote: '',
                  affiliateUrl: '',
                  affiliateStore: 'Comprar na Wook',
                  featuredTag: 'Recomendação'
                });
                setShowAddAffiliateModal(false);
                showNotification('Link de afiliado publicado!');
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
                placeholder="Link de Afiliado (https://...)"
                value={newAffiliateForm.affiliateUrl}
                onChange={(e) =>
                  setNewAffiliateForm({ ...newAffiliateForm, affiliateUrl: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] font-mono text-xs"
              />
              <input
                type="text"
                placeholder="Texto do Botão (ex: Comprar na Wook)"
                value={newAffiliateForm.affiliateStore}
                onChange={(e) =>
                  setNewAffiliateForm({ ...newAffiliateForm, affiliateStore: e.target.value })
                }
                className="w-full px-3 py-2 rounded-xl bg-[#0E0918] border border-[#3B265E] text-xs"
              />
              <textarea
                rows="2"
                placeholder="Por que recomendas este livro?"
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
                Publicar Recomendação
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================================
          MODAL: ESTÚDIO DE CARTÕES PNG (INSTAGRAM / TIKTOK)
         ====================================================================== */}
      {socialCardModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#181028] border border-[#E879F9]/40 rounded-3xl w-full max-w-md p-6 space-y-4 my-8">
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

            <div className="flex gap-2">
              {[
                { id: 'story', label: 'Story / TikTok (9:16)' },
                { id: 'post', label: 'Post Feed (4:5)' }
              ].map((fmt) => (
                <button
                  key={fmt.id}
                  type="button"
                  onClick={() => setSocialCardFormat(fmt.id)}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold ${
                    socialCardFormat === fmt.id
                      ? 'bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white'
                      : 'bg-[#0E0918] text-[#C4B5FD] border border-[#2D1D49]'
                  }`}
                >
                  {fmt.label}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              {[
                { id: 'neon80s', label: 'Roxo Neon' },
                { id: 'cybercyan', label: 'Ciano Night' },
                { id: 'retroamber', label: 'Âmbar Retro' }
              ].map((th) => (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => setSocialCardTheme(th.id)}
                  className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold ${
                    socialCardTheme === th.id
                      ? 'bg-[#38BDF8] text-[#0E0918]'
                      : 'bg-[#0E0918] text-[#A78BFA] border border-[#2D1D49]'
                  }`}
                >
                  {th.label}
                </button>
              ))}
            </div>

            <div className="flex justify-center bg-[#0E0918] p-3 rounded-2xl border border-[#2D1D49]">
              <canvas
                ref={canvasRef}
                className="max-h-72 w-auto rounded-xl shadow-lg"
              />
            </div>

            <button
              type="button"
              onClick={downloadSocialCardPng}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs uppercase flex items-center justify-center gap-1.5"
            >
              <Download className="w-4 h-4" /> Descarregar PNG
            </button>
          </div>
        </div>
      )}

      {/* ======================================================================
          MODAL: INSTALAR APP NO TELEMÓVEL (iOS & ANDROID)
         ====================================================================== */}
      {showInstallMobileModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#181028] border border-[#E879F9]/50 rounded-3xl w-full max-w-md p-6 space-y-4 shadow-[0_0_40px_rgba(232,121,249,0.25)]">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-[#E879F9]" />
                <h3 className="font-serif text-lg font-black text-[#FAF5FF]">
                  {lang === 'en'
                    ? 'Install GroovyReads on Mobile'
                    : 'Instalar GroovyReads no Telemóvel'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowInstallMobileModal(false)}
                className="p-1 text-[#A78BFA]"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-[#C4B5FD]">
              {lang === 'en'
                ? 'GroovyReads is 100% mobile-responsive and works like a native app without needing the App Store or Google Play:'
                : 'A GroovyReads é 100% adaptada a telemóveis e funciona como uma app nativa sem precisares da App Store ou Google Play:'}
            </p>

            <div className="space-y-3 text-xs">
              <div className="bg-[#0E0918] border border-[#2D1D49] rounded-2xl p-3.5 space-y-1">
                <span className="font-mono text-[11px] font-bold text-[#38BDF8]">
                  🍎 iPhone / iPad (Safari)
                </span>
                <p className="text-[#FAF5FF]">
                  {lang === 'en'
                    ? '1. Open the club link in Safari. 2. Tap the Share icon (square with arrow) at the bottom. 3. Choose "Add to Home Screen".'
                    : '1. Abre o link do clube no Safari. 2. Toca no ícone Partilhar (quadrado com seta para cima). 3. Escolhe "Adicionar ao ecrã principal".'}
                </p>
              </div>

              <div className="bg-[#0E0918] border border-[#2D1D49] rounded-2xl p-3.5 space-y-1">
                <span className="font-mono text-[11px] font-bold text-[#EC4899]">
                  🤖 Android (Chrome)
                </span>
                <p className="text-[#FAF5FF]">
                  {lang === 'en'
                    ? '1. Open the club link in Chrome. 2. Tap the three dots (⋮) in the top right. 3. Choose "Add to Home screen" or "Install app".'
                    : '1. Abre o link do clube no Chrome. 2. Toca nos três pontinhos (⋮) no canto superior direito. 3. Escolhe "Adicionar ao ecrã principal" ou "Instalar aplicação".'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowInstallMobileModal(false)}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#A855F7] to-[#EC4899] text-white font-black text-xs uppercase"
            >
              {lang === 'en' ? 'Got it!' : 'Percebi!'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
