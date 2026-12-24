import React, { useState, useEffect, useMemo } from 'react';
import {
  Home,
  Building2,
  Users,
  PlusCircle,
  MessageSquare,
  User,
  Search,
  MapPin,
  Heart,
  Bell,
  Shield,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  SlidersHorizontal,
  ArrowRight,
  ChevronRight,
  ChevronLeft,
  Send,
  LogOut,
  LogIn,
  UserPlus,
  Eye,
  EyeOff,
  Check,
  X,
  Menu,
  Sparkles,
  Wifi,
  Flame,
  Snowflake,
  Tv,
  Car,
  Utensils,
  WashingMachine,
  ShieldCheck,
  Clock,
  GraduationCap,
  Wallet,
  Calendar,
  Share2,
  Flag,
  Ban,
  Edit3,
  Trash2,
  BarChart3,
  Settings,
  FileText,
  Phone,
  Mail,
  Info,
  Camera,
  RotateCcw,
  Filter,
  Smartphone,
  Download,
  Zap,
  Droplets
} from 'lucide-react';
import { formatAZN, formatDateAZ, calculateCompatibility, getTotalMonthlyWithUtilities } from './matching.js';
import DEMO_AVATAR from './demo-avatar.svg';
import DEMO_HOME from './demo-home.svg';

// ============================================================================
// 1. CONSTANTS, LOCALIZATION & AZERBAIJANI MARKET DATA
// ============================================================================
const CITIES = ['Bakı', 'Sumqayıt', 'Gəncə', 'Xırdalan', 'Lənkəran', 'Mingəçevir'];

const BAKU_DISTRICTS = [
  'Yasamal',
  'Nərimanov',
  'Nəsimi',
  'Xətai',
  'Binəqədi',
  'Nizami',
  'Sabunçu',
  'Suraxanı',
  'Xəzər',
  'Səbail',
  'Qaradağ',
  'Pirallahı'
];

const INITIAL_UNIVERSITIES = [
  'Bakı Dövlət Universiteti (BDU)',
  'Azərbaycan Dövlət İqtisad Universiteti (UNEC)',
  'Azərbaycan Texniki Universiteti (AzTU)',
  'Azərbaycan Memarlıq və İnşaat Universiteti (AzMİU)',
  'Azərbaycan Dövlət Neft və Sənaye Universiteti (ADNSU)',
  'Azərbaycan Dillər Universiteti (ADU)',
  'Bakı Mühəndislik Universiteti (BMU)',
  'ADA Universiteti',
  'Bakı Ali Neft Məktəbi (BANM)',
  'Azərbaycan Tibb Universiteti (ATU)',
  'Azərbaycan Dövlət Pedaqoji Universiteti (ADPU)',
  'Digər'
];

const PROPERTY_TYPES = [
  { id: 'apartment', label: 'Mənzil' },
  { id: 'room', label: 'Otaq' },
  { id: 'shared_apartment', label: 'Paylaşılan mənzil' }
];

const LIFESTYLE_OPTIONS = [
  'Siqaret çəkmirəm',
  'Siqaret çəkirəm',
  'Sakit mühitə üstünlük verirəm',
  'Sosial və ünsiyyətciləm',
  'İdmanla məşğulam',
  'Ev heyvanlarına münasibətim müsbətdir',
  'Təmizliyə xüsusi diqqət edirəm',
  'Gec yatıram',
  'Erkən oyanıram',
  'Evdə qonaq qəbul etməyə normal baxıram'
];

const AMENITIES_LIST = [
  { id: 'furnished', label: 'Əşyalı' },
  { id: 'internet', label: 'Yüksək sürətli Wi-Fi' },
  { id: 'heating', label: 'Kombi / Mərkəzi istilik' },
  { id: 'ac', label: 'Kondisioner' },
  { id: 'washing_machine', label: 'Paltaryuyan' },
  { id: 'fridge', label: 'Soyuducu' },
  { id: 'kitchen', label: 'Tam təchiz olunmuş mətbəx' },
  { id: 'balcony', label: 'Eyvan (Balkon)' },
  { id: 'elevator', label: 'Lift' },
  { id: 'parking', label: 'Parkinq' }
];

const STATUS_LABELS = {
  draft: { label: 'Qaralama', bg: 'bg-gray-100 text-gray-700' },
  pending: { label: 'Təsdiq gözləyir', bg: 'bg-amber-100 text-amber-800' },
  published: { label: 'Aktiv elan', bg: 'bg-[#DDF2E8] text-[#174C3C]' },
  rejected: { label: 'Rədd edilib', bg: 'bg-red-100 text-red-700' },
  rented: { label: 'Kirayə verilib', bg: 'bg-blue-100 text-blue-700' },
  archived: { label: 'Arxivləşdirilib', bg: 'bg-gray-200 text-gray-600' }
};

// ============================================================================
// 2. SEED DATA (FICTIONAL SAMPLE PROFILES & LISTINGS FOR DEMONSTRATION)
// ============================================================================
const SEED_USERS = [
  {
    id: 'demo-moderator',
    firstName: 'Demo',
    lastName: 'Moderator',
    email: 'moderator@example.invalid',
    phone: '',
    role: 'admin',
    status: 'active',
    avatar: DEMO_AVATAR,
    university: 'ADA Universiteti',
    faculty: 'İnformasiya Texnologiyaları',
    major: 'Kompüter Elmləri',
    studyYear: '4-cü kurs',
    city: 'Bakı',
    district: 'Nərimanov',
    budget: 350,
    moveInDate: '2026-09-01',
    housingType: 'shared_apartment',
    bio: 'Uydurma moderator profili; yalnız nümayiş üçündür.',
    lifestyle: ['Siqaret çəkmirəm', 'Təmizliyə xüsusi diqqət edirəm', 'Erkən oyanıram'],
    privacy: { showStudyYear: true, showFaculty: true, showBudget: true },
    hasApartment: false,
    isDemo: true
  },
  {
    id: 'demo-student-a',
    firstName: 'Demo',
    lastName: 'Tələbə A',
    email: 'student-a@example.invalid',
    phone: '',
    role: 'student',
    status: 'active',
    avatar: DEMO_AVATAR,
    university: 'Bakı Dövlət Universiteti (BDU)',
    faculty: 'Tətbiqi Riyaziyyat və Kibernetika',
    major: 'İnformasiya Təhlükəsizliyi',
    studyYear: '3-cü kurs',
    city: 'Bakı',
    district: 'Yasamal',
    budget: 260,
    moveInDate: '2026-09-01',
    housingType: 'shared_apartment',
    bio: 'Nümunə profil: Sakit, dərslərinə fokuslanan tələbəyəm. Axşamlar proqramlaşdırma ilə məşğul oluram. Təmizliyə və qarşılıqlı hörmətə önəm verirəm.',
    lifestyle: [
      'Siqaret çəkmirəm',
      'Sakit mühitə üstünlük verirəm',
      'Təmizliyə xüsusi diqqət edirəm',
      'İdmanla məşğulam'
    ],
    dailySchedule: 'Səhər 08:30–14:00 BDU-da dərslər, axşamlar evdə layihələr üzərində işləyirəm.',
    roommateExpectations: 'Siqaret çəkməyən, dərs və istirahət saatlarına hörmət edən, ev işlərini növbəli bölüşən 1 nəfər tələbə.',
    privacy: { showStudyYear: true, showFaculty: true, showBudget: true },
    hasApartment: true,
    apartmentDetails: {
      title: 'Elmlər Akademiyası m/s 6 dəq məsafədə 3 otaqlı təmirli mənzil',
      district: 'Yasamal',
      neighborhood: 'Zahid Xəlilov küç. yaxınlığı',
      floorInfo: '9 mərtəbəli binanın 5-ci mərtəbəsi (Lift işləyir)',
      roomCount: 3,
      currentOccupants: 2,
      availableSpots: 1,
      totalRent: 750,
      rentPerPerson: 250,
      deposit: 125,
      utilities: {
        electricity: 15,
        gas: 12,
        water: 6,
        internet: 12
      },
      roomDescription: 'Boş olan otaq 16 kv.m-dir. İçərisində tək nəfərlik çarpayı, geniş yazı masası, paltar şkafı və eyvana çıxış var.',
      issuesAndNotes: [
        'Mətbəx nisbətən kiçikdir, eyni anda 3 nəfərin yemək bişirməsi çətin ola bilər.',
        'Axşam saat 23:00-dan sonra binanın lifti səsli işləyir, amma otaqlara səs keçmir.',
        'Ev sahibi ev heyvanlarına icazə vermir.'
      ],
      photos: [
        DEMO_HOME,
        DEMO_HOME,
        DEMO_HOME
      ]
    },
    isDemo: true
  },
  {
    id: 'demo-student-b',
    firstName: 'Demo',
    lastName: 'Tələbə B',
    email: 'student-b@example.invalid',
    phone: '',
    role: 'student',
    status: 'active',
    avatar: DEMO_AVATAR,
    university: 'ADA Universiteti',
    faculty: 'Biznes və İqtisadiyyat',
    major: 'Maliyyə',
    studyYear: '2-ci kurs',
    city: 'Bakı',
    district: 'Nərimanov',
    budget: 320,
    moveInDate: '2026-09-01',
    housingType: 'room',
    bio: 'Nümunə profil: ADA Universitetində oxuyuram. Gənclik və Nərimanov metrosu ətrafında 2 nəfərlik səliqəli evdə qalmaq üçün xanım otaq yoldaşı axtarıram.',
    lifestyle: [
      'Siqaret çəkmirəm',
      'Təmizliyə xüsusi diqqət edirəm',
      'Sosial və ünsiyyətciləm',
      'Erkən oyanıram'
    ],
    dailySchedule: 'Səhər 09:00–17:00 universitet və kitabxanada oluram, həftəsonları sakit istirahət edirəm.',
    roommateExpectations: 'Səliqəli, pozitiv və kommunal xərcləri vaxtında bölüşən xanım tələbə.',
    privacy: { showStudyYear: true, showFaculty: true, showBudget: true },
    hasApartment: true,
    apartmentDetails: {
      title: 'Gənclik m/s və ADA-ya 8 dəq piyada 2 otaqlı yeni tikili',
      district: 'Nərimanov',
      neighborhood: 'Təbriz küçəsi yaxınlığı',
      floorInfo: '14 mərtəbəli yeni tikilinin 7-ci mərtəbəsi (24/7 mühafizə)',
      roomCount: 2,
      currentOccupants: 1,
      availableSpots: 1,
      totalRent: 620,
      rentPerPerson: 310,
      deposit: 150,
      utilities: {
        electricity: 18,
        gas: 10,
        water: 7,
        internet: 15
      },
      roomDescription: 'Geniş, işıqlı ayrı yataq otağı. Yeni mebel, ortopedik döşək və kondisioner mövcuddur.',
      issuesAndNotes: [
        'Bina mərkəzi yola yaxın olduğu üçün pəncərə açıq olanda nəqliyyat səsi eşidilir (bağlı olanda tam sakitdir).',
        'Komendant pulu (25 ₼) ümumi kirayəyə daxil deyil, iki nəfər arasında bölünür.'
      ],
      photos: [
        DEMO_HOME,
        DEMO_HOME
      ]
    },
    isDemo: true
  },
  {
    id: 'demo-student-c',
    firstName: 'Demo',
    lastName: 'Tələbə C',
    email: 'student-c@example.invalid',
    phone: '',
    role: 'student',
    status: 'active',
    avatar: DEMO_AVATAR,
    university: 'Azərbaycan Memarlıq və İnşaat Universiteti (AzMİU)',
    faculty: 'Memarlıq',
    major: 'Şəhərsalma',
    studyYear: '3-cü kurs',
    city: 'Bakı',
    district: 'Yasamal',
    budget: 230,
    moveInDate: '2026-09-05',
    housingType: 'shared_apartment',
    bio: 'Nümunə profil: AzMİU tələbəsiyəm. İnşaatçılar və Elmlər metrosu yaxınlığında 220-250 AZN aralığında ev axtarıram. Hazırda evim yoxdur, birlikdə ev tuta bilərik.',
    lifestyle: [
      'Siqaret çəkmirəm',
      'Sosial və ünsiyyətciləm',
      'Gec yatıram',
      'Evdə qonaq qəbul etməyə normal baxıram'
    ],
    dailySchedule: 'Günorta növbəsində oxuyuram, axşamlar layihə çertyojları üzərində işləyirəm.',
    roommateExpectations: 'Büdcəsi 200-260 AZN olan, birlikdə Yasamal ərazisində 2-3 otaqlı ev tutmağa hazır 1 və ya 2 tələbə yoldaşı.',
    privacy: { showStudyYear: true, showFaculty: true, showBudget: true },
    hasApartment: false,
    isDemo: true
  },
  {
    id: 'demo-student-d',
    firstName: 'Demo',
    lastName: 'Tələbə D',
    email: 'student-d@example.invalid',
    phone: '',
    role: 'student',
    status: 'active',
    avatar: DEMO_AVATAR,
    university: 'Azərbaycan Tibb Universiteti (ATU)',
    faculty: 'Müalicə-profilaktika',
    major: 'Ümumi təbabət',
    studyYear: '4-cü kurs',
    city: 'Bakı',
    district: 'Nəsimi',
    budget: 280,
    moveInDate: '2026-09-01',
    housingType: 'room',
    bio: 'Nümunə profil: Tibb Universitetində oxuyuram, dərs yüküm çoxdur. Sakit, səliqəli və məsuliyyətli xanım otaq yoldaşı axtarıram.',
    lifestyle: [
      'Siqaret çəkmirəm',
      'Sakit mühitə üstünlük verirəm',
      'Təmizliyə xüsusi diqqət edirəm',
      'Erkən oyanıram'
    ],
    dailySchedule: 'Səhər 08:00-dan klinikada praktika və dərslər olur. Evdə əsasən sakit dərs oxuyuram.',
    roommateExpectations: 'Sakitliyə və gigiyenaya ciddi əməl edən xanım tələbə.',
    privacy: { showStudyYear: true, showFaculty: false, showBudget: true },
    hasApartment: true,
    apartmentDetails: {
      title: 'Tibb Universitetinin yanında 2 otaqlı sakit mənzil',
      district: 'Nəsimi',
      neighborhood: 'Səməd Vurğun / Olimpik Star yaxınlığı',
      floorInfo: '5 mərtəbəli daş binanın 3-cü mərtəbəsi (Liftsiz)',
      roomCount: 2,
      currentOccupants: 1,
      availableSpots: 1,
      totalRent: 540,
      rentPerPerson: 270,
      deposit: 100,
      utilities: {
        electricity: 14,
        gas: 11,
        water: 5,
        internet: 12
      },
      roomDescription: 'Ayrı yataq otağı, mərkəzi istilik sistemi, sürətli fiber internet və iş masası.',
      issuesAndNotes: [
        'Bina 5 mərtəbəli köhnə tikilidir, lift yoxdur (3-cü mərtəbə).',
        'Su qrafiklə deyil, daimidir, lakin axşam saat 20:00–21:00 arası təzyiq bir az zəifləyir.',
        'Evə kənar qonaqların gecə qalması uyğun deyil.'
      ],
      photos: [
        DEMO_HOME,
        DEMO_HOME
      ]
    },
    isDemo: true
  }
];

const SEED_LISTINGS = [
  {
    id: 'prop-101',
    ownerId: 'demo-student-a',
    title: 'Elmlər Akademiyası m/s 6 dəq məsafədə 3 otaqlı mənzil (1 otaq boşdur)',
    propertyType: 'shared_apartment',
    city: 'Bakı',
    district: 'Yasamal',
    neighborhood: 'Zahid Xəlilov küç. yaxınlığı',
    nearbyUniversity: 'Bakı Dövlət Universiteti (BDU)',
    totalRent: 750,
    totalRoommates: 3,
    availableRooms: 1,
    rentPerPerson: 250,
    utilitiesCost: 45,
    utilitiesBreakdown: { electricity: 15, gas: 12, water: 6, internet: 12 },
    deposit: 125,
    otherFees: 'Komendant haqqı yoxdur',
    rooms: 3,
    bathrooms: 1,
    amenities: ['furnished', 'internet', 'heating', 'washing_machine', 'fridge', 'kitchen', 'balcony', 'elevator'],
    preferences: {
      university: 'Bakı Dövlət Universiteti (BDU)',
      gender: 'Kişi tələbə',
      smoking: 'Siqaret çəkmirəm',
      moveInDate: '2026-09-01',
      minBudget: 230,
      maxBudget: 300
    },
    issuesAndNotes: 'Mətbəx nisbətən kiçikdir. Ev sahibi ev heyvanlarına icazə vermir.',
    photos: [
      DEMO_HOME,
      DEMO_HOME,
      DEMO_HOME
    ],
    description:
      'Nümunə elan: BDU və AzMİU tələbələri üçün ideal yerləşmə. Mənzildə hazırda 2 nəfər BDU tələbəsi qalır, 3-cü ayrı otaq üçün səliqəli tələbə yoldaşı axtarırıq. Kombi sistemi, sürətli fiber internet və yazı masası mövcuddur.',
    status: 'published',
    createdAt: '2026-08-18T10:00:00Z',
    isDemo: true
  },
  {
    id: 'prop-102',
    ownerId: 'demo-student-b',
    title: 'Gənclik m/s və ADA Universitetinə yaxın 2 otaqlı yeni tikili',
    propertyType: 'room',
    city: 'Bakı',
    district: 'Nərimanov',
    neighborhood: 'Təbriz küçəsi yaxınlığı',
    nearbyUniversity: 'ADA Universiteti',
    totalRent: 620,
    totalRoommates: 2,
    availableRooms: 1,
    rentPerPerson: 310,
    utilitiesCost: 50,
    utilitiesBreakdown: { electricity: 18, gas: 10, water: 7, internet: 15 },
    deposit: 150,
    otherFees: 'Komendant pulu 25 ₼ (2 nəfərə bölünür)',
    rooms: 2,
    bathrooms: 1,
    amenities: ['furnished', 'internet', 'heating', 'ac', 'washing_machine', 'fridge', 'kitchen', 'elevator'],
    preferences: {
      university: 'ADA Universiteti',
      gender: 'Xanım tələbə',
      smoking: 'Siqaret çəkmirəm',
      moveInDate: '2026-09-01',
      minBudget: 280,
      maxBudget: 360
    },
    issuesAndNotes: 'Mərkəzi yola yaxın olduğu üçün pəncərə açıq olanda nəqliyyat səsi eşidilir.',
    photos: [
      DEMO_HOME,
      DEMO_HOME
    ],
    description:
      'Nümunə elan: ADA və UNEC tələbələri üçün 2 otaqlı tam təmirli mənzildə 1 ayrı otaq kirayə verilir. Bina 24/7 mühafizə olunur, yaxınlıqda market və dayanacaq var.',
    status: 'published',
    createdAt: '2026-08-20T14:30:00Z',
    isDemo: true
  },
  {
    id: 'prop-103',
    ownerId: 'demo-student-d',
    title: 'Tibb Universitetinin yanında 2 otaqlı sakit mənzil (Xanım üçün)',
    propertyType: 'shared_apartment',
    city: 'Bakı',
    district: 'Nəsimi',
    neighborhood: 'Olimpik Star yaxınlığı',
    nearbyUniversity: 'Azərbaycan Tibb Universiteti (ATU)',
    totalRent: 540,
    totalRoommates: 2,
    availableRooms: 1,
    rentPerPerson: 270,
    utilitiesCost: 42,
    utilitiesBreakdown: { electricity: 14, gas: 11, water: 5, internet: 12 },
    deposit: 100,
    otherFees: 'Əlavə ödəniş yoxdur',
    rooms: 2,
    bathrooms: 1,
    amenities: ['furnished', 'internet', 'heating', 'washing_machine', 'fridge', 'kitchen', 'balcony'],
    preferences: {
      university: 'Azərbaycan Tibb Universiteti (ATU)',
      gender: 'Xanım tələbə',
      smoking: 'Siqaret çəkmirəm',
      moveInDate: '2026-09-01',
      minBudget: 250,
      maxBudget: 300
    },
    issuesAndNotes: '5 mərtəbəli daş binadır, lift yoxdur (3-cü mərtəbə). Axşam 20:00-da su təzyiqi bir az azalır.',
    photos: [
      DEMO_HOME,
      DEMO_HOME
    ],
    description:
      'Nümunə elan: ATU-ya piyada 5 dəqiqəlik məsafədə yerləşən təmiz, işıqlı mənzil. Sakit və məsuliyyətli xanım tələbə otaq yoldaşı axtarılır.',
    status: 'published',
    createdAt: '2026-08-21T09:15:00Z',
    isDemo: true
  },
  {
    id: 'prop-104',
    ownerId: 'demo-student-c',
    title: 'İnşaatçılar m/s yaxınlığında 2 otaqlı büdcə dostu mənzil',
    propertyType: 'apartment',
    city: 'Bakı',
    district: 'Yasamal',
    neighborhood: 'Şərifzadə küç. yaxınlığı',
    nearbyUniversity: 'Azərbaycan Memarlıq və İnşaat Universiteti (AzMİU)',
    totalRent: 460,
    totalRoommates: 2,
    availableRooms: 2,
    rentPerPerson: 230,
    utilitiesCost: 35,
    utilitiesBreakdown: { electricity: 12, gas: 9, water: 5, internet: 9 },
    deposit: 0,
    otherFees: 'Depozitsiz',
    rooms: 2,
    bathrooms: 1,
    amenities: ['furnished', 'internet', 'washing_machine', 'fridge', 'kitchen'],
    preferences: {
      university: 'Azərbaycan Memarlıq və İnşaat Universiteti (AzMİU)',
      gender: 'Fərq etmir',
      smoking: 'Siqaret çəkmirəm',
      moveInDate: '2026-09-05',
      minBudget: 200,
      maxBudget: 260
    },
    issuesAndNotes: 'Kondisioner yoxdur, istilik mərkəzi sistemlədir.',
    photos: [
      DEMO_HOME
    ],
    description:
      'Nümunə elan: Təsdiq gözləyən yeni elan nümunəsi. Metroya 4 dəqiqə piyada məsafədə yerləşir.',
    status: 'pending',
    createdAt: '2026-08-22T16:40:00Z',
    isDemo: true
  }
];

const SEED_CONVERSATIONS = [
  {
    id: 'conv-1',
    participants: ['demo-student-a', 'demo-student-c'],
    propertyId: 'prop-101',
    updatedAt: '2026-08-22T11:20:00Z',
    messages: [
      {
        id: 'm-1',
        senderId: 'demo-student-c',
        text: 'Salam, Demo A! Elmlərdəki 3 otaqlı ev elanını gördüm. Otaq hələ boşdur?',
        createdAt: '2026-08-22T11:15:00Z',
        readBy: ['demo-student-c', 'demo-student-a']
      },
      {
        id: 'm-2',
        senderId: 'demo-student-a',
        text: 'Salam, Demo C! Bəli, 1 ayrı otaq hələ boşdur. İstəsən sabah dərsdən sonra gəlib baxa bilərsən.',
        createdAt: '2026-08-22T11:20:00Z',
        readBy: ['demo-student-a']
      }
    ]
  }
];

const SEED_NOTIFICATIONS = [
  {
    id: 'notif-1',
    userId: 'demo-student-a',
    type: 'approved',
    title: 'Elanınız təsdiqləndi',
    description: '"Elmlər Akademiyası m/s 6 dəq məsafədə 3 otaqlı mənzil" elanınız yayımlandı.',
    link: '/evler/prop-101',
    read: false,
    createdAt: '2026-08-18T10:15:00Z'
  },
  {
    id: 'notif-2',
    userId: 'demo-student-a',
    type: 'match',
    title: 'Yeni uyğun ev yoldaşı',
    description: 'Demo Tələbə C (AzMİU) ilə uyğunluq göstəriciniz 84%-dir.',
    link: '/istifadeci/demo-student-c',
    read: false,
    createdAt: '2026-08-21T18:00:00Z'
  }
];

const SEED_REPORTS = [
  {
    id: 'rep-1',
    reporterId: 'demo-student-b',
    targetType: 'listing',
    targetId: 'prop-104',
    reason: 'Şəkillərin dəqiqliyinin yoxlanılması',
    details: 'Zəhmət olmasa mənzilin əlavə şəkillərinin təsdiqlənməsini yoxlayın.',
    status: 'open',
    createdAt: '2026-08-22T17:00:00Z'
  }
];

// ============================================================================
// 3. HELPER UTILITIES & COMPATIBILITY ENGINE
// ============================================================================
// ============================================================================
// 4. BRAND LOGO COMPONENT
// ============================================================================
function RentMateLogo({ onClick, size = 'md' }) {
  const iconSize = size === 'sm' ? 'w-8 h-8' : 'w-9 h-9';
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2.5 text-left group focus:outline-none"
      aria-label="RentMate Ana Səhifə"
    >
      <div
        className={`${iconSize} rounded-xl bg-[#174C3C] flex items-center justify-center shadow-xs group-hover:bg-[#123c2f] transition-colors shrink-0`}
      >
        <svg viewBox="0 0 36 36" fill="none" className="w-6 h-6" aria-hidden="true">
          <path
            d="M6 17.5L18 8L30 17.5"
            stroke="#B9E769"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M10.5 15.5V26.5C10.5 27.3284 11.1716 28 12 28H24C24.8284 28 25.5 27.3284 25.5 26.5V15.5"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="15" cy="21" r="2.1" fill="#B9E769" />
          <circle cx="21" cy="21" r="2.1" fill="#DDF2E8" />
          <path
            d="M15 23.5C16.8 24.7 19.2 24.7 21 23.5"
            stroke="#B9E769"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <div className="flex flex-col">
        <span className="text-lg sm:text-xl font-extrabold tracking-tight text-[#174C3C] leading-none">
          Rent<span className="text-[#202722]">Mate</span>
        </span>
        <span className="text-[10px] font-medium text-[#737D76] tracking-wide mt-0.5 hidden sm:block">
          Tələbə Ev &amp; Otaq Yoldaşı
        </span>
      </div>
    </button>
  );
}

// ============================================================================
// 5. MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  // Persistent state initialization via localStorage
  const loadState = (key, fallback) => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : fallback;
    } catch {
      return fallback;
    }
  };

  const [users, setUsers] = useState(() => loadState('rentmate_portfolio_users_v1', SEED_USERS));
  const [listings, setListings] = useState(() => loadState('rentmate_portfolio_listings_v1', SEED_LISTINGS));
  const [conversations, setConversations] = useState(() => loadState('rentmate_portfolio_convs_v1', SEED_CONVERSATIONS));
  const [notifications, setNotifications] = useState(() => loadState('rentmate_portfolio_notifs_v1', SEED_NOTIFICATIONS));
  const [reports, setReports] = useState(() => loadState('rentmate_portfolio_reports_v1', SEED_REPORTS));
  const [universities, setUniversities] = useState(() => loadState('rentmate_portfolio_unis_v1', INITIAL_UNIVERSITIES));
  const [auditLogs, setAuditLogs] = useState(() =>
    loadState('rentmate_portfolio_audit_v1', [
      {
        id: 'log-1',
        adminId: 'demo-moderator',
        action: 'Platforma başladıldı',
        target: 'Sistem',
        details: 'İlkin tələbə və elan kataloqu aktivləşdirildi.',
        timestamp: '2026-08-18T09:00:00Z'
      }
    ])
  );
  const [favorites, setFavorites] = useState(() =>
    loadState('rentmate_portfolio_favs_v1', { 'demo-student-a': { listings: ['prop-102'], users: ['demo-student-c'] } })
  );
  const [blockedUsers, setBlockedUsers] = useState(() => loadState('rentmate_portfolio_blocks_v1', {}));
  const [currentUserId, setCurrentUserId] = useState(() => loadState('rentmate_portfolio_auth_uid_v1', 'demo-student-a'));

  // Routing state
  const [route, setRoute] = useState('/');
  const [routeParams, setRouteParams] = useState({});
  const [searchPreset, setSearchPreset] = useState(null);

  // UI & Feedback state
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  // Sync state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('rentmate_portfolio_users_v1', JSON.stringify(users));
      localStorage.setItem('rentmate_portfolio_listings_v1', JSON.stringify(listings));
      localStorage.setItem('rentmate_portfolio_convs_v1', JSON.stringify(conversations));
      localStorage.setItem('rentmate_portfolio_notifs_v1', JSON.stringify(notifications));
      localStorage.setItem('rentmate_portfolio_reports_v1', JSON.stringify(reports));
      localStorage.setItem('rentmate_portfolio_unis_v1', JSON.stringify(universities));
      localStorage.setItem('rentmate_portfolio_audit_v1', JSON.stringify(auditLogs));
      localStorage.setItem('rentmate_portfolio_favs_v1', JSON.stringify(favorites));
      localStorage.setItem('rentmate_portfolio_blocks_v1', JSON.stringify(blockedUsers));
      localStorage.setItem('rentmate_portfolio_auth_uid_v1', JSON.stringify(currentUserId));
    } catch {
      // Ignore storage quota warnings
    }
  }, [
    users,
    listings,
    conversations,
    notifications,
    reports,
    universities,
    auditLogs,
    favorites,
    blockedUsers,
    currentUserId
  ]);

  // PWA Manifest & Install prompt listener
  useEffect(() => {
    const manifest = {
      name: 'RentMate — Tələbə Ev Yoldaşı və Paylaşılan Mənzil',
      short_name: 'RentMate',
      start_url: '/',
      display: 'standalone',
      background_color: '#FFFFFF',
      theme_color: '#174C3C',
      description: 'Azərbaycan tələbələri üçün ev və etibarlı otaq yoldaşı tapma platforması.'
    };
    const stringManifest = JSON.stringify(manifest);
    const blob = new Blob([stringManifest], { type: 'application/json' });
    const manifestURL = URL.createObjectURL(blob);
    let link = document.querySelector("link[rel='manifest']");
    if (!link) {
      link = document.createElement('link');
      link.rel = 'manifest';
      document.head.appendChild(link);
    }
    link.href = manifestURL;

    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      URL.revokeObjectURL(manifestURL);
    };
  }, []);

  const currentUser = useMemo(
    () => users.find((u) => u.id === currentUserId) || null,
    [users, currentUserId]
  );

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev && prev.message === message ? null : prev));
    }, 4000);
  };

  const navigate = (path, params = {}) => {
    setRoute(path);
    setRouteParams(params);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addNotification = (userId, type, title, description, link) => {
    const newNotif = {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      userId,
      type,
      title,
      description,
      link,
      read: false,
      createdAt: new Date().toISOString()
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const addAuditLog = (action, target, details) => {
    if (!currentUser || currentUser.role !== 'admin') return;
    setAuditLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        adminId: currentUser.id,
        action,
        target,
        details,
        timestamp: new Date().toISOString()
      },
      ...prev
    ]);
  };

  // Favorites handlers
  const userFavs = currentUser
    ? favorites[currentUser.id] || { listings: [], users: [] }
    : { listings: [], users: [] };

  const toggleFavoriteListing = (listingId) => {
    if (!currentUser) {
      showToast('Seçilmişlərə əlavə etmək üçün hesabınıza daxil olun.', 'warning');
      navigate('/giris');
      return;
    }
    const existing = userFavs.listings || [];
    const isSaved = existing.includes(listingId);
    const updated = isSaved ? existing.filter((id) => id !== listingId) : [...existing, listingId];
    setFavorites((prev) => ({
      ...prev,
      [currentUser.id]: { ...userFavs, listings: updated }
    }));
    showToast(isSaved ? 'Elan seçilmişlərdən silindi.' : 'Elan seçilmişlərə əlavə edildi.');
  };

  const toggleFavoriteUser = (targetUserId) => {
    if (!currentUser) {
      showToast('Profili yadda saxlamaq üçün hesabınıza daxil olun.', 'warning');
      navigate('/giris');
      return;
    }
    const existing = userFavs.users || [];
    const isSaved = existing.includes(targetUserId);
    const updated = isSaved ? existing.filter((id) => id !== targetUserId) : [...existing, targetUserId];
    setFavorites((prev) => ({
      ...prev,
      [currentUser.id]: { ...userFavs, users: updated }
    }));
    showToast(isSaved ? 'Profil seçilmişlərdən silindi.' : 'Tələbə profili seçilmişlərə əlavə edildi.');
  };

  // Start or open conversation
  const startConversationWith = (targetUserId, propertyId = null, initialText = '') => {
    if (!currentUser) {
      showToast('Mesaj göndərmək üçün daxil olun.', 'warning');
      navigate('/giris');
      return;
    }
    if (currentUser.status === 'suspended') {
      showToast('Hesabınız məhdudlaşdırılıb. Mesaj göndərə bilməzsiniz.', 'error');
      return;
    }
    if (targetUserId === currentUser.id) {
      showToast('Özünüzə mesaj göndərə bilməzsiniz.', 'warning');
      return;
    }
    const myBlocks = blockedUsers[currentUser.id] || [];
    const theirBlocks = blockedUsers[targetUserId] || [];
    if (myBlocks.includes(targetUserId) || theirBlocks.includes(currentUser.id)) {
      showToast('Bu istifadəçi ilə mesajlaşma məhdudlaşdırılıb.', 'error');
      return;
    }

    let conv = conversations.find(
      (c) => c.participants.includes(currentUser.id) && c.participants.includes(targetUserId)
    );

    if (!conv) {
      conv = {
        id: `conv-${Date.now()}`,
        participants: [currentUser.id, targetUserId],
        propertyId,
        updatedAt: new Date().toISOString(),
        messages: []
      };
      if (initialText) {
        conv.messages.push({
          id: `msg-${Date.now()}`,
          senderId: currentUser.id,
          text: initialText,
          createdAt: new Date().toISOString(),
          readBy: [currentUser.id]
        });
        addNotification(
          targetUserId,
          'message',
          'Yeni mesajınız var',
          `${currentUser.firstName} sizə mesaj göndərdi.`,
          '/mesajlar'
        );
      }
      setConversations((prev) => [conv, ...prev]);
    } else if (initialText) {
      const msg = {
        id: `msg-${Date.now()}`,
        senderId: currentUser.id,
        text: initialText,
        createdAt: new Date().toISOString(),
        readBy: [currentUser.id]
      };
      setConversations((prev) =>
        prev.map((c) =>
          c.id === conv.id ? { ...c, updatedAt: msg.createdAt, messages: [...c.messages, msg] } : c
        )
      );
      addNotification(
        targetUserId,
        'message',
        'Yeni mesajınız var',
        `${currentUser.firstName} sizə mesaj göndərdi.`,
        '/mesajlar'
      );
    }

    navigate('/mesajlar', { conversationId: conv.id });
  };

  // Unread counts
  const unreadNotificationsCount = useMemo(() => {
    if (!currentUser) return 0;
    return notifications.filter((n) => n.userId === currentUser.id && !n.read).length;
  }, [notifications, currentUser]);

  const unreadMessagesCount = useMemo(() => {
    if (!currentUser) return 0;
    let count = 0;
    conversations.forEach((c) => {
      if (Array.isArray(c.participants) && c.participants.includes(currentUser.id)) {
        (c.messages || []).forEach((m) => {
          if (m.senderId !== currentUser.id && !(m.readBy || []).includes(currentUser.id)) {
            count += 1;
          }
        });
      }
    });
    return count;
  }, [conversations, currentUser]);

  const handleLogout = () => {
    setCurrentUserId(null);
    showToast('Hesabdan çıxış edildi.');
    navigate('/');
  };

  const triggerPWAInstall = async () => {
    if (deferredPrompt) {
      try {
        deferredPrompt.prompt();
        await deferredPrompt.userChoice;
      } catch {
        setInstallModalOpen(true);
      }
      setDeferredPrompt(null);
    } else {
      setInstallModalOpen(true);
    }
  };

  // ==========================================================================
  // RENDER ACTIVE VIEW
  // ==========================================================================
  const renderPage = () => {
    switch (route) {
      case '/':
        return (
          <HomePage
            listings={listings.filter((l) => l.status === 'published')}
            users={users.filter((u) => u.role === 'student' && u.status === 'active')}
            universities={universities}
            currentUser={currentUser}
            userFavs={userFavs}
            onToggleFavListing={toggleFavoriteListing}
            onToggleFavUser={toggleFavoriteUser}
            onNavigate={navigate}
            onSearch={(filters) => {
              setSearchPreset({ ...filters });
              navigate('/evler');
            }}
          />
        );

      case '/evler':
        return (
          <ListingsPage
            listings={listings.filter((l) => l.status === 'published')}
            users={users}
            universities={universities}
            currentUser={currentUser}
            userFavs={userFavs}
            presetFilters={searchPreset}
            onClearPreset={() => setSearchPreset(null)}
            onToggleFavListing={toggleFavoriteListing}
            onNavigate={navigate}
          />
        );

      case '/evler/:id':
        return (
          <ListingDetailPage
            listingId={routeParams.id}
            listings={listings}
            users={users}
            currentUser={currentUser}
            userFavs={userFavs}
            onToggleFavListing={toggleFavoriteListing}
            onStartMessage={startConversationWith}
            onReport={(targetId, reason, details) => {
              setReports((prev) => [
                {
                  id: `rep-${Date.now()}`,
                  reporterId: currentUser ? currentUser.id : 'guest',
                  targetType: 'listing',
                  targetId,
                  reason,
                  details,
                  status: 'open',
                  createdAt: new Date().toISOString()
                },
                ...prev
              ]);
              showToast('Şikayətiniz moderatorlara göndərildi.');
            }}
            onUpdateListingStatus={(id, status) => {
              setListings((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
              showToast('Elan statusu yeniləndi.');
            }}
            onDeleteListing={(id) => {
              setListings((prev) => prev.filter((l) => l.id !== id));
              showToast('Elan silindi.');
              navigate('/profil');
            }}
            onNavigate={navigate}
          />
        );

      case '/ev-yoldasi':
        return (
          <RoommateDiscoveryPage
            users={users.filter((u) => u.role === 'student' && u.status === 'active')}
            universities={universities}
            currentUser={currentUser}
            userFavs={userFavs}
            onToggleFavUser={toggleFavoriteUser}
            onStartMessage={startConversationWith}
            onNavigate={navigate}
          />
        );

      case '/istifadeci/:id':
        return (
          <StudentPublicProfilePage
            userId={routeParams.id}
            users={users}
            listings={listings.filter((l) => l.status === 'published')}
            currentUser={currentUser}
            userFavs={userFavs}
            onToggleFavUser={toggleFavoriteUser}
            onStartMessage={startConversationWith}
            onReport={(targetId, reason, details) => {
              setReports((prev) => [
                {
                  id: `rep-${Date.now()}`,
                  reporterId: currentUser ? currentUser.id : 'guest',
                  targetType: 'user',
                  targetId,
                  reason,
                  details,
                  status: 'open',
                  createdAt: new Date().toISOString()
                },
                ...prev
              ]);
              showToast('İstifadəçi barədə bildiriş qeydə alındı.');
            }}
            onNavigate={navigate}
          />
        );

      case '/elan-yerlesdir':
        if (!currentUser) {
          return (
            <AuthPromptCard
              title="Elan yerləşdirmək üçün daxil olun"
              subtitle="Tələbə təhlükəsizliyi üçün yalnız qeydiyyatdan keçmiş istifadəçilər elan paylaşa bilər."
              onNavigate={navigate}
            />
          );
        }
        return (
          <CreateListingWizard
            currentUser={currentUser}
            universities={universities}
            onSubmitListing={(newListing) => {
              setListings((prev) => [newListing, ...prev]);
              if (newListing.status === 'pending') {
                showToast('Elanınız uğurla göndərildi. Moderator təsdiqi gözlənilir.');
              } else {
                showToast('Elan qaralama kimi yadda saxlanıldı.');
              }
              navigate('/profil');
            }}
            onNavigate={navigate}
          />
        );

      case '/mesajlar':
        if (!currentUser) {
          return (
            <AuthPromptCard
              title="Mesajlar bölməsi"
              subtitle="Potensial ev yoldaşları ilə yazışmaq üçün hesabınıza daxil olun."
              onNavigate={navigate}
            />
          );
        }
        return (
          <MessagingPage
            currentUser={currentUser}
            users={users}
            listings={listings}
            conversations={conversations}
            initialConversationId={routeParams.conversationId}
            blockedUsers={blockedUsers[currentUser.id] || []}
            onSendMessage={(convId, text) => {
              const targetConv = conversations.find((c) => c.id === convId);
              if (!targetConv) return;
              const otherId = targetConv.participants.find((id) => id !== currentUser.id);
              const msg = {
                id: `msg-${Date.now()}`,
                senderId: currentUser.id,
                text,
                createdAt: new Date().toISOString(),
                readBy: [currentUser.id]
              };
              setConversations((prev) =>
                prev.map((c) =>
                  c.id === convId ? { ...c, updatedAt: msg.createdAt, messages: [...c.messages, msg] } : c
                )
              );
              if (otherId) {
                addNotification(
                  otherId,
                  'message',
                  'Yeni mesaj',
                  `${currentUser.firstName}: ${text.slice(0, 45)}`,
                  '/mesajlar'
                );
              }
            }}
            onMarkRead={(convId) => {
              setConversations((prev) =>
                prev.map((c) => {
                  if (c.id !== convId) return c;
                  return {
                    ...c,
                    messages: c.messages.map((m) =>
                      (m.readBy || []).includes(currentUser.id)
                        ? m
                        : { ...m, readBy: [...(m.readBy || []), currentUser.id] }
                    )
                  };
                })
              );
            }}
            onBlockUser={(targetId) => {
              setBlockedUsers((prev) => {
                const list = prev[currentUser.id] || [];
                const updated = list.includes(targetId)
                  ? list.filter((id) => id !== targetId)
                  : [...list, targetId];
                return { ...prev, [currentUser.id]: updated };
              });
              showToast('İstifadəçi blok statusu yeniləndi.');
            }}
            onReportMessage={(targetId, details) => {
              setReports((prev) => [
                {
                  id: `rep-${Date.now()}`,
                  reporterId: currentUser.id,
                  targetType: 'message',
                  targetId,
                  reason: 'Uyğunsuz mesaj məzmunu',
                  details,
                  status: 'open',
                  createdAt: new Date().toISOString()
                },
                ...prev
              ]);
              showToast('Mesaj barədə şikayət qeydə alındı.');
            }}
            onNavigate={navigate}
          />
        );

      case '/profil':
        if (!currentUser) {
          return (
            <AuthPromptCard
              title="Şəxsi kabinet"
              subtitle="Profilinizi və elanlarınızı idarə etmək üçün daxil olun."
              onNavigate={navigate}
            />
          );
        }
        return (
          <MyProfilePage
            currentUser={currentUser}
            myListings={listings.filter((l) => l.ownerId === currentUser.id)}
            onUpdateListingStatus={(id, status) => {
              setListings((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
              showToast('Elan statusu yeniləndi.');
            }}
            onDeleteListing={(id) => {
              setListings((prev) => prev.filter((l) => l.id !== id));
              showToast('Elan silindi.');
            }}
            onNavigate={navigate}
          />
        );

      case '/profil/redakte':
        if (!currentUser) {
          return <AuthPromptCard title="Profil redaktəsi" subtitle="Zəhmət olmasa daxil olun." onNavigate={navigate} />;
        }
        return (
          <EditProfilePage
            currentUser={currentUser}
            universities={universities}
            onSaveProfile={(updatedData) => {
              setUsers((prev) =>
                prev.map((u) => (u.id === currentUser.id ? { ...u, ...updatedData } : u))
              );
              showToast('Profil məlumatlarınız uğurla yadda saxlanıldı.');
              navigate('/profil');
            }}
            onNavigate={navigate}
          />
        );

      case '/secilmisler':
        if (!currentUser) {
          return (
            <AuthPromptCard
              title="Seçilmişlər"
              subtitle="Yadda saxladığınız ev və ev yoldaşlarını görmək üçün daxil olun."
              onNavigate={navigate}
            />
          );
        }
        return (
          <FavoritesPage
            savedListings={listings.filter((l) => (userFavs.listings || []).includes(l.id))}
            savedUsers={users.filter((u) => (userFavs.users || []).includes(u.id))}
            currentUser={currentUser}
            onToggleFavListing={toggleFavoriteListing}
            onToggleFavUser={toggleFavoriteUser}
            onStartMessage={startConversationWith}
            onNavigate={navigate}
          />
        );

      case '/bildirisler':
        if (!currentUser) {
          return <AuthPromptCard title="Bildirişlər" subtitle="Daxil olun." onNavigate={navigate} />;
        }
        return (
          <NotificationsPage
            notifications={notifications.filter((n) => n.userId === currentUser.id)}
            onMarkAllRead={() => {
              setNotifications((prev) =>
                prev.map((n) => (n.userId === currentUser.id ? { ...n, read: true } : n))
              );
              showToast('Bütün bildirişlər oxunmuş kimi işarələndi.');
            }}
            onClickNotification={(notif) => {
              setNotifications((prev) =>
                prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
              );
              if (notif.link) navigate(notif.link);
            }}
          />
        );

      case '/giris':
        return (
          <LoginPage
            users={users}
            onLogin={(uid) => {
              setCurrentUserId(uid);
              const u = users.find((x) => x.id === uid);
              showToast(`Xoş gəldiniz, ${u?.firstName || 'İstifadəçi'}!`);
              navigate(u?.role === 'admin' ? '/admin' : '/');
            }}
            onNavigate={navigate}
          />
        );

      case '/qeydiyyat':
        return (
          <RegisterPage
            users={users}
            universities={universities}
            onRegister={(newUser) => {
              setUsers((prev) => [newUser, ...prev]);
              setCurrentUserId(newUser.id);
              showToast('Qeydiyyat uğurla tamamlandı! RentMate-ə xoş gəldiniz.');
              navigate('/profil/redakte');
            }}
            onNavigate={navigate}
          />
        );

      case '/sifreni-berpa-et':
        return <ForgotPasswordPage users={users} onShowToast={showToast} onNavigate={navigate} />;

      case '/admin':
        if (!currentUser || currentUser.role !== 'admin') {
          return (
            <div className="max-w-xl mx-auto my-16 px-4 text-center">
              <div className="bg-white rounded-2xl border border-[#E5EAE5] p-8 shadow-xs">
                <Shield className="w-12 h-12 text-red-600 mx-auto mb-3" />
                <h2 className="text-xl font-bold text-[#202722]">Giriş məhdudlaşdırılıb</h2>
                <p className="text-sm text-[#737D76] mt-2">
                  Bu bölmə yalnız səlahiyyətli RentMate administratorları üçündür.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('/giris')}
                  className="mt-5 px-5 py-2.5 rounded-xl bg-[#174C3C] text-white text-sm font-semibold"
                >
                  Administrator kimi daxil ol
                </button>
              </div>
            </div>
          );
        }
        return (
          <AdminDashboardPage
            users={users}
            listings={listings}
            reports={reports}
            universities={universities}
            auditLogs={auditLogs}
            onApproveListing={(id) => {
              const target = listings.find((l) => l.id === id);
              setListings((prev) => prev.map((l) => (l.id === id ? { ...l, status: 'published' } : l)));
              if (target) {
                addNotification(
                  target.ownerId,
                  'approved',
                  'Elanınız təsdiqləndi!',
                  `"${target.title}" elanınız ictimai kataloqda yayımlandı.`,
                  `/evler/${id}`
                );
              }
              addAuditLog('Elan təsdiqləndi', id, target?.title || '');
              showToast('Elan təsdiqləndi və yayımlandı.');
            }}
            onRejectListing={(id, reason) => {
              const target = listings.find((l) => l.id === id);
              setListings((prev) =>
                prev.map((l) => (l.id === id ? { ...l, status: 'rejected', rejectionReason: reason } : l))
              );
              if (target) {
                addNotification(
                  target.ownerId,
                  'rejected',
                  'Elanınız rədd edildi',
                  `Səbəb: ${reason}`,
                  '/profil'
                );
              }
              addAuditLog('Elan rədd edildi', id, reason);
              showToast('Elan rədd edildi.');
            }}
            onToggleUserSuspend={(uid) => {
              const target = users.find((u) => u.id === uid);
              if (!target || target.role === 'admin') return;
              const nextStatus = target.status === 'suspended' ? 'active' : 'suspended';
              setUsers((prev) => prev.map((u) => (u.id === uid ? { ...u, status: nextStatus } : u)));
              addAuditLog(
                nextStatus === 'suspended' ? 'Hesab donduruldu' : 'Hesab aktivləşdirildi',
                uid,
                `${target.firstName} ${target.lastName}`
              );
              showToast('İstifadəçi statusu yeniləndi.');
            }}
            onResolveReport={(repId) => {
              setReports((prev) => prev.map((r) => (r.id === repId ? { ...r, status: 'resolved' } : r)));
              addAuditLog('Şikayət həll edildi', repId, 'Moderator tərəfindən baxıldı');
              showToast('Şikayət bağlandı.');
            }}
            onAddUniversity={(uniName) => {
              if (!uniName.trim() || universities.includes(uniName.trim())) return;
              setUniversities((prev) => [...prev, uniName.trim()]);
              addAuditLog('Universitet əlavə edildi', uniName.trim(), '');
              showToast('Yeni universitet əlavə edildi.');
            }}
          />
        );

      case '/haqqimizda':
      case '/elaqe':
      case '/mexfilik':
      case '/istifade-sertleri':
        return <StaticInfoPage route={route} onShowToast={showToast} onNavigate={navigate} />;

      default:
        return (
          <div className="max-w-lg mx-auto py-20 px-4 text-center">
            <h2 className="text-2xl font-bold text-[#202722]">Səhifə tapılmadı</h2>
            <p className="text-sm text-[#737D76] mt-2">Axtardığınız səhifə mövcud deyil.</p>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="mt-6 px-5 py-2.5 rounded-xl bg-[#174C3C] text-white text-sm font-semibold"
            >
              Ana səhifəyə qayıt
            </button>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFCFA] text-[#202722] font-sans antialiased selection:bg-[#B9E769] selection:text-[#174C3C]">
      {/* TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#E5EAE5] shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-3">
          <RentMateLogo size="sm" onClick={() => navigate('/')} />

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Əsas menyu">
            {[
              { path: '/', label: 'Ana səhifə' },
              { path: '/evler', label: 'Ev elanları' },
              { path: '/ev-yoldasi', label: 'Ev yoldaşı tap' },
              { path: '/elan-yerlesdir', label: 'Elan yerləşdir' }
            ].map((item) => {
              const active = route === item.path;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => navigate(item.path)}
                  className={`px-3.5 py-2 rounded-xl text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[#DDF2E8] text-[#174C3C] font-semibold'
                      : 'text-[#202722] hover:bg-[#F8F9F6] hover:text-[#174C3C]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Web & Mobile PWA Install Button */}
            <button
              type="button"
              onClick={triggerPWAInstall}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#F8F9F6] hover:bg-[#DDF2E8] text-[#174C3C] border border-[#E5EAE5] text-xs font-semibold transition-colors"
              title="Telefon və ya kompüterə tətbiq kimi yüklə"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Tətbiqi yüklə</span>
            </button>

            {currentUser ? (
              <>
                <button
                  type="button"
                  onClick={() => navigate('/secilmisler')}
                  aria-label="Seçilmişlər"
                  className={`p-2 rounded-xl transition-colors relative ${
                    route === '/secilmisler'
                      ? 'bg-[#DDF2E8] text-[#174C3C]'
                      : 'text-[#202722] hover:bg-[#F8F9F6]'
                  }`}
                >
                  <Heart className="w-5 h-5" />
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/mesajlar')}
                  aria-label="Mesajlar"
                  className={`p-2 rounded-xl transition-colors relative ${
                    route === '/mesajlar'
                      ? 'bg-[#DDF2E8] text-[#174C3C]'
                      : 'text-[#202722] hover:bg-[#F8F9F6]'
                  }`}
                >
                  <MessageSquare className="w-5 h-5" />
                  {unreadMessagesCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#174C3C] text-white text-[10px] font-bold flex items-center justify-center">
                      {unreadMessagesCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => navigate('/bildirisler')}
                  aria-label="Bildirişlər"
                  className={`p-2 rounded-xl transition-colors relative ${
                    route === '/bildirisler'
                      ? 'bg-[#DDF2E8] text-[#174C3C]'
                      : 'text-[#202722] hover:bg-[#F8F9F6]'
                  }`}
                >
                  <Bell className="w-5 h-5" />
                  {unreadNotificationsCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center">
                      {unreadNotificationsCount}
                    </span>
                  )}
                </button>

                {currentUser.role === 'admin' && (
                  <button
                    type="button"
                    onClick={() => navigate('/admin')}
                    className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 text-amber-900 border border-amber-200 text-xs font-semibold hover:bg-amber-100"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    Admin
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => navigate('/profil')}
                  className="inline-flex items-center gap-2 pl-1.5 pr-2.5 py-1 rounded-full border border-[#E5EAE5] bg-white hover:border-[#174C3C] transition-colors"
                >
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.firstName}
                    className="w-7 h-7 rounded-full object-cover"
                  />
                  <span className="text-xs sm:text-sm font-semibold text-[#202722] hidden md:inline">
                    {currentUser.firstName}
                  </span>
                </button>
              </>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigate('/giris')}
                  className="px-3.5 py-2 rounded-xl text-sm font-semibold text-[#174C3C] hover:bg-[#DDF2E8]/60 transition-colors"
                >
                  Daxil ol
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/qeydiyyat')}
                  className="px-4 py-2 rounded-xl text-sm font-semibold bg-[#174C3C] text-white hover:bg-[#123c2f] transition-colors shadow-xs"
                >
                  Qeydiyyat
                </button>
              </div>
            )}

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Menyunu aç"
              className="lg:hidden p-2 rounded-xl text-[#202722] hover:bg-[#F8F9F6]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* MOBILE TOP QUICK-ACCESS PILLS (ALWAYS VISIBLE AT TOP ON MOBILE) */}
        <div className="lg:hidden bg-white border-t border-[#E5EAE5] px-3 py-2 flex items-center gap-1.5 overflow-x-auto">
          {[
            { path: '/', label: 'Ana səhifə', icon: Home },
            { path: '/evler', label: 'Ev elanları', icon: Building2 },
            { path: '/ev-yoldasi', label: 'Ev yoldaşı', icon: Users },
            { path: '/elan-yerlesdir', label: '+ Elan yerləşdir', icon: PlusCircle, highlight: true }
          ].map((item) => {
            const active = route === item.path;
            const Icon = item.icon;
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => navigate(item.path)}
                className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  active
                    ? 'bg-[#174C3C] text-white shadow-xs'
                    : item.highlight
                    ? 'bg-[#DDF2E8] text-[#174C3C]'
                    : 'bg-[#F8F9F6] text-[#202722] border border-[#E5EAE5]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* MOBILE DRAWER NAVIGATION (SECONDARY & ACCOUNT ACTIONS) */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-[#E5EAE5] px-4 py-4 space-y-2 shadow-lg">
            {[
              { path: '/', label: 'Ana səhifə', icon: Home },
              { path: '/evler', label: 'Ev elanları', icon: Building2 },
              { path: '/ev-yoldasi', label: 'Ev yoldaşı tap', icon: Users },
              { path: '/elan-yerlesdir', label: 'Elan yerləşdir', icon: PlusCircle },
              { path: '/secilmisler', label: 'Seçilmişlər', icon: Heart },
              { path: '/mesajlar', label: 'Mesajlar', icon: MessageSquare },
              { path: '/profil', label: 'Profilim', icon: User }
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => navigate(item.path)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                    route === item.path
                      ? 'bg-[#DDF2E8] text-[#174C3C] font-semibold'
                      : 'text-[#202722] hover:bg-[#F8F9F6]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}

            {currentUser?.role === 'admin' && (
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold bg-amber-50 text-amber-900"
              >
                <Shield className="w-4 h-4" />
                Admin Paneli
              </button>
            )}

            <div className="pt-2 border-t border-[#E5EAE5] flex gap-2">
              {currentUser ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-red-200 text-red-600 text-sm font-semibold"
                >
                  <LogOut className="w-4 h-4" />
                  Çıxış et
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => navigate('/giris')}
                    className="flex-1 py-2.5 rounded-xl border border-[#E5EAE5] text-sm font-semibold text-[#174C3C]"
                  >
                    Daxil ol
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/qeydiyyat')}
                    className="flex-1 py-2.5 rounded-xl bg-[#174C3C] text-white text-sm font-semibold"
                  >
                    Qeydiyyat
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm animate-fade-in">
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-2xl shadow-lg border text-sm font-medium ${
              toast.type === 'error'
                ? 'bg-red-50 border-red-200 text-red-900'
                : toast.type === 'warning'
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-[#174C3C] border-[#174C3C] text-white'
            }`}
          >
            {toast.type === 'error' ? (
              <XCircle className="w-5 h-5 text-red-600 shrink-0" />
            ) : toast.type === 'warning' ? (
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-[#B9E769] shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* WEB & MOBILE PWA INSTALL MODAL */}
      {installModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-[20px] max-w-md w-full p-6 border border-[#E5EAE5] shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#DDF2E8] text-[#174C3C] flex items-center justify-center">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-[#202722]">RentMate Tətbiqini Yüklə</h3>
                  <p className="text-xs text-[#737D76]">Həm veb, həm də telefon tətbiqi kimi</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInstallModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-[#F8F9F6]"
              >
                <X className="w-5 h-5 text-[#737D76]" />
              </button>
            </div>

            <p className="text-sm text-[#202722] leading-relaxed">
              RentMate həm veb-sayt, həm də **PWA (Progressive Web App)** kimi işləyir. Əlavə yaddaş tutmadan telefonunuzun ana ekranına quraşdıra bilərsiniz:
            </p>

            <div className="space-y-2.5 bg-[#FAFCFA] p-4 rounded-2xl border border-[#E5EAE5] text-xs text-[#202722]">
              <p>
                <strong>iPhone (Safari):</strong> Aşağıdakı <strong>Paylaş (Share)</strong> düyməsinə toxunun və <strong>"Ana Ekrana Əlavə Et" (Add to Home Screen)</strong> seçin.
              </p>
              <p>
                <strong>Android (Chrome):</strong> Yuxarı sağdakı <strong>3 nöqtə (⋮)</strong> menyusuna toxunun və <strong>"Tətbiqi quraşdır" (Install app)</strong> seçin.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setInstallModalOpen(false)}
              className="w-full py-2.5 rounded-xl bg-[#174C3C] text-white text-sm font-semibold"
            >
              Aydındır
            </button>
          </div>
        </div>
      )}

      {/* MAIN CONTENT AREA */}
      <main className="flex-1">{renderPage()}</main>

      {/* FOOTER */}
      <footer className="bg-white border-t border-[#E5EAE5] mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="space-y-3">
              <RentMateLogo onClick={() => navigate('/')} />
              <p className="text-sm text-[#737D76] leading-relaxed">
                Ev tapmaq asandır. Uyğun ev yoldaşı tapmaq daha da asandır. Azərbaycan tələbələri üçün paylaşılan mənzil axtarışı konsepti.
              </p>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FAFCFA] border border-[#E5EAE5] text-xs text-[#737D76]">
                <MapPin className="w-3.5 h-3.5 text-[#174C3C]" />
                Bakı, Azərbaycan • AZN (₼)
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold text-[#202722] mb-3">Platforma</h3>
              <ul className="space-y-2 text-sm text-[#737D76]">
                <li>
                  <button type="button" onClick={() => navigate('/')} className="hover:text-[#174C3C]">
                    Ana səhifə
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/evler')} className="hover:text-[#174C3C]">
                    Ev elanları
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/ev-yoldasi')} className="hover:text-[#174C3C]">
                    Ev yoldaşı tap
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/elan-yerlesdir')} className="hover:text-[#174C3C]">
                    Elan yerləşdir
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-bold text-[#202722] mb-3">Məlumat və Hüquq</h3>
              <ul className="space-y-2 text-sm text-[#737D76]">
                <li>
                  <button type="button" onClick={() => navigate('/haqqimizda')} className="hover:text-[#174C3C]">
                    Haqqımızda
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/elaqe')} className="hover:text-[#174C3C]">
                    Əlaqə
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('/mexfilik')} className="hover:text-[#174C3C]">
                    Məxfilik siyasəti
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => navigate('/istifade-sertleri')}
                    className="hover:text-[#174C3C]"
                  >
                    İstifadə şərtləri
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-bold text-[#202722] mb-3">Tələbə Dəstəyi</h3>
              <p className="text-sm text-[#737D76] mb-3">
                Bu, portfolio prototipidir; canlı dəstək xidməti yoxdur.
              </p>
              <div className="space-y-1.5 text-sm text-[#202722]">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#174C3C]" />
                  <span>Nümayiş e-poçtu yoxdur</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#174C3C]" />
                  <span>Nümayiş telefonu yoxdur</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-[#E5EAE5] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#737D76]">
            <p>© {new Date().getFullYear()} RentMate Azərbaycan. Bütün hüquqlar qorunur.</p>
            <p>Qeyd: İlkin nümunə elanlar və tələbə profilləri nümayiş məqsədlidir.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ============================================================================
// 6. HOMEPAGE COMPONENT (ABOVE-THE-FOLD HERO + SEARCH ON MOBILE & DESKTOP)
// ============================================================================
function HomePage({
  listings,
  users,
  universities,
  currentUser,
  userFavs,
  onToggleFavListing,
  onToggleFavUser,
  onNavigate,
  onSearch
}) {
  const [heroFilters, setHeroFilters] = useState({
    city: 'Bakı',
    district: '',
    university: '',
    maxPrice: '',
    propertyType: ''
  });

  return (
    <div>
      {/* COMPACT ABOVE-THE-FOLD HERO + SEARCH & FILTER SECTION (VISIBLE WITHOUT SCROLLING ON MOBILE & PC) */}
      <section className="bg-white border-b border-[#E5EAE5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-5 sm:pt-7 sm:pb-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center">
            {/* Compact Headline & Description */}
            <div className="lg:col-span-7 space-y-2.5 sm:space-y-3">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#DDF2E8] text-[#174C3C] text-[11px] font-semibold">
                <Sparkles className="w-3 h-3" />
                Azərbaycanın tələbə mənzil və ev yoldaşı platforması
              </div>

              <h1 className="text-xl sm:text-3xl lg:text-4xl font-extrabold text-[#202722] tracking-tight leading-snug">
                Öz evini yox, <span className="text-[#174C3C]">öz insanını da tap.</span>
              </h1>

              <p className="text-xs sm:text-sm text-[#737D76] max-w-2xl leading-relaxed">
                RentMate ilə tələbə həyatına uyğun ev və etibarlı ev yoldaşı tap. Kirayəni bölüş, kommunal xərcləri əvvəlcədən gör və rahat yaşa.
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => onNavigate('/ev-yoldasi')}
                  className="px-4 py-2 rounded-xl bg-[#174C3C] text-white font-semibold text-xs sm:text-sm hover:bg-[#123c2f] transition-all inline-flex items-center gap-1.5"
                >
                  <Users className="w-4 h-4 text-[#B9E769]" />
                  Ev yoldaşı tap
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/evler')}
                  className="px-4 py-2 rounded-xl bg-[#FAFCFA] text-[#202722] border border-[#E5EAE5] font-semibold text-xs sm:text-sm hover:border-[#174C3C] transition-all inline-flex items-center gap-1.5"
                >
                  Ev elanlarına bax
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Compact Right Visual Card (Desktop) */}
            <div className="hidden lg:block lg:col-span-5">
              <div className="relative rounded-2xl overflow-hidden border border-[#E5EAE5] shadow-xs bg-[#FAFCFA] flex items-center gap-3.5 p-3">
                <img
                  src={DEMO_HOME}
                  alt="Birlikdə dərs oxuyan və mənzil paylaşan tələbələr"
                  className="w-28 h-24 rounded-xl object-cover shrink-0"
                />
                <div className="space-y-1">
                  <span className="inline-block px-2 py-0.5 rounded-md bg-[#B9E769] text-[#174C3C] text-[10px] font-bold">
                    Nümayiş uyğunluğu
                  </span>
                  <p className="text-xs font-medium text-[#737D76]">Nümunə kirayə aralığı</p>
                  <p className="text-base font-extrabold text-[#174C3C]">220 – 310 ₼ / nəfər</p>
                  <p className="text-[11px] text-[#737D76]">Nümunə məlumatlar</p>
                </div>
              </div>
            </div>
          </div>

          {/* UNIFIED COMPACT SEARCH & FILTER BAR (IMMEDIATELY VISIBLE ABOVE THE FOLD ON MOBILE & PC) */}
          <div className="mt-4 sm:mt-6 bg-[#FAFCFA] p-3.5 sm:p-4 rounded-2xl border border-[#E5EAE5] shadow-2xs">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-2.5 items-end">
              <div>
                <label className="block text-[11px] font-semibold text-[#202722] mb-1">Şəhər</label>
                <select
                  value={heroFilters.city}
                  onChange={(e) => setHeroFilters({ ...heroFilters, city: e.target.value })}
                  className="w-full px-2.5 py-2 rounded-xl bg-white border border-[#E5EAE5] text-xs font-medium focus:outline-none focus:border-[#174C3C]"
                >
                  <option value="">Bütün şəhərlər</option>
                  {CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#202722] mb-1">Rayon</label>
                <select
                  value={heroFilters.district}
                  onChange={(e) => setHeroFilters({ ...heroFilters, district: e.target.value })}
                  className="w-full px-2.5 py-2 rounded-xl bg-white border border-[#E5EAE5] text-xs font-medium focus:outline-none focus:border-[#174C3C]"
                >
                  <option value="">Bütün rayonlar</option>
                  {BAKU_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#202722] mb-1">Universitet</label>
                <select
                  value={heroFilters.university}
                  onChange={(e) => setHeroFilters({ ...heroFilters, university: e.target.value })}
                  className="w-full px-2.5 py-2 rounded-xl bg-white border border-[#E5EAE5] text-xs font-medium focus:outline-none focus:border-[#174C3C]"
                >
                  <option value="">Hamısı</option>
                  {universities.map((u) => (
                    <option key={u} value={u}>
                      {u}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#202722] mb-1">
                  Max büdcə (₼)
                </label>
                <input
                  type="number"
                  min="50"
                  placeholder="Məs: 300"
                  value={heroFilters.maxPrice}
                  onChange={(e) => setHeroFilters({ ...heroFilters, maxPrice: e.target.value })}
                  className="w-full px-2.5 py-2 rounded-xl bg-white border border-[#E5EAE5] text-xs font-medium focus:outline-none focus:border-[#174C3C]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#202722] mb-1">
                  Yaşayış növü
                </label>
                <select
                  value={heroFilters.propertyType}
                  onChange={(e) => setHeroFilters({ ...heroFilters, propertyType: e.target.value })}
                  className="w-full px-2.5 py-2 rounded-xl bg-white border border-[#E5EAE5] text-xs font-medium focus:outline-none focus:border-[#174C3C]"
                >
                  <option value="">Hamısı</option>
                  {PROPERTY_TYPES.map((pt) => (
                    <option key={pt.id} value={pt.id}>
                      {pt.label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => onSearch(heroFilters)}
                className="w-full py-2 px-4 rounded-xl bg-[#174C3C] text-white font-bold text-xs hover:bg-[#123c2f] transition-colors inline-flex items-center justify-center gap-1.5 h-[34px]"
              >
                <Search className="w-3.5 h-3.5" />
                Axtar
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: FEATURED LISTINGS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#174C3C]">
              Seçilmiş təkliflər
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#202722] mt-1">
              Tələbələr üçün təsdiqlənmiş ev elanları
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/evler')}
            className="text-sm font-semibold text-[#174C3C] hover:underline inline-flex items-center gap-1"
          >
            Bütün elanlara bax
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.slice(0, 3).map((item) => (
            <PropertyCard
              key={item.id}
              listing={item}
              isSaved={(userFavs.listings || []).includes(item.id)}
              onToggleSave={() => onToggleFavListing(item.id)}
              onOpen={() => onNavigate('/evler/:id', { id: item.id })}
            />
          ))}
        </div>
      </section>

      {/* SECTION 4: FIND YOUR ROOMMATE */}
      <section className="bg-white border-y border-[#E5EAE5] py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#174C3C]">
                Ağıllı uyğunluq
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#202722] mt-1">
                Özünə uyğun ev yoldaşı tap
              </h2>
              <p className="text-sm text-[#737D76] mt-1">
                Evi olan tələbələrin ev şəkilləri, aylıq xərc bölgüsü və həyat tərzi ilə tanış ol.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/ev-yoldasi')}
              className="px-4 py-2.5 rounded-xl bg-[#DDF2E8] text-[#174C3C] text-sm font-semibold hover:bg-[#cbead9] transition-colors inline-flex items-center gap-1.5 self-start sm:self-auto"
            >
              Bütün tələbələrə bax
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {users.slice(0, 4).map((student) => (
              <StudentProfileCard
                key={student.id}
                student={student}
                compatibility={calculateCompatibility(currentUser, student)}
                isSaved={(userFavs.users || []).includes(student.id)}
                onToggleSave={() => onToggleFavUser(student.id)}
                onOpen={() => onNavigate('/istifadeci/:id', { id: student.id })}
              />
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5: HOW IT WORKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-[#174C3C]">
            Sadə proses
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#202722] mt-1">
            RentMate necə işləyir?
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: '01',
              title: 'Profilini yarat',
              desc: 'Universitetini, büdcəni, gündəlik rejimini və ev yoldaşından gözləntilərini qeyd et.'
            },
            {
              step: '02',
              title: 'Özünə uyğun ev və ya ev yoldaşı tap',
              desc: 'Kommunal xərcləri və detalları açıq şəkildə yazılmış elanlar və tələbələr arasından seçim et.'
            },
            {
              step: '03',
              title: 'Əlaqə saxla və razılaş',
              desc: 'Daxili təhlükəsiz mesajlaşma ilə tanış ol, evə baxış təyin et və xərcləri bölüş.'
            }
          ].map((item) => (
            <div
              key={item.step}
              className="bg-white rounded-[16px] border border-[#E5EAE5] p-6 sm:p-7 shadow-xs"
            >
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#DDF2E8] text-[#174C3C] font-extrabold text-sm mb-4">
                {item.step}
              </span>
              <h3 className="text-lg font-bold text-[#202722]">{item.title}</h3>
              <p className="text-sm text-[#737D76] mt-2 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 6: WHY RENTMATE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12 sm:pb-16">
        <div className="bg-white rounded-[20px] border border-[#E5EAE5] p-6 sm:p-10">
          <div className="max-w-2xl mb-8">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#202722]">Niyə məhz RentMate?</h2>
            <p className="text-sm text-[#737D76] mt-1.5">
              Sosial şəbəkə qruplarındakı pərakəndə və qeyri-müəyyən elanlara son qoyuruq.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: GraduationCap,
                title: 'Tələbələr üçün hazırlanıb',
                desc: 'Bakıdakı universitetlərə yaxın rayonlar və tələbə büdcəsinə uyğun filtrlər.'
              },
              {
                icon: Wallet,
                title: 'Tam şəffaf kommunal və kirayə bölgüsü',
                desc: 'İşıq, qaz, su, internet və depozit xərcləri əvvəlcədən aydın göstərilir.'
              },
              {
                icon: AlertTriangle,
                title: 'Dürüst ev qeydləri',
                desc: 'Evdə və ya binada olan çatışmazlıqlar gizlədilmir, əvvəlcədən qeyd olunur.'
              },
              {
                icon: MessageSquare,
                title: 'Birbaşa ünsiyyət',
                desc: 'Şəxsi telefon nömrənizi paylaşmadan platforma daxilində yazışın.'
              },
              {
                icon: ShieldCheck,
                title: 'Moderator nəzarəti',
                desc: 'Bütün elanlar yayımlanmazdan əvvəl yoxlanılır.'
              }
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <div key={feat.title} className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-[#DDF2E8] text-[#174C3C] flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[#202722]">{feat.title}</h3>
                    <p className="text-sm text-[#737D76] mt-1">{feat.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 7: CALL TO ACTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-6">
        <div className="rounded-[20px] bg-[#174C3C] px-6 py-10 sm:px-12 sm:py-14 text-white flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="max-w-xl text-center lg:text-left">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Yeni ev həyatına ilk addımını at.
            </h2>
            <p className="text-sm sm:text-base text-[#DDF2E8] mt-2">
              Boş otağın var və ya özünə uyğun tələbə ev yoldaşı axtarırsan? Elanını indi paylaş.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/elan-yerlesdir')}
              className="px-6 py-3.5 rounded-2xl bg-[#B9E769] text-[#174C3C] font-bold text-sm hover:brightness-95 transition-all"
            >
              Elan yerləşdir
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/qeydiyyat')}
              className="px-6 py-3.5 rounded-2xl bg-white/10 text-white border border-white/20 font-semibold text-sm hover:bg-white/20 transition-all"
            >
              Pulsuz qeydiyyat
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

// ============================================================================
// 7. REUSABLE PROPERTY & STUDENT CARDS
// ============================================================================
function PropertyCard({ listing, isSaved, onToggleSave, onOpen }) {
  const typeObj = PROPERTY_TYPES.find((t) => t.id === listing.propertyType);
  return (
    <article className="bg-white rounded-[16px] border border-[#E5EAE5] overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col group">
      <div className="relative h-52 overflow-hidden bg-gray-100 cursor-pointer" onClick={onOpen}>
        <img
          src={listing.photos?.[0]}
          alt={listing.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="px-2.5 py-1 rounded-lg bg-[#174C3C] text-white text-xs font-semibold">
            {typeObj?.label || 'Mənzil'}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-white/95 text-[#174C3C] text-xs font-bold">
            {listing.availableRooms} boş otaq
          </span>
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave();
          }}
          aria-label="Seçilmişlərə əlavə et"
          className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 hover:bg-white flex items-center justify-center shadow-xs transition-colors"
        >
          <Heart className={`w-4 h-4 ${isSaved ? 'fill-red-500 text-red-500' : 'text-[#202722]'}`} />
        </button>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2 cursor-pointer" onClick={onOpen}>
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#737D76]">
            <MapPin className="w-3.5 h-3.5 text-[#174C3C] shrink-0" />
            <span>
              {listing.city}, {listing.district}
            </span>
          </div>
          <h3 className="text-base font-bold text-[#202722] line-clamp-2 group-hover:text-[#174C3C] transition-colors">
            {listing.title}
          </h3>
          {listing.nearbyUniversity && (
            <p className="text-xs text-[#737D76] flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-[#174C3C] shrink-0" />
              <span className="truncate">{listing.nearbyUniversity}</span>
            </p>
          )}
        </div>

        <div className="pt-3 border-t border-[#E5EAE5] flex items-end justify-between gap-2">
          <div>
            <p className="text-[11px] text-[#737D76]">1 nəfər üçün aylıq (+kommunal)</p>
            <p className="text-xl font-extrabold text-[#174C3C]">
              {formatAZN(listing.rentPerPerson)}
              <span className="text-xs font-medium text-[#737D76]">
                {listing.utilitiesCost ? ` + ~${listing.utilitiesCost}₼` : ' / ay'}
              </span>
            </p>
          </div>
          <div className="text-right text-xs text-[#737D76]">
            <span>{listing.rooms} otaqlı</span>
            <p className="font-medium text-[#202722]">Ümumi: {formatAZN(listing.totalRent)}</p>
          </div>
        </div>
      </div>
    </article>
  );
}

function StudentProfileCard({ student, compatibility, isSaved, onToggleSave, onOpen }) {
  const apt = student.hasApartment ? student.apartmentDetails : null;
  const totalEst = apt ? getTotalMonthlyWithUtilities(apt) : null;

  return (
    <article className="bg-white rounded-[16px] border border-[#E5EAE5] overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between">
      {/* If student already has an apartment, display mini room photo header */}
      {apt && apt.photos?.[0] && (
        <div onClick={onOpen} className="relative h-32 w-full bg-gray-100 cursor-pointer overflow-hidden">
          <img
            src={apt.photos[0]}
            alt={apt.title}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
          />
          <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-[#174C3C]/95 text-white text-[11px] font-bold flex items-center gap-1">
            <Home className="w-3 h-3 text-[#B9E769]" />
            Evi var • {apt.availableSpots} yer boşdur
          </span>
        </div>
      )}

      <div className="p-5 space-y-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 cursor-pointer" onClick={onOpen}>
            <img
              src={student.avatar}
              alt={student.firstName}
              className="w-12 h-12 rounded-full object-cover border border-[#E5EAE5] shrink-0"
            />
            <div>
              <h3 className="text-base font-bold text-[#202722] hover:text-[#174C3C]">
                {student.firstName} {student.lastName?.[0]}.
              </h3>
              {student.privacy?.showStudyYear !== false && student.studyYear && (
                <p className="text-xs text-[#737D76]">{student.studyYear}</p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleSave}
            aria-label="Profili yadda saxla"
            className="p-2 rounded-full hover:bg-[#F8F9F6] text-[#737D76]"
          >
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-red-500 text-red-500' : ''}`} />
          </button>
        </div>

        {compatibility && (
          <div className="px-3 py-1.5 rounded-xl bg-[#DDF2E8] text-[#174C3C] text-xs font-bold flex items-center justify-between">
            <span>Uyğunluq: {compatibility.score}%</span>
            <span className="text-[10px] font-medium">Tövsiyə</span>
          </div>
        )}

        <div className="space-y-1.5 text-xs text-[#202722]">
          <p className="flex items-center gap-1.5 text-[#737D76]">
            <GraduationCap className="w-3.5 h-3.5 text-[#174C3C] shrink-0" />
            <span className="truncate font-medium text-[#202722]">{student.university}</span>
          </p>
          <p className="flex items-center gap-1.5 text-[#737D76]">
            <MapPin className="w-3.5 h-3.5 text-[#174C3C] shrink-0" />
            <span>
              {student.city}, {student.district}
            </span>
          </p>
          {apt ? (
            <div className="p-2.5 rounded-xl bg-[#FAFCFA] border border-[#E5EAE5] space-y-1">
              <p className="text-[11px] font-bold text-[#174C3C]">
                Kirayə: {formatAZN(apt.rentPerPerson)} + kommunal ~{totalEst - apt.rentPerPerson} ₼
              </p>
              <p className="text-[11px] text-[#737D76]">
                Aylıq cəmi: <strong className="text-[#202722]">{formatAZN(totalEst)} / nəfər</strong>
              </p>
            </div>
          ) : (
            student.privacy?.showBudget !== false && (
              <p className="flex items-center gap-1.5 text-[#737D76]">
                <Wallet className="w-3.5 h-3.5 text-[#174C3C] shrink-0" />
                <span>
                  Aylıq büdcə: <strong className="text-[#174C3C]">{formatAZN(student.budget)}</strong>
                </span>
              </p>
            )
          )}
        </div>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {(student.lifestyle || []).slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="px-2.5 py-1 rounded-lg bg-[#FAFCFA] border border-[#E5EAE5] text-[11px] text-[#737D76]"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div className="px-5 pb-5">
        <button
          type="button"
          onClick={onOpen}
          className="w-full py-2.5 rounded-xl border border-[#E5EAE5] hover:border-[#174C3C] hover:bg-[#174C3C] hover:text-white text-xs font-semibold text-[#174C3C] transition-colors"
        >
          {apt ? 'Evə və profilə bax' : 'Profilə bax'}
        </button>
      </div>
    </article>
  );
}

// ============================================================================
// 8. PROPERTY LISTINGS SEARCH & FILTER PAGE (TOP COMPACT FILTERS ON MOBILE)
// ============================================================================
function ListingsPage({
  listings,
  universities,
  currentUser,
  userFavs,
  presetFilters,
  onClearPreset,
  onToggleFavListing,
  onNavigate
}) {
  const [city, setCity] = useState(presetFilters?.city || '');
  const [district, setDistrict] = useState(presetFilters?.district || '');
  const [university, setUniversity] = useState(presetFilters?.university || '');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState(presetFilters?.maxPrice || '');
  const [rooms, setRooms] = useState('');
  const [propertyType, setPropertyType] = useState(presetFilters?.propertyType || '');
  const [selectedAmenities, setSelectedAmenities] = useState([]);
  const [sortBy, setSortBy] = useState('newest');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    if (presetFilters && Object.keys(presetFilters).length > 0) {
      if (presetFilters.city !== undefined) setCity(presetFilters.city);
      if (presetFilters.district !== undefined) setDistrict(presetFilters.district);
      if (presetFilters.university !== undefined) setUniversity(presetFilters.university);
      if (presetFilters.maxPrice !== undefined) setMaxPrice(presetFilters.maxPrice);
      if (presetFilters.propertyType !== undefined) setPropertyType(presetFilters.propertyType);
      onClearPreset();
    }
  }, [presetFilters, onClearPreset]);

  const toggleAmenity = (id) => {
    setSelectedAmenities((prev) => (prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]));
  };

  const resetFilters = () => {
    setCity('');
    setDistrict('');
    setUniversity('');
    setMinPrice('');
    setMaxPrice('');
    setRooms('');
    setPropertyType('');
    setSelectedAmenities([]);
    setSortBy('newest');
  };

  const filteredListings = useMemo(() => {
    let result = listings.filter((item) => {
      if (city && item.city !== city) return false;
      if (district && item.district !== district) return false;
      if (university && item.nearbyUniversity !== university) return false;
      if (minPrice && Number(item.rentPerPerson) < Number(minPrice)) return false;
      if (maxPrice && Number(item.rentPerPerson) > Number(maxPrice)) return false;
      if (rooms && Number(item.rooms) !== Number(rooms)) return false;
      if (propertyType && item.propertyType !== propertyType) return false;
      if (selectedAmenities.length > 0) {
        const hasAll = selectedAmenities.every((a) => (item.amenities || []).includes(a));
        if (!hasAll) return false;
      }
      return true;
    });

    if (sortBy === 'cheapest') {
      result = [...result].sort((a, b) => a.rentPerPerson - b.rentPerPerson);
    } else if (sortBy === 'expensive') {
      result = [...result].sort((a, b) => b.rentPerPerson - a.rentPerPerson);
    } else if (sortBy === 'compatible' && currentUser) {
      result = [...result].sort((a, b) => {
        const diffA = Math.abs((currentUser.budget || 250) - a.rentPerPerson);
        const diffB = Math.abs((currentUser.budget || 250) - b.rentPerPerson);
        return diffA - diffB;
      });
    } else {
      result = [...result].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }
    return result;
  }, [listings, city, district, university, minPrice, maxPrice, rooms, propertyType, selectedAmenities, sortBy, currentUser]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8">
      {/* TOP COMPACT FILTER BAR FOR MOBILE & TABLET */}
      <div className="lg:hidden bg-white rounded-2xl border border-[#E5EAE5] p-3.5 mb-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[#174C3C] flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5" />
            Filtrlər ({filteredListings.length} nəticə)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={resetFilters}
              className="text-[11px] font-semibold text-[#737D76] hover:text-[#174C3C]"
            >
              Sıfırla
            </button>
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((v) => !v)}
              className="px-2.5 py-1 rounded-lg bg-[#DDF2E8] text-[#174C3C] text-[11px] font-bold"
            >
              {mobileFiltersOpen ? 'Bağla' : 'Ətraflı filtr'}
            </button>
          </div>
        </div>

        {/* Always-accessible top quick filter inputs on mobile */}
        <div className="grid grid-cols-3 gap-2">
          <select
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="w-full px-2.5 py-2 rounded-xl bg-[#FAFCFA] border border-[#E5EAE5] text-xs font-medium"
          >
            <option value="">Rayon</option>
            {BAKU_DISTRICTS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>

          <input
            type="number"
            placeholder="Max ₼"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="w-full px-2.5 py-2 rounded-xl bg-[#FAFCFA] border border-[#E5EAE5] text-xs font-medium"
          />

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full px-2.5 py-2 rounded-xl bg-[#FAFCFA] border border-[#E5EAE5] text-xs font-medium"
          >
            <option value="newest">Ən yeni</option>
            <option value="cheapest">Ən ucuz</option>
            <option value="expensive">Ən bahalı</option>
            <option value="compatible">Ən uyğun</option>
          </select>
        </div>

        {/* Horizontal University Quick Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {[
            '',
            'Bakı Dövlət Universiteti (BDU)',
            'Azərbaycan Memarlıq və İnşaat Universiteti (AzMİU)',
            'ADA Universiteti',
            'Azərbaycan Dövlət İqtisad Universiteti (UNEC)',
            'Azərbaycan Tibb Universiteti (ATU)'
          ].map((uni) => (
            <button
              key={uni || 'all'}
              type="button"
              onClick={() => setUniversity(uni)}
              className={`shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                university === uni
                  ? 'bg-[#174C3C] text-white border-[#174C3C]'
                  : 'bg-[#FAFCFA] text-[#202722] border-[#E5EAE5]'
              }`}
            >
              {uni ? uni.split('(')[1]?.replace(')', '') || uni.slice(0, 14) : 'Bütün universitetlər'}
            </button>
          ))}
        </div>
      </div>

      <div className="hidden lg:flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#202722]">Ev və otaq elanları</h1>
          <p className="text-sm text-[#737D76] mt-1">
            {filteredListings.length} təsdiqlənmiş elan tapıldı
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sıralama"
            className="px-3.5 py-2.5 rounded-xl bg-white border border-[#E5EAE5] text-sm font-medium focus:outline-none focus:border-[#174C3C]"
          >
            <option value="newest">Ən yenilər</option>
            <option value="cheapest">Ən ucuz (adam başına)</option>
            <option value="expensive">Ən bahalı</option>
            <option value="compatible">Ən uyğun</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Filter Sidebar */}
        <aside
          className={`lg:col-span-3 bg-white rounded-[16px] border border-[#E5EAE5] p-5 space-y-5 ${
            mobileFiltersOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base text-[#202722]">Ətraflı filtrlər</h2>
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-[#174C3C] hover:underline inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Sıfırla
            </button>
          </div>

          <div className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-[#202722] mb-1">Şəhər</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E5EAE5] text-sm bg-white"
              >
                <option value="">Hamısı</option>
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#202722] mb-1">Rayon (Bakı)</label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E5EAE5] text-sm bg-white"
              >
                <option value="">Bütün rayonlar</option>
                {BAKU_DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#202722] mb-1">Yaxın universitet</label>
              <select
                value={university}
                onChange={(e) => setUniversity(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E5EAE5] text-sm bg-white"
              >
                <option value="">Bütün universitetlər</option>
                {universities.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-[#202722] mb-1">Min (₼)</label>
                <input
                  type="number"
                  placeholder="100"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#E5EAE5] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#202722] mb-1">Max (₼)</label>
                <input
                  type="number"
                  placeholder="500"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#E5EAE5] text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#202722] mb-1">Yaşayış növü</label>
              <select
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E5EAE5] text-sm bg-white"
              >
                <option value="">Hamısı</option>
                {PROPERTY_TYPES.map((pt) => (
                  <option key={pt.id} value={pt.id}>
                    {pt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#202722] mb-1">Otaq sayı</label>
              <select
                value={rooms}
                onChange={(e) => setRooms(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E5EAE5] text-sm bg-white"
              >
                <option value="">Fərq etmir</option>
                <option value="1">1 otaqlı</option>
                <option value="2">2 otaqlı</option>
                <option value="3">3 otaqlı</option>
                <option value="4">4+ otaqlı</option>
              </select>
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#202722] mb-2">Şərait</span>
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {AMENITIES_LIST.map((am) => (
                  <label key={am.id} className="flex items-center gap-2 text-xs text-[#202722] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedAmenities.includes(am.id)}
                      onChange={() => toggleAmenity(am.id)}
                      className="rounded border-[#E5EAE5] text-[#174C3C] focus:ring-[#174C3C]"
                    />
                    <span>{am.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Results Grid */}
        <div className="lg:col-span-9">
          {filteredListings.length === 0 ? (
            <div className="bg-white rounded-[16px] border border-[#E5EAE5] p-12 text-center">
              <Search className="w-10 h-10 text-[#737D76] mx-auto mb-3" />
              <h3 className="text-lg font-bold text-[#202722]">Nəticə tapılmadı</h3>
              <p className="text-sm text-[#737D76] mt-1 max-w-md mx-auto">
                Hələlik uyğun elan tapılmadı. Axtarış filtrlərinizi dəyişə və ya sıfırlaya bilərsiniz.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 px-5 py-2.5 rounded-xl bg-[#174C3C] text-white text-sm font-semibold"
              >
                Filtrləri sıfırla
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredListings.map((item) => (
                <PropertyCard
                  key={item.id}
                  listing={item}
                  isSaved={(userFavs.listings || []).includes(item.id)}
                  onToggleSave={() => onToggleFavListing(item.id)}
                  onOpen={() => onNavigate('/evler/:id', { id: item.id })}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 9. PROPERTY DETAIL PAGE
// ============================================================================
function ListingDetailPage({
  listingId,
  listings,
  users,
  currentUser,
  userFavs,
  onToggleFavListing,
  onStartMessage,
  onReport,
  onUpdateListingStatus,
  onDeleteListing,
  onNavigate
}) {
  const listing = listings.find((l) => l.id === listingId);
  const [activePhoto, setActivePhoto] = useState(0);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Yanlış qiymət və ya məlumat');
  const [reportDetails, setReportDetails] = useState('');
  const [copiedShare, setCopiedShare] = useState(false);

  if (!listing) {
    return (
      <div className="max-w-lg mx-auto py-20 px-4 text-center">
        <h2 className="text-xl font-bold">Elan tapılmadı</h2>
        <button
          type="button"
          onClick={() => onNavigate('/evler')}
          className="mt-4 px-5 py-2.5 rounded-xl bg-[#174C3C] text-white text-sm font-semibold"
        >
          Elanlara qayıt
        </button>
      </div>
    );
  }

  const owner = users.find((u) => u.id === listing.ownerId);
  const isOwner = currentUser && currentUser.id === listing.ownerId;
  const isSaved = (userFavs.listings || []).includes(listing.id);
  const photos = listing.photos?.length ? listing.photos : [DEMO_HOME];
  const ub = listing.utilitiesBreakdown || null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        type="button"
        onClick={() => onNavigate('/evler')}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#737D76] hover:text-[#174C3C] mb-5"
      >
        <ChevronLeft className="w-4 h-4" />
        Bütün elanlara qayıt
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Gallery & Details */}
        <div className="lg:col-span-8 space-y-6">
          {/* Gallery */}
          <div className="bg-white rounded-[18px] border border-[#E5EAE5] overflow-hidden">
            <div className="relative h-72 sm:h-[420px] bg-gray-100">
              <img
                src={photos[activePhoto] || photos[0]}
                alt={listing.title}
                className="w-full h-full object-cover"
              />
              <span
                className={`absolute top-4 left-4 px-3 py-1 rounded-xl text-xs font-bold ${
                  STATUS_LABELS[listing.status]?.bg || 'bg-white text-gray-800'
                }`}
              >
                {STATUS_LABELS[listing.status]?.label || listing.status}
              </span>
            </div>
            {photos.length > 1 && (
              <div className="p-3 flex gap-2.5 overflow-x-auto bg-[#FAFCFA] border-t border-[#E5EAE5]">
                {photos.map((src, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActivePhoto(idx)}
                    className={`w-20 h-14 rounded-xl overflow-hidden border-2 shrink-0 ${
                      activePhoto === idx ? 'border-[#174C3C]' : 'border-transparent opacity-70'
                    }`}
                  >
                    <img src={src} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Title & Description */}
          <div className="bg-white rounded-[18px] border border-[#E5EAE5] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#737D76]">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#174C3C]">
                <MapPin className="w-4 h-4" />
                {listing.city}, {listing.district} {listing.neighborhood ? `• ${listing.neighborhood}` : ''}
              </span>
              <span>Yayımlanıb: {formatDateAZ(listing.createdAt)}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#202722]">{listing.title}</h1>

            {listing.nearbyUniversity && (
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#DDF2E8]/60 text-[#174C3C] text-xs font-semibold">
                <GraduationCap className="w-4 h-4" />
                Yaxın universitet: {listing.nearbyUniversity}
              </div>
            )}

            <div className="pt-3 border-t border-[#E5EAE5]">
              <h2 className="text-base font-bold text-[#202722] mb-2">Mənzil haqqında ətraflı</h2>
              <p className="text-sm text-[#202722] leading-relaxed whitespace-pre-line">
                {listing.description}
              </p>
            </div>

            {/* Honest notes / issues block */}
            {listing.issuesAndNotes && (
              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-1.5">
                <h3 className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  Ev və məkanla bağlı qeydlər / çatışmazlıqlar
                </h3>
                <p className="text-xs text-amber-900 leading-relaxed">{listing.issuesAndNotes}</p>
              </div>
            )}

            {/* Key Specs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3">
              <div className="p-3.5 rounded-xl bg-[#FAFCFA] border border-[#E5EAE5]">
                <p className="text-xs text-[#737D76]">Ümumi otaq</p>
                <p className="text-base font-bold text-[#202722] mt-0.5">{listing.rooms} otaq</p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#FAFCFA] border border-[#E5EAE5]">
                <p className="text-xs text-[#737D76]">Boş otaq</p>
                <p className="text-base font-bold text-[#174C3C] mt-0.5">{listing.availableRooms} otaq</p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#FAFCFA] border border-[#E5EAE5]">
                <p className="text-xs text-[#737D76]">Ev yoldaşı sayı</p>
                <p className="text-base font-bold text-[#202722] mt-0.5">{listing.totalRoommates} nəfər</p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#FAFCFA] border border-[#E5EAE5]">
                <p className="text-xs text-[#737D76]">Sanitar qovşaq</p>
                <p className="text-base font-bold text-[#202722] mt-0.5">{listing.bathrooms || 1} ədəd</p>
              </div>
            </div>
          </div>

          {/* Amenities */}
          <div className="bg-white rounded-[18px] border border-[#E5EAE5] p-6">
            <h2 className="text-base font-bold text-[#202722] mb-4">Mənzildə olan şərait</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {AMENITIES_LIST.map((am) => {
                const available = (listing.amenities || []).includes(am.id);
                return (
                  <div
                    key={am.id}
                    className={`flex items-center gap-2 text-sm px-3 py-2 rounded-xl border ${
                      available
                        ? 'bg-[#DDF2E8]/40 border-[#DDF2E8] text-[#202722] font-medium'
                        : 'bg-[#FAFCFA] border-[#E5EAE5] text-[#737D76] line-through opacity-60'
                    }`}
                  >
                    {available ? (
                      <Check className="w-4 h-4 text-[#174C3C] shrink-0" />
                    ) : (
                      <X className="w-4 h-4 shrink-0" />
                    )}
                    <span>{am.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Roommate Preferences */}
          {listing.preferences && (
            <div className="bg-white rounded-[18px] border border-[#E5EAE5] p-6">
              <h2 className="text-base font-bold text-[#202722] mb-4">Ev yoldaşı gözləntiləri</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div className="p-3.5 rounded-xl bg-[#FAFCFA] border border-[#E5EAE5]">
                  <span className="text-xs text-[#737D76]">Üstünlük verilən universitet</span>
                  <p className="font-semibold mt-0.5">{listing.preferences.university || 'Fərq etmir'}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-[#FAFCFA] border border-[#E5EAE5]">
                  <span className="text-xs text-[#737D76]">Tələbə seçimi</span>
                  <p className="font-semibold mt-0.5">{listing.preferences.gender || 'Fərq etmir'}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-[#FAFCFA] border border-[#E5EAE5]">
                  <span className="text-xs text-[#737D76]">Siqaret münasibəti</span>
                  <p className="font-semibold mt-0.5">{listing.preferences.smoking || 'Siqaret çəkmirəm'}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-[#FAFCFA] border border-[#E5EAE5]">
                  <span className="text-xs text-[#737D76]">Köçmə tarixi</span>
                  <p className="font-semibold mt-0.5">{formatDateAZ(listing.preferences.moveInDate)}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Financial & Advertiser Sidebar */}
        <aside className="lg:col-span-4 space-y-5">
          {/* Price Card */}
          <div className="bg-white rounded-[18px] border border-[#E5EAE5] p-6 shadow-xs space-y-4">
            <div>
              <span className="text-xs font-semibold text-[#737D76]">1 nəfər üçün aylıq ödəniş</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-3xl font-extrabold text-[#174C3C]">
                  {formatAZN(listing.rentPerPerson)}
                </span>
                <span className="text-sm text-[#737D76]">/ ay</span>
              </div>
            </div>

            <div className="space-y-2 pt-3 border-t border-[#E5EAE5] text-sm">
              <div className="flex justify-between">
                <span className="text-[#737D76]">Ümumi mənzil kirayəsi:</span>
                <span className="font-semibold">{formatAZN(listing.totalRent)}</span>
              </div>
              {ub ? (
                <div className="p-3 rounded-xl bg-[#FAFCFA] border border-[#E5EAE5] space-y-1.5 text-xs">
                  <p className="font-bold text-[#202722]">Kommunal xərclər (1 nəfər payı):</p>
                  <div className="grid grid-cols-2 gap-1.5 text-[#737D76]">
                    <span>⚡ İşıq: <strong className="text-[#202722]">{formatAZN(ub.electricity)}</strong></span>
                    <span>🔥 Qaz: <strong className="text-[#202722]">{formatAZN(ub.gas)}</strong></span>
                    <span>💧 Su: <strong className="text-[#202722]">{formatAZN(ub.water)}</strong></span>
                    <span>🌐 İnternet: <strong className="text-[#202722]">{formatAZN(ub.internet)}</strong></span>
                  </div>
                </div>
              ) : (
                <div className="flex justify-between">
                  <span className="text-[#737D76]">Təxmini kommunal (nəfər):</span>
                  <span className="font-semibold">
                    {listing.utilitiesCost ? formatAZN(listing.utilitiesCost) : 'Daxil deyil'}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#737D76]">Depozit:</span>
                <span className="font-semibold">
                  {listing.deposit ? formatAZN(listing.deposit) : 'Tələb olunmur'}
                </span>
              </div>
              {listing.otherFees && (
                <div className="flex justify-between">
                  <span className="text-[#737D76]">Əlavə qeyd:</span>
                  <span className="font-medium text-right">{listing.otherFees}</span>
                </div>
              )}
            </div>

            {!isOwner ? (
              <div className="space-y-2.5 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    onStartMessage(
                      listing.ownerId,
                      listing.id,
                      `Salam! "${listing.title}" elanı ilə bağlı əlaqə saxlayıram.`
                    )
                  }
                  className="w-full py-3 rounded-xl bg-[#174C3C] text-white font-semibold text-sm hover:bg-[#123c2f] transition-colors flex items-center justify-center gap-2"
                >
                  <MessageSquare className="w-4 h-4" />
                  Elan sahibinə yaz
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleFavListing(listing.id)}
                    className="py-2.5 px-3 rounded-xl border border-[#E5EAE5] hover:border-[#174C3C] text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    <Heart className={`w-4 h-4 ${isSaved ? 'fill-red-500 text-red-500' : ''}`} />
                    {isSaved ? 'Saxlanılıb' : 'Seçilmişlərə at'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (navigator.clipboard) {
                        navigator.clipboard.writeText(window.location.href).catch(() => {});
                      }
                      setCopiedShare(true);
                      setTimeout(() => setCopiedShare(false), 2500);
                    }}
                    className="py-2.5 px-3 rounded-xl border border-[#E5EAE5] hover:border-[#174C3C] text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    <Share2 className="w-4 h-4" />
                    {copiedShare ? 'Link kopyalandı' : 'Paylaş'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2 pt-2 border-t border-[#E5EAE5]">
                <p className="text-xs font-semibold text-[#737D76]">Elan idarəetməsi (Sizin elanınız)</p>
                {listing.status === 'published' && (
                  <button
                    type="button"
                    onClick={() => onUpdateListingStatus(listing.id, 'rented')}
                    className="w-full py-2.5 rounded-xl bg-blue-50 text-blue-700 text-xs font-bold hover:bg-blue-100"
                  >
                    Kirayə verildi kimi işarələ
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onDeleteListing(listing.id)}
                  className="w-full py-2.5 rounded-xl bg-red-50 text-red-600 text-xs font-bold hover:bg-red-100"
                >
                  Elanı sil
                </button>
              </div>
            )}
          </div>

          {/* Advertiser Card */}
          {owner && (
            <div className="bg-white rounded-[18px] border border-[#E5EAE5] p-6 space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-[#737D76]">
                Elan sahibi
              </span>
              <div
                onClick={() => onNavigate('/istifadeci/:id', { id: owner.id })}
                className="flex items-center gap-3 cursor-pointer group"
              >
                <img
                  src={owner.avatar}
                  alt={owner.firstName}
                  className="w-12 h-12 rounded-full object-cover border border-[#E5EAE5]"
                />
                <div>
                  <h3 className="font-bold text-[#202722] group-hover:text-[#174C3C]">
                    {owner.firstName} {owner.lastName}
                  </h3>
                  <p className="text-xs text-[#737D76]">{owner.university}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/istifadeci/:id', { id: owner.id })}
                className="w-full py-2.5 rounded-xl bg-[#FAFCFA] border border-[#E5EAE5] text-xs font-semibold text-[#174C3C] hover:border-[#174C3C]"
              >
                Tələbə profilinə bax
              </button>
            </div>
          )}

          {/* Report trigger */}
          {!isOwner && (
            <button
              type="button"
              onClick={() => setReportModalOpen(true)}
              className="w-full py-2 text-xs text-[#737D76] hover:text-red-600 inline-flex items-center justify-center gap-1.5"
            >
              <Flag className="w-3.5 h-3.5" />
              Bu elanla bağlı şikayət bildir
            </button>
          )}
        </aside>
      </div>

      {/* Report Modal */}
      {reportModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold">Elan barədə şikayət</h3>
            <div>
              <label className="block text-xs font-semibold mb-1">Səbəb</label>
              <select
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#E5EAE5] text-sm"
              >
                <option>Yanlış qiymət və ya məlumat</option>
                <option>Saxta və ya makler elanı</option>
                <option>Uyğunsuz məzmun</option>
                <option>Artıq kirayə verilib</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Əlavə izah</label>
              <textarea
                rows={3}
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                placeholder="Problemi qısaca izah edin..."
                className="w-full px-3 py-2 rounded-xl border border-[#E5EAE5] text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#E5EAE5] text-sm font-medium"
              >
                Ləğv et
              </button>
              <button
                type="button"
                onClick={() => {
                  onReport(listing.id, reportReason, reportDetails);
                  setReportModalOpen(false);
                  setReportDetails('');
                }}
                className="px-4 py-2 rounded-xl bg-red-600 text-white text-sm font-semibold"
              >
                Göndər
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 10. ROOMMATE DISCOVERY PAGE (FILTERS AT TOP ON MOBILE & DESKTOP)
// ============================================================================
function RoommateDiscoveryPage({
  users,
  universities,
  currentUser,
  userFavs,
  onToggleFavUser,
  onStartMessage,
  onNavigate
}) {
  const [university, setUniversity] = useState('');
  const [district, setDistrict] = useState('');
  const [maxBudget, setMaxBudget] = useState('');
  const [housingType, setHousingType] = useState('');
  const [lifestyleFilter, setLifestyleFilter] = useState('');
  const [onlyHasApartment, setOnlyHasApartment] = useState(false);

  const students = useMemo(() => {
    return users
      .filter((u) => !currentUser || u.id !== currentUser.id)
      .filter((u) => {
        if (university && u.university !== university) return false;
        if (district && u.district !== district) return false;
        if (maxBudget && Number(u.budget) > Number(maxBudget)) return false;
        if (housingType && u.housingType !== housingType) return false;
        if (lifestyleFilter && !(u.lifestyle || []).includes(lifestyleFilter)) return false;
        if (onlyHasApartment && !u.hasApartment) return false;
        return true;
      })
      .map((u) => ({
        user: u,
        match: calculateCompatibility(currentUser, u)
      }))
      .sort((a, b) => (b.match?.score || 0) - (a.match?.score || 0));
  }, [users, currentUser, university, district, maxBudget, housingType, lifestyleFilter, onlyHasApartment]);

  const resetAll = () => {
    setUniversity('');
    setDistrict('');
    setMaxBudget('');
    setHousingType('');
    setLifestyleFilter('');
    setOnlyHasApartment(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8">
      {/* Filters Bar (Positioned right at the top on mobile & desktop) */}
      <div className="bg-white rounded-2xl border border-[#E5EAE5] p-3.5 sm:p-5 mb-5 sm:mb-8 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-bold text-[#174C3C] flex items-center gap-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Ev yoldaşı filtrləri ({students.length} tələbə)
          </span>
          <button
            type="button"
            onClick={resetAll}
            className="text-xs font-semibold text-[#174C3C] hover:underline flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            Sıfırla
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 sm:gap-3.5">
          <div>
            <label className="hidden sm:block text-xs font-semibold text-[#202722] mb-1.5">Universitet</label>
            <select
              value={university}
              onChange={(e) => setUniversity(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#E5EAE5] text-xs sm:text-sm bg-[#FAFCFA]"
            >
              <option value="">Bütün universitetlər</option>
              {universities.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="hidden sm:block text-xs font-semibold text-[#202722] mb-1.5">Rayon</label>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#E5EAE5] text-xs sm:text-sm bg-[#FAFCFA]"
            >
              <option value="">Bütün rayonlar</option>
              {BAKU_DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="hidden sm:block text-xs font-semibold text-[#202722] mb-1.5">
              Maksimum büdcə (₼)
            </label>
            <input
              type="number"
              placeholder="Max büdcə (₼)"
              value={maxBudget}
              onChange={(e) => setMaxBudget(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#E5EAE5] text-xs sm:text-sm bg-[#FAFCFA]"
            />
          </div>

          <div>
            <label className="hidden sm:block text-xs font-semibold text-[#202722] mb-1.5">Yaşayış növü</label>
            <select
              value={housingType}
              onChange={(e) => setHousingType(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#E5EAE5] text-xs sm:text-sm bg-[#FAFCFA]"
            >
              <option value="">Yaşayış növü</option>
              {PROPERTY_TYPES.map((pt) => (
                <option key={pt.id} value={pt.id}>
                  {pt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="col-span-2 lg:col-span-1">
            <label className="hidden sm:block text-xs font-semibold text-[#202722] mb-1.5">Həyat tərzi</label>
            <select
              value={lifestyleFilter}
              onChange={(e) => setLifestyleFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#E5EAE5] text-xs sm:text-sm bg-[#FAFCFA]"
            >
              <option value="">Həyat tərzi seçimi</option>
              {LIFESTYLE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-3 pt-2.5 border-t border-[#E5EAE5] flex flex-wrap items-center justify-between gap-2">
          <label className="flex items-center gap-2 text-xs font-semibold text-[#202722] cursor-pointer">
            <input
              type="checkbox"
              checked={onlyHasApartment}
              onChange={(e) => setOnlyHasApartment(e.target.checked)}
              className="rounded border-[#E5EAE5] text-[#174C3C]"
            />
            Yalnız hazırda evi/boş otağı olan tələbələr
          </label>
        </div>
      </div>

      <div className="hidden sm:block mb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-[#174C3C]">
          Ağıllı uyğunlaşdırma
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#202722] mt-1">
          Uyğun ev yoldaşı tap
        </h1>
        <p className="text-sm text-[#737D76] mt-1">
          {currentUser
            ? 'Uyğunluq faizi büdcə (30%), məkan (20%), həyat tərzi (20%), köçmə tarixi (15%) və yaşayış növünə (15%) əsasən hesablanır.'
            : 'Fərdi uyğunluq faizini görmək üçün hesabınıza daxil olun.'}
        </p>
      </div>

      {/* Student Cards */}
      {students.length === 0 ? (
        <div className="bg-white rounded-[16px] border border-[#E5EAE5] p-12 text-center">
          <Users className="w-10 h-10 text-[#737D76] mx-auto mb-3" />
          <h3 className="text-lg font-bold">Uyğun tələbə tapılmadı</h3>
          <p className="text-sm text-[#737D76] mt-1">Axtarış kriteriyalarını genişləndirərək yenidən yoxlayın.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {students.map(({ user: st, match }) => {
            const isSaved = (userFavs.users || []).includes(st.id);
            const apt = st.hasApartment ? st.apartmentDetails : null;
            const totalMonthly = apt ? getTotalMonthlyWithUtilities(apt) : null;

            return (
              <div
                key={st.id}
                className="bg-white rounded-[16px] border border-[#E5EAE5] overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                {/* Apartment preview banner if student has a room */}
                {apt && apt.photos?.[0] && (
                  <div
                    onClick={() => onNavigate('/istifadeci/:id', { id: st.id })}
                    className="relative h-36 bg-gray-100 cursor-pointer overflow-hidden"
                  >
                    <img
                      src={apt.photos[0]}
                      alt={apt.title}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-[#174C3C]/95 text-white text-xs font-bold flex items-center gap-1">
                      <Home className="w-3.5 h-3.5 text-[#B9E769]" />
                      Evi var • {apt.availableSpots} yer boşdur
                    </span>
                  </div>
                )}

                <div className="p-6 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div
                      onClick={() => onNavigate('/istifadeci/:id', { id: st.id })}
                      className="flex items-center gap-3.5 cursor-pointer"
                    >
                      <img
                        src={st.avatar}
                        alt={st.firstName}
                        className="w-14 h-14 rounded-full object-cover border border-[#E5EAE5]"
                      />
                      <div>
                        <h3 className="text-lg font-bold text-[#202722] hover:text-[#174C3C]">
                          {st.firstName} {st.lastName}
                        </h3>
                        <p className="text-xs text-[#737D76]">
                          {st.privacy?.showStudyYear !== false ? st.studyYear : 'Tələbə'} • {st.district}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleFavUser(st.id)}
                      className="p-2 rounded-full hover:bg-[#F8F9F6]"
                      aria-label="Bəyəndiklərimə əlavə et"
                    >
                      <Heart className={`w-5 h-5 ${isSaved ? 'fill-red-500 text-red-500' : 'text-[#737D76]'}`} />
                    </button>
                  </div>

                  {match && (
                    <div className="p-3.5 rounded-xl bg-[#DDF2E8]/70 border border-[#DDF2E8] space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-extrabold text-[#174C3C]">
                          Uyğunluq: {match.score}%
                        </span>
                        <span className="text-[11px] text-[#174C3C] font-medium">
                          Platforma təxmini
                        </span>
                      </div>
                      <ul className="space-y-1 text-xs text-[#202722]">
                        {match.reasons.slice(0, 2).map((r, i) => (
                          <li key={i} className="flex items-center gap-1.5">
                            <Check className="w-3.5 h-3.5 text-[#174C3C] shrink-0" />
                            <span>{r}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="space-y-1.5 text-xs text-[#202722]">
                    <p className="flex items-center gap-2">
                      <GraduationCap className="w-4 h-4 text-[#174C3C] shrink-0" />
                      <span className="font-semibold">{st.university}</span>
                    </p>
                    {apt ? (
                      <div className="p-3 rounded-xl bg-[#FAFCFA] border border-[#E5EAE5] space-y-1">
                        <p className="font-bold text-[#174C3C]">
                          Kirayə: {formatAZN(apt.rentPerPerson)} + kommunal {formatAZN(totalMonthly - apt.rentPerPerson)}
                        </p>
                        <p className="text-[#737D76]">
                          Aylıq yekun: <strong className="text-[#202722]">{formatAZN(totalMonthly)} / nəfər</strong>
                        </p>
                        {apt.issuesAndNotes?.length > 0 && (
                          <p className="text-[11px] text-amber-800 pt-1 flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3 text-amber-600 shrink-0" />
                            <span>Evlə bağlı {apt.issuesAndNotes.length} xüsusi qeyd var</span>
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="flex items-center gap-2">
                        <Wallet className="w-4 h-4 text-[#174C3C] shrink-0" />
                        <span>
                          Aylıq büdcə: <strong>{formatAZN(st.budget)}</strong> • Köçmə: {formatDateAZ(st.moveInDate)}
                        </span>
                      </p>
                    )}
                  </div>

                  <p className="text-xs text-[#737D76] line-clamp-2 leading-relaxed">{st.bio}</p>

                  <div className="flex flex-wrap gap-1.5">
                    {(st.lifestyle || []).slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 rounded-lg bg-[#FAFCFA] border border-[#E5EAE5] text-[11px] text-[#202722]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="px-6 pb-6 pt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('/istifadeci/:id', { id: st.id })}
                    className="flex-1 py-2.5 rounded-xl border border-[#E5EAE5] hover:border-[#174C3C] text-xs font-semibold text-[#202722]"
                  >
                    {apt ? 'Ev və profil detalları' : 'Profilə bax'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onStartMessage(
                        st.id,
                        null,
                        `Salam ${st.firstName}! RentMate-də profilini gördüm, ev yoldaşlığı barədə danışa bilərik?`
                      )
                    }
                    className="flex-1 py-2.5 rounded-xl bg-[#174C3C] text-white text-xs font-semibold hover:bg-[#123c2f]"
                  >
                    Mesaj göndər
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 11. STUDENT PUBLIC PROFILE PAGE (WITH APARTMENT PHOTOS, UTILITIES & HONEST NOTES)
// ============================================================================
function StudentPublicProfilePage({
  userId,
  users,
  listings,
  currentUser,
  userFavs,
  onToggleFavUser,
  onStartMessage,
  onReport,
  onNavigate
}) {
  const student = users.find((u) => u.id === userId);
  const [activeAptPhoto, setActiveAptPhoto] = useState(0);

  if (!student) {
    return (
      <div className="max-w-lg mx-auto py-20 text-center">
        <h2 className="text-xl font-bold">Profil tapılmadı</h2>
        <button
          type="button"
          onClick={() => onNavigate('/ev-yoldasi')}
          className="mt-4 px-5 py-2.5 rounded-xl bg-[#174C3C] text-white text-sm font-semibold"
        >
          Tələbələrə qayıt
        </button>
      </div>
    );
  }

  const match = calculateCompatibility(currentUser, student);
  const isSaved = (userFavs.users || []).includes(student.id);
  const userListings = listings.filter((l) => l.ownerId === student.id);
  const apt = student.hasApartment ? student.apartmentDetails : null;
  const utilitiesSum = apt?.utilities
    ? Number(apt.utilities.electricity || 0) +
      Number(apt.utilities.gas || 0) +
      Number(apt.utilities.water || 0) +
      Number(apt.utilities.internet || 0)
    : 0;
  const grandTotalPerPerson = apt ? Number(apt.rentPerPerson || 0) + utilitiesSum : 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <button
        type="button"
        onClick={() => onNavigate('/ev-yoldasi')}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#737D76] hover:text-[#174C3C]"
      >
        <ChevronLeft className="w-4 h-4" />
        Ev yoldaşlarına qayıt
      </button>

      {/* Main Student Card */}
      <div className="bg-white rounded-[20px] border border-[#E5EAE5] p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <img
              src={student.avatar}
              alt={student.firstName}
              className="w-20 h-20 rounded-full object-cover border-2 border-[#DDF2E8]"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-extrabold text-[#202722]">
                  {student.firstName} {student.lastName}
                </h1>
                {apt ? (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#174C3C] text-white text-xs font-bold">
                    Evi var • Otaq yoldaşı axtarır
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#DDF2E8] text-[#174C3C] text-xs font-semibold">
                    Ev axtarır
                  </span>
                )}
              </div>
              <p className="text-sm text-[#737D76] mt-1">
                {student.university}
                {student.privacy?.showStudyYear !== false && student.studyYear ? ` • ${student.studyYear}` : ''}
              </p>
              {student.privacy?.showFaculty !== false && student.faculty && (
                <p className="text-xs text-[#737D76] mt-0.5">
                  {student.faculty} {student.major ? `— ${student.major}` : ''}
                </p>
              )}
            </div>
          </div>

          {(!currentUser || currentUser.id !== student.id) && (
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onToggleFavUser(student.id)}
                className="px-4 py-2.5 rounded-xl border border-[#E5EAE5] hover:border-[#174C3C] text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Heart className={`w-4 h-4 ${isSaved ? 'fill-red-500 text-red-500' : ''}`} />
                {isSaved ? 'Seçilmişlərdə' : 'Yadda saxla'}
              </button>
              <button
                type="button"
                onClick={() =>
                  onStartMessage(
                    student.id,
                    null,
                    `Salam ${student.firstName}! RentMate-də profilini gördüm, ev və otaq yoldaşlığı barədə ətraflı danışa bilərik?`
                  )
                }
                className="px-5 py-2.5 rounded-xl bg-[#174C3C] text-white text-xs font-semibold hover:bg-[#123c2f] inline-flex items-center gap-2"
              >
                <MessageSquare className="w-4 h-4" />
                Mesaj göndər
              </button>
            </div>
          )}
        </div>

        {match && (
          <div className="p-4 rounded-2xl bg-[#DDF2E8]/60 border border-[#DDF2E8] space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-base font-extrabold text-[#174C3C]">Uyğunluq: {match.score}%</span>
              <span className="text-xs text-[#737D76]">
                Təxmini platforma tövsiyəsi (şəxsi zəmanət deyil)
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {match.reasons.map((r, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white text-xs font-medium text-[#202722]"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#174C3C]" />
                  {r}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-[#FAFCFA] border border-[#E5EAE5]">
            <span className="text-xs text-[#737D76]">Üstünlük verilən rayon</span>
            <p className="text-base font-bold mt-1">
              {student.city}, {student.district}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-[#FAFCFA] border border-[#E5EAE5]">
            <span className="text-xs text-[#737D76]">Aylıq büdcə / kirayə payı</span>
            <p className="text-base font-bold text-[#174C3C] mt-1">
              {apt
                ? `${formatAZN(apt.rentPerPerson)} + kommunal`
                : student.privacy?.showBudget !== false
                ? formatAZN(student.budget)
                : 'Gizli saxlanılıb'}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-[#FAFCFA] border border-[#E5EAE5]">
            <span className="text-xs text-[#737D76]">Planlaşdırılan köçmə tarixi</span>
            <p className="text-base font-bold mt-1">{formatDateAZ(student.moveInDate)}</p>
          </div>
        </div>

        {/* Bio, Daily Schedule & Expectations */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-[#FAFCFA] border border-[#E5EAE5] space-y-1.5">
            <h2 className="text-sm font-bold text-[#202722]">Haqqında</h2>
            <p className="text-sm text-[#202722] leading-relaxed">{student.bio || 'Məlumat əlavə edilməyib.'}</p>
          </div>
          <div className="p-4 rounded-2xl bg-[#FAFCFA] border border-[#E5EAE5] space-y-1.5">
            <h2 className="text-sm font-bold text-[#202722]">Gündəlik dərs və iş rejimi</h2>
            <p className="text-sm text-[#202722] leading-relaxed">
              {student.dailySchedule || 'Səhər universitet dərsləri, axşamlar evdə sakit istirahət və dərs.'}
            </p>
          </div>
        </div>

        {student.roommateExpectations && (
          <div className="p-4 rounded-2xl bg-[#DDF2E8]/40 border border-[#DDF2E8] space-y-1">
            <h2 className="text-sm font-bold text-[#174C3C]">Necə otaq yoldaşı axtarıram?</h2>
            <p className="text-sm text-[#202722] leading-relaxed">{student.roommateExpectations}</p>
          </div>
        )}

        <div>
          <h2 className="text-base font-bold text-[#202722] mb-2.5">Həyat tərzi və vərdişlər</h2>
          <div className="flex flex-wrap gap-2">
            {(student.lifestyle || []).map((tag) => (
              <span
                key={tag}
                className="px-3.5 py-1.5 rounded-xl bg-[#FAFCFA] border border-[#E5EAE5] text-xs font-medium text-[#202722]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {(!currentUser || currentUser.id !== student.id) && (
          <div className="pt-2 border-t border-[#E5EAE5] flex justify-end">
            <button
              type="button"
              onClick={() => onReport(student.id, 'Profil yoxlanışı', 'İstifadəçi profili barədə bildiriş')}
              className="text-xs text-[#737D76] hover:text-red-600 inline-flex items-center gap-1"
            >
              <Flag className="w-3.5 h-3.5" />
              Profili şikayət et
            </button>
          </div>
        )}
      </div>

      {/* DETAILED APARTMENT SHOWCASE FOR STUDENTS WHO HAVE AN APARTMENT */}
      {apt && (
        <div className="bg-white rounded-[20px] border border-[#E5EAE5] p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E5EAE5] pb-4">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#DDF2E8] text-[#174C3C] text-xs font-bold mb-2">
                <Home className="w-3.5 h-3.5" />
                Tələbənin yaşadığı və otaq yoldaşı axtardığı ev
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-[#202722]">{apt.title}</h2>
              <p className="text-xs text-[#737D76] mt-1">
                {apt.district} rayonu {apt.neighborhood ? `• ${apt.neighborhood}` : ''} • {apt.floorInfo}
              </p>
            </div>
            <div className="px-4 py-2.5 rounded-2xl bg-[#174C3C] text-white text-right shrink-0">
              <p className="text-[11px] text-[#DDF2E8]">Aylıq yekun (kirayə + kommunal)</p>
              <p className="text-xl font-extrabold text-[#B9E769]">{formatAZN(grandTotalPerPerson)} / nəfər</p>
            </div>
          </div>

          {/* Apartment Photo Gallery */}
          {apt.photos && apt.photos.length > 0 && (
            <div className="space-y-3">
              <div className="relative h-64 sm:h-96 rounded-2xl overflow-hidden bg-gray-100 border border-[#E5EAE5]">
                <img
                  src={apt.photos[activeAptPhoto] || apt.photos[0]}
                  alt="Mənzil şəkli"
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-3 right-3 px-3 py-1 rounded-lg bg-black/60 text-white text-xs font-medium">
                  Şəkil {activeAptPhoto + 1} / {apt.photos.length}
                </span>
              </div>
              {apt.photos.length > 1 && (
                <div className="flex gap-2.5 overflow-x-auto pb-1">
                  {apt.photos.map((photoUrl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveAptPhoto(idx)}
                      className={`w-24 h-16 rounded-xl overflow-hidden border-2 shrink-0 ${
                        activeAptPhoto === idx ? 'border-[#174C3C]' : 'border-transparent opacity-70'
                      }`}
                    >
                      <img src={photoUrl} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Rent & Itemized Utilities Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 p-5 rounded-2xl bg-[#FAFCFA] border border-[#E5EAE5] space-y-3">
              <h3 className="text-sm font-bold text-[#202722] flex items-center gap-2">
                <Wallet className="w-4 h-4 text-[#174C3C]" />
                Aylıq kirayə və kommunal xərc bölgüsü (1 nəfər üçün)
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#737D76]">Aylıq kirayə payı:</span>
                  <span className="font-bold text-[#202722]">{formatAZN(apt.rentPerPerson)}</span>
                </div>
                <div className="flex justify-between text-xs text-[#737D76]">
                  <span>Ümumi evin kirayəsi ({apt.roomCount} otaq, {apt.currentOccupants + apt.availableSpots} nəfərlik):</span>
                  <span>{formatAZN(apt.totalRent)}</span>
                </div>
                <div className="flex justify-between text-xs text-[#737D76]">
                  <span>Depozit (ilk ay):</span>
                  <span>{apt.deposit ? formatAZN(apt.deposit) : 'Tələb olunmur'}</span>
                </div>

                <div className="pt-2 border-t border-[#E5EAE5] grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-white border border-[#E5EAE5] flex items-center justify-between">
                    <span className="flex items-center gap-1 text-[#737D76]">
                      <Zap className="w-3.5 h-3.5 text-amber-500" /> İşıq:
                    </span>
                    <strong className="text-[#202722]">{formatAZN(apt.utilities?.electricity || 0)}</strong>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white border border-[#E5EAE5] flex items-center justify-between">
                    <span className="flex items-center gap-1 text-[#737D76]">
                      <Flame className="w-3.5 h-3.5 text-orange-500" /> Qaz:
                    </span>
                    <strong className="text-[#202722]">{formatAZN(apt.utilities?.gas || 0)}</strong>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white border border-[#E5EAE5] flex items-center justify-between">
                    <span className="flex items-center gap-1 text-[#737D76]">
                      <Droplets className="w-3.5 h-3.5 text-blue-500" /> Su:
                    </span>
                    <strong className="text-[#202722]">{formatAZN(apt.utilities?.water || 0)}</strong>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white border border-[#E5EAE5] flex items-center justify-between">
                    <span className="flex items-center gap-1 text-[#737D76]">
                      <Wifi className="w-3.5 h-3.5 text-[#174C3C]" /> İnternet:
                    </span>
                    <strong className="text-[#202722]">{formatAZN(apt.utilities?.internet || 0)}</strong>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-[#E5EAE5] flex justify-between items-center">
                  <span className="font-bold text-[#202722]">Aylıq cəmi ödəniş:</span>
                  <span className="text-lg font-extrabold text-[#174C3C]">
                    {formatAZN(grandTotalPerPerson)} / ay
                  </span>
                </div>
              </div>
            </div>

            {/* Room Details & Honest Issues/Notes */}
            <div className="lg:col-span-6 space-y-4">
              <div className="p-5 rounded-2xl bg-[#FAFCFA] border border-[#E5EAE5] space-y-2">
                <h3 className="text-sm font-bold text-[#202722]">Boş otaq və ev şəraiti</h3>
                <p className="text-xs sm:text-sm text-[#202722] leading-relaxed">
                  {apt.roomDescription}
                </p>
                <div className="flex flex-wrap gap-2 pt-1 text-xs">
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-[#E5EAE5] font-medium">
                    Hazırda evdə: {apt.currentOccupants} nəfər
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#DDF2E8] text-[#174C3C] font-bold">
                    Axtarılır: {apt.availableSpots} otaq yoldaşı
                  </span>
                </div>
              </div>

              {/* Honest Problems / Disadvantages Section */}
              <div className="p-5 rounded-2xl bg-amber-50/80 border border-amber-200 space-y-2.5">
                <h3 className="text-sm font-bold text-amber-900 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  Ev və məkanla bağlı çatışmazlıqlar / dürüst qeydlər
                </h3>
                {apt.issuesAndNotes && apt.issuesAndNotes.length > 0 ? (
                  <ul className="space-y-1.5 text-xs text-amber-950">
                    {apt.issuesAndNotes.map((note, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="font-bold text-amber-700 mt-0.5">•</span>
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-amber-900">Xüsusi çatışmazlıq qeyd edilməyib.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {userListings.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-[#202722]">{student.firstName} tərəfindən paylaşılan aktiv elanlar</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {userListings.map((item) => (
              <PropertyCard
                key={item.id}
                listing={item}
                isSaved={false}
                onToggleSave={() => {}}
                onOpen={() => onNavigate('/evler/:id', { id: item.id })}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 12. 8-STEP LISTING CREATION WIZARD
// ============================================================================
function CreateListingWizard({ currentUser, universities, onSubmitListing, onNavigate }) {
  const [step, setStep] = useState(1);
  const [errorMsg, setErrorMsg] = useState('');

  const [form, setForm] = useState({
    title: '',
    propertyType: 'shared_apartment',
    city: 'Bakı',
    district: 'Yasamal',
    neighborhood: '',
    nearbyUniversity: universities[0],
    totalRent: 600,
    totalRoommates: 2,
    availableRooms: 1,
    rentPerPerson: 300,
    electricity: 15,
    gas: 10,
    water: 6,
    internet: 12,
    deposit: 0,
    otherFees: '',
    rooms: 2,
    bathrooms: 1,
    amenities: ['furnished', 'internet', 'heating', 'washing_machine', 'fridge', 'kitchen'],
    prefUniversity: '',
    prefGender: 'Fərq etmir',
    prefSmoking: 'Siqaret çəkmirəm',
    prefMoveInDate: '2026-09-01',
    photos: [
      DEMO_HOME
    ],
    coverIndex: 0,
    description: '',
    issuesAndNotes: ''
  });

  const handleTotalOrRoommatesChange = (total, roommates) => {
    const t = Math.max(0, Number(total));
    const r = Math.max(1, Number(roommates));
    setForm((prev) => ({
      ...prev,
      totalRent: t,
      totalRoommates: r,
      rentPerPerson: Math.round(t / r)
    }));
  };

  const toggleAmenity = (id) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(id)
        ? prev.amenities.filter((a) => a !== id)
        : [...prev.amenities, id]
    }));
  };

  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      if (file.size > 4 * 1024 * 1024) {
        setErrorMsg('Şəkil ölçüsü 4MB-dan çox olmamalıdır.');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setForm((prev) => ({
            ...prev,
            photos: [...prev.photos, reader.result]
          }));
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const nextStep = () => {
    setErrorMsg('');
    if (step === 3) {
      if (Number(form.totalRent) <= 0 || Number(form.rentPerPerson) <= 0) {
        setErrorMsg('Kirayə məbləği müsbət olmalıdır.');
        return;
      }
    }
    if (step === 6 && form.photos.length === 0) {
      setErrorMsg('Ən azı 1 şəkil əlavə edin.');
      return;
    }
    if (step === 7) {
      if (!form.title.trim() || form.description.trim().length < 20) {
        setErrorMsg('Elan başlığı və ən azı 20 simvolluq ətraflı təsvir daxil edin.');
        return;
      }
    }
    setStep((s) => Math.min(8, s + 1));
  };

  const handleFinalSubmit = (targetStatus) => {
    const orderedPhotos = [...form.photos];
    if (form.coverIndex > 0 && orderedPhotos[form.coverIndex]) {
      const [cover] = orderedPhotos.splice(form.coverIndex, 1);
      orderedPhotos.unshift(cover);
    }
    const utilTotal =
      Number(form.electricity || 0) +
      Number(form.gas || 0) +
      Number(form.water || 0) +
      Number(form.internet || 0);

    const newListing = {
      id: `prop-${Date.now()}`,
      ownerId: currentUser.id,
      title: form.title.trim() || `${form.district} rayonunda ${form.rooms} otaqlı tələbə mənzili`,
      propertyType: form.propertyType,
      city: form.city,
      district: form.district,
      neighborhood: form.neighborhood.trim(),
      nearbyUniversity: form.nearbyUniversity,
      totalRent: Number(form.totalRent),
      totalRoommates: Number(form.totalRoommates),
      availableRooms: Number(form.availableRooms),
      rentPerPerson: Number(form.rentPerPerson),
      utilitiesCost: utilTotal,
      utilitiesBreakdown: {
        electricity: Number(form.electricity || 0),
        gas: Number(form.gas || 0),
        water: Number(form.water || 0),
        internet: Number(form.internet || 0)
      },
      deposit: Number(form.deposit),
      otherFees: form.otherFees.trim(),
      rooms: Number(form.rooms),
      bathrooms: Number(form.bathrooms),
      amenities: form.amenities,
      preferences: {
        university: form.prefUniversity || form.nearbyUniversity,
        gender: form.prefGender,
        smoking: form.prefSmoking,
        moveInDate: form.prefMoveInDate
      },
      issuesAndNotes: form.issuesAndNotes.trim(),
      photos: orderedPhotos,
      description: form.description.trim(),
      status: targetStatus,
      createdAt: new Date().toISOString()
    };
    onSubmitListing(newListing);
  };

  const stepTitles = [
    '1. Yaşayış növü',
    '2. Məkan və universitet',
    '3. Maliyyə və kommunal',
    '4. Evin xüsusiyyətləri',
    '5. Ev yoldaşı seçimləri',
    '6. Şəkillər',
    '7. Təsvir və qeydlər',
    '8. Önizləmə və təsdiq'
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <span className="text-xs font-bold uppercase tracking-wider text-[#174C3C]">
          Addım {step} / 8
        </span>
        <h1 className="text-2xl font-extrabold text-[#202722] mt-1">{stepTitles[step - 1]}</h1>
        <div className="w-full h-2 bg-[#E5EAE5] rounded-full mt-3 overflow-hidden">
          <div
            className="h-full bg-[#174C3C] transition-all duration-300"
            style={{ width: `${(step / 8) * 100}%` }}
          />
        </div>
      </div>

      {errorMsg && (
        <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm font-medium">
          {errorMsg}
        </div>
      )}

      <div className="bg-white rounded-[18px] border border-[#E5EAE5] p-6 sm:p-8 shadow-xs space-y-5">
        {step === 1 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {PROPERTY_TYPES.map((pt) => (
              <button
                key={pt.id}
                type="button"
                onClick={() => setForm({ ...form, propertyType: pt.id })}
                className={`p-5 rounded-2xl border-2 text-left transition-all ${
                  form.propertyType === pt.id
                    ? 'border-[#174C3C] bg-[#DDF2E8]/40'
                    : 'border-[#E5EAE5] hover:border-[#174C3C]/50'
                }`}
              >
                <Building2 className="w-6 h-6 text-[#174C3C] mb-2" />
                <p className="font-bold text-[#202722]">{pt.label}</p>
              </button>
            ))}
          </div>
        )}

        {step === 2 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Şəhər</label>
              <select
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAE5] text-sm"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Rayon</label>
              <select
                value={form.district}
                onChange={(e) => setForm({ ...form, district: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAE5] text-sm"
              >
                {BAKU_DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Yaxın metro / ərazi (dəqiq ünvan gizli qalır)</label>
              <input
                type="text"
                placeholder="Məs: Elmlər Akademiyası m/s yaxınlığı"
                value={form.neighborhood}
                onChange={(e) => setForm({ ...form, neighborhood: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAE5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Yaxın universitet</label>
              <select
                value={form.nearbyUniversity}
                onChange={(e) => setForm({ ...form, nearbyUniversity: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAE5] text-sm"
              >
                {universities.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Ümumi aylıq kirayə (₼)</label>
                <input
                  type="number"
                  min="50"
                  value={form.totalRent}
                  onChange={(e) => handleTotalOrRoommatesChange(e.target.value, form.totalRoommates)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAE5] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Ümumi ev yoldaşı sayı</label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={form.totalRoommates}
                  onChange={(e) => handleTotalOrRoommatesChange(form.totalRent, e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAE5] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">1 nəfərə düşən aylıq kirayə (₼)</label>
                <input
                  type="number"
                  min="30"
                  value={form.rentPerPerson}
                  onChange={(e) => setForm({ ...form, rentPerPerson: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#174C3C] bg-[#DDF2E8]/30 font-bold text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Boş otaq sayı</label>
                <input
                  type="number"
                  min="1"
                  max="6"
                  value={form.availableRooms}
                  onChange={(e) => setForm({ ...form, availableRooms: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAE5] text-sm"
                />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#FAFCFA] border border-[#E5EAE5] space-y-3">
              <p className="text-xs font-bold text-[#174C3C]">Kommunal xərclər (1 nəfər payı, AZN)</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] text-[#737D76] mb-1">⚡ İşıq (₼)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.electricity}
                    onChange={(e) => setForm({ ...form, electricity: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E5EAE5] text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#737D76] mb-1">🔥 Qaz (₼)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.gas}
                    onChange={(e) => setForm({ ...form, gas: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E5EAE5] text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#737D76] mb-1">💧 Su (₼)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.water}
                    onChange={(e) => setForm({ ...form, water: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E5EAE5] text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#737D76] mb-1">🌐 İnternet (₼)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.internet}
                    onChange={(e) => setForm({ ...form, internet: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E5EAE5] text-sm bg-white"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Depozit məbləği (₼)</label>
                <input
                  type="number"
                  min="0"
                  value={form.deposit}
                  onChange={(e) => setForm({ ...form, deposit: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAE5] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Digər ödəniş qeydi (Komendant və s.)</label>
                <input
                  type="text"
                  placeholder="Məs: Komendant haqqı yoxdur"
                  value={form.otherFees}
                  onChange={(e) => setForm({ ...form, otherFees: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAE5] text-sm"
                />
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Otaq sayı</label>
                <input
                  type="number"
                  min="1"
                  max="8"
                  value={form.rooms}
                  onChange={(e) => setForm({ ...form, rooms: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAE5] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Sanitar qovşaq</label>
                <input
                  type="number"
                  min="1"
                  max="4"
                  value={form.bathrooms}
                  onChange={(e) => setForm({ ...form, bathrooms: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAE5] text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-2">Mənzildə mövcud olan şərait</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {AMENITIES_LIST.map((am) => {
                  const active = form.amenities.includes(am.id);
                  return (
                    <button
                      key={am.id}
                      type="button"
                      onClick={() => toggleAmenity(am.id)}
                      className={`px-3 py-2.5 rounded-xl border text-xs font-medium text-left flex items-center gap-2 ${
                        active
                          ? 'border-[#174C3C] bg-[#DDF2E8]/60 text-[#174C3C] font-semibold'
                          : 'border-[#E5EAE5] text-[#202722]'
                      }`}
                    >
                      <Check className={`w-3.5 h-3.5 ${active ? 'opacity-100' : 'opacity-20'}`} />
                      {am.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Üstünlük verilən universitet</label>
              <select
                value={form.prefUniversity}
                onChange={(e) => setForm({ ...form, prefUniversity: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAE5] text-sm"
              >
                <option value="">Fərq etmir</option>
                {universities.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Tələbə seçimi (könüllü)</label>
              <select
                value={form.prefGender}
                onChange={(e) => setForm({ ...form, prefGender: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAE5] text-sm"
              >
                <option>Fərq etmir</option>
                <option>Kişi tələbə</option>
                <option>Xanım tələbə</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Siqaret münasibəti</label>
              <select
                value={form.prefSmoking}
                onChange={(e) => setForm({ ...form, prefSmoking: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAE5] text-sm"
              >
                <option>Siqaret çəkmirəm</option>
                <option>Fərq etmir</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Köçmə tarixi</label>
              <input
                type="date"
                value={form.prefMoveInDate}
                onChange={(e) => setForm({ ...form, prefMoveInDate: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAE5] text-sm"
              />
            </div>
          </div>
        )}

        {step === 6 && (
          <div className="space-y-4">
            <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-[#E5EAE5] rounded-2xl cursor-pointer hover:border-[#174C3C] bg-[#FAFCFA]">
              <Camera className="w-8 h-8 text-[#174C3C] mb-2" />
              <span className="text-sm font-semibold text-[#202722]">Mənzil şəkillərini yüklə</span>
              <span className="text-xs text-[#737D76] mt-0.5">PNG, JPG (maksimum 4MB)</span>
              <input type="file" accept="image/*" multiple onChange={handlePhotoUpload} className="hidden" />
            </label>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {form.photos.map((src, idx) => (
                <div key={idx} className="relative rounded-xl overflow-hidden border border-[#E5EAE5] group">
                  <img src={src} alt="" className="w-full h-32 object-cover" />
                  <div className="p-2 bg-white flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, coverIndex: idx })}
                      className={`font-semibold ${
                        form.coverIndex === idx ? 'text-[#174C3C]' : 'text-[#737D76]'
                      }`}
                    >
                      {form.coverIndex === idx ? '★ Əsas şəkil' : 'Əsas et'}
                    </button>
                    {form.photos.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            photos: form.photos.filter((_, i) => i !== idx),
                            coverIndex: 0
                          })
                        }
                        className="text-red-600"
                      >
                        Sil
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 7 && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Elan başlığı</label>
              <input
                type="text"
                placeholder="Məs: Elmlər m/s yaxınlığında 3 otaqlı mənzildə 1 otaq"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAE5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Ətraflı təsvir</label>
              <textarea
                rows={4}
                placeholder="Mənzilin vəziyyəti, nəqliyyata yaxınlığı və ev yoldaşı qaydaları barədə yazın..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAE5] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-amber-900 mb-1">
                Ev və məkanla bağlı çatışmazlıqlar / dürüst qeydlər (varsa)
              </label>
              <textarea
                rows={2}
                placeholder="Məs: 5-ci mərtəbədir lift yoxdur, və ya mətbəx kiçikdir..."
                value={form.issuesAndNotes}
                onChange={(e) => setForm({ ...form, issuesAndNotes: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-amber-200 bg-amber-50/40 text-sm"
              />
            </div>
          </div>
        )}

        {step === 8 && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-[#FAFCFA] border border-[#E5EAE5] space-y-2">
              <span className="text-xs font-bold text-[#174C3C]">Elan önizləməsi</span>
              <h3 className="text-lg font-bold">{form.title}</h3>
              <p className="text-sm text-[#737D76]">
                {form.city}, {form.district} • {form.nearbyUniversity}
              </p>
              <p className="text-base font-extrabold text-[#174C3C]">
                1 nəfər üçün: {formatAZN(form.rentPerPerson)} / ay (Ümumi: {formatAZN(form.totalRent)})
              </p>
              <p className="text-xs text-[#737D76]">
                Kommunal: İşıq {form.electricity}₼, Qaz {form.gas}₼, Su {form.water}₼, İnternet {form.internet}₼
              </p>
              <p className="text-sm text-[#202722] pt-2">{form.description}</p>
              {form.issuesAndNotes && (
                <p className="text-xs text-amber-900 bg-amber-50 p-2.5 rounded-xl border border-amber-200">
                  <strong>Qeyd:</strong> {form.issuesAndNotes}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="pt-4 border-t border-[#E5EAE5] flex flex-wrap items-center justify-between gap-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="px-4 py-2.5 rounded-xl border border-[#E5EAE5] text-sm font-semibold"
            >
              Geri
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="px-4 py-2.5 rounded-xl border border-[#E5EAE5] text-sm font-semibold"
            >
              Ləğv et
            </button>
          )}

          {step < 8 ? (
            <button
              type="button"
              onClick={nextStep}
              className="px-6 py-2.5 rounded-xl bg-[#174C3C] text-white text-sm font-semibold hover:bg-[#123c2f]"
            >
              Növbəti addım
            </button>
          ) : (
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => handleFinalSubmit('draft')}
                className="px-4 py-2.5 rounded-xl border border-[#E5EAE5] text-sm font-semibold"
              >
                Qaralama saxla
              </button>
              <button
                type="button"
                onClick={() => handleFinalSubmit('pending')}
                className="px-6 py-2.5 rounded-xl bg-[#174C3C] text-white text-sm font-semibold hover:bg-[#123c2f]"
              >
                Təsdiqə göndər
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 13. MESSAGING SYSTEM
// ============================================================================
function MessagingPage({
  currentUser,
  users,
  listings,
  conversations,
  initialConversationId,
  blockedUsers,
  onSendMessage,
  onMarkRead,
  onBlockUser,
  onReportMessage
}) {
  const myConvs = useMemo(
    () =>
      conversations
        .filter((c) => c.participants.includes(currentUser.id))
        .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)),
    [conversations, currentUser]
  );

  const [selectedId, setSelectedId] = useState(initialConversationId || myConvs[0]?.id || null);
  const [text, setText] = useState('');

  useEffect(() => {
    if (initialConversationId) setSelectedId(initialConversationId);
  }, [initialConversationId]);

  const activeConv = myConvs.find((c) => c.id === selectedId) || myConvs[0] || null;
  const otherUserId = activeConv?.participants.find((id) => id !== currentUser.id);
  const otherUser = users.find((u) => u.id === otherUserId);
  const isBlocked = otherUserId && blockedUsers.includes(otherUserId);

  useEffect(() => {
    if (!activeConv) return;
    const hasUnread = (activeConv.messages || []).some(
      (m) => m.senderId !== currentUser.id && !(m.readBy || []).includes(currentUser.id)
    );
    if (hasUnread) {
      onMarkRead(activeConv.id);
    }
  }, [activeConv, currentUser.id, onMarkRead]);

  const handleSend = (e) => {
    e.preventDefault();
    const clean = text.trim();
    if (!clean || !activeConv || isBlocked) return;
    if (clean.length > 1000) return;
    onSendMessage(activeConv.id, clean);
    setText('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-extrabold text-[#202722] mb-5">Mesajlar</h1>

      <div className="bg-white rounded-[18px] border border-[#E5EAE5] overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[540px]">
        {/* Left Conversation List */}
        <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-[#E5EAE5] flex flex-col">
          <div className="p-4 border-b border-[#E5EAE5] bg-[#FAFCFA]">
            <span className="text-xs font-bold uppercase tracking-wider text-[#737D76]">
              Aktiv yazışmalar ({myConvs.length})
            </span>
          </div>

          {myConvs.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#737D76]">
              Hələ heç bir mesajınız yoxdur. Ev elanlarından və ya ev yoldaşları bölməsindən söhbət başladın.
            </div>
          ) : (
            <div className="divide-y divide-[#E5EAE5] overflow-y-auto">
              {myConvs.map((c) => {
                const peerId = c.participants.find((id) => id !== currentUser.id);
                const peer = users.find((u) => u.id === peerId);
                const lastMsg = c.messages[c.messages.length - 1];
                const unread = c.messages.filter(
                  (m) => m.senderId !== currentUser.id && !(m.readBy || []).includes(currentUser.id)
                ).length;

                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedId(c.id)}
                    className={`w-full p-4 text-left flex items-center gap-3 hover:bg-[#FAFCFA] transition-colors ${
                      activeConv?.id === c.id ? 'bg-[#DDF2E8]/40' : ''
                    }`}
                  >
                    <img
                      src={peer?.avatar}
                      alt={peer?.firstName}
                      className="w-11 h-11 rounded-full object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-[#202722] truncate">
                          {peer ? `${peer.firstName} ${peer.lastName}` : 'İstifadəçi'}
                        </span>
                        {unread > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-[#174C3C] text-white text-[10px] font-bold">
                            {unread}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#737D76] truncate mt-0.5">
                        {lastMsg ? lastMsg.text : 'Söhbət başladıldı'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Message Thread */}
        <div className="md:col-span-8 flex flex-col justify-between bg-[#FAFCFA]/50">
          {activeConv && otherUser ? (
            <>
              <div className="p-4 bg-white border-b border-[#E5EAE5] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={otherUser.avatar}
                    alt={otherUser.firstName}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div>
                    <h2 className="font-bold text-sm text-[#202722]">
                      {otherUser.firstName} {otherUser.lastName}
                    </h2>
                    <p className="text-xs text-[#737D76]">{otherUser.university}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onBlockUser(otherUser.id)}
                    className="px-3 py-1.5 rounded-xl border border-[#E5EAE5] text-xs font-semibold text-[#737D76] hover:text-red-600 inline-flex items-center gap-1"
                  >
                    <Ban className="w-3.5 h-3.5" />
                    {isBlocked ? 'Bloku aç' : 'Blokla'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onReportMessage(otherUser.id, 'Yazışma üzrə şikayət')}
                    className="p-2 rounded-xl border border-[#E5EAE5] text-[#737D76] hover:text-red-600"
                    title="Şikayət et"
                  >
                    <Flag className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex-1 p-5 space-y-3 overflow-y-auto max-h-[380px]">
                {activeConv.propertyId && (
                  <div className="p-2.5 rounded-xl bg-[#DDF2E8]/60 text-xs text-[#174C3C] font-medium text-center">
                    Mövzu: {listings.find((l) => l.id === activeConv.propertyId)?.title || 'Ev elanı'}
                  </div>
                )}

                {activeConv.messages.map((m) => {
                  const mine = m.senderId === currentUser.id;
                  return (
                    <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[78%] px-4 py-2.5 rounded-2xl text-sm ${
                          mine
                            ? 'bg-[#174C3C] text-white rounded-br-xs'
                            : 'bg-white border border-[#E5EAE5] text-[#202722] rounded-bl-xs'
                        }`}
                      >
                        <p>{m.text}</p>
                        <span
                          className={`block text-[10px] mt-1 ${
                            mine ? 'text-[#DDF2E8]' : 'text-[#737D76]'
                          }`}
                        >
                          {new Date(m.createdAt).toLocaleTimeString('az-AZ', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {isBlocked ? (
                <div className="p-4 bg-red-50 text-red-800 text-xs text-center font-medium">
                  Bu istifadəçi bloklanıb. Mesaj göndərmək üçün bloku açın.
                </div>
              ) : (
                <form onSubmit={handleSend} className="p-3.5 bg-white border-t border-[#E5EAE5] flex gap-2">
                  <input
                    type="text"
                    maxLength={1000}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Mesajınızı yazın..."
                    className="flex-1 px-4 py-2.5 rounded-xl bg-[#FAFCFA] border border-[#E5EAE5] text-sm focus:outline-none focus:border-[#174C3C]"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#174C3C] text-white text-sm font-semibold hover:bg-[#123c2f] inline-flex items-center gap-1.5"
                  >
                    <Send className="w-4 h-4" />
                    Göndər
                  </button>
                </form>
              )}
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center p-8 text-sm text-[#737D76]">
              Söhbət seçin və ya yeni mesaj başladın.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 14. MY PROFILE & EDIT PROFILE (INCLUDING APARTMENT DETAILS & HONEST NOTES)
// ============================================================================
function MyProfilePage({ currentUser, myListings, onUpdateListingStatus, onDeleteListing, onNavigate }) {
  const apt = currentUser.hasApartment ? currentUser.apartmentDetails : null;
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="bg-white rounded-[20px] border border-[#E5EAE5] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <img
            src={currentUser.avatar}
            alt={currentUser.firstName}
            className="w-20 h-20 rounded-full object-cover border-2 border-[#174C3C]"
          />
          <div>
            <h1 className="text-2xl font-extrabold text-[#202722]">
              {currentUser.firstName} {currentUser.lastName}
            </h1>
            <p className="text-sm text-[#737D76]">{currentUser.university}</p>
            <p className="text-xs text-[#174C3C] font-semibold mt-1">
              {currentUser.city}, {currentUser.district} • Büdcə: {formatAZN(currentUser.budget)}
            </p>
            {apt && (
              <span className="inline-block mt-1.5 px-2.5 py-0.5 rounded-lg bg-[#DDF2E8] text-[#174C3C] text-xs font-bold">
                Evi var: {apt.title}
              </span>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('/profil/redakte')}
          className="px-5 py-2.5 rounded-xl bg-[#174C3C] text-white text-sm font-semibold inline-flex items-center gap-2 self-start sm:self-auto"
        >
          <Edit3 className="w-4 h-4" />
          Profili redaktə et
        </button>
      </div>

      {/* My Listings Management */}
      <div className="bg-white rounded-[20px] border border-[#E5EAE5] p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#202722]">Mənim elanlarım ({myListings.length})</h2>
          <button
            type="button"
            onClick={() => onNavigate('/elan-yerlesdir')}
            className="px-4 py-2 rounded-xl bg-[#DDF2E8] text-[#174C3C] text-xs font-bold"
          >
            + Yeni elan
          </button>
        </div>

        {myListings.length === 0 ? (
          <p className="text-sm text-[#737D76] py-6 text-center">Hələ heç bir elan yerləşdirməmisiniz.</p>
        ) : (
          <div className="space-y-3">
            {myListings.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl border border-[#E5EAE5] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5">
                  <img
                    src={item.photos?.[0]}
                    alt={item.title}
                    className="w-16 h-16 rounded-xl object-cover shrink-0"
                  />
                  <div>
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-lg text-[11px] font-bold mb-1 ${
                        STATUS_LABELS[item.status]?.bg
                      }`}
                    >
                      {STATUS_LABELS[item.status]?.label}
                    </span>
                    <h3 className="font-bold text-sm text-[#202722]">{item.title}</h3>
                    <p className="text-xs text-[#737D76]">
                      {formatAZN(item.rentPerPerson)} / nəfər • {item.district}
                    </p>
                    {item.rejectionReason && (
                      <p className="text-xs text-red-600 mt-1">Rədd səbəbi: {item.rejectionReason}</p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('/evler/:id', { id: item.id })}
                    className="px-3 py-1.5 rounded-xl border border-[#E5EAE5] text-xs font-semibold"
                  >
                    Bax
                  </button>
                  {item.status === 'draft' && (
                    <button
                      type="button"
                      onClick={() => onUpdateListingStatus(item.id, 'pending')}
                      className="px-3 py-1.5 rounded-xl bg-[#174C3C] text-white text-xs font-semibold"
                    >
                      Təsdiqə göndər
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onDeleteListing(item.id)}
                    className="px-3 py-1.5 rounded-xl bg-red-50 text-red-600 text-xs font-semibold"
                  >
                    Sil
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function EditProfilePage({ currentUser, universities, onSaveProfile, onNavigate }) {
  const existingApt = currentUser.apartmentDetails || {};
  const existingUtil = existingApt.utilities || {};

  const [form, setForm] = useState({
    firstName: currentUser.firstName || '',
    lastName: currentUser.lastName || '',
    university: currentUser.university || universities[0],
    faculty: currentUser.faculty || '',
    major: currentUser.major || '',
    studyYear: currentUser.studyYear || '1-ci kurs',
    city: currentUser.city || 'Bakı',
    district: currentUser.district || 'Yasamal',
    budget: currentUser.budget || 250,
    moveInDate: currentUser.moveInDate || '2026-09-01',
    housingType: currentUser.housingType || 'shared_apartment',
    bio: currentUser.bio || '',
    dailySchedule: currentUser.dailySchedule || '',
    roommateExpectations: currentUser.roommateExpectations || '',
    lifestyle: currentUser.lifestyle || [],
    privacy: currentUser.privacy || { showStudyYear: true, showFaculty: true, showBudget: true },
    hasApartment: Boolean(currentUser.hasApartment),
    aptTitle: existingApt.title || '',
    aptFloorInfo: existingApt.floorInfo || '',
    aptRoomCount: existingApt.roomCount || 2,
    aptCurrentOccupants: existingApt.currentOccupants || 1,
    aptAvailableSpots: existingApt.availableSpots || 1,
    aptTotalRent: existingApt.totalRent || 500,
    aptRentPerPerson: existingApt.rentPerPerson || 250,
    aptDeposit: existingApt.deposit || 0,
    aptElectricity: existingUtil.electricity ?? 15,
    aptGas: existingUtil.gas ?? 10,
    aptWater: existingUtil.water ?? 6,
    aptInternet: existingUtil.internet ?? 12,
    aptRoomDescription: existingApt.roomDescription || '',
    aptIssuesText: (existingApt.issuesAndNotes || []).join('\n'),
    aptPhotos: existingApt.photos || [
      DEMO_HOME
    ]
  });

  const toggleLifestyle = (opt) => {
    setForm((prev) => ({
      ...prev,
      lifestyle: prev.lifestyle.includes(opt)
        ? prev.lifestyle.filter((x) => x !== opt)
        : [...prev.lifestyle, opt]
    }));
  };

  const handleAptPhotoAdd = (e) => {
    const files = Array.from(e.target.files || []);
    files.forEach((file) => {
      if (!file.type.startsWith('image/') || file.size > 4 * 1024 * 1024) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setForm((prev) => ({ ...prev, aptPhotos: [...prev.aptPhotos, reader.result] }));
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      firstName: form.firstName,
      lastName: form.lastName,
      university: form.university,
      faculty: form.faculty,
      major: form.major,
      studyYear: form.studyYear,
      city: form.city,
      district: form.district,
      budget: Number(form.budget),
      moveInDate: form.moveInDate,
      housingType: form.housingType,
      bio: form.bio,
      dailySchedule: form.dailySchedule,
      roommateExpectations: form.roommateExpectations,
      lifestyle: form.lifestyle,
      privacy: form.privacy,
      hasApartment: form.hasApartment
    };

    if (form.hasApartment) {
      payload.apartmentDetails = {
        title: form.aptTitle || `${form.district} rayonunda paylaşılan tələbə mənzili`,
        district: form.district,
        floorInfo: form.aptFloorInfo || 'Mərtəbə məlumatı qeyd edilməyib',
        roomCount: Number(form.aptRoomCount),
        currentOccupants: Number(form.aptCurrentOccupants),
        availableSpots: Number(form.aptAvailableSpots),
        totalRent: Number(form.aptTotalRent),
        rentPerPerson: Number(form.aptRentPerPerson),
        deposit: Number(form.aptDeposit),
        utilities: {
          electricity: Number(form.aptElectricity),
          gas: Number(form.aptGas),
          water: Number(form.aptWater),
          internet: Number(form.aptInternet)
        },
        roomDescription: form.aptRoomDescription,
        issuesAndNotes: form.aptIssuesText
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
        photos: form.aptPhotos
      };
    } else {
      payload.apartmentDetails = null;
    }

    onSaveProfile(payload);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-extrabold text-[#202722] mb-6">Profil məlumatlarını yenilə</h1>
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-[18px] border border-[#E5EAE5] p-6 sm:p-8 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Ad</label>
            <input
              type="text"
              required
              value={form.firstName}
              onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAE5] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Soyad</label>
            <input
              type="text"
              required
              value={form.lastName}
              onChange={(e) => setForm({ ...form, lastName: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAE5] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Universitet</label>
            <select
              value={form.university}
              onChange={(e) => setForm({ ...form, university: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAE5] text-sm"
            >
              {universities.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Kurs</label>
            <select
              value={form.studyYear}
              onChange={(e) => setForm({ ...form, studyYear: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAE5] text-sm"
            >
              <option>1-ci kurs</option>
              <option>2-ci kurs</option>
              <option>3-cü kurs</option>
              <option>4-cü kurs</option>
              <option>Magistratura</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Rayon</label>
            <select
              value={form.district}
              onChange={(e) => setForm({ ...form, district: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAE5] text-sm"
            >
              {BAKU_DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Aylıq büdcə (₼)</label>
            <input
              type="number"
              min="50"
              value={form.budget}
              onChange={(e) => setForm({ ...form, budget: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAE5] text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Qısa təqdimat (Bio)</label>
          <textarea
            rows={2}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAE5] text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Gündəlik dərs və iş qrafikin</label>
            <textarea
              rows={2}
              placeholder="Məs: Səhər 09:00-14:00 dərsdə oluram..."
              value={form.dailySchedule}
              onChange={(e) => setForm({ ...form, dailySchedule: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAE5] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Necə otaq yoldaşı axtarırsan?</label>
            <textarea
              rows={2}
              placeholder="Məs: Təmizliyə önəm verən, sakit..."
              value={form.roommateExpectations}
              onChange={(e) => setForm({ ...form, roommateExpectations: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAE5] text-sm"
            />
          </div>
        </div>

        {/* Toggle: Do you already have an apartment? */}
        <div className="p-4 rounded-2xl bg-[#FAFCFA] border border-[#E5EAE5] space-y-4">
          <label className="flex items-center gap-2.5 text-sm font-bold text-[#174C3C] cursor-pointer">
            <input
              type="checkbox"
              checked={form.hasApartment}
              onChange={(e) => setForm({ ...form, hasApartment: e.target.checked })}
              className="rounded border-[#E5EAE5] text-[#174C3C] w-4 h-4"
            />
            Hazırda kirayə qaldığım ev var və boş otaq üçün otaq yoldaşı axtarıram
          </label>

          {form.hasApartment && (
            <div className="space-y-4 pt-2 border-t border-[#E5EAE5]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold mb-1">Ev başlığı (məs: Elmlər m/s yaxınlığı 3 otaqlı)</label>
                  <input
                    type="text"
                    value={form.aptTitle}
                    onChange={(e) => setForm({ ...form, aptTitle: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E5EAE5] text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Mərtəbə və bina məlumatı</label>
                  <input
                    type="text"
                    placeholder="Məs: 9 mərtəbəli binanın 5-ci mərtəbəsi (Lift var)"
                    value={form.aptFloorInfo}
                    onChange={(e) => setForm({ ...form, aptFloorInfo: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E5EAE5] text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">1 nəfərə düşən aylıq kirayə (₼)</label>
                  <input
                    type="number"
                    value={form.aptRentPerPerson}
                    onChange={(e) => setForm({ ...form, aptRentPerPerson: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E5EAE5] text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Ümumi ev kirayəsi (₼)</label>
                  <input
                    type="number"
                    value={form.aptTotalRent}
                    onChange={(e) => setForm({ ...form, aptTotalRent: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E5EAE5] text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Depozit (₼)</label>
                  <input
                    type="number"
                    value={form.aptDeposit}
                    onChange={(e) => setForm({ ...form, aptDeposit: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E5EAE5] text-sm bg-white"
                  />
                </div>
              </div>

              {/* Utilities breakdown inputs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold mb-1">⚡ İşıq (₼/ay)</label>
                  <input
                    type="number"
                    value={form.aptElectricity}
                    onChange={(e) => setForm({ ...form, aptElectricity: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E5EAE5] text-xs bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold mb-1">🔥 Qaz (₼/ay)</label>
                  <input
                    type="number"
                    value={form.aptGas}
                    onChange={(e) => setForm({ ...form, aptGas: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E5EAE5] text-xs bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold mb-1">💧 Su (₼/ay)</label>
                  <input
                    type="number"
                    value={form.aptWater}
                    onChange={(e) => setForm({ ...form, aptWater: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E5EAE5] text-xs bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold mb-1">🌐 İnternet (₼/ay)</label>
                  <input
                    type="number"
                    value={form.aptInternet}
                    onChange={(e) => setForm({ ...form, aptInternet: Number(e.target.value) })}
                    className="w-full px-3 py-2 rounded-xl border border-[#E5EAE5] text-xs bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Boş otağın və evin təsviri</label>
                <textarea
                  rows={2}
                  value={form.aptRoomDescription}
                  onChange={(e) => setForm({ ...form, aptRoomDescription: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-[#E5EAE5] text-sm bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-amber-900 mb-1">
                  Ev və məkanla bağlı çatışmazlıqlar / dürüst qeydlər (hər qeydi yeni sətirdən yazın)
                </label>
                <textarea
                  rows={3}
                  placeholder="Məs: 5-ci mərtəbədir lift yoxdur&#10;Mətbəx nisbətən kiçikdir"
                  value={form.aptIssuesText}
                  onChange={(e) => setForm({ ...form, aptIssuesText: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-amber-200 bg-amber-50/40 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">Evin şəkilləri</label>
                <div className="flex flex-wrap gap-2.5 items-center">
                  {form.aptPhotos.map((src, idx) => (
                    <div key={idx} className="relative w-20 h-16 rounded-xl overflow-hidden border border-[#E5EAE5]">
                      <img src={src} alt="" className="w-full h-full object-cover" />
                      {form.aptPhotos.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setForm({ ...form, aptPhotos: form.aptPhotos.filter((_, i) => i !== idx) })
                          }
                          className="absolute top-0.5 right-0.5 bg-red-600 text-white rounded-full w-4 h-4 text-[10px] flex items-center justify-center"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                  <label className="w-20 h-16 rounded-xl border-2 border-dashed border-[#E5EAE5] hover:border-[#174C3C] flex flex-col items-center justify-center cursor-pointer text-[10px] text-[#737D76] bg-white">
                    <Camera className="w-4 h-4 text-[#174C3C] mb-0.5" />
                    Əlavə et
                    <input type="file" accept="image/*" multiple onChange={handleAptPhotoAdd} className="hidden" />
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold mb-2">Həyat tərzi seçimləri</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {LIFESTYLE_OPTIONS.map((opt) => {
              const active = form.lifestyle.includes(opt);
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => toggleLifestyle(opt)}
                  className={`px-3.5 py-2.5 rounded-xl border text-xs font-medium text-left flex items-center gap-2 ${
                    active
                      ? 'border-[#174C3C] bg-[#DDF2E8]/60 text-[#174C3C] font-semibold'
                      : 'border-[#E5EAE5] text-[#202722]'
                  }`}
                >
                  <Check className={`w-3.5 h-3.5 ${active ? 'opacity-100' : 'opacity-20'}`} />
                  {opt}
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#FAFCFA] border border-[#E5EAE5] space-y-2">
          <p className="text-xs font-bold text-[#202722]">Məxfilik tənzimləmələri</p>
          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={form.privacy.showStudyYear}
              onChange={(e) =>
                setForm({ ...form, privacy: { ...form.privacy, showStudyYear: e.target.checked } })
              }
            />
            Kurs məlumatını ictimai profildə göstər
          </label>
          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={form.privacy.showBudget}
              onChange={(e) =>
                setForm({ ...form, privacy: { ...form.privacy, showBudget: e.target.checked } })
              }
            />
            Aylıq büdcəni digər tələbələrə göstər
          </label>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => onNavigate('/profil')}
            className="px-5 py-2.5 rounded-xl border border-[#E5EAE5] text-sm font-semibold"
          >
            Ləğv et
          </button>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-[#174C3C] text-white text-sm font-semibold"
          >
            Yadda saxla
          </button>
        </div>
      </form>
    </div>
  );
}

// ============================================================================
// 15. FAVORITES & NOTIFICATIONS PAGES
// ============================================================================
function FavoritesPage({
  savedListings,
  savedUsers,
  currentUser,
  onToggleFavListing,
  onToggleFavUser,
  onNavigate
}) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      <div>
        <h1 className="text-2xl font-extrabold text-[#202722]">Seçilmişlər</h1>
        <p className="text-sm text-[#737D76] mt-1">
          Yadda saxladığınız ev elanları və potensial ev yoldaşları
        </p>
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#202722]">Seçilmiş ev elanları ({savedListings.length})</h2>
        {savedListings.length === 0 ? (
          <p className="text-sm text-[#737D76] bg-white p-6 rounded-2xl border border-[#E5EAE5]">
            Hələ heç bir ev elanı yadda saxlamamısınız.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {savedListings.map((item) => (
              <PropertyCard
                key={item.id}
                listing={item}
                isSaved={true}
                onToggleSave={() => onToggleFavListing(item.id)}
                onOpen={() => onNavigate('/evler/:id', { id: item.id })}
              />
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#202722]">Seçilmiş tələbələr ({savedUsers.length})</h2>
        {savedUsers.length === 0 ? (
          <p className="text-sm text-[#737D76] bg-white p-6 rounded-2xl border border-[#E5EAE5]">
            Hələ heç bir tələbə profili yadda saxlamamısınız.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {savedUsers.map((st) => (
              <StudentProfileCard
                key={st.id}
                student={st}
                compatibility={calculateCompatibility(currentUser, st)}
                isSaved={true}
                onToggleSave={() => onToggleFavUser(st.id)}
                onOpen={() => onNavigate('/istifadeci/:id', { id: st.id })}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function NotificationsPage({ notifications, onMarkAllRead, onClickNotification }) {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-[#202722]">Bildirişlər</h1>
        {notifications.length > 0 && (
          <button
            type="button"
            onClick={onMarkAllRead}
            className="text-xs font-semibold text-[#174C3C] hover:underline"
          >
            Hamısını oxunmuş et
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#E5EAE5] p-10 text-center text-sm text-[#737D76]">
          Yeni bildirişiniz yoxdur.
        </div>
      ) : (
        <div className="space-y-2.5">
          {notifications.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => onClickNotification(n)}
              className={`w-full text-left p-4 rounded-2xl border transition-colors flex items-start justify-between gap-4 ${
                n.read
                  ? 'bg-white border-[#E5EAE5]'
                  : 'bg-[#DDF2E8]/45 border-[#174C3C]/30'
              }`}
            >
              <div>
                <p className="text-sm font-bold text-[#202722]">{n.title}</p>
                <p className="text-xs text-[#737D76] mt-0.5">{n.description}</p>
              </div>
              <span className="text-[11px] text-[#737D76] shrink-0">{formatDateAZ(n.createdAt)}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 16. AUTHENTICATION PAGES (LOGIN, REGISTER, PASSWORD RESET)
// ============================================================================
function AuthPromptCard({ title, subtitle, onNavigate }) {
  return (
    <div className="max-w-md mx-auto my-16 px-4">
      <div className="bg-white rounded-[20px] border border-[#E5EAE5] p-8 text-center space-y-4 shadow-xs">
        <div className="w-12 h-12 rounded-2xl bg-[#DDF2E8] text-[#174C3C] flex items-center justify-center mx-auto">
          <LogIn className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-[#202722]">{title}</h2>
        <p className="text-sm text-[#737D76]">{subtitle}</p>
        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={() => onNavigate('/giris')}
            className="flex-1 py-2.5 rounded-xl bg-[#174C3C] text-white text-sm font-semibold"
          >
            Daxil ol
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/qeydiyyat')}
            className="flex-1 py-2.5 rounded-xl border border-[#E5EAE5] text-sm font-semibold"
          >
            Qeydiyyat
          </button>
        </div>
      </div>
    </div>
  );
}

function LoginPage({ onLogin }) {
  return (
    <div className="max-w-md mx-auto my-12 px-4">
      <div className="bg-white rounded-[20px] border border-[#E5EAE5] p-6 space-y-4">
        <h1 className="text-2xl font-extrabold text-[#202722]">Nümayiş hesabı seçin</h1>
        <p className="text-sm text-[#737D76]">Bu prototipdə real autentifikasiya yoxdur. Yalnız uydurma hesab rolları ilə yerli demo.</p>
        <button type="button" onClick={() => onLogin('demo-student-a')} className="w-full py-3 rounded-xl bg-[#174C3C] text-white text-sm font-semibold">Demo tələbə</button>
        <button type="button" onClick={() => onLogin('demo-moderator')} className="w-full py-3 rounded-xl bg-amber-50 text-amber-900 border border-amber-200 text-sm font-semibold">Demo moderator</button>
      </div>
    </div>
  );
}

function RegisterPage({ onNavigate }) {
  return (
    <div className="max-w-md mx-auto my-12 px-4 space-y-4">
      <h1 className="text-xl font-bold">Qeydiyyat — prototip</h1>
      <p>Server və məxfilik nəzarətləri hazırlanmadığı üçün real qeydiyyat deaktivdir. Şəxsi məlumat daxil etməyin.</p>
      <button type="button" className="px-4 py-2 rounded-xl bg-[#174C3C] text-white" onClick={() => onNavigate('/giris')}>Demo hesabları</button>
    </div>
  );
}

function ForgotPasswordPage({ onNavigate }) {
  return (
    <div className="max-w-md mx-auto my-12 px-4 space-y-4">
      <h1 className="text-xl font-bold">Şifrə bərpası — prototip</h1>
      <p>Bu lokal nümayişdə şifrə və elektron poçt xidməti yoxdur.</p>
      <button type="button" className="px-4 py-2 rounded-xl bg-[#174C3C] text-white" onClick={() => onNavigate('/giris')}>Demo hesabları</button>
    </div>
  );
}

// ============================================================================
// 17. ADMINISTRATOR MODERATION DASHBOARD
// ============================================================================
function AdminDashboardPage({
  users,
  listings,
  reports,
  universities,
  auditLogs,
  onApproveListing,
  onRejectListing,
  onToggleUserSuspend,
  onResolveReport,
  onAddUniversity
}) {
  const [tab, setTab] = useState('overview');
  const [newUni, setNewUni] = useState('');
  const [rejectReasonMap, setRejectReasonMap] = useState({});

  const pendingListings = listings.filter((l) => l.status === 'pending');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
            İdarəetmə və Moderasiya
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#202722]">
            RentMate Admin Paneli
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'overview', label: 'İcmal' },
            { id: 'listings', label: `Elanlar (${pendingListings.length} gözləyən)` },
            { id: 'users', label: 'İstifadəçilər' },
            { id: 'reports', label: `Şikayətlər (${reports.filter((r) => r.status === 'open').length})` },
            { id: 'settings', label: 'Kataloq & Audit' }
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                tab === t.id
                  ? 'bg-[#174C3C] text-white'
                  : 'bg-white border border-[#E5EAE5] text-[#202722]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'overview' && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-[#E5EAE5]">
            <p className="text-xs text-[#737D76]">Ümumi istifadəçilər</p>
            <p className="text-2xl font-extrabold text-[#202722] mt-1">{users.length}</p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-[#E5EAE5]">
            <p className="text-xs text-[#737D76]">Aktiv elanlar</p>
            <p className="text-2xl font-extrabold text-[#174C3C] mt-1">
              {listings.filter((l) => l.status === 'published').length}
            </p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-[#E5EAE5]">
            <p className="text-xs text-[#737D76]">Təsdiq gözləyən</p>
            <p className="text-2xl font-extrabold text-amber-600 mt-1">{pendingListings.length}</p>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-[#E5EAE5]">
            <p className="text-xs text-[#737D76]">Açıq şikayətlər</p>
            <p className="text-2xl font-extrabold text-red-600 mt-1">
              {reports.filter((r) => r.status === 'open').length}
            </p>
          </div>
        </div>
      )}

      {tab === 'listings' && (
        <div className="bg-white rounded-2xl border border-[#E5EAE5] p-6 space-y-4">
          <h2 className="text-lg font-bold">Elan moderasiyası</h2>
          {listings.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-2xl border border-[#E5EAE5] flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <span className={`inline-block px-2.5 py-0.5 rounded-lg text-[11px] font-bold ${STATUS_LABELS[item.status]?.bg}`}>
                  {STATUS_LABELS[item.status]?.label}
                </span>
                <h3 className="font-bold text-sm">{item.title}</h3>
                <p className="text-xs text-[#737D76]">
                  {item.city}, {item.district} • {formatAZN(item.rentPerPerson)} / nəfər
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {item.status !== 'published' && (
                  <button
                    type="button"
                    onClick={() => onApproveListing(item.id)}
                    className="px-3.5 py-2 rounded-xl bg-[#174C3C] text-white text-xs font-semibold"
                  >
                    Təsdiqlə
                  </button>
                )}
                <input
                  type="text"
                  placeholder="Rədd səbəbi..."
                  value={rejectReasonMap[item.id] || ''}
                  onChange={(e) =>
                    setRejectReasonMap({ ...rejectReasonMap, [item.id]: e.target.value })
                  }
                  className="px-3 py-1.5 rounded-xl border border-[#E5EAE5] text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    onRejectListing(item.id, rejectReasonMap[item.id] || 'Məlumatlar natamamdır')
                  }
                  className="px-3.5 py-2 rounded-xl bg-red-50 text-red-700 text-xs font-semibold"
                >
                  Rədd et
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'users' && (
        <div className="bg-white rounded-2xl border border-[#E5EAE5] p-6 space-y-3">
          <h2 className="text-lg font-bold mb-2">İstifadəçi idarəetməsi</h2>
          {users.map((u) => (
            <div
              key={u.id}
              className="p-3.5 rounded-xl border border-[#E5EAE5] flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <p className="font-bold text-sm">
                  {u.firstName} {u.lastName} ({u.role})
                </p>
                <p className="text-xs text-[#737D76]">
                  {u.email} • {u.university}
                </p>
              </div>
              {u.role !== 'admin' && (
                <button
                  type="button"
                  onClick={() => onToggleUserSuspend(u.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold ${
                    u.status === 'suspended'
                      ? 'bg-[#DDF2E8] text-[#174C3C]'
                      : 'bg-red-50 text-red-600'
                  }`}
                >
                  {u.status === 'suspended' ? 'Aktivləşdir' : 'Hesabı dondur'}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'reports' && (
        <div className="bg-white rounded-2xl border border-[#E5EAE5] p-6 space-y-3">
          <h2 className="text-lg font-bold">Şikayətlər və bildirişlər</h2>
          {reports.map((r) => (
            <div
              key={r.id}
              className="p-4 rounded-xl border border-[#E5EAE5] flex items-center justify-between gap-4"
            >
              <div>
                <span className="text-xs font-bold text-red-600">{r.reason}</span>
                <p className="text-xs text-[#202722] mt-0.5">{r.details}</p>
                <p className="text-[11px] text-[#737D76] mt-1">Hədəf ID: {r.targetId}</p>
              </div>
              {r.status === 'open' ? (
                <button
                  type="button"
                  onClick={() => onResolveReport(r.id)}
                  className="px-3.5 py-2 rounded-xl bg-[#174C3C] text-white text-xs font-semibold"
                >
                  Həll edildi
                </button>
              ) : (
                <span className="text-xs font-semibold text-[#737D76]">Bağlanıb</span>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-[#E5EAE5] p-6 space-y-4">
            <h2 className="text-lg font-bold">Universitet kataloqu</h2>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Yeni universitet adı..."
                value={newUni}
                onChange={(e) => setNewUni(e.target.value)}
                className="flex-1 px-3.5 py-2 rounded-xl border border-[#E5EAE5] text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  onAddUniversity(newUni);
                  setNewUni('');
                }}
                className="px-4 py-2 rounded-xl bg-[#174C3C] text-white text-xs font-semibold"
              >
                Əlavə et
              </button>
            </div>
            <ul className="space-y-1.5 text-xs text-[#202722] max-h-60 overflow-y-auto">
              {universities.map((u) => (
                <li key={u} className="p-2 rounded-lg bg-[#FAFCFA]">
                  {u}
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-2xl border border-[#E5EAE5] p-6 space-y-3">
            <h2 className="text-lg font-bold">Audit jurnalı</h2>
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {auditLogs.map((log) => (
                <div key={log.id} className="p-3 rounded-xl bg-[#FAFCFA] border border-[#E5EAE5] text-xs">
                  <p className="font-bold text-[#174C3C]">{log.action}</p>
                  <p className="text-[#202722]">{log.details}</p>
                  <p className="text-[10px] text-[#737D76] mt-0.5">{formatDateAZ(log.timestamp)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 18. STATIC INFORMATION & LEGAL PAGES
// ============================================================================
function StaticInfoPage({ route, onShowToast, onNavigate }) {
  const [contactMsg, setContactMsg] = useState('');

  if (route === '/elaqe') {
    return (
      <div className="max-w-xl mx-auto px-4 py-12">
        <div className="bg-white rounded-[20px] border border-[#E5EAE5] p-8 space-y-4">
          <h1 className="text-2xl font-extrabold text-[#202722]">Bizimlə əlaqə</h1>
          <p className="text-sm text-[#737D76]">
            RentMate komandası həftə içi hər gün saat 09:00–18:00 arası tələbələrin suallarını cavablandırır.
          </p>
          <textarea
            rows={4}
            value={contactMsg}
            onChange={(e) => setContactMsg(e.target.value)}
            placeholder="Müraciətinizi yazın..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#E5EAE5] text-sm"
          />
          <button
            type="button"
            onClick={() => {
              if (!contactMsg.trim()) return;
              onShowToast('Müraciətiniz qəbul edildi. Tezliklə cavab veriləcək.');
              setContactMsg('');
            }}
            className="px-6 py-2.5 rounded-xl bg-[#174C3C] text-white text-sm font-semibold"
          >
            Mesajı göndər
          </button>
        </div>
      </div>
    );
  }

  const contentMap = {
    '/haqqimizda': {
      title: 'RentMate haqqında',
      body: 'RentMate Azərbaycan universitetlərində təhsil alan tələbələrin mənzil kirayəsi xərclərini bölüşməsi və öz həyat tərzinə uyğun etibarlı ev yoldaşı tapması üçün yaradılmış ixtisaslaşmış rəqəmsal platformadır.'
    },
    '/mexfilik': {
      title: 'Məxfilik siyasəti',
      body: 'İstifadəçilərin şəxsi məlumatları Azərbaycan Respublikasının "Fərdi məlumatlar haqqında" Qanununa uyğun olaraq qorunur. Dəqiq yaşayış ünvanları, e-poçt və telefon nömrələri icazəsiz üçüncü şəxslərə açıqlanmır.'
    },
    '/istifade-sertleri': {
      title: 'İstifadə şərtləri',
      body: 'Platformada yalnız real və tələbələr üçün uyğun yaşayış elanları paylaşıla bilər. Yanlış məlumat verən və ya tələbələri aldadan hesablar moderatorlar tərəfindən dərhal bloklanır.'
    }
  };

  const info = contentMap[route] || contentMap['/haqqimizda'];

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="bg-white rounded-[20px] border border-[#E5EAE5] p-8 space-y-4">
        <h1 className="text-2xl font-extrabold text-[#202722]">{info.title}</h1>
        <p className="text-sm text-[#202722] leading-relaxed">{info.body}</p>
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="px-5 py-2 rounded-xl bg-[#DDF2E8] text-[#174C3C] text-xs font-bold"
        >
          Ana səhifəyə qayıt
        </button>
      </div>
    </div>
  );
}