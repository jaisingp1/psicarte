// app.js (AJAX / REST Client Version for SQLite Backend)

// Global State
const state = {
    content: {},
    rooms: [],
    providers: [],
    services: [],
    bookings: [],
    vacations: [],
    activities: [],
    articles: [],
    activityEnrollments: [],
    adminAlerts: [],
    googleAccounts: [],
    popupConfig: { active: false, title: "", text: "" },
    bannerConfig: { active: false, text: "" },
    whatsappConfig: { enabled: false, number: "" },
    khipuNotifications: [],
    currentUser: (() => {
        try {
            const raw = sessionStorage.getItem("psicarte_user");
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            return parsed ? (parsed.user || parsed) : null;
        } catch {
            return null;
        }
    })()
};

// Booking Wizard State
let bookingState = {
    step: 1,
    provider: null,
    service: null,
    room: null,
    date: null,
    timeSlot: null,
    startTime: null,
    endTime: null,
    selectedSpotId: null,
    availableSpots: [],
    client: { name: "", rut: "", email: "", phone: "" }
};

// Reschedule State
let rescheduleState = {
    bookingId: null,
    booking: null,
    providerId: null,
    serviceId: null,
    serviceType: null,
    date: null,
    timeSlot: null,
    startTime: null,
    endTime: null,
    room: null,
    roomId: null,
    roomName: null,
    calendarYear: new Date().getFullYear(),
    calendarMonth: new Date().getMonth(),
    monthAvailableDays: []
};

// Search method state
let bookingSearchMethod = 'provider';

// Services Section State
let selectedServicesProviderId = null;
let servicesSearchQuery = '';
let selectedServiceType = 'all';
let servicesView = 'cards';
let servicesCarouselPage = 0;
const SERVICES_PER_PAGE = 4;
let overviewCarouselPage = 0;
const OVERVIEW_PER_PAGE = 4;

// Calendar Variables
const now = new Date();
let currentYear = now.getFullYear();
let currentMonth = now.getMonth();

// Community Calendar Variables
let activityYear = new Date().getFullYear();
let activityMonth = new Date().getMonth();
let selectedActivityDate = null;
const MONTH_NAMES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

// Admin Providers-Services Table State
let providersServicesSort = { key: 'providerName', dir: 'asc' };
let providersServicesPage = 1;
const PROVIDERS_SERVICES_PER_PAGE = 20;

// Admin Bookings Table State
let adminBookingsSort = { key: 'date', dir: 'desc' };
let adminBookingsPage = 1;
const ADMIN_BOOKINGS_PER_PAGE = 20;
