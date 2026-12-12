import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  BookOpen,
  Users,
  Plus,
  Search,
  Star,
  Share2,
  Download,
  CheckCircle2,
  XCircle,
  Heart,
  BarChart3,
  Play,
  Pause,
  Trash2,
  Edit3,
  ExternalLink,
  ShoppingBag,
  DownloadCloud,
  Lock,
  LogOut,
  ShieldCheck,
  Send,
  Smartphone,
  UserCheck,
  FileText,
  Scale,
  AlertTriangle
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
// CONSTANTES DE ARMAZENAMENTO, ADMINISTRAÇÃO & FEEDBACK HÁPTICO
// ============================================================================
const STORAGE_KEY = 'groovyreads_editorial_clean_v1';
const SESSION_STORAGE_KEY = 'groovyreads_editorial_session_v1';
const FOUNDER_ADMIN_EMAIL = 's0fialibrary.bookreviews@gmail.com';

// Feedback háptico tátil para botões em dispositivos compatíveis
const triggerHaptic = (pattern = 12) => {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch (e) {
    // Ignora em navegadores sem suporte a vibração
  }
};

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
// ÍCONE PRÓPRIO DA GROOVYREADS (VETORIAL EXCLUSIVO)
// ============================================================================
function GroovyBrandIcon({ className = 'w-9 h-9' }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="GroovyReads"
    >
      <rect x="2" y="2" width="36" height="36" rx="6" fill="#1F4E3D" />
      <path
        d="M11 11.5C11 10.6716 11.6716 10 12.5 10H19V29H12.5C11.6716 29 11 28.3284 11 27.5V11.5Z"
        fill="#FBF9F5"
      />
      <path
        d="M21 10H27.5C28.3284 10 29 10.6716 29 11.5V27.5C29 28.3284 28.3284 29 27.5 29H21V10Z"
        fill="#F3EFE6"
      />
      <path d="M23.5 10H26.5V19L25 17.6L23.5 19V10Z" fill="#9E472A" />
      <line x1="13.5" y1="15" x2="17" y2="15" stroke="#1F4E3D" strokeWidth="1.4" />
      <line x1="13.5" y1="18.5" x2="17" y2="18.5" stroke="#1F4E3D" strokeWidth="1.4" />
      <line x1="13.5" y1="22" x2="16.5" y2="22" stroke="#1F4E3D" strokeWidth="1.4" />
    </svg>
  );
}

// ============================================================================
// FOLHA DE ESTILOS EDITORIAL (TIPOGRAFIA AUTORAL E CONTRASTE LIMPO)
// ============================================================================
const EDITORIAL_GLOBAL_CSS = [
  "@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Newsreader:ital,opsz,wght@0,6..72,500;0,6..72,700;1,6..72,400&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');",
  '.groovy-editorial-root { background-color: #FBF9F5 !important; color: #181715 !important; font-family: "Plus Jakarta Sans", system-ui, -apple-system, sans-serif; }',
  '.groovy-editorial-root h1, .groovy-editorial-root h2, .groovy-editorial-root h3, .groovy-editorial-root .font-editorial { font-family: "Newsreader", Georgia, serif; }',
  '.groovy-editorial-root .font-mono { font-family: "IBM Plex Mono", monospace; }',
  '.groovy-editorial-root input, .groovy-editorial-root select, .groovy-editorial-root textarea { background-color: #FFFFFF !important; color: #181715 !important; border-color: #D8D1C5 !important; }',
  '.groovy-editorial-root input::placeholder, .groovy-editorial-root textarea::placeholder { color: #787166 !important; opacity: 1 !important; }'
].join('\n');

// ============================================================================
// DICIONÁRIO BILINGUE (PT / EN) SEM TRAVESSÕES DECORATIVOS
// ============================================================================
const TRANSLATIONS = {
  pt: {
    tagline: 'Clube Literário e Diário de Leitura',
    myShelf: 'A Minha Estante',
    clubAndBuddies: 'Clube e Buddy Reads',
    bookstoreLinks: 'Livraria e Links',
    myProfile: 'O Meu Perfil',
    newsletterAdmin: 'Newsletter e Admin',
    newBookBtn: 'Novo Livro',
    annualGoal: 'Objetivo Anual',
    editGoal: 'Editar Meta',
    booksRead: 'Lidos',
    pagesRead: 'Páginas',
    wrappedPng: 'Resumo PNG',
    vinylTimer: 'Temporizador de Leitura',
    startReading: 'Iniciar Leitura',
    pauseReading: 'Pausar',
    finishSession: 'Registar Páginas',
    moodPrompt: 'Filtrar por ambiente de leitura',
    allBooks: 'Todos',
    readingNow: 'A Ler',
    readDone: 'Lidos',
    tbrWant: 'TBR (Quero Ler)',
    dnfShelved: 'DNF',
    spinTbr: 'Sortear TBR',
    filterPlaceholder: 'Filtrar título, autor ou trope...',
    thematicLists: 'Listas Temáticas:',
    updateProgress: 'Registar Progresso',
    storiesCard: 'Cartão Partilha',
    buyBook: 'Comprar Livro',
    statsEqualizer: 'Métricas Reais de Leitura',
    buddyReads: 'Buddy Reads',
    clubFeed: 'Atividade do Clube',
    searchCatalogPlaceholder: 'Pesquisar metadados no Google Livros ou Open Library...',
    searchBtn: 'Pesquisar',
    searching: 'A procurar...',
    privacyPolicy: 'Política de Privacidade',
    termsOfService: 'Termos e Serviços'
  },
  en: {
    tagline: 'Literary Club and Reading Journal',
    myShelf: 'My Bookshelf',
    clubAndBuddies: 'Club and Buddy Reads',
    bookstoreLinks: 'Bookstore and Links',
    myProfile: 'My Profile',
    newsletterAdmin: 'Newsletter and Admin',
    newBookBtn: 'New Book',
    annualGoal: 'Annual Goal',
    editGoal: 'Edit Goal',
    booksRead: 'Read',
    pagesRead: 'Pages',
    wrappedPng: 'Summary PNG',
    vinylTimer: 'Reading Timer',
    startReading: 'Start Reading',
    pauseReading: 'Pause',
    finishSession: 'Log Pages',
    moodPrompt: 'Filter by reading mood',
    allBooks: 'All',
    readingNow: 'Reading',
    readDone: 'Read',
    tbrWant: 'TBR (Want to Read)',
    dnfShelved: 'DNF',
    spinTbr: 'Pick from TBR',
    filterPlaceholder: 'Filter title, author or trope...',
    thematicLists: 'Thematic Lists:',
    updateProgress: 'Log Progress',
    storiesCard: 'Share Card',
    buyBook: 'Buy Book',
    statsEqualizer: 'Your Reading Metrics',
    buddyReads: 'Buddy Reads',
    clubFeed: 'Club Activity',
    searchCatalogPlaceholder: 'Search metadata in Google Books or Open Library...',
    searchBtn: 'Search',
    searching: 'Searching...',
    privacyPolicy: 'Privacy Policy',
    termsOfService: 'Terms of Service'
  }
};

const MOODS = [
  { id: 'acolhedor', labelPt: 'Leitura Acolhedora', labelEn: 'Cozy Read' },
  { id: 'imparavel', labelPt: 'Ritmo Intenso', labelEn: 'Fast Paced' },
  { id: 'leve', labelPt: 'Leve e Divertido', labelEn: 'Light and Fun' },
  { id: 'fantasia', labelPt: 'Fantasia Imersiva', labelEn: 'Immersive Fantasy' },
  { id: 'emocional', labelPt: 'Carga Emocional', labelEn: 'Emotional Depth' }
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

const MONOGRAM_BADGES = [
  { id: 'forest', label: 'A', bg: 'bg-[#1F4E3D] text-[#FBF9F5]' },
  { id: 'terracotta', label: 'B', bg: 'bg-[#9E472A] text-[#FBF9F5]' },
  { id: 'slate', label: 'C', bg: 'bg-[#2C3E50] text-[#FBF9F5]' },
  { id: 'ochre', label: 'D', bg: 'bg-[#8A6228] text-[#FBF9F5]' },
  { id: 'charcoal', label: 'E', bg: 'bg-[#2B2927] text-[#FBF9F5]' }
];

const BOOK_SPINE_PALETTES = [
  { bg: 'bg-[#1F4E3D]', border: 'border-[#16382C]', accent: 'text-[#D6E6DF]' },
  { bg: 'bg-[#9E472A]', border: 'border-[#7A351E]', accent: 'text-[#F5DDD5]' },
  { bg: 'bg-[#2C3E50]', border: 'border-[#1F2D3A]', accent: 'text-[#DCE4EC]' },
  { bg: 'bg-[#5B4B3A]', border: 'border-[#423629]', accent: 'text-[#EAE3DC]' }
];

// ============================================================================
// CAPA EDITORIAL TIPOGRÁFICA (LIVRE DE DIREITOS DE AUTOR E SEM FOTOS DE IA)
// ============================================================================
function EditorialBookCover({ title, author, paletteIndex = 0, size = 'md' }) {
  const palette = BOOK_SPINE_PALETTES[paletteIndex % BOOK_SPINE_PALETTES.length];
  const sizeClasses =
    size === 'xs'
      ? 'w-11 h-16 rounded text-[8px] p-1.5'
      : size === 'sm'
      ? 'w-16 h-24 rounded text-[9px] p-2'
      : 'w-24 h-36 sm:w-28 sm:h-40 rounded text-xs p-2.5';

  return (
    <div
      className={
        sizeClasses +
        ' shrink-0 ' +
        palette.bg +
        ' ' +
        palette.border +
        ' border flex flex-col justify-between text-[#FBF9F5] select-none shadow-sm'
      }
    >
      <div className="border-t border-b border-white/25 py-1">
        <span className="font-editorial font-bold leading-tight line-clamp-3 block">{title}</span>
      </div>
      <span className={'font-mono text-[8px] uppercase tracking-wider truncate ' + palette.accent}>
        {author}
      </span>
    </div>
  );
}

// ============================================================================
// ESTADO INICIAL LIMPO (SEM REVIEWS FALSAS, SEM MÉTRICAS FALSAS, SEM CONTAS FICTÍCIAS)
// ============================================================================
const INITIAL_APP_STATE = {
  users: [
    {
      id: 'user-founder',
      name: 'Sofia',
      handle: '@s0fialibrary',
      email: 's0fialibrary.bookreviews@gmail.com',
      password: '123abc',
      role: 'founder',
      newsletterOptIn: true,
      avatarId: 'forest',
      bio: 'Fundadora da GroovyReads.',
      instagramHandle: '@s0fialibrary',
      tiktokHandle: '@s0fialibrary',
      youtubeHandle: '',
      annualGoal: 25,
      pagesPerHour: 40,
      readingDays: [],
      customLists: ['Leitura Atual'],
      promoCodes: [],
      joinedAt: '2026-12-11'
    }
  ],
  books: [],
  buddyReads: [],
  readingClubs: [],
  creatorAffiliates: [],
  feedPosts: []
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
          readingClubs: parsed.readingClubs || []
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

  // Definir favicon vetorial próprio da GroovyReads no documento
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const svgIcon =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">' +
      '<rect x="2" y="2" width="36" height="36" rx="6" fill="#1F4E3D"/>' +
      '<rect x="11" y="10" width="8" height="19" rx="1.5" fill="#FBF9F5"/>' +
      '<rect x="21" y="10" width="8" height="19" rx="1.5" fill="#F3EFE6"/>' +
      '<path d="M23.5 10H26.5V19L25 17.6L23.5 19V10Z" fill="#9E472A"/>' +
      '</svg>';
    let link = document.querySelector("link[rel~='icon']");
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.href = 'data:image/svg+xml,' + encodeURIComponent(svgIcon);
  }, []);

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

  // Navegação e UI
  const [activeTab, setActiveTab] = useState('shelf');
  const [toastMessage, setToastMessage] = useState('');
  const [publicBioHandle, setPublicBioHandle] = useState('');
  const [legalModalType, setLegalModalType] = useState(null);

  // Autenticação e Recuperação de Palavra-passe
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
    newsletterOptIn: true,
    acceptedLegal: false
  });

  // Filtros da Estante
  const [shelfFilter, setShelfFilter] = useState('all');
  const [selectedMoodFilter, setSelectedMoodFilter] = useState('');
  const [selectedCustomList, setSelectedCustomList] = useState('');
  const [searchShelfQuery, setSearchShelfQuery] = useState('');
  const [showNewListModal, setShowNewListModal] = useState(false);
  const [newListName, setNewListName] = useState('');

  // Temporizador de Leitura
  const [timerBookId, setTimerBookId] = useState('');
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  // Modais de Livros
  const [showAddBookModal, setShowAddBookModal] = useState(false);
  const [catalogSearchQuery, setCatalogSearchQuery] = useState('');
  const [catalogResults, setCatalogResults] = useState([]);
  const [catalogSearchAttempted, setCatalogSearchAttempted] = useState(false);
  const [isSearchingCatalog, setIsSearchingCatalog] = useState(false);
  const [newBookForm, setNewBookForm] = useState({
    title: '',
    author: '',
    totalPages: 320,
    currentPage: 0,
    status: 'tbr',
    format: 'physical',
    mood: 'fantasia',
    tropes: ['Enemies to Lovers'],
    customLists: [],
    affiliateUrl: '',
    affiliateStore: 'Comprar na Wook',
    isPrivate: false
  });

  const [editingBookModal, setEditingBookModal] = useState(null);
  const [progressModalBook, setProgressModalBook] = useState(null);
  const [progressInputPage, setProgressInputPage] = useState(0);
  const [progressInputQuote, setProgressInputQuote] = useState('');
  const [progressShareFeed, setProgressShareFeed] = useState(true);

  const [bookToDelete, setBookToDelete] = useState(null);
  const [showTbrJarModal, setShowTbrJarModal] = useState(false);
  const [tbrMaxPages, setTbrMaxPages] = useState(450);
  const [tbrTropeFilter, setTbrTropeFilter] = useState('');
  const [tbrPickedBook, setTbrPickedBook] = useState(null);
  const [isSpinningTbr, setIsSpinningTbr] = useState(false);

  // Estúdio Cartão PNG
  const [socialCardModal, setSocialCardModal] = useState(null);
  const [cardTheme, setCardTheme] = useState('paperLight');
  const [cardFormat, setCardFormat] = useState('story');
  const canvasRef = useRef(null);

  // Clube, Buddy Reads e Diretório de Utilizadores
  const [memberSearchQuery, setMemberSearchQuery] = useState('');
  const [selectedMemberProfile, setSelectedMemberProfile] = useState(null);
  const [buddySearchQuery, setBuddySearchQuery] = useState('');
  const [showCreateBuddyModal, setShowCreateBuddyModal] = useState(false);
  const [newBuddyForm, setNewBuddyForm] = useState({
    bookTitle: '',
    bookAuthor: '',
    invitedHandle: ''
  });
  const [spoilerUnlockedIds, setSpoilerUnlockedIds] = useState({});
  const [buddyCommentDrafts, setBuddyCommentDrafts] = useState({});
  const [feedCommentDrafts, setFeedCommentDrafts] = useState({});

  // Clubes de Leitura (até 3 por Criador)
  const [showCreateClubModal, setShowCreateClubModal] = useState(false);
  const [editingClubModal, setEditingClubModal] = useState(null);
  const [clubMemberInput, setClubMemberInput] = useState({});
  const [clubDiscussionDrafts, setClubDiscussionDrafts] = useState({});
  const [newClubForm, setNewClubForm] = useState({
    name: '',
    description: '',
    currentBookTitle: '',
    currentBookAuthor: '',
    readingGoal: '',
    deadlineDate: ''
  });

  // Livraria e Links
  const [showAddAffiliateModal, setShowAddAffiliateModal] = useState(false);
  const [affiliateCatalogQuery, setAffiliateCatalogQuery] = useState('');
  const [affiliateCatalogResults, setAffiliateCatalogResults] = useState([]);
  const [affiliateSearchAttempted, setAffiliateSearchAttempted] = useState(false);
  const [isSearchingAffiliateCatalog, setIsSearchingAffiliateCatalog] = useState(false);
  const [newAffiliateForm, setNewAffiliateForm] = useState({
    title: '',
    author: '',
    curatorNote: '',
    affiliateUrl: '',
    affiliateStore: 'Comprar na Wook',
    featuredTag: 'Recomendação'
  });
  const [newPromoForm, setNewPromoForm] = useState({ brand: '', code: '', desc: '' });

  // Perfil, Palavra-passe e Eliminar Conta
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [goalInputValue, setGoalInputValue] = useState(25);
  const [showInstallMobileModal, setShowInstallMobileModal] = useState(false);
  const [showDeleteAccountModal, setShowDeleteAccountModal] = useState(false);
  const [deleteAccountConfirmText, setDeleteAccountConfirmText] = useState('');
  const [profileForm, setProfileForm] = useState({
    name: '',
    bio: '',
    avatarId: 'forest',
    isCreator: false,
    instagramHandle: '',
    tiktokHandle: '',
    youtubeHandle: ''
  });
  const [passwordChangeForm, setPasswordChangeForm] = useState({
    newPassword: '',
    confirmPassword: ''
  });

  // Detetar parâmetros URL (?bio=@handle ou recuperação Supabase)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const bioParam = params.get('bio');
    if (bioParam) {
      setPublicBioHandle(bioParam.startsWith('@') ? bioParam : '@' + bioParam);
    }
    const legalParam = params.get('legal');
    if (legalParam === 'privacy' || legalParam === 'terms') {
      setLegalModalType(legalParam);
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

  // Dados derivados reais do utilizador autenticado
  const currentUser = useMemo(
    () => appState.users.find((u) => u.id === currentUserId) || null,
    [appState.users, currentUserId]
  );

  useEffect(() => {
    if (!currentUser) return;
    setProfileForm({
      name: currentUser.name || '',
      bio: currentUser.bio || '',
      avatarId: currentUser.avatarId || 'forest',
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

  const userBadge = useMemo(
    () => MONOGRAM_BADGES.find((a) => a.id === currentUser?.avatarId) || MONOGRAM_BADGES[0],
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
    triggerHaptic(15);
    if (!userProfileBioUrl) return;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(userProfileBioUrl).catch(() => {});
    }
    showNotification(
      lang === 'en' ? 'Public profile link copied.' : 'Link público do perfil copiado.'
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
  // AUTENTICAÇÃO, RECUPERAÇÃO E ELIMINAÇÃO DEFINITIVA DE CONTA
  // ============================================================================
  const handleLogin = async (e) => {
    e.preventDefault();
    triggerHaptic(15);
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
            avatarId: 'forest',
            bio: '',
            annualGoal: 25,
            pagesPerHour: 40,
            readingDays: [],
            customLists: ['Leitura Atual'],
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
          ? 'No account found with this email.'
          : 'Não foi encontrada nenhuma conta com este email.'
      );
      return;
    }

    if (foundUser.password && foundUser.password !== loginPassword) {
      setAuthError(
        lang === 'en'
          ? 'Incorrect password. Try again or reset your password.'
          : 'Palavra-passe incorreta. Tenta novamente ou usa a opção de recuperação.'
      );
      return;
    }

    setCurrentUserId(foundUser.id);
    setLoginEmail('');
    setLoginPassword('');
    showNotification(
      lang === 'en'
        ? 'Welcome back, ' + foundUser.name + '.'
        : 'Sessão iniciada como ' + foundUser.name + '.'
    );
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    triggerHaptic(18);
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

    if (!registerForm.acceptedLegal) {
      setAuthError(
        lang === 'en'
          ? 'Please accept the Terms of Service and Privacy Policy to continue.'
          : 'Aceita os Termos e Serviços e a Política de Privacidade para criar conta.'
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
      avatarId: registerForm.isCreator ? 'terracotta' : 'forest',
      bio: '',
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
      customLists: ['Leitura Atual'],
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
        ? 'Account created. Welcome, ' + newUser.name + '.'
        : 'Conta criada. Bem-vindo(a), ' + newUser.name + '.'
    );
  };

  const handleForgotPasswordSubmit = async (e) => {
    e.preventDefault();
    triggerHaptic(15);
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
            '. Check your inbox or set a new strong password below:'
          : 'Email de recuperação enviado para ' +
            targetEmail +
            '. Verifica a caixa de entrada ou define uma nova palavra-passe abaixo:'
        : lang === 'en'
        ? 'Set your new strong password below for ' + targetEmail + ':'
        : 'Define abaixo a tua nova palavra-passe segura para ' + targetEmail + ':'
    );
  };

  const handleCompletePasswordReset = async (e) => {
    e.preventDefault();
    triggerHaptic(18);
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
        ? 'Password updated. You can now sign in.'
        : 'Palavra-passe guardada. Já podes iniciar sessão.'
    );
  };

  const handleChangeOwnPassword = async (e) => {
    e.preventDefault();
    triggerHaptic(18);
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
        ? 'Password saved permanently.'
        : 'Nova palavra-passe guardada com sucesso.'
    );
  };

  const handleDeleteOwnAccount = () => {
    triggerHaptic([25, 40, 25]);
    if (!currentUser) return;
    const targetId = currentUser.id;
    const targetHandle = currentUser.handle;

    const nextState = {
      ...appState,
      users: appState.users.filter((u) => u.id !== targetId),
      books: appState.books.filter((b) => b.userId !== targetId),
      buddyReads: appState.buddyReads.filter((br) => br.hostId !== targetId),
      readingClubs: (appState.readingClubs || [])
        .filter((c) => c.creatorId !== targetId)
        .map((c) => ({
          ...c,
          members: (c.members || []).filter((m) => m !== targetHandle)
        })),
      creatorAffiliates: appState.creatorAffiliates.filter((a) => a.creatorId !== targetId),
      feedPosts: appState.feedPosts.filter((p) => p.userId !== targetId)
    };

    setAppState(nextState);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch (e) {
      // ignora
    }
    setShowDeleteAccountModal(false);
    setDeleteAccountConfirmText('');
    setCurrentUserId(null);
    showNotification(
      lang === 'en'
        ? 'Your account and all associated data have been permanently deleted.'
        : 'A tua conta e todos os dados associados foram apagados permanentemente.'
    );
  };

  // ============================================================================
  // PESQUISA DE METADADOS (OPEN LIBRARY + GOOGLE BOOKS + ITUNES BOOKS)
  // ============================================================================
  const handleSearchCatalogBooks = async (queryText, target = 'newBook') => {
    triggerHaptic(10);
    const q = (queryText || '').trim();
    if (!q) return;

    if (target === 'affiliate') {
      setIsSearchingAffiliateCatalog(true);
      setAffiliateSearchAttempted(true);
    } else {
      setIsSearchingCatalog(true);
      setCatalogSearchAttempted(true);
    }

    try {
      const encoded = encodeURIComponent(q);
      const [olRes, gbRes, itunesRes] = await Promise.allSettled([
        fetch(
          'https://openlibrary.org/search.json?q=' +
            encoded +
            '&limit=8&fields=key,title,author_name,number_of_pages_median'
        ),
        fetch('https://www.googleapis.com/books/v1/volumes?q=' + encoded + '&maxResults=6'),
        fetch('https://itunes.apple.com/search?term=' + encoded + '&media=ebook&limit=6')
      ]);

      const combined = [];
      const seenKeys = new Set();

      const pushUniqueBook = (entry) => {
        const dedupeKey =
          (entry.title || '').trim().toLowerCase() +
          '::' +
          (entry.author || '').trim().toLowerCase();
        if (!entry.title || seenKeys.has(dedupeKey)) return;
        seenKeys.add(dedupeKey);
        combined.push(entry);
      };

      if (olRes.status === 'fulfilled' && olRes.value.ok) {
        const olData = await olRes.value.json();
        (olData.docs || []).forEach((doc, idx) => {
          pushUniqueBook({
            id: doc.key || 'ol-' + idx,
            title: doc.title || '',
            author: (doc.author_name && doc.author_name[0]) || 'Autor(a)',
            pages: doc.number_of_pages_median || 320,
            source: 'Open Library'
          });
        });
      }

      if (gbRes.status === 'fulfilled' && gbRes.value.ok) {
        const gbData = await gbRes.value.json();
        (gbData.items || []).forEach((item, idx) => {
          const info = item.volumeInfo || {};
          pushUniqueBook({
            id: item.id || 'gb-' + idx,
            title: info.title || '',
            author: (info.authors && info.authors.join(', ')) || 'Autor(a)',
            pages: info.pageCount || 320,
            source: 'Google Books'
          });
        });
      }

      if (itunesRes.status === 'fulfilled' && itunesRes.value.ok) {
        const itData = await itunesRes.value.json();
        (itData.results || []).forEach((item, idx) => {
          pushUniqueBook({
            id: 'it-' + (item.trackId || idx),
            title: item.trackName || '',
            author: item.artistName || 'Autor(a)',
            pages: 320,
            source: 'Apple Books'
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
          : 'Não foi possível pesquisar o catálogo agora.'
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
  // GESTÃO DE LIVROS E PROGRESSO
  // ============================================================================
  const handleAddBook = (e) => {
    e.preventDefault();
    triggerHaptic(18);
    if (!currentUser || !newBookForm.title.trim()) return;
    const createdBook = {
      id: 'book-' + Date.now(),
      userId: currentUser.id,
      title: newBookForm.title.trim(),
      author: newBookForm.author.trim() || 'Autor(a)',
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
      paletteIndex: appState.books.length % BOOK_SPINE_PALETTES.length,
      updatedAt: Date.now()
    };

    setAppState((prev) => ({
      ...prev,
      books: [createdBook, ...prev.books]
    }));
    setShowAddBookModal(false);
    setCatalogResults([]);
    setCatalogSearchAttempted(false);
    setCatalogSearchQuery('');
    setNewBookForm({
      title: '',
      author: '',
      totalPages: 320,
      currentPage: 0,
      status: 'tbr',
      format: 'physical',
      mood: 'fantasia',
      tropes: ['Enemies to Lovers'],
      customLists: [],
      affiliateUrl: '',
      affiliateStore: 'Comprar na Wook',
      isPrivate: false
    });
    showNotification(
      lang === 'en' ? 'Book added to your shelf.' : 'Livro adicionado à tua estante.'
    );
  };

  const handleSaveBookEdits = (e) => {
    e.preventDefault();
    triggerHaptic(15);
    if (!editingBookModal) return;
    setAppState((prev) => ({
      ...prev,
      books: prev.books.map((b) =>
        b.id === editingBookModal.id ? { ...editingBookModal, updatedAt: Date.now() } : b
      )
    }));
    setEditingBookModal(null);
    showNotification(lang === 'en' ? 'Book updated.' : 'Detalhes do livro atualizados.');
  };

  const handleConfirmDeleteBook = () => {
    triggerHaptic(20);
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
    triggerHaptic(18);
    if (!progressModalBook || !currentUser) return;
    const total = Math.max(1, Number(progressModalBook.totalPages) || 1);
    const nextPage = Math.min(total, Math.max(0, Number(progressInputPage) || 0));
    const finished = nextPage >= total;
    const pct = Math.round((nextPage / total) * 100);
    const todayStr = new Date().toISOString().slice(0, 10);

    const updatedBooks = appState.books.map((b) => {
      if (b.id !== progressModalBook.id) return b;
      return {
        ...b,
        currentPage: nextPage,
        status: finished ? 'read' : b.status === 'tbr' ? 'reading' : b.status,
        favoriteQuote: progressInputQuote.trim() || b.favoriteQuote,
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
          bookAuthor: progressModalBook.author,
          paletteIndex: progressModalBook.paletteIndex || 0,
          actionText: finished
            ? 'concluiu a leitura de'
            : 'chegou à página ' + nextPage + ' (' + pct + '%) de',
          note: progressInputQuote.trim(),
          likes: 0,
          comments: [],
          createdAt: new Date().toLocaleDateString('pt-PT')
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
        ? 'Livro concluído e registado.'
        : 'Progresso registado: pág. ' + nextPage + ' (' + pct + '%).'
    );
  };

  const handleSetBookRating = (bookId, star) => {
    triggerHaptic(10);
    setAppState((prev) => ({
      ...prev,
      books: prev.books.map((b) => (b.id === bookId ? { ...b, rating: star } : b))
    }));
  };

  const handleToggleBookStatus = (bookId, status) => {
    triggerHaptic(12);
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
    triggerHaptic(20);
    const candidates = userBooks.filter((b) => {
      if (b.status !== 'tbr') return false;
      if ((Number(b.totalPages) || 0) > Number(tbrMaxPages)) return false;
      if (tbrTropeFilter && !(b.tropes || []).includes(tbrTropeFilter)) return false;
      return true;
    });

    if (candidates.length === 0) {
      showNotification(
        lang === 'en'
          ? 'No TBR books match those filters.'
          : 'Nenhum livro na tua TBR corresponde a esses filtros.'
      );
      return;
    }

    setIsSpinningTbr(true);
    setTimeout(() => {
      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      setTbrPickedBook(chosen);
      setIsSpinningTbr(false);
    }, 350);
  };

  // ============================================================================
  // GERADOR DE CARTÕES PNG EDITORIAIS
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

    if (cardTheme === 'forestDark') {
      ctx.fillStyle = '#162921';
    } else if (cardTheme === 'terracottaWarm') {
      ctx.fillStyle = '#F3EBE1';
    } else {
      ctx.fillStyle = '#FBF9F5';
    }
    ctx.fillRect(0, 0, width, height);

    const isDark = cardTheme === 'forestDark';
    const primaryText = isDark ? '#FBF9F5' : '#181715';
    const secondaryText = isDark ? '#B7CEC4' : '#57524A';
    const accentColor = isDark ? '#D4A373' : '#1F4E3D';

    ctx.strokeStyle = isDark ? 'rgba(251, 249, 245, 0.25)' : 'rgba(24, 23, 21, 0.18)';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, width - 56, height - 56);

    ctx.fillStyle = accentColor;
    ctx.font = 'bold 15px monospace';
    ctx.fillText('GROOVYREADS • DIÁRIO LITERÁRIO', 48, 76);

    if (socialCardModal.type === 'wrapped') {
      ctx.fillStyle = primaryText;
      ctx.font = 'bold 40px Georgia, serif';
      ctx.fillText('Resumo de Leitura', 48, 150);
      ctx.fillStyle = secondaryText;
      ctx.font = '18px monospace';
      ctx.fillText(currentUser.handle, 48, 188);

      ctx.fillStyle = primaryText;
      ctx.font = 'bold 58px Georgia, serif';
      ctx.fillText(readBooksCount + ' Livros', 48, 295);
      ctx.fillText(totalPagesRead + ' Páginas', 48, 375);

      ctx.fillStyle = accentColor;
      ctx.font = 'bold 20px monospace';
      ctx.fillText('META ANUAL: ' + goalPercent + '% CONCLUÍDA', 48, 455);
    } else {
      const b = socialCardModal.book;
      const pct = Math.round(((b.currentPage || 0) / Math.max(1, b.totalPages || 1)) * 100);
      ctx.fillStyle = primaryText;
      ctx.font = 'bold 34px Georgia, serif';
      ctx.fillText(b.title.slice(0, 28), 48, 165);

      ctx.fillStyle = secondaryText;
      ctx.font = '20px sans-serif';
      ctx.fillText(b.author, 48, 205);

      ctx.fillStyle = accentColor;
      ctx.font = 'bold 44px Georgia, serif';
      ctx.fillText(pct + '% concluído', 48, 300);

      ctx.fillStyle = primaryText;
      ctx.font = '18px monospace';
      ctx.fillText('Página ' + b.currentPage + ' de ' + b.totalPages, 48, 345);

      if (b.favoriteQuote) {
        ctx.fillStyle = secondaryText;
        ctx.font = 'italic 19px Georgia, serif';
        ctx.fillText('"' + b.favoriteQuote.slice(0, 44) + '..."', 48, 425);
      }
    }

    ctx.fillStyle = secondaryText;
    ctx.font = '15px monospace';
    ctx.fillText(currentUser.handle + ' • groovyreads', 48, height - 54);
  }, [socialCardModal, cardTheme, cardFormat, currentUser, readBooksCount, totalPagesRead, goalPercent]);

  const handleDownloadSocialCard = () => {
    triggerHaptic(15);
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = 'groovyreads-resumo.png';
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
    showNotification(lang === 'en' ? 'PNG card downloaded.' : 'Cartão PNG transferido.');
  };

  // ============================================================================
  // CONTEÚDO DAS PÁGINAS LEGAIS (POLÍTICA DE PRIVACIDADE E TERMOS E SERVIÇOS)
  // ============================================================================
  const renderLegalModal = () => {
    if (!legalModalType) return null;
    const isPrivacy = legalModalType === 'privacy';
    return (
      <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
        <div className="bg-[#FBF9F5] border border-[#D8D1C5] rounded-md w-full max-w-2xl p-6 sm:p-8 space-y-5 my-8 max-h-[88vh] overflow-y-auto text-[#181715]">
          <div className="flex items-center justify-between border-b border-[#E5DFD3] pb-4">
            <div className="flex items-center gap-2.5">
              {isPrivacy ? (
                <ShieldCheck className="w-5 h-5 text-[#1F4E3D]" />
              ) : (
                <Scale className="w-5 h-5 text-[#1F4E3D]" />
              )}
              <h2 className="font-editorial text-2xl font-bold">
                {isPrivacy ? t.privacyPolicy : t.termsOfService}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                triggerHaptic(10);
                setLegalModalType(null);
              }}
              className="p-1.5 text-[#57524A] hover:text-[#181715]"
            >
              <XCircle className="w-5 h-5" />
            </button>
          </div>

          {isPrivacy ? (
            <div className="space-y-4 text-xs sm:text-sm text-[#3F3C36] leading-relaxed">
              <p className="font-mono text-[11px] text-[#787166]">
                Última atualização: 11 de dezembro de 2026 • Conformidade RGPD (UE)
              </p>
              <section className="space-y-1">
                <h3 className="font-editorial text-base font-bold text-[#181715]">
                  1. Responsável pelo Tratamento de Dados
                </h3>
                <p>
                  A GroovyReads é operada pela sua fundadora e equipa de administração, contactável
                  através do endereço eletrónico <strong>{FOUNDER_ADMIN_EMAIL}</strong>.
                </p>
              </section>
              <section className="space-y-1">
                <h3 className="font-editorial text-base font-bold text-[#181715]">
                  2. Dados Pessoais Recolhidos
                </h3>
                <p>
                  Recolhemos apenas os dados estritamente necessários ao funcionamento da conta e
                  do clube literário: nome de apresentação, endereço de email, identificador
                  (@handle), redes sociais opcionais indicadas por criadores de conteúdo, listas de
                  leitura, progresso de páginas e mensagens publicadas nos clubes ou Buddy Reads.
                </p>
              </section>
              <section className="space-y-1">
                <h3 className="font-editorial text-base font-bold text-[#181715]">
                  3. Finalidade e Base Legal
                </h3>
                <p>
                  Os dados são tratados para execução do serviço solicitado pelo utilizador
                  (gestão da estante pessoal, participação em clubes de leitura e recuperação de
                  palavra-passe) e, apenas mediante consentimento explícito, para envio da
                  newsletter literária. Não vendemos nem cedemos dados pessoais a terceiros.
                </p>
              </section>
              <section className="space-y-1">
                <h3 className="font-editorial text-base font-bold text-[#181715]">
                  4. Direitos do Titular e Eliminação de Conta
                </h3>
                <p>
                  Nos termos do Regulamento Geral sobre a Proteção de Dados (RGPD), o utilizador
                  pode aceder, retificar ou apagar definitivamente a sua conta e todos os dados
                  associados a qualquer momento através da opção <strong>Apagar Conta</strong> na
                  aba <strong>O Meu Perfil</strong>.
                </p>
              </section>
            </div>
          ) : (
            <div className="space-y-4 text-xs sm:text-sm text-[#3F3C36] leading-relaxed">
              <p className="font-mono text-[11px] text-[#787166]">
                Última atualização: 11 de dezembro de 2026
              </p>
              <section className="space-y-1">
                <h3 className="font-editorial text-base font-bold text-[#181715]">
                  1. Aceitação dos Termos
                </h3>
                <p>
                  Ao criar uma conta ou utilizar a plataforma GroovyReads, o utilizador concorda
                  com os presentes Termos e Serviços e compromete-se a manter uma conduta
                  respeitosa na comunidade.
                </p>
              </section>
              <section className="space-y-1">
                <h3 className="font-editorial text-base font-bold text-[#181715]">
                  2. Conta e Segurança
                </h3>
                <p>
                  Cada utilizador é responsável pela confidencialidade da sua palavra-passe e pela
                  atividade realizada na sua conta. Recomenda-se a utilização de palavras-passe
                  fortes e exclusivas.
                </p>
              </section>
              <section className="space-y-1">
                <h3 className="font-editorial text-base font-bold text-[#181715]">
                  3. Conteúdo Gerado pelos Utilizadores e Direitos de Autor
                </h3>
                <p>
                  Os utilizadores mantêm a titularidade das suas notas de leitura, comentários e
                  recomendações. É proibida a publicação de material protegido por direitos de
                  autor sem autorização, spam ou discurso ofensivo.
                </p>
              </section>
              <section className="space-y-1">
                <h3 className="font-editorial text-base font-bold text-[#181715]">
                  4. Hiperligações Externas e Afiliação
                </h3>
                <p>
                  A secção Livraria e Links pode conter hiperligações de afiliação para livrarias
                  parceiras. As compras são processadas diretamente nos respetivos sites externos.
                </p>
              </section>
            </div>
          )}

          <div className="pt-2 border-t border-[#E5DFD3] flex justify-end">
            <button
              type="button"
              onClick={() => {
                triggerHaptic(10);
                setLegalModalType(null);
              }}
              className="px-5 py-2 rounded-md bg-[#1F4E3D] text-[#FBF9F5] font-semibold text-xs"
            >
              Fechar
            </button>
          </div>
        </div>
      </div>
    );
  };

  // ============================================================================
  // PÁGINA PÚBLICA LINK-IN-BIO (?bio=@handle)
  // ============================================================================
  if (publicBioHandle) {
    const bioUser = appState.users.find(
      (u) =>
        (u.handle || '').toLowerCase() === publicBioHandle.toLowerCase() ||
        (u.instagramHandle || '').toLowerCase() === publicBioHandle.toLowerCase() ||
        (u.tiktokHandle || '').toLowerCase() === publicBioHandle.toLowerCase()
    );
    const bioBadge =
      MONOGRAM_BADGES.find((a) => a.id === bioUser?.avatarId) || MONOGRAM_BADGES[0];
    const bioBooks = bioUser
      ? appState.books.filter((b) => b.userId === bioUser.id && !b.isPrivate)
      : [];
    const bioAffiliates = bioUser
      ? appState.creatorAffiliates.filter((a) => a.creatorId === bioUser.id)
      : [];

    return (
      <div
        style={{ backgroundColor: '#FBF9F5', color: '#181715', minHeight: '100vh' }}
        className="groovy-editorial-root min-h-screen bg-[#FBF9F5] text-[#181715] p-4 sm:p-8"
      >
        <style>{EDITORIAL_GLOBAL_CSS}</style>
        <div className="max-w-xl mx-auto space-y-6">
          <div className="flex items-center justify-between border-b border-[#E5DFD3] pb-3">
            <div className="flex items-center gap-2">
              <GroovyBrandIcon className="w-7 h-7" />
              <span className="font-mono text-xs text-[#1F4E3D] font-semibold">
                GROOVYREADS • PERFIL PÚBLICO
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                triggerHaptic(10);
                setPublicBioHandle('');
              }}
              className="px-3 py-1.5 rounded-md bg-white border border-[#D8D1C5] text-xs font-semibold text-[#181715]"
            >
              {lang === 'en' ? 'Back to App' : 'Voltar à App'}
            </button>
          </div>

          {bioUser ? (
            <div className="bg-white border border-[#D8D1C5] rounded-md p-6 space-y-5">
              <div className="flex items-center gap-4">
                <div
                  className={
                    'w-16 h-16 rounded-md ' +
                    bioBadge.bg +
                    ' flex items-center justify-center font-editorial text-2xl font-bold'
                  }
                >
                  {(bioUser.name || 'G').charAt(0).toUpperCase()}
                </div>
                <div>
                  <h1 className="font-editorial text-2xl font-bold text-[#181715]">
                    {bioUser.name}
                  </h1>
                  <p className="font-mono text-xs text-[#1F4E3D]">{bioUser.handle}</p>
                  {bioUser.bio && <p className="text-xs text-[#57524A] mt-1">{bioUser.bio}</p>}
                </div>
              </div>

              {bioAffiliates.length > 0 && (
                <div className="space-y-2">
                  <h2 className="font-mono text-[10px] uppercase text-[#1F4E3D] font-semibold">
                    {lang === 'en' ? 'Recommended Books and Links' : 'Livros Recomendados e Links'}
                  </h2>
                  {bioAffiliates.map((a) => (
                    <a
                      key={a.id}
                      href={a.affiliateUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block p-3.5 rounded-md bg-[#FBF9F5] hover:bg-[#F3EFE6] border border-[#D8D1C5] text-xs font-semibold text-[#181715] flex items-center justify-between"
                    >
                      <span>{a.title}</span>
                      <span className="text-[#1F4E3D]">{a.affiliateStore}</span>
                    </a>
                  ))}
                </div>
              )}

              <div className="space-y-2">
                <h2 className="font-mono text-[10px] uppercase text-[#57524A] font-semibold">
                  {lang === 'en' ? 'Public Bookshelf' : 'Estante Pública'} ({bioBooks.length})
                </h2>
                {bioBooks.length > 0 ? (
                  bioBooks.map((b) => (
                    <div
                      key={b.id}
                      className="p-3 rounded-md bg-[#FBF9F5] border border-[#E5DFD3] flex items-center justify-between text-xs"
                    >
                      <span className="font-semibold text-[#181715] truncate">{b.title}</span>
                      <span className="font-mono text-[10px] text-[#1F4E3D] uppercase">
                        {b.status}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-[#787166]">
                    {lang === 'en'
                      ? 'No public books added yet.'
                      : 'Ainda sem livros públicos adicionados.'}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white border border-[#D8D1C5] rounded-md p-6 text-center text-xs text-[#57524A]">
              {lang === 'en' ? 'Profile not found.' : 'Perfil não encontrado.'}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ============================================================================
  // ECRÃ DE AUTENTICAÇÃO (LOGIN / REGISTO / RECUPERAÇÃO)
  // ============================================================================
  if (!currentUser) {
    const regPwdCheck = validateStrongPassword(registerForm.password);
    const resetPwdCheck = validateStrongPassword(resetNewPassword);

    return (
      <div
        style={{ backgroundColor: '#FBF9F5', color: '#181715', minHeight: '100vh' }}
        className="groovy-editorial-root min-h-screen bg-[#FBF9F5] text-[#181715] flex flex-col justify-between p-4"
      >
        <style>{EDITORIAL_GLOBAL_CSS}</style>
        {renderLegalModal()}

        {toastMessage && (
          <div className="fixed bottom-5 right-5 z-50 bg-[#181715] text-[#FBF9F5] px-4 py-3 rounded-md shadow-md text-xs font-medium">
            {toastMessage}
          </div>
        )}

        <div className="flex-1 flex items-center justify-center py-8">
          <div className="w-full max-w-md bg-white border border-[#D8D1C5] rounded-md p-6 sm:p-8 space-y-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-[#E5DFD3] pb-4">
              <div className="flex items-center gap-3">
                <GroovyBrandIcon className="w-10 h-10" />
                <div>
                  <h1 className="font-editorial text-2xl font-bold text-[#181715]">GroovyReads</h1>
                  <p className="font-mono text-[10px] text-[#57524A] uppercase">{t.tagline}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(10);
                  setLang((l) => (l === 'pt' ? 'en' : 'pt'));
                }}
                className="px-2.5 py-1.5 rounded-md bg-[#FBF9F5] border border-[#D8D1C5] font-mono text-xs font-semibold text-[#181715]"
              >
                {lang === 'pt' ? 'PT' : 'EN'}
              </button>
            </div>

            {(authMode === 'login' || authMode === 'register') && (
              <div className="grid grid-cols-2 gap-2 p-1 rounded-md bg-[#F3EFE6] border border-[#D8D1C5]">
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(10);
                    setAuthError('');
                    setAuthMode('login');
                  }}
                  className={
                    'py-2 rounded-md text-xs font-semibold transition-colors ' +
                    (authMode === 'login'
                      ? 'bg-[#1F4E3D] text-[#FBF9F5]'
                      : 'text-[#57524A] hover:text-[#181715]')
                  }
                >
                  {lang === 'en' ? 'Sign In' : 'Iniciar Sessão'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(10);
                    setAuthError('');
                    setAuthMode('register');
                  }}
                  className={
                    'py-2 rounded-md text-xs font-semibold transition-colors ' +
                    (authMode === 'register'
                      ? 'bg-[#1F4E3D] text-[#FBF9F5]'
                      : 'text-[#57524A] hover:text-[#181715]')
                  }
                >
                  {lang === 'en' ? 'Create Account' : 'Criar Conta'}
                </button>
              </div>
            )}

            {authError && (
              <div className="p-3 rounded-md bg-[#9E472A]/10 border border-[#9E472A] text-xs text-[#9E472A] font-medium">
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
                  className="w-full px-3.5 py-2.5 rounded-md border text-xs"
                />
                <input
                  type="password"
                  required
                  placeholder={lang === 'en' ? 'Password' : 'Palavra-passe'}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-md border text-xs"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(10);
                      setAuthError('');
                      setForgotFeedback('');
                      setForgotEmail(loginEmail);
                      setAuthMode('forgot');
                    }}
                    className="font-mono text-[11px] text-[#1F4E3D] hover:underline"
                  >
                    {lang === 'en' ? 'Forgot password?' : 'Esqueci-me da palavra-passe'}
                  </button>
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-md bg-[#1F4E3D] hover:bg-[#16382C] text-[#FBF9F5] font-semibold text-xs uppercase tracking-wider"
                >
                  {lang === 'en' ? 'Sign In' : 'Entrar'}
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
                  className="w-full px-3.5 py-2.5 rounded-md border text-xs"
                />
                <input
                  type="email"
                  required
                  placeholder="Email"
                  value={registerForm.email}
                  onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-md border text-xs"
                />
                <input
                  type="password"
                  required
                  placeholder={lang === 'en' ? 'Strong Password' : 'Palavra-passe Segura'}
                  value={registerForm.password}
                  onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-md border text-xs"
                />

                <div className="grid grid-cols-2 gap-1.5 p-2.5 rounded-md bg-[#FBF9F5] border border-[#E5DFD3] font-mono text-[10px]">
                  <span className={regPwdCheck.hasMinLen ? 'text-[#1F4E3D] font-semibold' : 'text-[#787166]'}>
                    {regPwdCheck.hasMinLen ? '[OK]' : '[ ]'} Mín. 8 caracteres
                  </span>
                  <span className={regPwdCheck.hasUpper ? 'text-[#1F4E3D] font-semibold' : 'text-[#787166]'}>
                    {regPwdCheck.hasUpper ? '[OK]' : '[ ]'} 1 Maiúscula
                  </span>
                  <span className={regPwdCheck.hasLower ? 'text-[#1F4E3D] font-semibold' : 'text-[#787166]'}>
                    {regPwdCheck.hasLower ? '[OK]' : '[ ]'} 1 Minúscula
                  </span>
                  <span className={regPwdCheck.hasSpecial ? 'text-[#1F4E3D] font-semibold' : 'text-[#787166]'}>
                    {regPwdCheck.hasSpecial ? '[OK]' : '[ ]'} 1 Especial
                  </span>
                </div>

                <div className="bg-[#FBF9F5] border border-[#E5DFD3] rounded-md p-3 space-y-2.5">
                  <p className="text-xs font-semibold text-[#181715]">
                    {lang === 'en'
                      ? 'Are you a book content creator?'
                      : 'És criador(a) de conteúdo literário?'}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic(10);
                        setRegisterForm({ ...registerForm, isCreator: false });
                      }}
                      className={
                        'py-2 rounded-md text-xs font-semibold border ' +
                        (!registerForm.isCreator
                          ? 'bg-[#1F4E3D] border-[#1F4E3D] text-[#FBF9F5]'
                          : 'bg-white border-[#D8D1C5] text-[#57524A]')
                      }
                    >
                      {lang === 'en' ? 'No (Reader)' : 'Não (Leitor/a)'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic(10);
                        setRegisterForm({ ...registerForm, isCreator: true });
                      }}
                      className={
                        'py-2 rounded-md text-xs font-semibold border ' +
                        (registerForm.isCreator
                          ? 'bg-[#1F4E3D] border-[#1F4E3D] text-[#FBF9F5]'
                          : 'bg-white border-[#D8D1C5] text-[#57524A]')
                      }
                    >
                      {lang === 'en' ? 'Yes (Creator)' : 'Sim (Criador/a)'}
                    </button>
                  </div>

                  {registerForm.isCreator && (
                    <div className="space-y-2 pt-1">
                      <input
                        type="text"
                        placeholder="@instagram (Bookstagram)"
                        value={registerForm.instagramHandle}
                        onChange={(e) =>
                          setRegisterForm({ ...registerForm, instagramHandle: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-md border text-xs"
                      />
                      <input
                        type="text"
                        placeholder="@tiktok (BookTok)"
                        value={registerForm.tiktokHandle}
                        onChange={(e) =>
                          setRegisterForm({ ...registerForm, tiktokHandle: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-md border text-xs"
                      />
                      <input
                        type="text"
                        placeholder="@youtube (BookTube)"
                        value={registerForm.youtubeHandle}
                        onChange={(e) =>
                          setRegisterForm({ ...registerForm, youtubeHandle: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-md border text-xs"
                      />
                    </div>
                  )}
                </div>

                <label className="flex items-start gap-2 text-[11px] text-[#57524A]">
                  <input
                    type="checkbox"
                    checked={registerForm.newsletterOptIn}
                    onChange={(e) =>
                      setRegisterForm({ ...registerForm, newsletterOptIn: e.target.checked })
                    }
                    className="mt-0.5 accent-[#1F4E3D]"
                  />
                  <span>
                    {lang === 'en'
                      ? 'Receive club updates and reading recommendations by email'
                      : 'Quero receber novidades do clube e sugestões de leitura por email'}
                  </span>
                </label>

                <label className="flex items-start gap-2 text-[11px] text-[#181715]">
                  <input
                    type="checkbox"
                    required
                    checked={registerForm.acceptedLegal}
                    onChange={(e) =>
                      setRegisterForm({ ...registerForm, acceptedLegal: e.target.checked })
                    }
                    className="mt-0.5 accent-[#1F4E3D]"
                  />
                  <span>
                    Li e aceito os{' '}
                    <button
                      type="button"
                      onClick={() => setLegalModalType('terms')}
                      className="text-[#1F4E3D] underline font-semibold"
                    >
                      {t.termsOfService}
                    </button>{' '}
                    e a{' '}
                    <button
                      type="button"
                      onClick={() => setLegalModalType('privacy')}
                      className="text-[#1F4E3D] underline font-semibold"
                    >
                      {t.privacyPolicy}
                    </button>
                    .
                  </span>
                </label>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-md bg-[#1F4E3D] hover:bg-[#16382C] text-[#FBF9F5] font-semibold text-xs uppercase tracking-wider"
                >
                  {lang === 'en' ? 'Create Account' : 'Criar Conta'}
                </button>
              </form>
            )}

            {(authMode === 'forgot' || authMode === 'reset') && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-editorial text-lg font-bold text-[#181715]">
                    {lang === 'en' ? 'Recover Password' : 'Recuperar Palavra-passe'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(10);
                      setAuthError('');
                      setAuthMode('login');
                    }}
                    className="font-mono text-xs text-[#1F4E3D] underline"
                  >
                    {lang === 'en' ? 'Back' : 'Voltar'}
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
                      className="w-full px-3.5 py-2.5 rounded-md border text-xs"
                    />
                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-md bg-[#1F4E3D] text-[#FBF9F5] font-semibold text-xs uppercase"
                    >
                      {lang === 'en' ? 'Send Recovery Link' : 'Enviar Link de Recuperação'}
                    </button>
                  </form>
                )}

                {forgotFeedback && (
                  <p className="p-3 rounded-md bg-[#1F4E3D]/10 border border-[#1F4E3D]/30 text-xs text-[#1F4E3D]">
                    {forgotFeedback}
                  </p>
                )}

                {(forgotFeedback || authMode === 'reset') && (
                  <form onSubmit={handleCompletePasswordReset} className="space-y-3 pt-1">
                    <input
                      type="password"
                      required
                      placeholder={
                        lang === 'en' ? 'New Strong Password' : 'Nova Palavra-passe Segura'
                      }
                      value={resetNewPassword}
                      onChange={(e) => setResetNewPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-md border text-xs"
                    />
                    <input
                      type="password"
                      required
                      placeholder={
                        lang === 'en' ? 'Confirm New Password' : 'Confirmar Nova Palavra-passe'
                      }
                      value={resetConfirmPassword}
                      onChange={(e) => setResetConfirmPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-md border text-xs"
                    />
                    <div className="grid grid-cols-2 gap-1.5 p-2.5 rounded-md bg-[#FBF9F5] border border-[#E5DFD3] font-mono text-[10px]">
                      <span className={resetPwdCheck.hasMinLen ? 'text-[#1F4E3D]' : 'text-[#787166]'}>
                        {resetPwdCheck.hasMinLen ? '[OK]' : '[ ]'} Mín. 8 caracteres
                      </span>
                      <span className={resetPwdCheck.hasUpper ? 'text-[#1F4E3D]' : 'text-[#787166]'}>
                        {resetPwdCheck.hasUpper ? '[OK]' : '[ ]'} 1 Maiúscula
                      </span>
                      <span className={resetPwdCheck.hasLower ? 'text-[#1F4E3D]' : 'text-[#787166]'}>
                        {resetPwdCheck.hasLower ? '[OK]' : '[ ]'} 1 Minúscula
                      </span>
                      <span
                        className={resetPwdCheck.hasSpecial ? 'text-[#1F4E3D]' : 'text-[#787166]'}
                      >
                        {resetPwdCheck.hasSpecial ? '[OK]' : '[ ]'} 1 Especial
                      </span>
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2.5 rounded-md bg-[#1F4E3D] text-[#FBF9F5] font-semibold text-xs uppercase"
                    >
                      {lang === 'en' ? 'Save New Password' : 'Guardar Nova Palavra-passe'}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Rodapé Legal na Página de Entrada */}
        <footer className="max-w-md mx-auto w-full py-4 border-t border-[#E5DFD3] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#57524A]">
          <span>GroovyReads © 2026</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => {
                triggerHaptic(10);
                setLegalModalType('privacy');
              }}
              className="hover:text-[#1F4E3D] underline"
            >
              {t.privacyPolicy}
            </button>
            <button
              type="button"
              onClick={() => {
                triggerHaptic(10);
                setLegalModalType('terms');
              }}
              className="hover:text-[#1F4E3D] underline"
            >
              {t.termsOfService}
            </button>
          </div>
        </footer>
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
      style={{ backgroundColor: '#FBF9F5', color: '#181715', minHeight: '100vh' }}
      className="groovy-editorial-root min-h-screen bg-[#FBF9F5] text-[#181715] flex flex-col justify-between"
    >
      <style>{EDITORIAL_GLOBAL_CSS}</style>
      {renderLegalModal()}

      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#181715] text-[#FBF9F5] px-4 py-3 rounded-md shadow-md text-xs font-medium">
          {toastMessage}
        </div>
      )}

      <div>
        {/* CABEÇALHO EDITORIAL LIMPO */}
        <header className="sticky top-0 z-30 bg-[#FBF9F5]/95 backdrop-blur-sm border-b border-[#E5DFD3]">
          <div className="max-w-6xl mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <GroovyBrandIcon className="w-9 h-9" />
              <div>
                <h1 className="font-editorial text-xl sm:text-2xl font-bold text-[#181715]">
                  GroovyReads
                </h1>
                <p className="font-mono text-[10px] text-[#57524A] hidden sm:block">{t.tagline}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(10);
                  setShowInstallMobileModal(true);
                }}
                className="px-3 py-2 rounded-md bg-white hover:bg-[#F3EFE6] border border-[#D8D1C5] text-xs font-semibold text-[#181715] flex items-center gap-1.5"
              >
                <Smartphone className="w-3.5 h-3.5 text-[#1F4E3D]" />
                <span className="hidden md:inline">
                  {lang === 'en' ? 'Mobile App' : 'App Telemóvel'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic(10);
                  setLang((l) => (l === 'pt' ? 'en' : 'pt'));
                }}
                className="px-2.5 py-2 rounded-md bg-white border border-[#D8D1C5] font-mono text-xs font-semibold text-[#181715]"
              >
                {lang === 'pt' ? 'PT' : 'EN'}
              </button>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic(15);
                  setCatalogResults([]);
                  setCatalogSearchAttempted(false);
                  setShowAddBookModal(true);
                }}
                className="px-3.5 py-2 rounded-md bg-[#1F4E3D] hover:bg-[#16382C] text-[#FBF9F5] font-semibold text-xs flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>{t.newBookBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  triggerHaptic(15);
                  setCurrentUserId(null);
                }}
                className="p-2 rounded-md bg-white hover:bg-[#F3EFE6] border border-[#D8D1C5] text-[#57524A]"
                title={lang === 'en' ? 'Sign Out' : 'Terminar Sessão'}
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* BARRA DE NAVEGAÇÃO COM BOTÕES RETANGULARES EDITORIAIS */}
          <nav className="max-w-6xl mx-auto px-4 pb-3 flex items-center gap-2 overflow-x-auto">
            {[
              { id: 'shelf', label: t.myShelf, icon: BookOpen },
              { id: 'club', label: t.clubAndBuddies, icon: Users },
              { id: 'bookstore', label: t.bookstoreLinks, icon: ShoppingBag },
              { id: 'profile', label: t.myProfile, icon: UserCheck }
            ].map((navItem) => {
              const IconComp = navItem.icon;
              const isActive = activeTab === navItem.id;
              return (
                <button
                  key={navItem.id}
                  type="button"
                  onClick={() => {
                    triggerHaptic(10);
                    setActiveTab(navItem.id);
                  }}
                  className={
                    'px-3.5 py-2 rounded-md text-xs font-semibold flex items-center gap-1.5 shrink-0 border transition-colors ' +
                    (isActive
                      ? 'bg-[#1F4E3D] border-[#1F4E3D] text-[#FBF9F5]'
                      : 'bg-white border-[#D8D1C5] text-[#57524A] hover:text-[#181715]')
                  }
                >
                  <IconComp className="w-3.5 h-3.5" />
                  <span>{navItem.label}</span>
                </button>
              );
            })}

            {isFounder && (
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(10);
                  setActiveTab('admin');
                }}
                className={
                  'px-3.5 py-2 rounded-md text-xs font-semibold flex items-center gap-1.5 shrink-0 border transition-colors ' +
                  (activeTab === 'admin'
                    ? 'bg-[#9E472A] border-[#9E472A] text-[#FBF9F5]'
                    : 'bg-white border-[#9E472A]/40 text-[#9E472A]')
                }
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{t.newsletterAdmin}</span>
              </button>
            )}
          </nav>
        </header>

        {/* CONTEÚDO PRINCIPAL */}
        <main className="max-w-6xl mx-auto px-4 pt-6 pb-12 space-y-6">
          {/* ====================================================================
              ABA 1: A MINHA ESTANTE + MÉTRICAS REAIS DE LEITURA
             ==================================================================== */}
          {activeTab === 'shelf' && (
            <div className="space-y-6">
              <section className="bg-white border border-[#D8D1C5] rounded-md p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                <div className="flex items-start sm:items-center gap-4">
                  <div
                    className={
                      'w-14 h-14 rounded-md ' +
                      userBadge.bg +
                      ' flex items-center justify-center font-editorial text-2xl font-bold shrink-0'
                    }
                  >
                    {(currentUser.name || 'G').charAt(0).toUpperCase()}
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-editorial text-xl sm:text-2xl font-bold text-[#181715]">
                        {currentUser.name}
                      </h2>
                      <span className="font-mono text-xs text-[#1F4E3D]">{currentUser.handle}</span>
                      {isFounder && (
                        <span className="px-2 py-0.5 rounded bg-[#F3EFE6] border border-[#D8D1C5] font-mono text-[10px] text-[#9E472A] font-semibold">
                          Administração
                        </span>
                      )}
                    </div>
                    {currentUser.bio && (
                      <p className="text-xs text-[#57524A] max-w-xl">{currentUser.bio}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-4 pt-1 font-mono text-[11px] text-[#57524A]">
                      <span>
                        <strong className="text-[#181715]">{readBooksCount}</strong> {t.booksRead}
                      </span>
                      <span>
                        <strong className="text-[#181715]">{totalPagesRead}</strong> {t.pagesRead}
                      </span>
                      <span>
                        <strong className="text-[#9E472A]">
                          {(currentUser.readingDays || []).length}
                        </strong>{' '}
                        dias registados
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          triggerHaptic(10);
                          setSocialCardModal({ type: 'wrapped' });
                        }}
                        className="text-[#1F4E3D] hover:underline flex items-center gap-1 font-semibold"
                      >
                        <Share2 className="w-3 h-3" /> {t.wrappedPng}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="bg-[#FBF9F5] border border-[#E5DFD3] rounded-md p-4 lg:w-72 space-y-2">
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className="text-[#57524A] uppercase">
                      {t.annualGoal} {new Date().getFullYear()}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic(10);
                        setGoalInputValue(currentUser.annualGoal || 25);
                        setShowGoalModal(true);
                      }}
                      className="text-[#1F4E3D] underline font-semibold"
                    >
                      {t.editGoal}
                    </button>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="font-editorial text-2xl font-bold text-[#181715]">
                      {readBooksCount}{' '}
                      <span className="text-sm font-mono text-[#787166]">
                        / {currentUser.annualGoal || 25}
                      </span>
                    </span>
                    <span className="font-mono text-xs font-semibold text-[#1F4E3D]">
                      {goalPercent}%
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-sm bg-[#E5DFD3] overflow-hidden">
                    <div
                      style={{ width: goalPercent + '%' }}
                      className="h-full bg-[#1F4E3D]"
                    />
                  </div>
                </div>
              </section>

              {/* Temporizador de Leitura + Filtro de Ambiente */}
              <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-5 bg-white border border-[#D8D1C5] rounded-md p-4 sm:p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] text-[#57524A] uppercase">
                      {t.vinylTimer}
                    </span>
                    <span className="font-mono text-lg font-semibold text-[#1F4E3D]">
                      {formatTimer(timerSeconds)}
                    </span>
                  </div>
                  <select
                    value={timerBook?.id || ''}
                    onChange={(e) => setTimerBookId(e.target.value)}
                    className="w-full px-3 py-2 rounded-md border text-xs font-medium"
                  >
                    {userBooks.length === 0 && (
                      <option value="">Adiciona um livro para iniciar o temporizador</option>
                    )}
                    {userBooks.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.title} ({b.currentPage}/{b.totalPages})
                      </option>
                    ))}
                  </select>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={!timerBook}
                      onClick={() => {
                        triggerHaptic(15);
                        setTimerRunning((r) => !r);
                      }}
                      className="flex-1 py-2 rounded-md bg-[#1F4E3D] disabled:opacity-40 text-[#FBF9F5] font-semibold text-xs flex items-center justify-center gap-1.5"
                    >
                      {timerRunning ? (
                        <Pause className="w-3.5 h-3.5" />
                      ) : (
                        <Play className="w-3.5 h-3.5" />
                      )}
                      <span>{timerRunning ? t.pauseReading : t.startReading}</span>
                    </button>
                    {timerSeconds > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          triggerHaptic(12);
                          setTimerRunning(false);
                          if (timerBook) {
                            const estPages = Math.max(1, Math.round(timerSeconds / 90));
                            setProgressModalBook(timerBook);
                            setProgressInputPage(
                              Math.min(timerBook.totalPages, (timerBook.currentPage || 0) + estPages)
                            );
                            setProgressInputQuote('');
                          }
                          setTimerSeconds(0);
                        }}
                        className="px-3 py-2 rounded-md bg-[#FBF9F5] border border-[#1F4E3D] text-[#1F4E3D] font-semibold text-xs"
                      >
                        {t.finishSession}
                      </button>
                    )}
                  </div>
                </div>

                <div className="lg:col-span-7 bg-white border border-[#D8D1C5] rounded-md p-4 sm:p-5 space-y-3">
                  <span className="font-editorial text-base font-bold text-[#181715] block">
                    {t.moodPrompt}
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {MOODS.map((m) => {
                      const active = selectedMoodFilter === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            triggerHaptic(10);
                            setSelectedMoodFilter(active ? '' : m.id);
                          }}
                          className={
                            'p-2.5 rounded-md border text-left transition-colors ' +
                            (active
                              ? 'bg-[#1F4E3D] border-[#1F4E3D] text-[#FBF9F5]'
                              : 'bg-[#FBF9F5] border-[#E5DFD3] text-[#181715] hover:border-[#1F4E3D]')
                          }
                        >
                          <span className="text-[11px] font-semibold leading-tight block">
                            {lang === 'en' ? m.labelEn : m.labelPt}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* Filtros da Estante e Sorteador TBR */}
              <section className="bg-white border border-[#D8D1C5] rounded-md p-4 space-y-3">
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
                        onClick={() => {
                          triggerHaptic(10);
                          setShelfFilter(tab.id);
                        }}
                        className={
                          'px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors ' +
                          (shelfFilter === tab.id
                            ? 'bg-[#1F4E3D] border-[#1F4E3D] text-[#FBF9F5]'
                            : 'bg-[#FBF9F5] border-[#E5DFD3] text-[#57524A]')
                        }
                      >
                        {tab.label}
                      </button>
                    ))}

                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic(12);
                        setTbrPickedBook(null);
                        setShowTbrJarModal(true);
                      }}
                      className="px-3 py-1.5 rounded-md bg-[#F3EFE6] border border-[#9E472A] text-[#9E472A] text-xs font-semibold"
                    >
                      {t.spinTbr}
                    </button>
                  </div>

                  <div className="relative w-full sm:w-64">
                    <Search className="w-3.5 h-3.5 text-[#787166] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchShelfQuery}
                      onChange={(e) => setSearchShelfQuery(e.target.value)}
                      placeholder={t.filterPlaceholder}
                      className="w-full pl-8 pr-3 py-1.5 rounded-md border text-xs"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="font-mono text-[10px] text-[#57524A] uppercase">
                    {t.thematicLists}
                  </span>
                  {(currentUser.customLists || []).map((listName) => {
                    const active = selectedCustomList === listName;
                    return (
                      <button
                        key={listName}
                        type="button"
                        onClick={() => {
                          triggerHaptic(10);
                          setSelectedCustomList(active ? '' : listName);
                        }}
                        className={
                          'px-2.5 py-1 rounded-md text-[11px] font-medium border ' +
                          (active
                            ? 'bg-[#1F4E3D] text-[#FBF9F5] border-[#1F4E3D]'
                            : 'bg-[#FBF9F5] border-[#E5DFD3] text-[#181715]')
                        }
                      >
                        {listName}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(10);
                      setShowNewListModal(true);
                    }}
                    className="px-2 py-1 text-[11px] font-mono text-[#1F4E3D] underline font-semibold"
                  >
                    + Nova Lista
                  </button>
                </div>
              </section>

              {/* Grelha de Livros ou Estado Vazio Limpo */}
              {filteredBooks.length === 0 ? (
                <section className="bg-white border border-[#D8D1C5] rounded-md p-8 text-center space-y-3">
                  <BookOpen className="w-8 h-8 text-[#1F4E3D] mx-auto" />
                  <h3 className="font-editorial text-xl font-bold text-[#181715]">
                    {lang === 'en' ? 'Your bookshelf is ready' : 'A tua estante está pronta'}
                  </h3>
                  <p className="text-xs text-[#57524A] max-w-md mx-auto">
                    {lang === 'en'
                      ? 'Add the books you are reading, finished titles or your TBR list to start tracking your real reading progress.'
                      : 'Adiciona os livros que estás a ler, leituras concluídas ou a tua lista TBR para começares a registar o teu progresso real.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(15);
                      setCatalogResults([]);
                      setCatalogSearchAttempted(false);
                      setShowAddBookModal(true);
                    }}
                    className="px-4 py-2 rounded-md bg-[#1F4E3D] text-[#FBF9F5] font-semibold text-xs"
                  >
                    {t.newBookBtn}
                  </button>
                </section>
              ) : (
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
                        className="bg-white border border-[#D8D1C5] rounded-md p-4 sm:p-5 flex gap-4"
                      >
                        <EditorialBookCover
                          title={book.title}
                          author={book.author}
                          paletteIndex={book.paletteIndex}
                        />

                        <div className="flex-1 min-w-0 flex flex-col justify-between space-y-2.5">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <h3 className="font-editorial text-base sm:text-lg font-bold text-[#181715] truncate">
                                  {book.title}
                                </h3>
                                <p className="text-xs text-[#57524A] truncate">{book.author}</p>
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    triggerHaptic(10);
                                    setEditingBookModal({ ...book });
                                  }}
                                  className="p-1.5 rounded-md bg-[#FBF9F5] hover:bg-[#F3EFE6] border border-[#E5DFD3] text-[#57524A]"
                                  title="Editar livro"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    triggerHaptic(12);
                                    setBookToDelete(book);
                                  }}
                                  className="p-1.5 rounded-md bg-[#FBF9F5] hover:bg-[#F3EFE6] border border-[#E5DFD3] text-[#9E472A]"
                                  title="Retirar livro da estante"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                              {moodObj && (
                                <span className="font-mono text-[10px] text-[#57524A]">
                                  {lang === 'en' ? moodObj.labelEn : moodObj.labelPt}
                                </span>
                              )}
                              {(book.tropes || []).slice(0, 2).map((tr) => (
                                <span
                                  key={tr}
                                  className="font-mono text-[10px] text-[#1F4E3D] bg-[#FBF9F5] px-2 py-0.5 rounded-sm border border-[#E5DFD3]"
                                >
                                  {tr}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="space-y-1">
                            <div className="flex items-center justify-between font-mono text-[11px] text-[#57524A]">
                              <span>
                                {book.currentPage} / {book.totalPages} pág.
                              </span>
                              <span className="text-[#1F4E3D] font-semibold">{pct}%</span>
                            </div>
                            <div className="w-full h-2 rounded-sm bg-[#E5DFD3] overflow-hidden">
                              <div
                                style={{ width: pct + '%' }}
                                className="h-full bg-[#1F4E3D]"
                              />
                            </div>
                          </div>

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
                                        ? 'text-[#9E472A] fill-[#9E472A]'
                                        : 'text-[#D8D1C5]')
                                    }
                                  />
                                </button>
                              ))}
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  triggerHaptic(12);
                                  setProgressModalBook(book);
                                  setProgressInputPage(book.currentPage || 0);
                                  setProgressInputQuote(book.favoriteQuote || '');
                                }}
                                className="px-2.5 py-1.5 rounded-md bg-[#1F4E3D] text-[#FBF9F5] font-semibold text-[10px] uppercase"
                              >
                                {t.updateProgress}
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  triggerHaptic(10);
                                  setSocialCardModal({ type: 'book', book });
                                }}
                                className="px-2.5 py-1.5 rounded-md bg-[#FBF9F5] border border-[#D8D1C5] text-[#181715] text-[10px] font-semibold flex items-center gap-1"
                              >
                                <Share2 className="w-3 h-3" /> {t.storiesCard}
                              </button>

                              {book.status !== 'dnf' && (
                                <button
                                  type="button"
                                  onClick={() => handleToggleBookStatus(book.id, 'dnf')}
                                  className="font-mono text-[10px] text-[#787166] hover:text-[#9E472A] px-1"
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
                              className="inline-flex items-center gap-1 font-mono text-[10px] text-[#1F4E3D] hover:underline font-semibold"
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
              )}

              {/* Métricas Reais de Leitura */}
              <section className="bg-white border border-[#D8D1C5] rounded-md p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-editorial text-lg sm:text-xl font-bold text-[#181715] flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-[#1F4E3D]" />
                    <span>{t.statsEqualizer}</span>
                  </h3>
                  <span className="font-mono text-xs text-[#57524A]">
                    Dias com leitura registada: {(currentUser.readingDays || []).length}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-center">
                  <div className="bg-[#FBF9F5] border border-[#E5DFD3] p-3.5 rounded-md">
                    <span className="block text-xl font-bold text-[#181715]">{readBooksCount}</span>
                    <span className="text-[10px] text-[#57524A] uppercase">{t.booksRead}</span>
                  </div>
                  <div className="bg-[#FBF9F5] border border-[#E5DFD3] p-3.5 rounded-md">
                    <span className="block text-xl font-bold text-[#181715]">{totalPagesRead}</span>
                    <span className="text-[10px] text-[#57524A] uppercase">{t.pagesRead}</span>
                  </div>
                  <div className="bg-[#FBF9F5] border border-[#E5DFD3] p-3.5 rounded-md">
                    <span className="block text-xl font-bold text-[#1F4E3D]">
                      {userBooks.filter((b) => b.status === 'reading').length}
                    </span>
                    <span className="text-[10px] text-[#57524A] uppercase">{t.readingNow}</span>
                  </div>
                  <div className="bg-[#FBF9F5] border border-[#E5DFD3] p-3.5 rounded-md">
                    <span className="block text-xl font-bold text-[#9E472A]">
                      {userBooks.filter((b) => b.status === 'tbr').length}
                    </span>
                    <span className="text-[10px] text-[#57524A] uppercase">TBR</span>
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* ====================================================================
              ABA 2: CLUBE, BUDDY READS, CLUBES DE LEITURA E DIRETÓRIO @
             ==================================================================== */}
          {activeTab === 'club' && (
            <div className="space-y-6">
              <section className="bg-white border border-[#D8D1C5] rounded-md p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="font-mono text-[10px] uppercase text-[#1F4E3D] font-semibold">
                      {lang === 'en' ? 'Community Directory' : 'Diretório de Membros'}
                    </span>
                    <h2 className="font-editorial text-xl font-bold text-[#181715]">
                      {lang === 'en'
                        ? 'Find Readers and Creators by @'
                        : 'Procurar Leitores e Criadores pelo @'}
                    </h2>
                  </div>
                  <div className="relative w-full sm:w-72">
                    <Search className="w-3.5 h-3.5 text-[#787166] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={memberSearchQuery}
                      onChange={(e) => setMemberSearchQuery(e.target.value)}
                      placeholder="Procurar @handle, Instagram, TikTok..."
                      className="w-full pl-8 pr-3 py-2 rounded-md border text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {filteredMembers.map((member) => {
                    const mBadge =
                      MONOGRAM_BADGES.find((a) => a.id === member.avatarId) || MONOGRAM_BADGES[0];
                    const mReadingBook = appState.books.find(
                      (b) => b.userId === member.id && b.status === 'reading' && !b.isPrivate
                    );
                    return (
                      <div
                        key={member.id}
                        onClick={() => {
                          triggerHaptic(10);
                          setSelectedMemberProfile(member);
                        }}
                        className="cursor-pointer bg-[#FBF9F5] hover:bg-[#F3EFE6] border border-[#E5DFD3] rounded-md p-4 space-y-2.5 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={
                              'w-10 h-10 rounded-md ' +
                              mBadge.bg +
                              ' flex items-center justify-center font-editorial text-lg font-bold shrink-0'
                            }
                          >
                            {(member.name || 'G').charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <p className="font-editorial text-base font-bold text-[#181715] truncate">
                              {member.name}
                            </p>
                            <p className="font-mono text-[11px] text-[#1F4E3D] truncate">
                              {member.handle}
                            </p>
                          </div>
                        </div>

                        {mReadingBook && (
                          <p className="text-[11px] text-[#57524A] truncate">
                            A ler: <strong className="text-[#181715]">{mReadingBook.title}</strong>
                          </p>
                        )}

                        <div className="flex items-center justify-between pt-1">
                          <span className="font-mono text-[10px] text-[#1F4E3D] underline font-semibold">
                            {lang === 'en' ? 'Open profile' : 'Abrir perfil'}
                          </span>
                          {member.id !== currentUser.id && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                triggerHaptic(12);
                                setNewBuddyForm({
                                  bookTitle: '',
                                  bookAuthor: '',
                                  invitedHandle: member.handle
                                });
                                setShowCreateBuddyModal(true);
                              }}
                              className="px-2.5 py-1 rounded-md bg-white border border-[#D8D1C5] font-mono text-[10px] text-[#181715] font-semibold"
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
                    <h2 className="font-editorial text-xl sm:text-2xl font-bold text-[#181715]">
                      {t.buddyReads}
                    </h2>
                    <span className="font-mono text-[11px] text-[#57524A]">
                      {lang === 'en'
                        ? 'Joint reading rooms with Anti-Spoiler Shield'
                        : 'Leitura conjunta com proteção anti-spoilers por página'}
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
                      className="px-3 py-2 rounded-md border text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic(12);
                        setNewBuddyForm({
                          bookTitle: '',
                          bookAuthor: '',
                          invitedHandle: ''
                        });
                        setShowCreateBuddyModal(true);
                      }}
                      className="px-3.5 py-2 rounded-md bg-[#1F4E3D] text-[#FBF9F5] font-semibold text-xs flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Novo Buddy Read</span>
                    </button>
                  </div>
                </div>

                {filteredBuddyReads.length === 0 ? (
                  <div className="bg-white border border-[#D8D1C5] rounded-md p-6 text-center text-xs text-[#57524A]">
                    {lang === 'en'
                      ? 'No active Buddy Reads yet. Start one with a reader who is reading the same book.'
                      : 'Ainda não existem Buddy Reads ativos. Inicia uma leitura conjunta com alguém que esteja a ler o mesmo livro.'}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {filteredBuddyReads.map((br) => {
                      const userSameBook = userBooks.find(
                        (b) => b.title.trim().toLowerCase() === br.bookTitle.trim().toLowerCase()
                      );
                      const myCurrentPage = userSameBook?.currentPage || 0;
                      const draft = buddyCommentDrafts[br.id] || {
                        page: myCurrentPage || 1,
                        text: ''
                      };

                      return (
                        <div
                          key={br.id}
                          className="bg-white border border-[#D8D1C5] rounded-md p-5 space-y-4"
                        >
                          <div className="flex items-center gap-3.5">
                            <EditorialBookCover
                              title={br.bookTitle}
                              author={br.bookAuthor}
                              size="sm"
                            />
                            <div className="min-w-0 flex-1">
                              <span className="font-mono text-[10px] text-[#57524A]">
                                Anfitrião: {br.hostName}{' '}
                                {br.invitedHandle ? '• Convidado: ' + br.invitedHandle : ''}
                              </span>
                              <h3 className="font-editorial text-lg font-bold text-[#181715] truncate">
                                {br.bookTitle}
                              </h3>
                              <p className="text-xs text-[#57524A]">{br.bookAuthor}</p>
                            </div>
                          </div>

                          <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                            {(br.comments || []).map((c) => {
                              const isSpoiler =
                                (c.page || 0) > myCurrentPage && !spoilerUnlockedIds[c.id];
                              return (
                                <div
                                  key={c.id}
                                  className="p-3 rounded-md bg-[#FBF9F5] border border-[#E5DFD3] text-xs space-y-1"
                                >
                                  <div className="flex items-center justify-between font-mono text-[10px]">
                                    <span className="text-[#1F4E3D] font-semibold">
                                      {c.userName}
                                    </span>
                                    <span className="text-[#57524A]">Pág. {c.page}</span>
                                  </div>
                                  {isSpoiler ? (
                                    <div className="flex items-center justify-between gap-2 pt-1">
                                      <span className="text-[#787166] italic">
                                        Nota oculta (Pág. {c.page} superior à tua página{' '}
                                        {myCurrentPage})
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          triggerHaptic(10);
                                          setSpoilerUnlockedIds((prev) => ({
                                            ...prev,
                                            [c.id]: true
                                          }));
                                        }}
                                        className="font-mono text-[10px] text-[#1F4E3D] underline shrink-0"
                                      >
                                        Mostrar
                                      </button>
                                    </div>
                                  ) : (
                                    <p className="text-[#181715]">{c.text}</p>
                                  )}
                                </div>
                              );
                            })}
                          </div>

                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              triggerHaptic(12);
                              if (!draft.text.trim()) return;
                              const newComment = {
                                id: 'brc-' + Date.now(),
                                userName: currentUser.name,
                                page: Number(draft.page) || 1,
                                text: draft.text.trim(),
                                createdAt: new Date().toLocaleDateString('pt-PT')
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
                              className="w-16 px-2 py-2 rounded-md border font-mono text-xs text-center"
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
                              className="flex-1 px-3 py-2 rounded-md border text-xs"
                            />
                            <button
                              type="submit"
                              className="px-3 py-2 rounded-md bg-[#1F4E3D] text-[#FBF9F5]"
                            >
                              <Send className="w-3.5 h-3.5" />
                            </button>
                          </form>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Clubes de Leitura (até 3 por Criador) */}
              <section className="bg-white border border-[#D8D1C5] rounded-md p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="font-mono text-[10px] uppercase text-[#1F4E3D] font-semibold">
                      {lang === 'en' ? 'Reading Clubs' : 'Clubes de Leitura'}
                    </span>
                    <h2 className="font-editorial text-xl sm:text-2xl font-bold text-[#181715]">
                      {lang === 'en' ? 'Community Book Clubs' : 'Clubes de Leitura da Comunidade'}
                    </h2>
                  </div>

                  {isCreatorOrFounder && (
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic(12);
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
                          readingGoal: '',
                          deadlineDate: ''
                        });
                        setShowCreateClubModal(true);
                      }}
                      className="px-3.5 py-2 rounded-md bg-[#1F4E3D] text-[#FBF9F5] font-semibold text-xs flex items-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>
                        {(lang === 'en' ? 'Create Club (' : 'Criar Clube (') +
                          (appState.readingClubs || []).filter(
                            (c) => c.creatorId === currentUser.id
                          ).length +
                          '/3)'}
                      </span>
                    </button>
                  )}
                </div>

                {(appState.readingClubs || []).length === 0 ? (
                  <p className="text-xs text-[#57524A]">
                    {lang === 'en'
                      ? 'No reading clubs created yet.'
                      : 'Ainda não existem clubes de leitura criados.'}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {(appState.readingClubs || []).map((club) => {
                      const isClubHost = club.creatorId === currentUser.id || isFounder;
                      const isMember = (club.members || []).includes(currentUser.handle);
                      const addDraft = clubMemberInput[club.id] || '';
                      const discDraft = clubDiscussionDrafts[club.id] || '';

                      return (
                        <div
                          key={club.id}
                          className="bg-[#FBF9F5] border border-[#E5DFD3] rounded-md p-4 space-y-3.5 flex flex-col justify-between"
                        >
                          <div className="space-y-3">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <span className="font-mono text-[10px] text-[#57524A]">
                                  Anfitrião: {club.creatorName} ({club.creatorHandle})
                                </span>
                                <h3 className="font-editorial text-lg font-bold text-[#181715]">
                                  {club.name}
                                </h3>
                                {club.description && (
                                  <p className="text-xs text-[#57524A]">{club.description}</p>
                                )}
                              </div>
                              {isClubHost ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    triggerHaptic(10);
                                    setEditingClubModal({ ...club });
                                  }}
                                  className="px-2.5 py-1.5 rounded-md bg-white border border-[#D8D1C5] text-[11px] font-semibold text-[#181715] flex items-center gap-1 shrink-0"
                                >
                                  <Edit3 className="w-3 h-3" />
                                  {lang === 'en' ? 'Manage' : 'Gerir Clube'}
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    triggerHaptic(12);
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
                                        : 'Entraste no clube "' + club.name + '".'
                                    );
                                  }}
                                  className={
                                    'px-3 py-1.5 rounded-md text-xs font-semibold shrink-0 border ' +
                                    (isMember
                                      ? 'bg-white border-[#D8D1C5] text-[#57524A]'
                                      : 'bg-[#1F4E3D] border-[#1F4E3D] text-[#FBF9F5]')
                                  }
                                >
                                  {isMember
                                    ? lang === 'en'
                                      ? 'Member'
                                      : 'Membro'
                                    : lang === 'en'
                                    ? 'Join Club'
                                    : 'Entrar no Clube'}
                                </button>
                              )}
                            </div>

                            <div className="bg-white border border-[#E5DFD3] rounded-md p-3 flex items-center gap-3">
                              <EditorialBookCover
                                title={club.currentBookTitle || 'Leitura do Clube'}
                                author={club.currentBookAuthor || ''}
                                size="xs"
                              />
                              <div className="min-w-0 flex-1 space-y-1">
                                <span className="font-mono text-[9px] uppercase text-[#9E472A] font-semibold">
                                  {lang === 'en' ? 'Current Club Read' : 'Leitura Atual do Clube'}
                                </span>
                                <p className="font-editorial text-sm font-bold text-[#181715] truncate">
                                  {club.currentBookTitle}
                                </p>
                                {club.readingGoal && (
                                  <p className="text-[11px] text-[#1F4E3D]">
                                    <strong>Meta:</strong> {club.readingGoal}
                                  </p>
                                )}
                                {club.deadlineDate && (
                                  <p className="font-mono text-[10px] text-[#57524A]">
                                    {lang === 'en' ? 'Deadline:' : 'Data Limite:'}{' '}
                                    {club.deadlineDate}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="space-y-2">
                              <div className="flex flex-wrap items-center gap-1">
                                <span className="font-mono text-[10px] text-[#57524A]">
                                  Membros ({(club.members || []).length}):
                                </span>
                                {(club.members || []).map((mHandle) => (
                                  <span
                                    key={mHandle}
                                    className="px-2 py-0.5 rounded-sm bg-white border border-[#E5DFD3] font-mono text-[10px] text-[#1F4E3D]"
                                  >
                                    {mHandle}
                                  </span>
                                ))}
                              </div>

                              {isClubHost && (
                                <form
                                  onSubmit={(e) => {
                                    e.preventDefault();
                                    triggerHaptic(12);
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
                                    showNotification(formatted + ' adicionado ao clube.');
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
                                    className="flex-1 px-2.5 py-1.5 rounded-md border font-mono text-[11px]"
                                  />
                                  <button
                                    type="submit"
                                    className="px-3 py-1.5 rounded-md bg-[#1F4E3D] text-[#FBF9F5] font-semibold text-[10px]"
                                  >
                                    Adicionar
                                  </button>
                                </form>
                              )}
                            </div>
                          </div>

                          <div className="space-y-2 pt-2 border-t border-[#E5DFD3]">
                            <div className="space-y-1 max-h-28 overflow-y-auto">
                              {(club.discussions || []).map((d) => (
                                <div
                                  key={d.id}
                                  className="px-2.5 py-1.5 rounded-md bg-white border border-[#E5DFD3] text-[11px] text-[#181715]"
                                >
                                  <strong className="text-[#1F4E3D]">{d.userName}:</strong> {d.text}
                                </div>
                              ))}
                            </div>
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                triggerHaptic(10);
                                if (!discDraft.trim()) return;
                                const newMsg = {
                                  id: 'cd-' + Date.now(),
                                  userName: currentUser.name,
                                  text: discDraft.trim(),
                                  createdAt: new Date().toLocaleDateString('pt-PT')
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
                                className="flex-1 px-2.5 py-1.5 rounded-md border text-[11px]"
                              />
                              <button
                                type="submit"
                                className="px-2.5 py-1.5 rounded-md bg-[#1F4E3D] text-[#FBF9F5]"
                              >
                                <Send className="w-3 h-3" />
                              </button>
                            </form>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Atividade Real do Clube */}
              <section className="space-y-4">
                <h2 className="font-editorial text-xl sm:text-2xl font-bold text-[#181715]">
                  {t.clubFeed}
                </h2>

                {appState.feedPosts.length === 0 ? (
                  <div className="bg-white border border-[#D8D1C5] rounded-md p-6 text-center text-xs text-[#57524A]">
                    {lang === 'en'
                      ? 'Reading progress updates shared by members will appear here.'
                      : 'As atualizações de leitura partilhadas pelos membros aparecerão aqui.'}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {appState.feedPosts.map((post) => {
                      const commentDraft = feedCommentDrafts[post.id] || '';
                      return (
                        <div
                          key={post.id}
                          className="bg-white border border-[#D8D1C5] rounded-md p-5 space-y-3"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <EditorialBookCover
                                title={post.bookTitle}
                                author={post.bookAuthor || ''}
                                paletteIndex={post.paletteIndex || 0}
                                size="xs"
                              />
                              <div>
                                <p className="text-xs text-[#181715]">
                                  <strong className="text-[#1F4E3D]">{post.userName}</strong>{' '}
                                  {post.actionText}{' '}
                                  <strong className="font-editorial">{post.bookTitle}</strong>
                                </p>
                                <span className="font-mono text-[10px] text-[#787166]">
                                  {post.createdAt}
                                </span>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                triggerHaptic(10);
                                setAppState((prev) => ({
                                  ...prev,
                                  feedPosts: prev.feedPosts.map((p) =>
                                    p.id === post.id ? { ...p, likes: (p.likes || 0) + 1 } : p
                                  )
                                }));
                              }}
                              className="px-3 py-1.5 rounded-md bg-[#FBF9F5] border border-[#E5DFD3] text-xs font-semibold text-[#9E472A] flex items-center gap-1"
                            >
                              <Heart className="w-3.5 h-3.5" />
                              <span>{post.likes || 0}</span>
                            </button>
                          </div>

                          {post.note && (
                            <p className="text-xs text-[#3F3C36] bg-[#FBF9F5] p-3 rounded-md border border-[#E5DFD3] italic">
                              "{post.note}"
                            </p>
                          )}

                          <div className="space-y-2 pt-1">
                            {(post.comments || []).map((cm) => (
                              <div
                                key={cm.id}
                                className="px-3 py-2 rounded-md bg-[#FBF9F5] border border-[#E5DFD3] text-xs text-[#181715]"
                              >
                                <strong className="text-[#1F4E3D]">{cm.userName}:</strong> {cm.text}
                              </div>
                            ))}

                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                triggerHaptic(10);
                                if (!commentDraft.trim()) return;
                                const newFc = {
                                  id: 'fc-' + Date.now(),
                                  userName: currentUser.name,
                                  text: commentDraft.trim(),
                                  createdAt: new Date().toLocaleDateString('pt-PT')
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
                                className="flex-1 px-3 py-1.5 rounded-md border text-xs"
                              />
                              <button
                                type="submit"
                                className="px-3 py-1.5 rounded-md bg-[#1F4E3D] text-[#FBF9F5] text-xs font-semibold"
                              >
                                Enviar
                              </button>
                            </form>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          )}

          {/* ====================================================================
              ABA 3: LIVRARIA E LINKS DE AFILIADA
             ==================================================================== */}
          {activeTab === 'bookstore' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-editorial text-2xl font-bold text-[#181715]">
                    {t.bookstoreLinks}
                  </h2>
                  <p className="text-xs text-[#57524A]">
                    Sugestões e hiperligações de livrarias partilhadas pelos criadores do clube.
                  </p>
                </div>
                {isCreatorOrFounder && (
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(12);
                      setAffiliateCatalogResults([]);
                      setAffiliateSearchAttempted(false);
                      setAffiliateCatalogQuery('');
                      setShowAddAffiliateModal(true);
                    }}
                    className="px-4 py-2 rounded-md bg-[#1F4E3D] text-[#FBF9F5] font-semibold text-xs flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" />
                    <span>
                      {lang === 'en' ? 'Add Affiliate Book' : 'Adicionar Livro e Link'}
                    </span>
                  </button>
                )}
              </div>

              {appState.creatorAffiliates.length === 0 ? (
                <div className="bg-white border border-[#D8D1C5] rounded-md p-8 text-center text-xs text-[#57524A]">
                  {lang === 'en'
                    ? 'No bookstore links added yet.'
                    : 'Ainda não foram adicionadas recomendações na livraria.'}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {appState.creatorAffiliates.map((item, idx) => (
                    <div
                      key={item.id}
                      className="bg-white border border-[#D8D1C5] rounded-md p-5 flex gap-4"
                    >
                      <EditorialBookCover
                        title={item.title}
                        author={item.author}
                        paletteIndex={idx}
                        size="sm"
                      />
                      <div className="flex-1 min-w-0 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2 py-0.5 rounded-sm bg-[#F3EFE6] font-mono text-[10px] text-[#9E472A] font-semibold">
                            {item.featuredTag}
                          </span>
                          <span className="font-mono text-[10px] text-[#57524A]">
                            por {item.creatorName}
                          </span>
                        </div>
                        <h3 className="font-editorial text-base font-bold text-[#181715] truncate">
                          {item.title}
                        </h3>
                        {item.curatorNote && (
                          <p className="text-xs text-[#57524A] line-clamp-2">{item.curatorNote}</p>
                        )}
                        <a
                          href={item.affiliateUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#1F4E3D] text-[#FBF9F5] font-semibold text-xs"
                        >
                          <span>{item.affiliateStore}</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ====================================================================
              ABA 4: O MEU PERFIL + ALTERAR PALAVRA-PASSE + APAGAR CONTA
             ==================================================================== */}
          {activeTab === 'profile' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 space-y-5">
                <div className="bg-white border border-[#D8D1C5] rounded-md p-6 space-y-4">
                  <div className="flex items-center gap-3.5">
                    <div
                      className={
                        'w-16 h-16 rounded-md ' +
                        userBadge.bg +
                        ' flex items-center justify-center font-editorial text-2xl font-bold'
                      }
                    >
                      {(currentUser.name || 'G').charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h2 className="font-editorial text-2xl font-bold text-[#181715]">
                        {currentUser.name}
                      </h2>
                      <p className="font-mono text-xs text-[#1F4E3D]">{currentUser.handle}</p>
                    </div>
                  </div>
                  {currentUser.bio && <p className="text-xs text-[#57524A]">{currentUser.bio}</p>}

                  <div className="bg-[#FBF9F5] border border-[#E5DFD3] rounded-md p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase text-[#1F4E3D] font-semibold">
                        Página Pública Link-in-Bio
                      </span>
                      <div className="flex items-center gap-1.5">
                        <a
                          href={userProfileBioUrl}
                          onClick={(e) => {
                            e.preventDefault();
                            triggerHaptic(10);
                            setPublicBioHandle(currentUser.handle);
                          }}
                          className="px-3 py-1 rounded-md bg-[#1F4E3D] text-[#FBF9F5] font-semibold text-[11px]"
                        >
                          {lang === 'en' ? 'Click Here' : 'Clica Aqui'}
                        </a>
                        <button
                          type="button"
                          onClick={handleCopyBioLink}
                          className="p-1.5 rounded-md bg-white border border-[#D8D1C5] text-[#181715]"
                          title="Copiar hiperligação"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-[11px] text-[#57524A]">
                      Partilha esta ligação na bio das tuas redes sociais para abrirem o teu perfil
                      e estante pública.
                    </p>
                  </div>
                </div>

                {/* Alterar Palavra-passe */}
                <form
                  onSubmit={handleChangeOwnPassword}
                  className="bg-white border border-[#D8D1C5] rounded-md p-6 space-y-3"
                >
                  <h3 className="font-editorial text-lg font-bold text-[#181715] flex items-center gap-2">
                    <Lock className="w-4 h-4 text-[#1F4E3D]" />
                    <span>
                      {lang === 'en' ? 'Change Account Password' : 'Alterar Palavra-passe'}
                    </span>
                  </h3>
                  <input
                    type="password"
                    required
                    placeholder={
                      lang === 'en' ? 'New Strong Password' : 'Nova Palavra-passe Segura'
                    }
                    value={passwordChangeForm.newPassword}
                    onChange={(e) =>
                      setPasswordChangeForm({
                        ...passwordChangeForm,
                        newPassword: e.target.value
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-md border text-xs"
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
                    className="w-full px-3.5 py-2.5 rounded-md border text-xs"
                  />
                  <p className="font-mono text-[10px] text-[#57524A]">
                    Mín. 8 caracteres, 1 maiúscula, 1 minúscula e 1 carácter especial.
                  </p>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-md bg-[#1F4E3D] text-[#FBF9F5] font-semibold text-xs uppercase"
                  >
                    {lang === 'en' ? 'Save New Password' : 'Guardar Nova Palavra-passe'}
                  </button>
                </form>

                {/* Zona de Eliminação Definitiva de Conta */}
                <div className="bg-white border border-[#9E472A]/40 rounded-md p-6 space-y-3">
                  <h3 className="font-editorial text-lg font-bold text-[#9E472A] flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    <span>{lang === 'en' ? 'Delete Account' : 'Apagar Conta'}</span>
                  </h3>
                  <p className="text-xs text-[#57524A]">
                    {lang === 'en'
                      ? 'Permanently delete your account, bookshelf, clubs and all personal data stored in the application.'
                      : 'Remove permanentemente a tua conta, estante, clubes criados e todos os dados pessoais associados.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(18);
                      setDeleteAccountConfirmText('');
                      setShowDeleteAccountModal(true);
                    }}
                    className="px-4 py-2 rounded-md border border-[#9E472A] text-[#9E472A] hover:bg-[#9E472A] hover:text-[#FBF9F5] font-semibold text-xs transition-colors"
                  >
                    {lang === 'en' ? 'Delete My Account' : 'Apagar a Minha Conta'}
                  </button>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-5">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    triggerHaptic(15);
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
                      lang === 'en' ? 'Profile updated.' : 'Perfil atualizado com sucesso.'
                    );
                  }}
                  className="bg-white border border-[#D8D1C5] rounded-md p-6 space-y-4"
                >
                  <h3 className="font-editorial text-lg font-bold text-[#181715]">
                    {lang === 'en' ? 'Edit Profile Details' : 'Atualizar Informações do Perfil'}
                  </h3>

                  <div className="space-y-1">
                    <span className="font-mono text-[10px] text-[#57524A] uppercase">
                      Cor do Monograma
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {MONOGRAM_BADGES.map((badge) => (
                        <button
                          key={badge.id}
                          type="button"
                          onClick={() => {
                            triggerHaptic(10);
                            setProfileForm({ ...profileForm, avatarId: badge.id });
                          }}
                          className={
                            'w-10 h-10 rounded-md flex items-center justify-center font-editorial font-bold border-2 ' +
                            badge.bg +
                            (profileForm.avatarId === badge.id
                              ? ' border-[#181715]'
                              : ' border-transparent opacity-80')
                          }
                        >
                          {(profileForm.name || 'G').charAt(0).toUpperCase()}
                        </button>
                      ))}
                    </div>
                  </div>

                  <input
                    type="text"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    placeholder="Nome"
                    className="w-full px-3.5 py-2.5 rounded-md border text-xs"
                  />

                  <textarea
                    rows="2"
                    value={profileForm.bio}
                    onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                    placeholder="Biografia literária..."
                    className="w-full px-3.5 py-2.5 rounded-md border text-xs"
                  />

                  <label className="flex items-center gap-2 text-xs text-[#181715] font-semibold">
                    <input
                      type="checkbox"
                      checked={profileForm.isCreator}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, isCreator: e.target.checked })
                      }
                      className="accent-[#1F4E3D]"
                    />
                    <span>
                      Sou criador(a) de conteúdo literário (Bookstagram / BookTok / BookTube)
                    </span>
                  </label>

                  {profileForm.isCreator && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        placeholder="@instagram"
                        value={profileForm.instagramHandle}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, instagramHandle: e.target.value })
                        }
                        className="px-3 py-2 rounded-md border text-xs"
                      />
                      <input
                        type="text"
                        placeholder="@tiktok"
                        value={profileForm.tiktokHandle}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, tiktokHandle: e.target.value })
                        }
                        className="px-3 py-2 rounded-md border text-xs"
                      />
                      <input
                        type="text"
                        placeholder="@youtube"
                        value={profileForm.youtubeHandle}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, youtubeHandle: e.target.value })
                        }
                        className="px-3 py-2 rounded-md border text-xs"
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-md bg-[#1F4E3D] text-[#FBF9F5] font-semibold text-xs uppercase"
                  >
                    {lang === 'en' ? 'Save Profile' : 'Guardar Alterações'}
                  </button>
                </form>

                {isCreatorOrFounder && (
                  <div className="bg-white border border-[#D8D1C5] rounded-md p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-editorial text-lg font-bold text-[#181715]">
                        Estúdio Criador e Códigos Promocionais
                      </h3>
                      <button
                        type="button"
                        onClick={() => {
                          triggerHaptic(12);
                          setAffiliateCatalogResults([]);
                          setAffiliateSearchAttempted(false);
                          setShowAddAffiliateModal(true);
                        }}
                        className="px-3 py-1.5 rounded-md bg-[#FBF9F5] border border-[#D8D1C5] text-[11px] font-semibold text-[#1F4E3D]"
                      >
                        + Link de Afiliada
                      </button>
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        triggerHaptic(12);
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
                        showNotification('Código promocional adicionado.');
                      }}
                      className="grid grid-cols-1 sm:grid-cols-3 gap-2"
                    >
                      <input
                        type="text"
                        placeholder="Livraria / Marca"
                        value={newPromoForm.brand}
                        onChange={(e) =>
                          setNewPromoForm({ ...newPromoForm, brand: e.target.value })
                        }
                        className="px-3 py-2 rounded-md border text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Código"
                        value={newPromoForm.code}
                        onChange={(e) =>
                          setNewPromoForm({ ...newPromoForm, code: e.target.value })
                        }
                        className="px-3 py-2 rounded-md border font-mono text-xs"
                      />
                      <button
                        type="submit"
                        className="py-2 rounded-md bg-[#1F4E3D] text-[#FBF9F5] font-semibold text-xs"
                      >
                        Adicionar Código
                      </button>
                    </form>

                    {(currentUser.promoCodes || []).length > 0 && (
                      <div className="space-y-2">
                        {(currentUser.promoCodes || []).map((pc) => (
                          <div
                            key={pc.id}
                            className="p-3 rounded-md bg-[#FBF9F5] border border-[#E5DFD3] flex items-center justify-between text-xs"
                          >
                            <span>
                              <strong>{pc.brand}:</strong>{' '}
                              <span className="font-mono text-[#1F4E3D]">{pc.code}</span>
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ====================================================================
              ABA 5: NEWSLETTER E ADMIN (EXCLUSIVO FUNDADORA)
             ==================================================================== */}
          {activeTab === 'admin' && isFounder && (
            <div className="bg-white border border-[#D8D1C5] rounded-md p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-editorial text-xl font-bold text-[#181715]">
                    Painel de Administração e Newsletter
                  </h2>
                  <p className="text-xs text-[#57524A]">
                    Acesso exclusivo para {FOUNDER_ADMIN_EMAIL}.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(15);
                    const rows = [
                      [
                        'Nome',
                        'Handle',
                        'Email',
                        'Tipo',
                        'Instagram',
                        'TikTok',
                        'YouTube',
                        'Newsletter'
                      ],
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
                    showNotification('Lista CSV exportada.');
                  }}
                  className="px-4 py-2 rounded-md bg-[#1F4E3D] text-[#FBF9F5] font-semibold text-xs flex items-center gap-1.5"
                >
                  <DownloadCloud className="w-4 h-4" />
                  <span>Exportar CSV</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E5DFD3] font-mono text-[10px] text-[#57524A] uppercase">
                      <th className="py-2 pr-3">Membro</th>
                      <th className="py-2 pr-3">Email</th>
                      <th className="py-2 pr-3">Perfil</th>
                      <th className="py-2 pr-3">Redes Sociais</th>
                      <th className="py-2">Newsletter</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5DFD3]">
                    {appState.users.map((u) => (
                      <tr key={u.id}>
                        <td className="py-2.5 pr-3 font-semibold text-[#181715]">
                          {u.name} <span className="font-mono text-[#1F4E3D]">{u.handle}</span>
                        </td>
                        <td className="py-2.5 pr-3 text-[#57524A]">{u.email}</td>
                        <td className="py-2.5 pr-3 font-mono text-[10px] uppercase text-[#9E472A]">
                          {u.role}
                        </td>
                        <td className="py-2.5 pr-3 font-mono text-[10px] text-[#57524A]">
                          {[u.instagramHandle, u.tiktokHandle, u.youtubeHandle]
                            .filter(Boolean)
                            .join(' | ') || 'N/A'}
                        </td>
                        <td className="py-2.5 font-mono text-[10px]">
                          {u.newsletterOptIn ? 'Ativa' : 'Inativa'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* RODAPÉ GLOBAL COM HIPERLIGAÇÕES LEGAIS */}
      <footer className="border-t border-[#E5DFD3] bg-white">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-3 text-xs text-[#57524A]">
          <div className="flex items-center gap-2">
            <GroovyBrandIcon className="w-5 h-5" />
            <span>GroovyReads © 2026</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => {
                triggerHaptic(10);
                setLegalModalType('privacy');
              }}
              className="hover:text-[#1F4E3D] underline flex items-center gap-1"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>{t.privacyPolicy}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                triggerHaptic(10);
                setLegalModalType('terms');
              }}
              className="hover:text-[#1F4E3D] underline flex items-center gap-1"
            >
              <Scale className="w-3.5 h-3.5" />
              <span>{t.termsOfService}</span>
            </button>
          </div>
        </div>
      </footer>

      {/* ======================================================================
          MODAL: CONFIRMAR ELIMINAÇÃO DEFINITIVA DE CONTA
         ====================================================================== */}
      {showDeleteAccountModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white border border-[#9E472A] rounded-md w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-lg font-bold text-[#9E472A]">
                {lang === 'en' ? 'Confirm Account Deletion' : 'Confirmar Eliminação de Conta'}
              </h3>
              <button
                type="button"
                onClick={() => setShowDeleteAccountModal(false)}
                className="p-1 text-[#57524A]"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-[#3F3C36] leading-relaxed">
              {lang === 'en'
                ? 'This action cannot be undone. All your books, reading progress, clubs and profile data will be erased. Type APAGAR below to confirm:'
                : 'Esta ação é irreversível. Todos os teus livros, progresso de leitura, clubes e dados de perfil serão eliminados. Escreve APAGAR abaixo para confirmar:'}
            </p>
            <input
              type="text"
              placeholder="APAGAR"
              value={deleteAccountConfirmText}
              onChange={(e) => setDeleteAccountConfirmText(e.target.value)}
              className="w-full px-3 py-2 rounded-md border font-mono text-xs"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowDeleteAccountModal(false)}
                className="flex-1 py-2 rounded-md border border-[#D8D1C5] text-xs font-semibold"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={deleteAccountConfirmText.trim().toUpperCase() !== 'APAGAR'}
                onClick={handleDeleteOwnAccount}
                className="flex-1 py-2 rounded-md bg-[#9E472A] disabled:opacity-40 text-[#FBF9F5] font-semibold text-xs"
              >
                Apagar Permanentemente
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================================
          MODAL: ADICIONAR NOVO LIVRO
         ====================================================================== */}
      {showAddBookModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-[#D8D1C5] rounded-md w-full max-w-lg p-6 space-y-4 my-8">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-lg font-bold text-[#181715]">
                {lang === 'en' ? 'Add New Book to Shelf' : 'Adicionar Novo Livro à Estante'}
              </h3>
              <button
                type="button"
                onClick={() => setShowAddBookModal(false)}
                className="p-1 text-[#57524A]"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 bg-[#FBF9F5] p-3 rounded-md border border-[#E5DFD3]">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={catalogSearchQuery}
                  onChange={(e) => setCatalogSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleSearchCatalogBooks(catalogSearchQuery, 'newBook');
                    }
                  }}
                  placeholder={t.searchCatalogPlaceholder}
                  className="flex-1 px-3 py-2 rounded-md border text-xs"
                />
                <button
                  type="button"
                  onClick={() => handleSearchCatalogBooks(catalogSearchQuery, 'newBook')}
                  className="px-3 py-2 rounded-md bg-[#1F4E3D] text-[#FBF9F5] text-xs font-semibold"
                >
                  {isSearchingCatalog ? t.searching : t.searchBtn}
                </button>
              </div>
              {catalogResults.length > 0 ? (
                <div className="space-y-1.5 max-h-40 overflow-y-auto pt-1">
                  {catalogResults.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        triggerHaptic(10);
                        setNewBookForm((prev) => ({
                          ...prev,
                          title: item.title,
                          author: item.author,
                          totalPages: item.pages || prev.totalPages
                        }));
                        showNotification(
                          lang === 'en'
                            ? 'Book details filled.'
                            : 'Dados preenchidos: ' + item.title
                        );
                      }}
                      className="w-full text-left p-2 rounded-md bg-white hover:bg-[#F3EFE6] border border-[#E5DFD3] flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="font-semibold truncate">
                        {item.title} ({item.author})
                      </span>
                      <span className="font-mono text-[9px] text-[#1F4E3D] shrink-0">
                        {item.source}
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                catalogSearchAttempted &&
                !isSearchingCatalog && (
                  <p className="text-[11px] text-[#57524A] pt-1">
                    {lang === 'en'
                      ? 'No results found in online catalogs. You can type the title and author directly below.'
                      : 'Nenhum resultado encontrado nos catálogos online. Podes escrever o título e autor diretamente abaixo.'}
                  </p>
                )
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
                  className="px-3 py-2 rounded-md border text-xs"
                />
                <input
                  type="text"
                  placeholder="Autor(a)"
                  value={newBookForm.author}
                  onChange={(e) => setNewBookForm({ ...newBookForm, author: e.target.value })}
                  className="px-3 py-2 rounded-md border text-xs"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <input
                  type="number"
                  min="1"
                  placeholder="Total Páginas"
                  value={newBookForm.totalPages}
                  onChange={(e) => setNewBookForm({ ...newBookForm, totalPages: e.target.value })}
                  className="px-3 py-2 rounded-md border text-xs"
                />
                <select
                  value={newBookForm.status}
                  onChange={(e) => setNewBookForm({ ...newBookForm, status: e.target.value })}
                  className="px-3 py-2 rounded-md border text-xs"
                >
                  <option value="tbr">TBR (Quero Ler)</option>
                  <option value="reading">A Ler</option>
                  <option value="read">Lido</option>
                </select>
                <select
                  value={newBookForm.mood}
                  onChange={(e) => setNewBookForm({ ...newBookForm, mood: e.target.value })}
                  className="px-3 py-2 rounded-md border text-xs"
                >
                  {MOODS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {lang === 'en' ? m.labelEn : m.labelPt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {TROPES_LIST.map((tr) => {
                  const active = newBookForm.tropes.includes(tr);
                  return (
                    <button
                      key={tr}
                      type="button"
                      onClick={() => {
                        triggerHaptic(8);
                        setNewBookForm((prev) => ({
                          ...prev,
                          tropes: active
                            ? prev.tropes.filter((x) => x !== tr)
                            : [...prev.tropes, tr]
                        }));
                      }}
                      className={
                        'px-2 py-1 rounded-sm font-mono text-[10px] border ' +
                        (active
                          ? 'bg-[#1F4E3D] border-[#1F4E3D] text-[#FBF9F5]'
                          : 'bg-[#FBF9F5] border-[#E5DFD3] text-[#57524A]')
                      }
                    >
                      {tr}
                    </button>
                  );
                })}
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-md bg-[#1F4E3D] text-[#FBF9F5] font-semibold text-xs uppercase"
              >
                {lang === 'en' ? 'Add to Bookshelf' : 'Guardar na Estante'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================================
          MODAL: EDITAR LIVRO E RETIRAR DA ESTANTE
         ====================================================================== */}
      {editingBookModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-[#D8D1C5] rounded-md w-full max-w-lg p-6 space-y-4 my-8">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-lg font-bold text-[#181715]">Editar Livro</h3>
              <button
                type="button"
                onClick={() => setEditingBookModal(null)}
                className="p-1 text-[#57524A]"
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
                className="w-full px-3 py-2 rounded-md border text-xs"
              />
              <input
                type="text"
                value={editingBookModal.author}
                onChange={(e) =>
                  setEditingBookModal({ ...editingBookModal, author: e.target.value })
                }
                className="w-full px-3 py-2 rounded-md border text-xs"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  value={editingBookModal.totalPages}
                  onChange={(e) =>
                    setEditingBookModal({ ...editingBookModal, totalPages: e.target.value })
                  }
                  className="px-3 py-2 rounded-md border text-xs"
                />
                <select
                  value={editingBookModal.status}
                  onChange={(e) =>
                    setEditingBookModal({ ...editingBookModal, status: e.target.value })
                  }
                  className="px-3 py-2 rounded-md border text-xs"
                >
                  <option value="tbr">TBR</option>
                  <option value="reading">A Ler</option>
                  <option value="read">Lido</option>
                  <option value="dnf">DNF</option>
                </select>
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-md bg-[#1F4E3D] text-[#FBF9F5] font-semibold text-xs uppercase"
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
                  className="px-4 py-2.5 rounded-md border border-[#9E472A] text-[#9E472A] font-semibold text-xs"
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
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white border border-[#9E472A] rounded-md w-full max-w-sm p-6 space-y-4">
            <h3 className="font-editorial text-lg font-bold text-[#181715]">
              Retirar livro da estante?
            </h3>
            <p className="text-xs text-[#57524A]">
              Tens a certeza que queres remover <strong>"{bookToDelete.title}"</strong> da tua
              estante?
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setBookToDelete(null)}
                className="flex-1 py-2 rounded-md border border-[#D8D1C5] text-xs font-semibold"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteBook}
                className="flex-1 py-2 rounded-md bg-[#9E472A] text-[#FBF9F5] font-semibold text-xs"
              >
                Confirmar Remoção
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: REGISTAR PROGRESSO */}
      {progressModalBook && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white border border-[#D8D1C5] rounded-md w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-lg font-bold text-[#181715]">
                {progressModalBook.title}
              </h3>
              <button
                type="button"
                onClick={() => setProgressModalBook(null)}
                className="p-1 text-[#57524A]"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProgress} className="space-y-3">
              <div>
                <label className="block font-mono text-[10px] text-[#57524A] mb-1">
                  Página Atual (Total: {progressModalBook.totalPages})
                </label>
                <input
                  type="number"
                  min="0"
                  max={progressModalBook.totalPages}
                  value={progressInputPage}
                  onChange={(e) => setProgressInputPage(e.target.value)}
                  className="w-full px-3 py-2 rounded-md border font-mono text-sm font-semibold"
                />
              </div>

              <textarea
                rows="2"
                placeholder="Citação favorita ou nota de leitura..."
                value={progressInputQuote}
                onChange={(e) => setProgressInputQuote(e.target.value)}
                className="w-full px-3 py-2 rounded-md border text-xs"
              />

              <label className="flex items-center gap-2 text-xs text-[#57524A]">
                <input
                  type="checkbox"
                  checked={progressShareFeed}
                  onChange={(e) => setProgressShareFeed(e.target.checked)}
                  className="accent-[#1F4E3D]"
                />
                <span>Partilhar progresso na Atividade do Clube</span>
              </label>

              <button
                type="submit"
                className="w-full py-2.5 rounded-md bg-[#1F4E3D] text-[#FBF9F5] font-semibold text-xs uppercase"
              >
                Guardar Progresso
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: SORTEADOR TBR */}
      {showTbrJarModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white border border-[#D8D1C5] rounded-md w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-lg font-bold text-[#181715]">
                Escolher Leitura da TBR
              </h3>
              <button
                type="button"
                onClick={() => setShowTbrJarModal(false)}
                className="p-1 text-[#57524A]"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-mono text-[10px] text-[#57524A] mb-1">
                  Máx. Páginas: {tbrMaxPages}
                </label>
                <input
                  type="range"
                  min="150"
                  max="800"
                  step="50"
                  value={tbrMaxPages}
                  onChange={(e) => setTbrMaxPages(Number(e.target.value))}
                  className="w-full accent-[#1F4E3D]"
                />
              </div>
              <div>
                <label className="block font-mono text-[10px] text-[#57524A] mb-1">Trope</label>
                <select
                  value={tbrTropeFilter}
                  onChange={(e) => setTbrTropeFilter(e.target.value)}
                  className="w-full px-2 py-1.5 rounded-md border text-xs"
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
              className="w-full py-2.5 rounded-md bg-[#1F4E3D] text-[#FBF9F5] font-semibold text-xs uppercase"
            >
              {isSpinningTbr ? 'A selecionar...' : 'Selecionar Próxima Leitura'}
            </button>

            {tbrPickedBook && (
              <div className="p-4 rounded-md bg-[#FBF9F5] border border-[#1F4E3D] space-y-2">
                <p className="font-mono text-[10px] text-[#1F4E3D] uppercase font-semibold">
                  Sugestão Selecionada
                </p>
                <h4 className="font-editorial text-lg font-bold text-[#181715]">
                  {tbrPickedBook.title}
                </h4>
                <p className="text-xs text-[#57524A]">
                  {tbrPickedBook.author} • {tbrPickedBook.totalPages} pág.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    handleToggleBookStatus(tbrPickedBook.id, 'reading');
                    setShowTbrJarModal(false);
                    showNotification('"' + tbrPickedBook.title + '" movido para A Ler.');
                  }}
                  className="px-4 py-2 rounded-md bg-[#1F4E3D] text-[#FBF9F5] font-semibold text-xs"
                >
                  Mover para A Ler
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL: EDITAR META ANUAL */}
      {showGoalModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white border border-[#D8D1C5] rounded-md w-full max-w-xs p-6 space-y-4">
            <h3 className="font-editorial text-lg font-bold text-[#181715]">Objetivo Anual</h3>
            <input
              type="number"
              min="1"
              value={goalInputValue}
              onChange={(e) => setGoalInputValue(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-md border font-mono text-sm font-semibold"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowGoalModal(false)}
                className="flex-1 py-2 rounded-md border border-[#D8D1C5] text-xs"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(12);
                  setAppState((prev) => ({
                    ...prev,
                    users: prev.users.map((u) =>
                      u.id === currentUser.id
                        ? { ...u, annualGoal: Math.max(1, Number(goalInputValue) || 25) }
                        : u
                    )
                  }));
                  setShowGoalModal(false);
                  showNotification('Objetivo anual atualizado.');
                }}
                className="flex-1 py-2 rounded-md bg-[#1F4E3D] text-[#FBF9F5] font-semibold text-xs"
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: NOVA LISTA TEMÁTICA */}
      {showNewListModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white border border-[#D8D1C5] rounded-md w-full max-w-xs p-6 space-y-4">
            <h3 className="font-editorial text-lg font-bold text-[#181715]">Nova Lista Temática</h3>
            <input
              type="text"
              placeholder="Nome da lista"
              value={newListName}
              onChange={(e) => setNewListName(e.target.value)}
              className="w-full px-3 py-2 rounded-md border text-xs"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowNewListModal(false)}
                className="flex-1 py-2 rounded-md border border-[#D8D1C5] text-xs"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(12);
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
                className="flex-1 py-2 rounded-md bg-[#1F4E3D] text-[#FBF9F5] font-semibold text-xs"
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
          const memberBadge =
            MONOGRAM_BADGES.find((a) => a.id === selectedMemberProfile.avatarId) ||
            MONOGRAM_BADGES[0];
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
            <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
              <div className="bg-white border border-[#D8D1C5] rounded-md w-full max-w-2xl p-6 space-y-5 my-8 max-h-[90vh] overflow-y-auto">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div
                      className={
                        'w-12 h-12 rounded-md ' +
                        memberBadge.bg +
                        ' flex items-center justify-center font-editorial text-xl font-bold shrink-0'
                      }
                    >
                      {(selectedMemberProfile.name || 'G').charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-editorial text-xl font-bold text-[#181715]">
                        {selectedMemberProfile.name}
                      </h3>
                      <p className="font-mono text-xs text-[#1F4E3D]">
                        {selectedMemberProfile.handle}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedMemberProfile(null)}
                    className="p-1 text-[#57524A]"
                  >
                    <XCircle className="w-5 h-5" />
                  </button>
                </div>

                {selectedMemberProfile.bio && (
                  <p className="text-xs text-[#57524A]">{selectedMemberProfile.bio}</p>
                )}

                {(selectedMemberProfile.instagramHandle ||
                  selectedMemberProfile.tiktokHandle ||
                  selectedMemberProfile.youtubeHandle) && (
                  <div className="flex flex-wrap gap-2 font-mono text-[11px] text-[#1F4E3D]">
                    {selectedMemberProfile.instagramHandle && (
                      <span className="px-2.5 py-1 rounded-sm bg-[#FBF9F5] border border-[#E5DFD3]">
                        Instagram: {selectedMemberProfile.instagramHandle}
                      </span>
                    )}
                    {selectedMemberProfile.tiktokHandle && (
                      <span className="px-2.5 py-1 rounded-sm bg-[#FBF9F5] border border-[#E5DFD3]">
                        TikTok: {selectedMemberProfile.tiktokHandle}
                      </span>
                    )}
                    {selectedMemberProfile.youtubeHandle && (
                      <span className="px-2.5 py-1 rounded-sm bg-[#FBF9F5] border border-[#E5DFD3]">
                        YouTube: {selectedMemberProfile.youtubeHandle}
                      </span>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2 font-mono text-center">
                  <div className="bg-[#FBF9F5] border border-[#E5DFD3] p-3 rounded-md">
                    <span className="block text-base font-bold text-[#181715]">
                      {memberReadCount}
                    </span>
                    <span className="text-[10px] text-[#57524A]">{t.booksRead}</span>
                  </div>
                  <div className="bg-[#FBF9F5] border border-[#E5DFD3] p-3 rounded-md">
                    <span className="block text-base font-bold text-[#181715]">
                      {memberPagesCount}
                    </span>
                    <span className="text-[10px] text-[#57524A]">{t.pagesRead}</span>
                  </div>
                  <div className="bg-[#FBF9F5] border border-[#E5DFD3] p-3 rounded-md">
                    <span className="block text-base font-bold text-[#9E472A]">
                      {(selectedMemberProfile.readingDays || []).length}d
                    </span>
                    <span className="text-[10px] text-[#57524A]">Dias</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="font-mono text-[10px] uppercase text-[#1F4E3D] font-semibold">
                    {lang === 'en' ? 'Public Bookshelf' : 'Estante Pública'} ({memberBooks.length})
                  </h4>
                  {memberBooks.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                      {memberBooks.map((b) => (
                        <div
                          key={b.id}
                          className="p-2.5 rounded-md bg-[#FBF9F5] border border-[#E5DFD3] flex items-center justify-between gap-2"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <EditorialBookCover
                              title={b.title}
                              author={b.author}
                              paletteIndex={b.paletteIndex}
                              size="xs"
                            />
                            <div className="min-w-0">
                              <p className="font-editorial text-xs font-bold text-[#181715] truncate">
                                {b.title}
                              </p>
                              <p className="text-[10px] text-[#57524A] truncate">{b.author}</p>
                            </div>
                          </div>
                          <span className="font-mono text-[9px] px-2 py-0.5 rounded-sm bg-white border border-[#E5DFD3] text-[#1F4E3D] uppercase shrink-0">
                            {b.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-[#787166]">Sem livros públicos registados.</p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-[#FBF9F5] border border-[#E5DFD3] rounded-md p-3 space-y-1.5">
                    <h4 className="font-mono text-[10px] uppercase text-[#1F4E3D] font-semibold">
                      Buddy Reads ({memberBuddyReads.length})
                    </h4>
                    {memberBuddyReads.length > 0 ? (
                      memberBuddyReads.map((br) => (
                        <p key={br.id} className="text-xs text-[#181715] truncate">
                          {br.bookTitle}
                        </p>
                      ))
                    ) : (
                      <p className="text-[11px] text-[#787166]">Sem Buddy Reads ativos.</p>
                    )}
                  </div>

                  <div className="bg-[#FBF9F5] border border-[#E5DFD3] rounded-md p-3 space-y-1.5">
                    <h4 className="font-mono text-[10px] uppercase text-[#9E472A] font-semibold">
                      Clubes de Leitura ({memberClubs.length})
                    </h4>
                    {memberClubs.length > 0 ? (
                      memberClubs.map((c) => (
                        <p key={c.id} className="text-xs text-[#181715] truncate">
                          {c.name} ({c.currentBookTitle})
                        </p>
                      ))
                    ) : (
                      <p className="text-[11px] text-[#787166]">Ainda não participa em clubes.</p>
                    )}
                  </div>
                </div>

                <div className="bg-[#FBF9F5] border border-[#E5DFD3] rounded-md p-3 space-y-1.5">
                  <h4 className="font-mono text-[10px] uppercase text-[#57524A] font-semibold">
                    {lang === 'en'
                      ? 'Comments on Reading Updates'
                      : 'Comentários nas Atualizações de Leitura'}
                  </h4>
                  {memberFeedComments.length > 0 ? (
                    memberFeedComments.map((cm) => (
                      <p key={cm.id} className="text-xs text-[#3F3C36]">
                        <strong>[{cm.bookTitle}]</strong> "{cm.text}"
                      </p>
                    ))
                  ) : (
                    <p className="text-[11px] text-[#787166]">
                      Ainda sem comentários na atividade do clube.
                    </p>
                  )}
                </div>

                {selectedMemberProfile.id !== currentUser.id && (
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(12);
                      const target = selectedMemberProfile;
                      setSelectedMemberProfile(null);
                      setNewBuddyForm({
                        bookTitle: '',
                        bookAuthor: '',
                        invitedHandle: target.handle
                      });
                      setShowCreateBuddyModal(true);
                    }}
                    className="w-full py-2.5 rounded-md bg-[#1F4E3D] text-[#FBF9F5] font-semibold text-xs uppercase"
                  >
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
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white border border-[#D8D1C5] rounded-md w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-lg font-bold text-[#181715]">
                {lang === 'en' ? 'Create New Buddy Read' : 'Criar Novo Buddy Read'}
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateBuddyModal(false)}
                className="p-1 text-[#57524A]"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                triggerHaptic(15);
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
                  comments: [
                    {
                      id: 'brc-' + Date.now(),
                      userName: currentUser.name,
                      page: 1,
                      text: newBuddyForm.invitedHandle
                        ? 'Sala criada com ' + formatSocialHandle(newBuddyForm.invitedHandle) + '.'
                        : 'Sala aberta para leitura conjunta.',
                      createdAt: new Date().toLocaleDateString('pt-PT')
                    }
                  ]
                };
                setAppState((prev) => ({
                  ...prev,
                  buddyReads: [createdBr, ...prev.buddyReads]
                }));
                setShowCreateBuddyModal(false);
                showNotification(
                  lang === 'en' ? 'Buddy Read created.' : 'Sala de Buddy Read criada.'
                );
              }}
              className="space-y-3"
            >
              <div>
                <label className="block font-mono text-[10px] text-[#57524A] mb-1">
                  {lang === 'en'
                    ? 'Friend @handle (optional filter)'
                    : 'Convidar amigo pelo @ (opcional)'}
                </label>
                <input
                  type="text"
                  placeholder="@handle"
                  value={newBuddyForm.invitedHandle}
                  onChange={(e) =>
                    setNewBuddyForm({
                      ...newBuddyForm,
                      invitedHandle: e.target.value,
                      bookTitle: ''
                    })
                  }
                  className="w-full px-3 py-2 rounded-md border font-mono text-xs"
                />
              </div>

              <div className="space-y-2">
                <label className="block font-mono text-[10px] text-[#1F4E3D] font-semibold">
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
                          onClick={() => {
                            triggerHaptic(10);
                            setNewBuddyForm({
                              ...newBuddyForm,
                              bookTitle: sb.title,
                              bookAuthor: sb.author
                            });
                          }}
                          className={
                            'w-full p-2.5 rounded-md border flex items-center gap-3 text-left transition-colors ' +
                            (selected
                              ? 'bg-[#F3EFE6] border-[#1F4E3D]'
                              : 'bg-[#FBF9F5] border-[#E5DFD3] hover:border-[#1F4E3D]')
                          }
                        >
                          <EditorialBookCover
                            title={sb.title}
                            author={sb.author}
                            paletteIndex={sb.paletteIndex}
                            size="xs"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="font-editorial text-xs font-bold text-[#181715] truncate">
                              {sb.title}
                            </p>
                            <p className="text-[10px] text-[#57524A] truncate">{sb.author}</p>
                          </div>
                          {selected && (
                            <span className="font-mono text-xs text-[#1F4E3D] font-bold">OK</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-3 rounded-md bg-[#FBF9F5] border border-[#9E472A]/40 text-xs text-[#9E472A]">
                    {lang === 'en'
                      ? 'No books in common on the "Reading" shelf yet. Both readers must mark the book as "Reading" first.'
                      : 'Ainda não têm nenhum livro em comum na estante "A Ler". Ambos os leitores precisam de ter o mesmo livro marcado como "A Ler".'}
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={sharedReadingBooksForBuddy.length === 0}
                className="w-full py-2.5 rounded-md bg-[#1F4E3D] disabled:opacity-40 text-[#FBF9F5] font-semibold text-xs uppercase"
              >
                {lang === 'en' ? 'Open Buddy Read Room' : 'Abrir Sala de Buddy Read'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================================
          MODAL: CRIAR / GERIR CLUBE DE LEITURA
         ====================================================================== */}
      {(showCreateClubModal || editingClubModal) && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-[#D8D1C5] rounded-md w-full max-w-md p-6 space-y-4 my-8">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-lg font-bold text-[#181715]">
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
                className="p-1 text-[#57524A]"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                triggerHaptic(15);
                if (editingClubModal) {
                  setAppState((prev) => ({
                    ...prev,
                    readingClubs: (prev.readingClubs || []).map((c) =>
                      c.id === editingClubModal.id ? editingClubModal : c
                    )
                  }));
                  setEditingClubModal(null);
                  showNotification(
                    lang === 'en' ? 'Club updated.' : 'Clube de leitura atualizado.'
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
                    readingGoal: newClubForm.readingGoal.trim(),
                    deadlineDate: newClubForm.deadlineDate,
                    members: [currentUser.handle],
                    discussions: [
                      {
                        id: 'cd-' + Date.now(),
                        userName: currentUser.name,
                        text: 'Clube criado. Leitura atual: ' + newClubForm.currentBookTitle + '.',
                        createdAt: new Date().toLocaleDateString('pt-PT')
                      }
                    ]
                  };
                  setAppState((prev) => ({
                    ...prev,
                    readingClubs: [createdClub, ...(prev.readingClubs || [])]
                  }));
                  setShowCreateClubModal(false);
                  showNotification(
                    lang === 'en' ? 'Reading club created.' : 'Clube de leitura criado.'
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
                className="w-full px-3 py-2 rounded-md border text-xs"
              />
              <textarea
                rows="2"
                placeholder={lang === 'en' ? 'Club Description' : 'Descrição do Clube'}
                value={editingClubModal ? editingClubModal.description : newClubForm.description}
                onChange={(e) =>
                  editingClubModal
                    ? setEditingClubModal({ ...editingClubModal, description: e.target.value })
                    : setNewClubForm({ ...newClubForm, description: e.target.value })
                }
                className="w-full px-3 py-2 rounded-md border text-xs"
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
                  className="px-3 py-2 rounded-md border text-xs"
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
                  className="px-3 py-2 rounded-md border text-xs"
                />
              </div>
              <input
                type="text"
                placeholder={
                  lang === 'en'
                    ? 'Reading Goal (e.g. Chapters 1 to 10)'
                    : 'Meta de Leitura (ex: Ler até ao Cap. 12)'
                }
                value={editingClubModal ? editingClubModal.readingGoal : newClubForm.readingGoal}
                onChange={(e) =>
                  editingClubModal
                    ? setEditingClubModal({ ...editingClubModal, readingGoal: e.target.value })
                    : setNewClubForm({ ...newClubForm, readingGoal: e.target.value })
                }
                className="w-full px-3 py-2 rounded-md border text-xs"
              />
              <div>
                <label className="block font-mono text-[10px] text-[#57524A] mb-1">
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
                  className="w-full px-3 py-2 rounded-md border text-xs"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-md bg-[#1F4E3D] text-[#FBF9F5] font-semibold text-xs uppercase"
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
          MODAL: NOVO LINK DE AFILIADA (PESQUISA OPEN LIBRARY + GOOGLE + APPLE)
         ====================================================================== */}
      {showAddAffiliateModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-[#D8D1C5] rounded-md w-full max-w-md p-6 space-y-4 my-8">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-lg font-bold text-[#181715]">
                {lang === 'en' ? 'Add Affiliate Book Link' : 'Novo Link de Afiliada'}
              </h3>
              <button
                type="button"
                onClick={() => setShowAddAffiliateModal(false)}
                className="p-1 text-[#57524A]"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 bg-[#FBF9F5] p-3 rounded-md border border-[#E5DFD3]">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={affiliateCatalogQuery}
                  onChange={(e) => setAffiliateCatalogQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleSearchCatalogBooks(affiliateCatalogQuery, 'affiliate');
                    }
                  }}
                  placeholder={t.searchCatalogPlaceholder}
                  className="flex-1 px-3 py-2 rounded-md border text-xs"
                />
                <button
                  type="button"
                  onClick={() => handleSearchCatalogBooks(affiliateCatalogQuery, 'affiliate')}
                  className="px-3 py-2 rounded-md bg-[#1F4E3D] text-[#FBF9F5] text-xs font-semibold"
                >
                  {isSearchingAffiliateCatalog ? t.searching : t.searchBtn}
                </button>
              </div>
              {affiliateCatalogResults.length > 0 ? (
                <div className="space-y-1.5 max-h-40 overflow-y-auto pt-1">
                  {affiliateCatalogResults.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        triggerHaptic(10);
                        setNewAffiliateForm((prev) => ({
                          ...prev,
                          title: item.title,
                          author: item.author
                        }));
                        showNotification(
                          lang === 'en'
                            ? 'Book details filled.'
                            : 'Dados preenchidos: ' + item.title
                        );
                      }}
                      className="w-full text-left p-2 rounded-md bg-white hover:bg-[#F3EFE6] border border-[#E5DFD3] flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="font-semibold truncate">
                        {item.title} ({item.author})
                      </span>
                      <span className="font-mono text-[9px] text-[#1F4E3D] shrink-0">
                        {item.source}
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                affiliateSearchAttempted &&
                !isSearchingAffiliateCatalog && (
                  <p className="text-[11px] text-[#57524A] pt-1">
                    {lang === 'en'
                      ? 'No results found. Enter the title and author below.'
                      : 'Nenhum resultado encontrado. Escreve o título e autor diretamente abaixo.'}
                  </p>
                )
              )}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                triggerHaptic(15);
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
                  curatorNote: '',
                  affiliateUrl: '',
                  affiliateStore: 'Comprar na Wook',
                  featuredTag: 'Recomendação'
                });
                showNotification(
                  lang === 'en' ? 'Affiliate link added.' : 'Link de afiliada publicado.'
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
                className="w-full px-3 py-2 rounded-md border text-xs"
              />
              <input
                type="text"
                placeholder="Autor(a)"
                value={newAffiliateForm.author}
                onChange={(e) =>
                  setNewAffiliateForm({ ...newAffiliateForm, author: e.target.value })
                }
                className="w-full px-3 py-2 rounded-md border text-xs"
              />
              <input
                type="url"
                required
                placeholder="URL de Afiliada (Wook, Bertrand, Amazon...)"
                value={newAffiliateForm.affiliateUrl}
                onChange={(e) =>
                  setNewAffiliateForm({ ...newAffiliateForm, affiliateUrl: e.target.value })
                }
                className="w-full px-3 py-2 rounded-md border text-xs"
              />
              <input
                type="text"
                placeholder="Texto do botão (ex: Comprar na Wook)"
                value={newAffiliateForm.affiliateStore}
                onChange={(e) =>
                  setNewAffiliateForm({ ...newAffiliateForm, affiliateStore: e.target.value })
                }
                className="w-full px-3 py-2 rounded-md border text-xs"
              />
              <textarea
                rows="2"
                placeholder="Nota de recomendação"
                value={newAffiliateForm.curatorNote}
                onChange={(e) =>
                  setNewAffiliateForm({ ...newAffiliateForm, curatorNote: e.target.value })
                }
                className="w-full px-3 py-2 rounded-md border text-xs"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-md bg-[#1F4E3D] text-[#FBF9F5] font-semibold text-xs uppercase"
              >
                Publicar na Livraria
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================================
          MODAL: CARTÃO DE PARTILHA PNG
         ====================================================================== */}
      {socialCardModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-[#D8D1C5] rounded-md w-full max-w-md p-6 space-y-4 my-8">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-lg font-bold text-[#181715]">
                Cartão de Partilha (PNG)
              </h3>
              <button
                type="button"
                onClick={() => setSocialCardModal(null)}
                className="p-1 text-[#57524A]"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1.5 font-mono text-[10px]">
              {[
                { id: 'paperLight', label: 'Papel Claro' },
                { id: 'terracottaWarm', label: 'Areia Quente' },
                { id: 'forestDark', label: 'Verde Escuro' }
              ].map((th) => (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => {
                    triggerHaptic(8);
                    setCardTheme(th.id);
                  }}
                  className={
                    'py-2 rounded-md border font-semibold ' +
                    (cardTheme === th.id
                      ? 'bg-[#1F4E3D] border-[#1F4E3D] text-[#FBF9F5]'
                      : 'bg-[#FBF9F5] border-[#E5DFD3] text-[#57524A]')
                  }
                >
                  {th.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-1.5 font-mono text-[10px]">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(8);
                  setCardFormat('story');
                }}
                className={
                  'py-1.5 rounded-md border ' +
                  (cardFormat === 'story'
                    ? 'bg-[#1F4E3D] text-[#FBF9F5] font-semibold'
                    : 'bg-[#FBF9F5] border-[#E5DFD3] text-[#57524A]')
                }
              >
                Vertical (9:16)
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(8);
                  setCardFormat('post');
                }}
                className={
                  'py-1.5 rounded-md border ' +
                  (cardFormat === 'post'
                    ? 'bg-[#1F4E3D] text-[#FBF9F5] font-semibold'
                    : 'bg-[#FBF9F5] border-[#E5DFD3] text-[#57524A]')
                }
              >
                Publicação (4:5)
              </button>
            </div>

            <div className="flex justify-center bg-[#FBF9F5] p-3 rounded-md border border-[#E5DFD3]">
              <canvas ref={canvasRef} className="max-h-72 w-auto border border-[#D8D1C5]" />
            </div>

            <button
              type="button"
              onClick={handleDownloadSocialCard}
              className="w-full py-2.5 rounded-md bg-[#1F4E3D] text-[#FBF9F5] font-semibold text-xs uppercase flex items-center justify-center gap-1.5"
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
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white border border-[#D8D1C5] rounded-md w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-lg font-bold text-[#181715]">
                {lang === 'en' ? 'Install GroovyReads on Mobile' : 'Instalar App no Telemóvel'}
              </h3>
              <button
                type="button"
                onClick={() => setShowInstallMobileModal(false)}
                className="p-1 text-[#57524A]"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-xs text-[#3F3C36]">
              <div className="p-3 rounded-md bg-[#FBF9F5] border border-[#E5DFD3]">
                <strong className="text-[#1F4E3D] block mb-1">iOS (Safari):</strong>
                Toca no botão Partilhar e seleciona <strong>Adicionar ao Ecrã Principal</strong>.
              </div>
              <div className="p-3 rounded-md bg-[#FBF9F5] border border-[#E5DFD3]">
                <strong className="text-[#1F4E3D] block mb-1">Android (Chrome):</strong>
                Toca no menu do navegador e seleciona <strong>Instalar aplicação</strong> ou{' '}
                <strong>Adicionar ao ecrã principal</strong>.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
