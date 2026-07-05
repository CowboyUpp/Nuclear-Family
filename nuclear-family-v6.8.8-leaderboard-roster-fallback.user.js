// ==UserScript==
// @name         Nuclear Family — MultiFaction Edition (Hyper-Drive)
// @namespace    torn.com.nuclearfamily.strict
// @version      6.8.8
// @description  Deeply isolated multi-faction alliance tournament dashboard. Built on KISS principles with dynamic tooltips, Class Handicaps, track select drop-downs, Steward race scraper, Cloudflare result ingestion, and focused automatic upload, gate diagnostics, and Control Center foundation.
// @author       cowboyup
// @match        https://www.torn.com/page.php?sid=racing*
// @match        https://www.torn.com/loader.php?sid=racing*
// @license      MIT
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_deleteValue
// @connect      nuclear-family.selbaer.workers.dev
// ==/UserScript==



;(function (window, document) {
  'use strict';



  /**********************************************************************
   * NUCLEAR FAMILY — LIBRARY EDITION INDEX
   *
   * Refactor rule:
   *     This edition reorganizes the script into library shelves only.
   *     The function bodies, UI behavior, storage keys, endpoints, and
   *     runtime behavior are intentionally preserved.
   *
   * Table of Contents:
   *     BOOK 01 — Configuration & Runtime State
   *     BOOK 02 — Theme Engine & CSS Injection
   *     BOOK 03 — General Utilities
   *     BOOK 04 — Storage Helpers
   *     BOOK 05 — Dashboard Shell & Core UI
   *     BOOK 06 — Router & Navigation
   *     BOOK 07 — Leaderboard Engine
   *     BOOK 08 — League Setup Engine
   *     BOOK 09 — Standings Engine
   *     BOOK 10 — Steward Management
   *     BOOK 11 — Race Log Scraper
   *     BOOK 12 — Data Export
   *     BOOK 13 — Torn API Sync Pipeline
   *     BOOK 14 — Help Library
   *     BOOK 15 — Entry Point
   *
   * v6.8.8 Leaderboard Roster Fallback:
   *     Keeps faction roster entries visible even when Torn personalstats
   *     requests fail or use changed stat key names.
   *
   * v6.8.7 Lifecycle Pub/Sub Cleanup:
   *     Removed unused lifecycle pub/sub helpers and the no-op
   *     NBF_RACING_PAGE_READY emit.
   *
   * v6.8.6 Coming Soon Cleanup:
   *     Removed the unreachable Series Manager placeholder renderer
   *     and its now-unused coming-soon card helper.
   *
   * v6.8.5 Orphan Registry Card Removal:
   *     Verified and removed the unused Backend Registry v1.0.3
   *     placeholder renderer.
   *
   * v6.8.4 Legacy Control Center Removal:
   *     Removed the unused legacy Control Center markup function
   *     and its obsolete open-state storage variables.
   *
   * v6.8.3 CSV Object URL Cleanup:
   *     Revokes CSV export object URLs after download click to avoid
   *     leaking one Blob URL per export.
   *
   * v6.8.2 Toolbar Auth Cleanup:
   *     Removed obsolete #nbf-btn-auth toolbar listener now that API
   *     key setup lives in Control Center / API Management.
   *
   * v6.8.1 View Standings Button Fix:
   *     Actually renders the League Setup View Standings button
   *     that was previously only bound in JavaScript.
   *
   * v6.8.0 URT Summer Wizard:
   *     Added a hardcoded KISS setup wizard for URT Summer 2026,
   *     creating the Series, qualifier rounds and tournament placeholders.
   *
   * v6.7.9 Roadmap + Database Button Polish:
   *     Replaced paragraph roadmap with compact data tables and
   *     polished Database Tools delete button status badges.
   *
   * v6.7.8 League Setup Finish:
   *     Connected League Setup changes to Standings refresh, simplified
   *     selector wording to Series/Round/Event, and added View Standings flow.
   *
   * v6.7.7 Database Tools Operational:
   *     Added backend readiness states to delete buttons and made
   *     Database Maintenance buttons perform real safe checks/refreshes.
   *
   * v6.7.6 Backend Maintenance Alignment:
   *     Database Tools now align with Worker v1.0.13 reset/archive
   *     endpoints, including uploaded race result deletion.
   *
   * v6.7.5 Help Roadmap Priority Map:
   *     Updated Help Central roadmap with architecture map,
   *     readiness progress and prioritized finish checklist.
   *
   * v6.7.4 Status + Health + Archive Fix:
   *     Fixed launcher status for admin sessions, repaired System
   *     Health actions, and marked Archive as not installed.
   *
   * v6.7.3 Delete Tools Fallback:
   *     Added local cleanup fallback for Database Tools delete actions
   *     and clearer remote endpoint failure messaging.
   *
   * v6.7.2 Sync Progress Stability:
   *     Fixed sync progress state initialization, throttled progress
   *     rendering, and kept the original API sync pipeline intact.
   *
   * v6.6.20 Any Standings View Selector:
   *     Standings dropdown now supports all submitted races,
   *     competitions, championship seasons, and individual events.
   *
   * v6.6.19 Database Tools + Health Checklist Merge:
   *     Expanded Database Tools with diagnostics, health checklist,
   *     maintenance preview, and guarded development cleanup requests.
   *
   * v6.6.18 KISS Championship + Standings Fix:
   *     Simplified Championship Engine steps and stopped Standings
   *     competition selector reload loop.
   *
   * v6.6.17 Championship Button Bind Fix:
   *     Repaired Create Series/Create Round/Event click bindings and added
   *     console confirmation when championship buttons fire.
   *
   * v6.6.16 Championship Create Fix:
   *     Hardened season/event creation payloads and button bindings
   *     with config_json compatibility and clearer errors.
   *
   * v6.6.14 Competition Create Fix:
   *     Sends template default config/config_json when creating a
   *     competition so D1 required config_json is satisfied.
   *
   * v6.6.13 Series Standings Selector:
   *     Added Standings competition dropdown with all-races fallback
   *     and selected competition persistence.
   *
   * v6.6.12 Admin Database Tools:
   *     Added safe admin-only database diagnostics, local queue
   *     snapshot, and locked repair-helper placeholders.
   *
   * v6.6.7 Stability Pass:
   *     Hardened remaining render paths, idempotent queue bindings,
   *     safer standings rendering, and tightened UI/auth coupling.
   **********************************************************************/


  /**********************************************************************
   * BOOK 01 — CONFIGURATION & RUNTIME STATE
   *
   * Purpose:
   *     Static configuration, storage keys, lists, defaults, runtime state, and CSS node setup.
   *
   * Contains:
   *     - Storage/cache keys
   *     - Cloudflare placeholders
   *     - Faction matrix
   *     - Track list
   *     - FAQ database
   *     - Runtime variables
   *     - League defaults
   *     - Steward registry state
   *     - Style node creation
   *
   * Dependencies:
   *     - Browser localStorage
   *     - document.head / documentElement
   **********************************************************************/

  // ============================================================
  // STORAGE & CACHE KEY CONFIGURATION
  // ============================================================
  var CONFIG_STORAGE_KEY   = 'nbf_v3_api_key';
  var CONFIG_THEME_KEY     = 'nbf_v3_theme';
  var CONFIG_CACHE_KEY     = 'nbf_v3_data_cache';
  var CONFIG_TIME_KEY      = 'nbf_v3_cache_time';
  var CONFIG_LEAGUE_KEY    = 'nbf_v57_league_cfg';
  var CONFIG_STEWARD_KEY   = 'nbf_v58_stewards';       // Steward registry
  var CONFIG_STOKEN_KEY    = 'nbf_v58_steward_token';  // This user's Steward token
  var CONFIG_RACE_SENT_KEY = 'nbf_v65_submitted_races'; // Local duplicate guard for race ingestion
  var CONFIG_INGEST_LOG_KEY = 'nbf_v65_last_ingestion'; // Last race ingestion result for Steward UI
  var CONFIG_ACTIVITY_LOG_KEY = 'nbf_v651_activity_log'; // Last Steward/Control Center events
  var CONFIG_GATE_STATUS_KEY  = 'nbf_v653_gate_status'; // Last automatic upload gate checklist
  var CONFIG_API_ACCORDION_KEY = 'nbf_v658c_api_accordion_open'; // Torn Account accordion state
  var CONFIG_CC_SECTION_KEY    = 'nbf_v6510_control_sections'; // Control Center accordion section states
  var CONFIG_ADMIN_SESSION_KEY = 'nbf_v6514_admin_token_session'; // Session-only admin token, never localStorage
  var CONFIG_FIRST_UPLOAD_CONFIRM_KEY = 'nbf_v6530_first_upload_confirmed';
  var CONFIG_UPLOAD_QUEUE_KEY = 'nbf_v6531_upload_queue';
  var CONFIG_UPLOAD_HISTORY_KEY = 'nbf_v6531_upload_history';
  var CONFIG_STANDINGS_COMPETITION_KEY = 'nbf_v6613_standings_competition';
  var CACHE_DURATION       = 86400000;

  // ============================================================
  // *** PLACEHOLDER — REPLACE BEFORE DEPLOYMENT ***
  // Cloudflare Worker ingestion endpoint.
  // Replace this URL with your actual Worker route once deployed.
  // ============================================================
  var CF_INGEST_ENDPOINT    = 'https://nuclear-family.selbaer.workers.dev/ingest-race';
  var CF_STANDINGS_ENDPOINT = 'https://nuclear-family.selbaer.workers.dev/standings';
  var CF_RACE_VERIFY_ENDPOINT = 'https://nuclear-family.selbaer.workers.dev/race-status';
  var CF_HEALTH_ENDPOINT    = 'https://nuclear-family.selbaer.workers.dev/health';
  var CF_ADMIN_HEALTH_ENDPOINT = 'https://nuclear-family.selbaer.workers.dev/admin/health';
  var CF_ADMIN_CONFIG_ENDPOINT = 'https://nuclear-family.selbaer.workers.dev/admin/config-check';
  var CF_ADMIN_STEWARDS_ENDPOINT = 'https://nuclear-family.selbaer.workers.dev/admin/stewards';
  var CF_AUTH_LOGIN_ENDPOINT = 'https://nuclear-family.selbaer.workers.dev/auth/login';
  var CF_COMPETITION_TEMPLATES_ENDPOINT = 'https://nuclear-family.selbaer.workers.dev/competition/templates';
  var CF_COMPETITIONS_ENDPOINT = 'https://nuclear-family.selbaer.workers.dev/competition/competitions';
  var CF_COMPETITION_PARTICIPANTS_ENDPOINT = 'https://nuclear-family.selbaer.workers.dev/competition/participants';
  var CF_COMPETITION_IMPORT_ENDPOINT = 'https://nuclear-family.selbaer.workers.dev/competition/participants/import';
  var CF_CHAMPIONSHIP_SEASONS_ENDPOINT = 'https://nuclear-family.selbaer.workers.dev/championship/seasons';
  var CF_CHAMPIONSHIP_EVENTS_ENDPOINT = 'https://nuclear-family.selbaer.workers.dev/championship/events';
  var CF_CHAMPIONSHIP_ASSIGN_ENDPOINT = 'https://nuclear-family.selbaer.workers.dev/championship/assign-race';
  var CF_CHAMPIONSHIP_STANDINGS_ENDPOINT = 'https://nuclear-family.selbaer.workers.dev/championship/standings';
  var CF_ADMIN_DEV_RESET_ENDPOINT = 'https://nuclear-family.selbaer.workers.dev/admin/dev-reset';
  var CF_ADMIN_ARCHIVE_ENDPOINT = 'https://nuclear-family.selbaer.workers.dev/admin/archive';
  var CF_CHAMPIONSHIP_UNASSIGNED_ENDPOINT = 'https://nuclear-family.selbaer.workers.dev/championship/unassigned-races';

  // ============================================================
  // ALLIANCE TARGET MATRIX
  // ============================================================
  var TARGET_FACTIONS = [
    { id: 8085,  name: 'Nuclear Blast' },
    { id: 8954,  name: 'Nuclear Armageddon' },
    { id: 16282, name: 'Nuclear Winter' },
    { id: 12094, name: 'Nuclear Fusion' },
    { id: 21028, name: 'Nuclear Clinic' },
    { id: 13851, name: 'Nuclear Therapy' },
    { id: 17133, name: 'Torn Medical' },
    { id: 366,   name: 'Evolution' },
    { id: 15222, name: 'Ionization' },
    { id: 9754,  name: 'Emergency Room' }
  ];

  // ============================================================
  // TRACK LIST MATRIX
  // ============================================================
  var AVAILABLE_TRACKS = [
    "Uptown", "Withdrawal", "Underdog", "Parkland", "Docks", "Commerce",
    "Two Islands", "Industrial", "Vector", "Mudpit", "Hammerhead",
    "Sewage", "Meltdown", "Speedway", "Stone Park", "Convict"
  ];

  // ============================================================
  // FAQ / HELP DATABASE
  // ============================================================
  var FAQ_DATABASE = [
    {
      q: "Why Does the Sync Take So Long?",
      a: "The short answer: the dashboard is fetching live data for every single driver across all 10 alliance factions — one by one. Here is what happens behind the scenes. First, the script contacts Torn\'s servers once per faction to pull the full member roster (10 requests total). Then, for every driver found, it sends an individual request to fetch their personal racing stats. With roughly 780 drivers across the alliance, that means around 790 separate requests to Torn\'s API. To avoid overloading Torn\'s servers and getting your API key flagged or rate-limited, the script deliberately waits 650 milliseconds between each driver request. At that pace, 780 drivers takes approximately 8 to 9 minutes to complete a full sync. The good news: once the sync finishes, all data is saved locally in your browser for 24 hours. Unless you manually hit the Sync button again, the dashboard loads instantly from that saved snapshot. You only pay the full wait time once per day."
    },
    {
      q: "API Access Security & Keys",
      a: "Your API key is stored completely secure inside your local browser sandbox (localStorage) and is never transmitted to external servers or logging platforms. We highly recommend utilizing a Limited Access or Public Only API key as the dashboard only requests basic public rosters and driver personalstats—never requiring Full Access permissions. Furthermore, by explicitly declaring '@grant none', the script physically strips itself of elevated privileges to guarantee complete isolation."
    },
    {
      q: "Dashboard Visibility & Scope",
      a: "To keep your game experience lightweight and running fast, this script stays completely quiet and out of the way during your daily tasks like gym training, crime, or trading. It intercepts your interface and initializes its components only when you actively visit the racing section, ensuring it runs exactly when and where you need it without causing global performance degradation."
    },
    {
      q: "Handicaps & Class Tier Logic",
      a: "Under the KISS principle, Individual Solo Races leverage automated driver stratification. Drivers are automatically partitioned into three explicit tiers: Class C Rookie (RS under 5), Class B Pro (RS 5 to 20), and Class A Master Elite (RS 20+). Handicaps are verified at post-race ledger calculations, granting low-tier drivers performance offsets when outperforming higher brackets, keeping tournament tracking completely seamless."
    },
    {
      q: "League Standings & Scoring",
      a: "The League Standings tab displays championship points calculated by the Cloudflare backend from all submitted race results. Points follow a standard hierarchy (25-18-15-12-10-8-6-4-2-1 for top 10 finishers). The standings update automatically each time a Steward submits a race log. When the backend is live, click Refresh on the Standings tab to pull the latest data."
    },
    {
      q: "Steward System & Race Ingestion",
      a: "Authorized Stewards are identified by their Torn player ID and a unique personal token stored locally. When a Steward navigates to a completed race log page (sid=racing&tab=log&raceID=XXXX), the script automatically detects the context, scrapes the results table from the DOM, and transmits the payload to the league backend via a secure POST request authenticated by their Steward token. No automation — the Steward simply views the page as normal."
    }
  ];

  // ============================================================
  // APP VARIABLE STATE
  // ============================================================
  migrateSecretFromLocalStorage(CONFIG_STORAGE_KEY);
  migrateSecretFromLocalStorage(CONFIG_STOKEN_KEY);
  var STATE_API_KEY     = secureGetValue(CONFIG_STORAGE_KEY, '') || '';
  var STATE_DARK_MODE   = localStorage.getItem(CONFIG_THEME_KEY) === 'dark';
  var RUNTIME_MEMBERS   = [];
  var RUNTIME_MAX_SKILL = 100;
  var FLAG_IS_FETCHING  = false;
  var STATE_COMPARE_A   = '';
  var STATE_COMPARE_B   = '';
  var STATE_ACTIVE_TAB  = 'leaderboard';
  var BACKEND_STATUS    = {
    state: 'unchecked',
    backend: 'Not checked yet',
    database: 'Not checked yet',
    version: '—',
    latency: null,
    lastCheck: '—',
    error: ''
  };
  var LAST_INGESTION_STATUS = loadLastIngestionStatus();
  var INGESTION_GATE_STATUS = loadGateStatus();

  // ============================================================
  // LEAGUE ENGINE CONFIG
  // ============================================================
  var LEAGUE_STATE = JSON.parse(localStorage.getItem(CONFIG_LEAGUE_KEY)) || {
    compType: 'solo',
    scopeType: 'all',
    scopeFactionId: 'all',
    teamCount: 4,
    useHandicaps: true,
    selectedTracks: ["Uptown", "Withdrawal", "Underdog", "Parkland", "Docks"],
    lapsCount: 10,
    scoringType: 'standard',
    generatedTeams: []
  };

  // ============================================================
  // STEWARD REGISTRY
  // Stored as array of { id: "tornPlayerID", name: "DisplayName", role: "event"|"liaison" }
  // ============================================================
  var STEWARD_REGISTRY = JSON.parse(localStorage.getItem(CONFIG_STEWARD_KEY)) || [];

  // This user's own Steward token (empty string = not a Steward)
  var STATE_STEWARD_TOKEN = secureGetValue(CONFIG_STOKEN_KEY, '') || '';

  var ENGINE_VERSION = '6.8.8';
  var SCRAPER_SESSION_RACES = {}; // Prevent repeated scraper boot attempts for the same race page session.
  var STATE_ADMIN_TOKEN_SESSION = sessionStorage.getItem(CONFIG_ADMIN_SESSION_KEY) || '';
  var BACKEND_STEWARD_REGISTRY = {
    state: 'locked',
    message: 'Admin mode locked.',
    stewards: [],
    lastToken: null
  };
  var BACKEND_STEWARD_EDITOR = {
    editingId: null,
    message: ''
  };
  var BACKEND_LOGIN_IDENTITY = JSON.parse(sessionStorage.getItem('nbf_v6529_login_identity') || 'null');
  var BACKEND_CHECK_IN_FLIGHT = false;
  var BACKEND_CHECK_LAST_STARTED = 0;
  var UPLOAD_QUEUE_PROCESSING = false;
  var CHAMPIONSHIP_STATE = { seasons: [], events: [], unassigned: [], standings: [], message: '', loading: false };
  var COMPETITION_SETUP_STATE = { templates: null, competitions: [], participants: [], message: '', loading: false };
  var STANDINGS_FILTER_STATE = {
    selectedCompetitionId: localStorage.getItem(CONFIG_STANDINGS_COMPETITION_KEY) || 'all',
    competitions: [],
    loadingSeries: false,
    loadedOnce: false,
    lastFetchAt: 0,
    message: ''
  };
  var LEAGUE_SETUP_DOC_CLICK_BOUND = false;
  var URT_WIZARD_STATE = {
    step: 1,
    building: false,
    message: '',
    builtSeasonId: '',
    builtEvents: [],
    progress: 0
  };

  var URT_SUMMER_2026_CONFIG = {
    name: 'URT Summer 2026',
    year: 2026,
    format: 'Fastest Time Qualifier',
    cutoff: 16,
    qualifierRule: 'Best verified time per player per track',
    qualifiers: [
      { code: 'Q1', date: '2026-07-11', track: 'Commerce', round: 1 },
      { code: 'Q2', date: '2026-07-12', track: 'Mudpit', round: 2 },
      { code: 'Q3', date: '2026-07-13', track: 'Withdrawal', round: 3 },
      { code: 'Q4', date: '2026-07-14', track: 'Convict', round: 4 }
    ],
    tournament: [
      { name: 'Group Stage Race 1', date: '2026-07-18', round: 5 },
      { name: 'Group Stage Race 2', date: '2026-07-19', round: 6 },
      { name: 'Group Stage Race 3', date: '2026-07-20', round: 7 },
      { name: 'Group Stage Race 4', date: '2026-07-21', round: 8 },
      { name: 'Group Stage Race 5', date: '2026-07-22', round: 9 },
      { name: 'Group Stage Race 6', date: '2026-07-23', round: 10 },
      { name: 'Quarter Final', date: '2026-07-24', round: 11 },
      { name: 'Semi Final', date: '2026-07-25', round: 12 },
      { name: 'Final', date: '2026-07-26', round: 13 },
      { name: 'Prize Races', date: '2026-07-26', round: 14 }
    ]
  };

  var DATABASE_TOOLS_STATE = {
    message: '',
    loading: false,
    health: null,
    config: null,
    local: null,
    lastRun: ''
  };

  // ============================================================
  // CSS INJECTION
  // ============================================================
  var cssStyleNode = document.createElement('style');
  cssStyleNode.id = 'nbf-hyper-drive-styles';
  (document.head || document.documentElement).appendChild(cssStyleNode);


  /**********************************************************************
   * BOOK 02 — THEME ENGINE & CSS INJECTION
   *
   * Purpose:
   *     Defines all dynamic CSS and theme application behavior.
   *
   * Contains:
   *     - dynamicCSSRefresh()
   *     - applyModalThemeMatrix()
   *
   * Dependencies:
   *     - Runtime State
   *     - Style node
   **********************************************************************/

  function dynamicCSSRefresh() {
    var bgHeader  = STATE_DARK_MODE ? '#1e293b' : '#ffffff';
    var textHeader = STATE_DARK_MODE ? '#94a3b8' : '#64748b';
    var bldColor  = STATE_DARK_MODE ? '#334155' : '#cbd5e1';
    var tooltipBg = STATE_DARK_MODE ? '#1f2937' : '#0f172a';
    var tooltipTxt = STATE_DARK_MODE ? '#f3f4f6' : '#ffffff';

    cssStyleNode.textContent =
      '#nbf-frame-scrollbox { overflow-y: auto !important; overflow-x: auto !important; flex: 1 !important; height: 100% !important; position: relative !important; }' +
      '#nbf-table-view { width: 100% !important; border-collapse: separate !important; border-spacing: 0 !important; font-size: 11px !important; min-width: 720px !important; }' +
      '#nbf-table-view thead th { position: sticky !important; top: 0 !important; z-index: 9999 !important; background-color: ' + bgHeader + ' !important; color: ' + textHeader + ' !important; font-weight: 600 !important; padding: 12px 4px 10px 14px !important; text-align: left !important; border-bottom: 2px solid ' + bldColor + ' !important; }' +
      '#nbf-table-view th:first-child { padding-left: 14px !important; }' +
      '#nbf-table-view th:last-child { padding-right: 14px !important; }' +
      '.nbf-row-selected { background: rgba(99, 102, 241, 0.15) !important; }' +
      '.nbf-tab-btn { padding: 6px 12px !important; border: 1px solid var(--nbf-bld) !important; background: var(--nbf-btn-base) !important; color: var(--nbf-txt) !important; font-size: 12px !important; font-weight: 600 !important; cursor: pointer !important; border-radius: 4px !important; }' +
      '.nbf-tab-btn.active { background: #6366f1 !important; color: #ffffff !important; border-color: #6366f1 !important; }' +
      '.nbf-tab-btn { pointer-events:auto !important; position:relative !important; z-index:20 !important; }' +
      '#nbf-main-nav-row { position:relative !important; z-index:25 !important; }' +

      '#nbf-title-row { min-height: 34px !important; }' +
      '#nbf-btn-close { order: -100 !important; white-space: nowrap !important; }' +
      '#nbf-field-search::-ms-reveal, #nbf-field-search::-ms-clear { display: none !important; }' +
      '#nbf-field-search:-webkit-autofill { -webkit-box-shadow: 0 0 0 1000px var(--nbf-field-bg) inset !important; -webkit-text-fill-color: var(--nbf-txt) !important; }' +


      '.nbf-tooltip-host { position: relative !important; display: inline-block !important; cursor: help !important; margin-left: 4px !important; background: var(--nbf-bdg) !important; color: var(--nbf-mut) !important; font-size: 10px !important; width: 14px !important; height: 14px !important; line-height: 14px !important; text-align: center !important; border-radius: 50% !important; font-weight: bold !important; }' +
      '.nbf-tooltip-host .nbf-tooltip-text { visibility: hidden !important; width: 220px !important; background-color: ' + tooltipBg + ' !important; color: ' + tooltipTxt + ' !important; text-align: left !important; border-radius: 6px !important; padding: 8px !important; position: absolute !important; z-index: 9999999 !important; bottom: 125% !important; left: 50% !important; margin-left: -110px !important; opacity: 0 !important; transition: opacity 0.2s !important; font-size: 11px !important; font-family: sans-serif !important; font-weight: normal !important; line-height: 1.4 !important; box-shadow: 0 4px 12px rgba(0,0,0,0.25) !important; pointer-events: none !important; white-space: normal !important; }' +
      '.nbf-tooltip-host:hover .nbf-tooltip-text { visibility: visible !important; opacity: 1 !important; }' +
      '.nbf-faq-item { border: 1px solid var(--nbf-bld) !important; border-radius: 6px !important; margin-bottom: 8px !important; background: var(--nbf-main) !important; overflow: hidden !important; }' +
      '.nbf-dropdown-menu { display: none; position: absolute; left: 0; right: 0; top: 100%; background: var(--nbf-field-bg); border: 1px solid var(--nbf-btn-border); border-radius: 6px; max-height: 180px; overflow-y: auto; z-index: 100000; box-shadow: 0 4px 12px rgba(0,0,0,0.15); padding: 6px; }' +
      '.nbf-dropdown-menu.show { display: block; }' +
      '.nbf-track-option { display: flex; align-items: center; gap: 8px; padding: 4px 6px; cursor: pointer; border-radius: 4px; font-size: 11px; }' +
      '.nbf-track-option:hover { background: rgba(99, 102, 241, 0.15); }' +
      // Scraper toast notification styles
      '#nbf-scraper-toast { position: fixed !important; bottom: 220px !important; right: 16px !important; z-index: 9999999 !important; padding: 10px 14px !important; border-radius: 6px !important; font-size: 12px !important; font-weight: 600 !important; font-family: Arial, sans-serif !important; max-width: 280px !important; box-shadow: 0 4px 16px rgba(0,0,0,0.3) !important; transition: opacity 0.4s !important; }' +
      '#nbf-scraper-toast.success { background: #14532d !important; color: #bbf7d0 !important; border: 1px solid #16a34a !important; }' +
      '#nbf-scraper-toast.error { background: #450a0a !important; color: #fca5a5 !important; border: 1px solid #dc2626 !important; }' +
      '#nbf-scraper-toast.info { background: #1e1b4b !important; color: #c7d2fe !important; border: 1px solid #6366f1 !important; }';
  }

  // ============================================================
  // STEWARD UTILITY FUNCTIONS
  // ============================================================

  function applyModalThemeMatrix(domElement) {
    if (STATE_DARK_MODE) {
      domElement.style.cssText = 'width: 95vw !important; max-width: 960px !important; height: 85vh !important; max-height: 740px !important; background: #111827 !important; color: #f3f4f6 !important; border-radius: 12px !important; box-shadow: 0 12px 36px rgba(0,0,0,0.6) !important; display: flex !important; flex-direction: column !important; font-family: Arial, sans-serif !important; font-size: 13px !important; box-sizing: border-box !important; overflow: hidden !important; --nbf-main: #111827; --nbf-alt: #1f2937; --nbf-alt2: #1e293b; --nbf-txt: #f3f4f6; --nbf-mut: #9ca3af; --nbf-bld: #374151; --nbf-btn-border: #4b5563; --nbf-bdg: #374151; --nbf-field-bg: #1f2937; --nbf-btn-base: #374151; --nbf-btn-acc: #1e40af; --nbf-btn-acc-txt: #ffffff;';
    } else {
      domElement.style.cssText = 'width: 95vw !important; max-width: 960px !important; height: 85vh !important; max-height: 740px !important; background: #fff !important; color: #111 !important; border-radius: 12px !important; box-shadow: 0 12px 36px rgba(0,0,0,0.4) !important; display: flex !important; flex-direction: column !important; font-family: Arial, sans-serif !important; font-size: 13px !important; box-sizing: border-box !important; overflow: hidden !important; --nbf-main: #ffffff; --nbf-alt: #fcfcfc; --nbf-alt2: #f8fafc; --nbf-txt: #111111; --nbf-mut: #64748b; --nbf-bld: #e5e5e5; --nbf-btn-border: #cccccc; --nbf-bdg: #e2e8f0; --nbf-field-bg: #ffffff; --nbf-btn-base: #f1f5f9; --nbf-btn-acc: #e2e8f0; --nbf-btn-acc-txt: #0f172a;';
    }
  }

  // ============================================================
  // TAB ROUTER
  // ============================================================


  /**********************************************************************
   * BOOK 03 — GENERAL UTILITIES
   *
   * Purpose:
   *     Small reusable helpers that do not own feature state.
   *
   * Contains:
   *     - createTooltip()
   *     - resolveRankBadge()
   *     - renderStatModule()
   *     - showScraperToast()
   *     - executeAsyncDelay()
   *
   * Dependencies:
   *     - Runtime State where needed
   *     - document.body for toast
   **********************************************************************/

  function createTooltip(text) {
    return '<span class="nbf-tooltip-host">?<span class="nbf-tooltip-text">' + text + '</span></span>';
  }

  // ============================================================
  // MODAL INTERFACE
  // ============================================================

  function resolveRankBadge(skillPoints) {
    if (skillPoints >= 20.0) return { title: 'Master Elite', bg: '#fef3c7', text: '#b45309' };
    if (skillPoints >= 5.0)  return { title: 'Pro',          bg: '#e0f2fe', text: '#0369a1' };
    return                          { title: 'Rookie',       bg: (STATE_DARK_MODE ? '#374151' : '#f3f4f6'), text: (STATE_DARK_MODE ? '#9ca3af' : '#4b5563') };
  }

  function renderStatModule(label, metric) {
    return '<div style="background:var(--nbf-main); border:1px solid var(--nbf-bld); border-radius:6px; padding:6px 10px; min-width:75px; flex:1;"><div style="font-size:10px; color:var(--nbf-mut); text-transform:uppercase;">' + escapeHTML(label) + '</div><div style="font-size:14px; font-weight:600; color:var(--nbf-txt); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">' + escapeHTML(formatMetric(metric)) + '</div></div>';
  }

  // ============================================================
  // LEADERBOARD DATA PIPELINE
  // ============================================================

  function showScraperToast(message, type, durationMs) {
    var existing = document.getElementById('nbf-scraper-toast');
    if (existing) existing.parentNode.removeChild(existing);

    var toast = document.createElement('div');
    toast.id = 'nbf-scraper-toast';
    toast.className = type || 'info';
    toast.textContent = message;
    document.body.appendChild(toast);

    window.setTimeout(function() {
      if (toast.parentNode) {
        toast.style.opacity = '0';
        window.setTimeout(function() {
          if (toast.parentNode) toast.parentNode.removeChild(toast);
        }, 400);
      }
    }, durationMs || 4000);
  }

  // ============================================================
  // RACE LOG SCRAPER
  // Fires only on: sid=racing & tab=log & raceID present
  // Fires only if: Steward token is set
  // ============================================================

  function executeAsyncDelay(delayPeriod, targetCallback) { window.setTimeout(targetCallback, delayPeriod); }



  var NBF_SINGLETON_EVENTS = {};

  function bindSingletonEvent(name, target, type, handler, options) {
    if (!name || !target || !type || typeof handler !== 'function') return;
    if (NBF_SINGLETON_EVENTS[name]) {
      try {
        NBF_SINGLETON_EVENTS[name].target.removeEventListener(
          NBF_SINGLETON_EVENTS[name].type,
          NBF_SINGLETON_EVENTS[name].handler,
          NBF_SINGLETON_EVENTS[name].options || false
        );
      } catch (err) {}
    }
    NBF_SINGLETON_EVENTS[name] = { target: target, type: type, handler: handler, options: options || false };
    target.addEventListener(type, handler, options || false);
  }

  function formatMetric(value) {
    if (value === null || value === undefined || value === '') return '—';
    if (typeof value === 'number' && !Number.isFinite(value)) return '—';
    return String(value);
  }

  function getStewardConfirmationIdentity() {
    if (BACKEND_LOGIN_IDENTITY && (BACKEND_LOGIN_IDENTITY.torn_id || BACKEND_LOGIN_IDENTITY.id)) {
      return String(BACKEND_LOGIN_IDENTITY.torn_id || BACKEND_LOGIN_IDENTITY.id);
    }
    try {
      var saved = sessionStorage.getItem('nbf_v6529_login_identity');
      if (saved) {
        var parsed = JSON.parse(saved);
        if (parsed && (parsed.torn_id || parsed.id)) return String(parsed.torn_id || parsed.id);
      }
    } catch (err) {}
    return 'anonymous';
  }

  function getFirstUploadConfirmKey() {
    return CONFIG_FIRST_UPLOAD_CONFIRM_KEY + '_' + getStewardConfirmationIdentity();
  }

  function secureGetValue(key, fallback) {
    try { if (typeof GM_getValue === 'function') return GM_getValue(key, fallback); } catch (e) {}
    try { return localStorage.getItem(key) || fallback; } catch (e2) { return fallback; }
  }

  function secureSetValue(key, value) {
    try { if (typeof GM_setValue === 'function') { GM_setValue(key, value || ''); return; } } catch (e) {}
    try { localStorage.setItem(key, value || ''); } catch (e2) {}
  }

  function secureDeleteValue(key) {
    try { if (typeof GM_deleteValue === 'function') GM_deleteValue(key); } catch (e) {}
    try { localStorage.removeItem(key); } catch (e2) {}
  }

  function migrateSecretFromLocalStorage(key) {
    try {
      var oldValue = localStorage.getItem(key) || '';
      var secureValue = (typeof GM_getValue === 'function') ? GM_getValue(key, '') : '';
      if (oldValue && !secureValue) secureSetValue(key, oldValue);
      if (oldValue) localStorage.removeItem(key);
    } catch (e) {}
  }

  function escapeHTML(value) {
    return String(value === undefined || value === null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizePlainText(value, maxLength) {
    var clean = String(value === undefined || value === null ? '' : value)
      .replace(/[<>]/g, '')
      .replace(/[\u0000-\u001F\u007F]/g, '')
      .trim();

    if (maxLength && clean.length > maxLength) clean = clean.slice(0, maxLength);
    return clean;
  }

  function normalizeStewardRole(role) {
    var allowed = {
      event: 'event',
      chief: 'chief',
      admin: 'admin',
      observer: 'observer'
    };
    return allowed[String(role || '').toLowerCase()] || 'event';
  }

  function isLocalRegistryOnlyNotice() {
    return '<div style="font-size:11px; color:var(--nbf-txt); line-height:1.5; padding:9px 11px; border:1px solid #60a5fa; border-radius:7px; background:rgba(96,165,250,0.10); margin-bottom:12px;">' +
      '<strong style="color:#2563eb;">🔒 Security Model:</strong> <span style="color:var(--nbf-mut);">This local registry is planning/display data only. It does not grant backend permissions. Real upload/admin permissions are controlled only by backend-issued tokens and server-side validation.</span>' +
      '</div>';
  }


  function nbfDebounce(fn, waitMs) {
    var timer = null;
    return function() {
      var context = this;
      var args = arguments;
      window.clearTimeout(timer);
      timer = window.setTimeout(function() {
        fn.apply(context, args);
      }, waitMs || 150);
    };
  }

  function nbfBindOnce(element, eventName, handler, key) {
    if (!element) return;
    var marker = '_nbf_bound_' + (key || eventName);
    if (element[marker]) return;
    element[marker] = true;
    element.addEventListener(eventName, handler);
  }

  var nbfDebouncedRouterRefresh = nbfDebounce(function() {
    routerViewRefresh();
  }, 150);



  function getNuclearURLParams() {
    var params = new URLSearchParams(window.location.search || '');
    var hashText = window.location.hash || '';

    if (hashText) {
      var cleanedHash = hashText.charAt(0) === '#' ? hashText.slice(1) : hashText;
      var queryIndex = cleanedHash.indexOf('?');
      var hashQuery = queryIndex !== -1 ? cleanedHash.slice(queryIndex + 1) : cleanedHash;

      if (hashQuery && hashQuery.indexOf('=') !== -1) {
        var hashParams = new URLSearchParams(hashQuery);
        hashParams.forEach(function(value, key) {
          if (!params.has(key)) params.set(key, value);
        });
      }
    }

    return params;
  }

  function getRacingURLContext() {
    var params = getNuclearURLParams();
    var href = window.location.href || '';
    var hash = window.location.hash || '';

    return {
      isRacing: href.indexOf('sid=racing') !== -1 || hash.indexOf('sid=racing') !== -1 || params.get('sid') === 'racing',
      tab: params.get('tab'),
      raceID: params.get('raceID') || params.get('raceId') || params.get('raceid')
    };
  }


  function hasConfirmedFirstUpload() {
    return secureGetValue(getFirstUploadConfirmKey(), '') === 'yes';
  }

  function confirmFirstRaceUpload(raceID, resultCount) {
    if (hasConfirmedFirstUpload()) return true;
    var identity = getStewardConfirmationIdentity();
    var message =
      'First upload confirmation for this steward.\n\n' +
      'Steward identity: ' + identity + '\n' +
      'Race ID: ' + raceID + '\n' +
      'Results: ' + resultCount + '\n\n' +
      'This race will be uploaded to the Nuclear Family League backend and associated with your logged-in steward/session identity.\n\n' +
      'This confirmation is remembered for THIS steward on this browser. Continue?';

    if (!window.confirm(message)) {
      setGateStatus('payload', 'upload cancelled by user');
      addActivityLog('Race #' + raceID + ': First upload confirmation cancelled for steward ' + identity + '.', 'warning');
      return false;
    }

    secureSetValue(getFirstUploadConfirmKey(), 'yes');
    addActivityLog('First upload confirmation accepted for steward ' + identity + '.', 'success');
    return true;
  }


  function loadUploadQueue() {
    try { return JSON.parse(localStorage.getItem(CONFIG_UPLOAD_QUEUE_KEY) || '[]') || []; }
    catch (err) { return []; }
  }

  function saveUploadQueue(queue) {
    localStorage.setItem(CONFIG_UPLOAD_QUEUE_KEY, JSON.stringify((queue || []).slice(0, 50)));
  }

  function loadUploadHistory() {
    try { return JSON.parse(localStorage.getItem(CONFIG_UPLOAD_HISTORY_KEY) || '[]') || []; }
    catch (err) { return []; }
  }

  function saveUploadHistory(history) {
    localStorage.setItem(CONFIG_UPLOAD_HISTORY_KEY, JSON.stringify((history || []).slice(0, 60)));
  }

  function pushUploadHistory(entry) {
    var history = loadUploadHistory();
    history.unshift(Object.assign({ at: formatBackendCheckTime() }, entry || {}));
    saveUploadHistory(history);
  }

  function stableStringify(value) {
    if (Array.isArray(value)) return '[' + value.map(stableStringify).join(',') + ']';
    if (value && typeof value === 'object') {
      return '{' + Object.keys(value).sort().map(function(k) {
        return JSON.stringify(k) + ':' + stableStringify(value[k]);
      }).join(',') + '}';
    }
    return JSON.stringify(value);
  }

  function simpleHashHex(text) {
    // Lightweight non-cryptographic fingerprint fallback for browser/userscript portability.
    // Backend still treats race_id as primary duplicate guard.
    var h1 = 0x811c9dc5;
    var h2 = 0x01000193;
    text = String(text || '');
    for (var i = 0; i < text.length; i++) {
      h1 ^= text.charCodeAt(i);
      h1 = Math.imul(h1, 16777619);
      h2 = Math.imul(h2 ^ text.charCodeAt(i), 2166136261);
    }
    return ('00000000' + (h1 >>> 0).toString(16)).slice(-8) + ('00000000' + (h2 >>> 0).toString(16)).slice(-8);
  }

  function computeRaceFingerprint(payload) {
    var source = {
      race_id: String(payload && payload.race_id || ''),
      results: (payload && payload.results || []).map(function(r) {
        return {
          position: String(r.position || ''),
          name: String(r.name || '').trim().toLowerCase(),
          time: String(r.time || '').trim()
        };
      })
    };
    return simpleHashHex(stableStringify(source));
  }

  function normalizeUploadQueueItem(payload) {
    var raceId = String(payload.race_id || '').trim();
    var fingerprint = payload.fingerprint || computeRaceFingerprint(payload);
    payload.fingerprint = fingerprint;

    return {
      id: raceId + ':' + fingerprint,
      race_id: raceId,
      fingerprint: fingerprint,
      payload: payload,
      state: 'pending',
      attempts: 0,
      next_try_at: Date.now(),
      created_at: new Date().toISOString(),
      last_error: '',
      last_http: '',
      verified: false
    };
  }

  function queueRaceUpload(payload) {
    var item = normalizeUploadQueueItem(payload);
    var queue = loadUploadQueue();

    var exists = queue.some(function(q) { return q.id === item.id || String(q.race_id) === String(item.race_id); });
    if (!exists) queue.push(item);

    saveUploadQueue(queue);
    setLastIngestionStatus('info', 'Queued for upload.', item.race_id, item.payload.results ? item.payload.results.length : '—');
    pushUploadHistory({ state: 'queued', race_id: item.race_id, fingerprint: item.fingerprint, message: 'Race queued for upload.' });
    addActivityLog('Race #' + item.race_id + ': Queued for trusted upload.', 'info');
    showScraperToast('Race queued for trusted upload.', 'info', 2500);
    updateUploadQueuePanel();
    processUploadQueue();
  }

  function calculateUploadBackoff(attempts) {
    var schedule = [0, 30000, 60000, 120000, 300000];
    return schedule[Math.min(attempts, schedule.length - 1)];
  }

  function processUploadQueue() {
    if (UPLOAD_QUEUE_PROCESSING) return;
    var queue = loadUploadQueue();
    var now = Date.now();
    var item = queue.find(function(q) {
      return q.state !== 'completed' && q.state !== 'failed_permanent' && (!q.next_try_at || q.next_try_at <= now);
    });

    if (!item) return;

    UPLOAD_QUEUE_PROCESSING = true;
    item.state = 'uploading';
    item.attempts = Number(item.attempts || 0) + 1;
    saveUploadQueue(queue);
    updateUploadQueuePanel();

    var started = Date.now();
    setLastIngestionStatus('info', 'Uploading...', item.race_id, item.payload.results ? item.payload.results.length : '—');
    addActivityLog('Race #' + item.race_id + ': Upload started from queue.');
    backendRequest(CF_INGEST_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + (STATE_ADMIN_TOKEN_SESSION || STATE_STEWARD_TOKEN)
      },
      body: JSON.stringify(item.payload)
    }, 10000)
      .then(function(res) {
        item.last_http = String(res.status);
        return res.json().then(function(body) {
          if (!res.ok && res.status !== 409) {
            throw new Error(body && body.error ? body.error : 'HTTP ' + res.status);
          }
          item.last_error = '';
          item.response = body;
          item.latency_ms = Date.now() - started;

          if (res.status === 409 || body.duplicate) {
            item.state = 'completed';
            item.verified = true;
            item.completed_at = new Date().toISOString();
            markRaceSubmitted(item.race_id, 'duplicate');
            setGateStatus('backend', 'duplicate already stored');
            setLastIngestionStatus('duplicate', 'Finished — duplicate already stored.', item.race_id, item.payload.results ? item.payload.results.length : '—');
            pushUploadHistory({ state: 'completed', race_id: item.race_id, fingerprint: item.fingerprint, message: 'Finished — duplicate already stored.', latency_ms: item.latency_ms });
            addActivityLog('Race #' + item.race_id + ': Finished — duplicate already stored (' + (item.latency_ms || '?') + ' ms).', 'success');
            showScraperToast('✅ Race already stored.', 'success', 3500);
            return { ok: true, duplicate: true };
          }

          item.state = 'verifying';
          saveUploadQueue(queue);
          return verifyUploadedRace(item);
        });
      })
      .then(function(verify) {
        if (verify && verify.duplicate) return;
        item.state = 'completed';
        item.verified = !!(verify && verify.ok);
        item.verify_response = verify || null;
        item.completed_at = new Date().toISOString();
        markRaceSubmitted(item.race_id, 'verified');
        setGateStatus('backend', 'stored + verified');
        setLastIngestionStatus('success', 'Finished — uploaded and verified.', item.race_id, item.payload.results ? item.payload.results.length : '—');
        pushUploadHistory({ state: 'completed', race_id: item.race_id, fingerprint: item.fingerprint, message: 'Finished — uploaded and verified.', latency_ms: item.latency_ms });
        addActivityLog('Race #' + item.race_id + ': Finished — uploaded and verified (' + (item.latency_ms || '?') + ' ms).', 'success');
        showScraperToast('✅ Race upload finished and verified.', 'success', 4000);
      })
      .catch(function(err) {
        console.error('[NB Racing] Upload 500 / error details:', err);
        item.last_error = err && err.message ? err.message : String(err);
        var backoff = calculateUploadBackoff(item.attempts);
        item.next_try_at = Date.now() + backoff;
        item.state = item.attempts >= 5 ? 'failed_permanent' : 'retrying';

        if (item.state === 'retrying') {
          setGateStatus('backend', 'retry scheduled');
          setLastIngestionStatus('info', 'Retry scheduled — ' + item.last_error, item.race_id, item.payload.results ? item.payload.results.length : '—');
          addActivityLog('Race #' + item.race_id + ': Retry scheduled after failure — ' + item.last_error, 'warning');
          showScraperToast('Upload retry scheduled.', 'info', 3500);
        } else {
          setGateStatus('backend', 'failed');
          setLastIngestionStatus('error', 'Failed — ' + item.last_error, item.race_id, item.payload.results ? item.payload.results.length : '—');
          addActivityLog('Race #' + item.race_id + ': Failed permanently — ' + item.last_error, 'error');
          showScraperToast('❌ Upload failed permanently.', 'error', 4500);
        }

        pushUploadHistory({ state: item.state, race_id: item.race_id, fingerprint: item.fingerprint, message: item.last_error, attempts: item.attempts });
      })
      .finally(function() {
        saveUploadQueue(queue);
        UPLOAD_QUEUE_PROCESSING = false;
        updateUploadQueuePanel();
        window.setTimeout(processUploadQueue, 1000);
      });
  }

  function verifyUploadedRace(item) {
    var url = CF_RACE_VERIFY_ENDPOINT + '?race_id=' + encodeURIComponent(item.race_id);
    return backendRequest(url, {
      method: 'GET',
      headers: {
        'Authorization': 'Bearer ' + (STATE_ADMIN_TOKEN_SESSION || STATE_STEWARD_TOKEN)
      }
    }, 7000).then(function(res) {
      return res.json().then(function(body) {
        if (!res.ok || !body.ok || !body.exists) throw new Error(body && body.error ? body.error : 'Race verification failed');
        return body;
      });
    });
  }

  function uploadStateBadge(state) {
    var color = '#64748b';
    var icon = '●';
    if (state === 'completed') color = '#16a34a';
    else if (state === 'uploading' || state === 'verifying' || state === 'retrying') color = '#f59e0b';
    else if (state === 'failed_permanent') color = '#dc2626';
    return '<span style="color:' + color + '; font-weight:700;">' + icon + ' ' + escapeHTML(state || 'pending') + '</span>';
  }


  function getLastUploadQueueOutcome() {
    var queue = loadUploadQueue();
    var history = loadUploadHistory();
    var candidates = [];

    queue.forEach(function(q) {
      candidates.push({
        source: 'queue',
        race_id: q.race_id,
        state: q.state,
        message: q.last_error || q.message || q.fingerprint || '',
        attempts: q.attempts || 0,
        fingerprint: q.fingerprint || '',
        at: q.completed_at || q.created_at || ''
      });
    });

    history.forEach(function(h) {
      candidates.push({
        source: 'history',
        race_id: h.race_id,
        state: h.state,
        message: h.message || '',
        attempts: h.attempts || 0,
        fingerprint: h.fingerprint || '',
        at: h.at || ''
      });
    });

    return candidates.length ? candidates[0] : null;
  }

  function renderUploadCompletionSummary() {
    var outcome = getLastUploadQueueOutcome();
    if (!outcome) return '';

    var color = '#64748b';
    var label = 'Pending';
    if (outcome.state === 'completed') { color = '#16a34a'; label = 'Finished'; }
    else if (outcome.state === 'retrying') { color = '#f59e0b'; label = 'Retrying'; }
    else if (outcome.state === 'failed_permanent') { color = '#dc2626'; label = 'Failed'; }
    else if (outcome.state === 'uploading') { color = '#6366f1'; label = 'Uploading'; }
    else if (outcome.state === 'verifying') { color = '#6366f1'; label = 'Verifying'; }
    else if (outcome.state === 'queued' || outcome.state === 'pending') { color = '#64748b'; label = 'Queued'; }

    return '' +
      '<div style="margin-top:12px; padding:10px 12px; border:1px solid var(--nbf-bld); border-radius:8px; background:var(--nbf-main);">' +
      '  <div style="display:grid; grid-template-columns:120px 1fr; gap:6px 12px; font-size:12px; color:var(--nbf-mut);">' +
      '    <div><strong style="color:var(--nbf-txt);">Queue Result:</strong></div><div style="color:' + color + '; font-weight:800;">' + escapeHTML(label) + '</div>' +
      '    <div><strong style="color:var(--nbf-txt);">Race:</strong></div><div style="font-family:monospace;">' + escapeHTML(outcome.race_id || '—') + '</div>' +
      '    <div><strong style="color:var(--nbf-txt);">Attempts:</strong></div><div>' + escapeHTML(outcome.attempts || 0) + '</div>' +
      '    <div><strong style="color:var(--nbf-txt);">Message:</strong></div><div>' + escapeHTML(outcome.message || '—') + '</div>' +
      '  </div>' +
      '</div>';
  }

  function renderSafeUploadQueueBody() {
    try {
      return renderUploadQueueBody();
    } catch (err) {
      console.error('[NB Racing] Upload queue render failed:', err);
      return '<div style="font-size:12px; color:#dc2626;">Upload Queue render failed: ' + escapeHTML(err && err.message ? err.message : String(err)) + '</div>';
    }
  }

  function renderUploadQueueBody() {
    var queue = [];
    var history = [];

    try { queue = loadUploadQueue(); } catch (err) { queue = []; }
    try { history = loadUploadHistory(); } catch (err2) { history = []; }

    var pending = queue.filter(function(q) { return q.state !== 'completed' && q.state !== 'failed_permanent'; }).length;
    var completed = history.filter(function(h) { return h.state === 'completed'; }).length;
    var failed = history.filter(function(h) { return h.state === 'failed_permanent'; }).length;

    var html = '<div id="nbf-upload-queue-panel">' +
      '<div style="display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:8px; margin-bottom:12px;">' +
      renderStatModule('Pending', pending) +
      renderStatModule('Completed', completed) +
      renderStatModule('Failed', failed) +
      renderStatModule('Processing', UPLOAD_QUEUE_PROCESSING ? 'Yes' : 'No') +
      '</div>' +
      '<div style="display:flex; gap:8px; margin-bottom:10px; flex-wrap:wrap;">' +
      '<button id="nbf-upload-queue-process-btn" style="padding:6px 10px; background:#6366f1; color:#fff; border:none; border-radius:6px; font-size:11px; font-weight:600; cursor:pointer;">Process Queue Now</button>' +
      '<button id="nbf-upload-queue-clear-completed-btn" style="padding:6px 10px; background:var(--nbf-field-bg); color:var(--nbf-mut); border:1px solid var(--nbf-btn-border); border-radius:6px; font-size:11px; cursor:pointer;">Clear Completed</button>' +
      '<button id="nbf-upload-queue-clear-terminal-btn" style="padding:6px 10px; background:var(--nbf-field-bg); color:var(--nbf-mut); border:1px solid var(--nbf-btn-border); border-radius:6px; font-size:11px; cursor:pointer;">Clear Finished/Failed</button>' +
      '</div>';

    html += '<h4 style="margin:8px 0 4px 0; font-size:12px; color:var(--nbf-txt);">Current Queue</h4>';
    if (!queue.length) {
      html += '<div style="font-size:12px; color:var(--nbf-mut); padding:8px 0;">Queue is empty.</div>';
    } else {
      queue.slice(0, 8).forEach(function(q) {
        html += '<div style="display:grid; grid-template-columns:100px 90px 1fr 60px; gap:8px; padding:6px 0; border-bottom:1px solid var(--nbf-bld); font-size:11px;">' +
          '<div style="font-family:monospace;">#' + escapeHTML(q.race_id || '—') + '</div>' +
          '<div>' + uploadStateBadge(q.state || 'pending') + '</div>' +
          '<div style="color:var(--nbf-mut); overflow:hidden; text-overflow:ellipsis;">' + escapeHTML(q.last_error || q.fingerprint || '—') + '</div>' +
          '<div>×' + escapeHTML(q.attempts || 0) + '</div>' +
          '</div>';
      });
    }

    html += '<h4 style="margin:12px 0 4px 0; font-size:12px; color:var(--nbf-txt);">Recent History</h4>';
    if (!history.length) {
      html += '<div style="font-size:12px; color:var(--nbf-mut); padding:8px 0;">No uploads yet.</div>';
    } else {
      history.slice(0, 8).forEach(function(h) {
        html += '<div style="display:grid; grid-template-columns:70px 100px 90px 1fr; gap:8px; padding:5px 0; border-bottom:1px solid var(--nbf-bld); font-size:11px;">' +
          '<div style="color:var(--nbf-mut);">' + escapeHTML(h.at ? String(h.at).slice(0, 8) : '—') + '</div>' +
          '<div style="font-family:monospace;">#' + escapeHTML(h.race_id || '—') + '</div>' +
          '<div>' + uploadStateBadge(h.state || 'queued') + '</div>' +
          '<div style="color:var(--nbf-mut); overflow:hidden; text-overflow:ellipsis;">' + escapeHTML(h.message || '—') + '</div>' +
          '</div>';
      });
    }

    return html + '</div>';
  }

  function updateUploadQueuePanel() {
    var panel = document.getElementById('nbf-upload-queue-panel');
    if (!panel) return;
    var wrap = document.createElement('div');
    wrap.innerHTML = renderUploadQueueBody();
    panel.parentNode.replaceChild(wrap.firstChild, panel);
    bindUploadQueueButtons();
  }

  function bindUploadQueueButtons() {
    var processBtn = document.getElementById('nbf-upload-queue-process-btn');
    if (processBtn) nbfBindOnce(processBtn, 'click', processUploadQueue, 'uploadQueueProcess');

    var clearBtn = document.getElementById('nbf-upload-queue-clear-completed-btn');
    if (clearBtn) nbfBindOnce(clearBtn, 'click', function() {
      var queue = loadUploadQueue().filter(function(q) { return q.state !== 'completed'; });
      saveUploadQueue(queue);
      updateUploadQueuePanel();
    }, 'uploadQueueClearCompleted');

    var clearTerminalBtn = document.getElementById('nbf-upload-queue-clear-terminal-btn');
    if (clearTerminalBtn) nbfBindOnce(clearTerminalBtn, 'click', function() {
      var queue = loadUploadQueue().filter(function(q) { return q.state !== 'completed' && q.state !== 'failed_permanent'; });
      saveUploadQueue(queue);
      updateUploadQueuePanel();
    }, 'uploadQueueClearTerminal');
  }

  function canScrapeRace(reasonLabel) {
    if (document.hidden) {
      console.log('[NB Racing] Scraper skipped' + (reasonLabel ? ' (' + reasonLabel + ')' : '') + ': tab is hidden.');
      return false;
    }

    if (!document.hasFocus()) {
      console.log('[NB Racing] Scraper skipped' + (reasonLabel ? ' (' + reasonLabel + ')' : '') + ': Torn window is not focused.');
      return false;
    }

    return true;
  }

  function formatBackendCheckTime() {
    try {
      return new Date().toLocaleTimeString();
    } catch (err) {
      return new Date().toISOString();
    }
  }


  function defaultGateStatus() {
    return {
      url: 'not checked',
      focus: 'not checked',
      token: 'not checked',
      duplicate: 'not checked',
      dom: 'not checked',
      drivers: 'not checked',
      payload: 'not checked',
      backend: 'not checked'
    };
  }

  function loadGateStatus() {
    try {
      var saved = JSON.parse(localStorage.getItem(CONFIG_GATE_STATUS_KEY) || 'null');
      return saved && typeof saved === 'object' ? Object.assign(defaultGateStatus(), saved) : defaultGateStatus();
    } catch (err) {
      return defaultGateStatus();
    }
  }

  function saveGateStatus() {
    localStorage.setItem(CONFIG_GATE_STATUS_KEY, JSON.stringify(INGESTION_GATE_STATUS));
  }

  function setGateStatus(key, value) {
    INGESTION_GATE_STATUS[key] = value;
    saveGateStatus();
  }

  function resetGateStatus() {
    INGESTION_GATE_STATUS = defaultGateStatus();
    saveGateStatus();
  }

  function gateBadge(value) {
    var text = String(value || 'not checked');
    var lower = text.toLowerCase();
    var color = '#64748b';
    var icon = '●';
    if (lower.indexOf('pass') !== -1 || lower.indexOf('ready') !== -1 || lower.indexOf('found') !== -1 || lower.indexOf('valid') !== -1 || lower.indexOf('online') !== -1) {
      color = '#16a34a'; icon = '●';
    } else if (lower.indexOf('wait') !== -1 || lower.indexOf('skip') !== -1 || lower.indexOf('duplicate') !== -1 || lower.indexOf('pending') !== -1) {
      color = '#f59e0b'; icon = '●';
    } else if (lower.indexOf('fail') !== -1 || lower.indexOf('missing') !== -1 || lower.indexOf('invalid') !== -1 || lower.indexOf('error') !== -1 || lower.indexOf('blocked') !== -1) {
      color = '#dc2626'; icon = '●';
    }
    return '<span style="color:' + color + '; font-weight:600;">' + icon + ' ' + text + '</span>';
  }

  function loadActivityLog() {
    try {
      return JSON.parse(localStorage.getItem(CONFIG_ACTIVITY_LOG_KEY) || '[]') || [];
    } catch (err) {
      return [];
    }
  }

  function saveActivityLog(entries) {
    localStorage.setItem(CONFIG_ACTIVITY_LOG_KEY, JSON.stringify((entries || []).slice(0, 30)));
  }

  function addActivityLog(message, type) {
    var entries = loadActivityLog();
    entries.unshift({
      at: formatBackendCheckTime(),
      type: type || 'info',
      message: message || ''
    });
    saveActivityLog(entries);
  }

  function clearActivityLog() {
    localStorage.removeItem(CONFIG_ACTIVITY_LOG_KEY);
  }

  function renderActivityLogMarkup() {
    var entries = loadActivityLog();
    if (!entries.length) {
      return '<div style="font-size:12px; color:var(--nbf-mut); padding:8px 0;">No activity recorded yet.</div>';
    }
    var html = '';
    entries.slice(0, 12).forEach(function(entry) {
      var color = entry.type === 'success' ? '#16a34a' : (entry.type === 'error' ? '#dc2626' : (entry.type === 'warning' ? '#f59e0b' : 'var(--nbf-mut)'));
      html += '<div style="display:grid; grid-template-columns:70px 1fr; gap:8px; padding:4px 0; border-bottom:1px solid var(--nbf-bld); font-size:11px;">' +
        '<span style="color:var(--nbf-mut);">' + escapeHTML(entry.at || '') + '</span>' +
        '<span style="color:' + color + ';">' + escapeHTML(entry.message || '') + '</span>' +
        '</div>';
    });
    return html;
  }

  function renderGateChecklistMarkup() {
    return '' +
      '<div style="display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:7px 16px; font-size:12px; color:var(--nbf-mut);">' +
      '<div><strong style="color:var(--nbf-txt);">URL:</strong> ' + gateBadge(INGESTION_GATE_STATUS.url) + '</div>' +
      '<div><strong style="color:var(--nbf-txt);">Focus:</strong> ' + gateBadge(INGESTION_GATE_STATUS.focus) + '</div>' +
      '<div><strong style="color:var(--nbf-txt);">Token:</strong> ' + gateBadge(INGESTION_GATE_STATUS.token) + '</div>' +
      '<div><strong style="color:var(--nbf-txt);">Duplicate:</strong> ' + gateBadge(INGESTION_GATE_STATUS.duplicate) + '</div>' +
      '<div><strong style="color:var(--nbf-txt);">Leaderboard DOM:</strong> ' + gateBadge(INGESTION_GATE_STATUS.dom) + '</div>' +
      '<div><strong style="color:var(--nbf-txt);">Drivers:</strong> ' + gateBadge(INGESTION_GATE_STATUS.drivers) + '</div>' +
      '<div><strong style="color:var(--nbf-txt);">Payload:</strong> ' + gateBadge(INGESTION_GATE_STATUS.payload) + '</div>' +
      '<div><strong style="color:var(--nbf-txt);">Backend:</strong> ' + gateBadge(INGESTION_GATE_STATUS.backend) + '</div>' +
      '</div>';
  }

  

  function renderBackendStatusMarkup() {
    var statusColor = BACKEND_STATUS.state === 'online' ? '#16a34a' : (BACKEND_STATUS.state === 'error' ? '#dc2626' : '#64748b');
    var statusIcon = '●';
    var latencyText = BACKEND_STATUS.latency !== null ? ' (' + BACKEND_STATUS.latency + ' ms)' : '';
    var errorLine = BACKEND_STATUS.error
      ? '<div style="grid-column:1 / -1; color:#dc2626; font-size:11px; margin-top:4px;"><strong>Last Error:</strong> ' + escapeHTML(BACKEND_STATUS.error || '') + '</div>'
      : '';

    return '' +
      '<div id="nbf-backend-status-panel" style="background:var(--nbf-alt2); border:1px solid var(--nbf-bld); border-radius:8px; padding:16px; margin-bottom:20px;">' +
      '  <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:10px;">' +
      '    <h3 style="margin:0; font-size:13px; font-weight:600; color:var(--nbf-txt);">Nuclear Backend Status</h3>' +
      '    <button id="nbf-backend-check-btn" style="padding:6px 12px; background:#6366f1; color:#fff; border:none; border-radius:6px; font-size:11px; font-weight:600; cursor:pointer;">Check Now</button>' +
      '  </div>' +
      '  <div id="nbf-backend-status-body" style="display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:8px 16px; font-size:12px; color:var(--nbf-mut);">' +
      '    <div><strong style="color:var(--nbf-txt);">Backend:</strong> <span style="color:' + statusColor + '; font-weight:600;">' + statusIcon + ' ' + escapeHTML(BACKEND_STATUS.backend || '—') + latencyText + '</span></div>' +
      '    <div><strong style="color:var(--nbf-txt);">Database:</strong> ' + escapeHTML(BACKEND_STATUS.database || '—') + '</div>' +
      '    <div><strong style="color:var(--nbf-txt);">Worker Version:</strong> ' + escapeHTML(BACKEND_STATUS.version || '—') + '</div>' +
      '    <div><strong style="color:var(--nbf-txt);">Last Check:</strong> ' + escapeHTML(BACKEND_STATUS.lastCheck || '—') + '</div>' +
      '    <div style="grid-column:1 / -1; font-size:11px;"><strong style="color:var(--nbf-txt);">Endpoint:</strong> ' + CF_HEALTH_ENDPOINT + '</div>' +
      errorLine +
      '  </div>' +
      '</div>';
  }

  function renderIngestionStatusMarkup(endpointStatus) {
    var status = LAST_INGESTION_STATUS || loadLastIngestionStatus();
    var statusColor = status.state === 'success' ? '#16a34a' : (status.state === 'error' ? '#dc2626' : (status.state === 'duplicate' ? '#f59e0b' : '#64748b'));
    var statusIcon = status.state === 'success' ? '✅' : (status.state === 'error' ? '❌' : (status.state === 'duplicate' ? '🟡' : 'ℹ️'));
    var submittedCount = Object.keys(loadSubmittedRaceMap()).length;

    return '' +
      '<div style="background:var(--nbf-alt2); border:1px solid var(--nbf-bld); border-radius:8px; padding:16px; margin-top:4px;">' +
      '  <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:8px;">' +
      '    <h3 style="margin:0; font-size:13px; font-weight:600; color:var(--nbf-txt);">Race Ingestion Status</h3>' +
      '    <button id="nbf-ingest-clear-local" style="padding:5px 10px; background:var(--nbf-field-bg); color:var(--nbf-mut); border:1px solid var(--nbf-btn-border); border-radius:6px; font-size:11px; cursor:pointer;">Clear Local History</button>' +
      '  </div>' +
      '  <div style="display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:7px 16px; font-size:12px; color:var(--nbf-mut);">' +
      '    <div style="grid-column:1 / -1;"><strong style="color:var(--nbf-txt);">Endpoint:</strong> ' + endpointStatus + '</div>' +
      '    <div><strong style="color:var(--nbf-txt);">Steward Auth:</strong> ' + (STATE_STEWARD_TOKEN ? '<span style="color:#16a34a; font-weight:600;">✅ Configured</span>' : '<span style="color:#f59e0b; font-weight:600;">🟡 Not configured</span>') + '</div>' +
      '    <div><strong style="color:var(--nbf-txt);">Focus Rule:</strong> <span style="color:#16a34a; font-weight:600;">✅ document.hasFocus()</span></div>' +
      '    <div><strong style="color:var(--nbf-txt);">Auto Upload:</strong> ' + (isStewardAuthorized() ? '<span style="color:#16a34a; font-weight:600;">✅ Armed on focused race logs</span>' : '<span style="color:#f59e0b; font-weight:600;">🟡 Waiting for Steward token</span>') + '</div>' +
      '    <div><strong style="color:var(--nbf-txt);">Local Duplicates:</strong> ' + submittedCount + ' race(s) remembered</div>' +
      '    <div style="grid-column:1 / -1; border-top:1px solid var(--nbf-bld); padding-top:7px; margin-top:2px;"><strong style="color:var(--nbf-txt);">Last Upload:</strong> <span style="color:' + statusColor + '; font-weight:600;">' + statusIcon + ' ' + escapeHTML(status.message || '') + '</span></div>' +
      '    <div><strong style="color:var(--nbf-txt);">Race ID:</strong> ' + escapeHTML(status.race_id || '—') + '</div>' +
      '    <div><strong style="color:var(--nbf-txt);">Results:</strong> ' + escapeHTML(status.results || '—') + '</div>' +
      '    <div><strong style="color:var(--nbf-txt);">Time:</strong> ' + escapeHTML(status.at || '—') + '</div>' +
      '    <div style="grid-column:1 / -1; font-size:11px; margin-top:4px; color:var(--nbf-mut);">To trigger: open a completed race log while this Torn window is focused. Background tabs are skipped until focused.</div>' +
      '  </div>' +
      '</div>';
  }

  function updateBackendStatusPanel() {
    var panel = document.getElementById('nbf-backend-status-panel');
    if (!panel) return;

    var replacement = document.createElement('div');
    replacement.innerHTML = renderBackendStatusMarkup();
    panel.parentNode.replaceChild(replacement.firstChild, panel);

    var checkBtn = document.getElementById('nbf-backend-check-btn');
    if (checkBtn) nbfBindOnce(checkBtn, 'click', function() { refreshBackendStatus(true); }, 'backend_check');
  }

  function backendRequest(url, options, timeoutMs) {
    options = options || {};
    timeoutMs = timeoutMs || 5000;

    // Torn pages can block cross-origin fetch() through site CSP.
    // GM_xmlhttpRequest is used only for the Nuclear Family backend.
    if (typeof GM_xmlhttpRequest === 'function') {
      return new Promise(function(resolve, reject) {
        GM_xmlhttpRequest({
          method: options.method || 'GET',
          url: url,
          headers: options.headers || {},
          data: options.body || null,
          timeout: timeoutMs,
          onload: function(response) {
            var text = response.responseText || '';
            var parsed = null;
            try { parsed = text ? JSON.parse(text) : null; } catch (jsonErr) {}

            resolve({
              ok: response.status >= 200 && response.status < 300,
              status: response.status,
              statusText: response.statusText || '',
              text: function() { return Promise.resolve(text); },
              json: function() {
                if (parsed !== null) return Promise.resolve(parsed);
                try { return Promise.resolve(JSON.parse(text)); }
                catch (err) {
                  var preview = String(text || '').slice(0, 120).replace(/\s+/g, ' ');
                  return Promise.reject(new Error('Non-JSON backend response: HTTP ' + response.status + ' ' + (response.statusText || '') + ' — ' + preview));
                }
              }
            });
          },
          onerror: function(error) {
            reject(new Error('GM_xmlhttpRequest network error: ' + (error && error.error ? error.error : 'request failed')));
          },
          ontimeout: function() {
            reject(new Error('Backend request timed out after ' + timeoutMs + ' ms'));
          }
        });
      });
    }

    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = null;
    var fetchOptions = options || {};

    if (controller) {
      fetchOptions.signal = controller.signal;
      timer = window.setTimeout(function() { controller.abort(); }, timeoutMs);
    }

    return fetch(url, fetchOptions).then(function(response) {
      if (timer) window.clearTimeout(timer);
      return response;
    }).catch(function(error) {
      if (timer) window.clearTimeout(timer);
      throw error;
    });
  }

  function refreshBackendStatus(manualTrigger) {
    var now = Date.now();
    if (BACKEND_CHECK_IN_FLIGHT) {
      if (manualTrigger) console.log('[NB Racing] Backend check skipped: already running.');
      return;
    }
    if (!manualTrigger && BACKEND_CHECK_LAST_STARTED && (now - BACKEND_CHECK_LAST_STARTED) < 1500) {
      return;
    }
    BACKEND_CHECK_IN_FLIGHT = true;
    BACKEND_CHECK_LAST_STARTED = now;

    BACKEND_STATUS.state = 'checking';
    BACKEND_STATUS.backend = 'Checking...';
    BACKEND_STATUS.database = 'Checking...';
    BACKEND_STATUS.version = '—';
    BACKEND_STATUS.latency = null;
    BACKEND_STATUS.lastCheck = 'Running now';
    BACKEND_STATUS.error = '';
    updateBackendStatusPanel();

    var startTime = Date.now();

    backendRequest(CF_HEALTH_ENDPOINT, { method: 'GET' }, 5000)
      .then(function(res) {
        if (!res.ok) throw new Error('Health HTTP ' + res.status);
        return res.json();
      })
      .then(function(health) {
        return backendRequest(CF_STANDINGS_ENDPOINT, { method: 'GET' }, 5000)
          .then(function(res) {
            if (!res.ok) throw new Error('Standings HTTP ' + res.status);
            return res.json();
          })
          .then(function(standingsPayload) {
            BACKEND_STATUS.state = 'online';
            BACKEND_STATUS.backend = health && health.ok ? 'Online' : 'Responding';
            BACKEND_STATUS.database = standingsPayload && standingsPayload.ok ? '● Connected' : '● Standings unavailable';
            BACKEND_STATUS.version = health && health.version ? health.version : 'unknown';
            BACKEND_STATUS.latency = Date.now() - startTime;
            BACKEND_STATUS.lastCheck = formatBackendCheckTime();
            BACKEND_STATUS.error = '';
            setGateStatus('backend', 'online');
            addActivityLog('Backend check successful (' + BACKEND_STATUS.latency + ' ms).', 'success');
            BACKEND_CHECK_IN_FLIGHT = false;
            updateBackendStatusPanel();
            if (typeof updateDatabaseToolsPanel === 'function') updateDatabaseToolsPanel();
            if (typeof window.NBF_UPDATE_LAUNCHER_STATUS === 'function') window.NBF_UPDATE_LAUNCHER_STATUS();
          });
      })
      .catch(function(err) {
        BACKEND_STATUS.state = 'error';
        BACKEND_STATUS.backend = 'Offline / Error';
        BACKEND_STATUS.database = 'Not checked';
        BACKEND_STATUS.version = '—';
        BACKEND_STATUS.latency = Date.now() - startTime;
        BACKEND_STATUS.lastCheck = formatBackendCheckTime();
        BACKEND_STATUS.error = err && err.message ? err.message : String(err);
        setGateStatus('backend', 'error');
        addActivityLog('Backend check failed: ' + BACKEND_STATUS.error, 'error');
        updateBackendStatusPanel();
        if (typeof updateDatabaseToolsPanel === 'function') updateDatabaseToolsPanel();
        if (typeof window.NBF_UPDATE_LAUNCHER_STATUS === 'function') window.NBF_UPDATE_LAUNCHER_STATUS();
        BACKEND_CHECK_IN_FLIGHT = false;
        if (manualTrigger) console.warn('[NB Racing] Backend status check failed:', err);
      });
  }



  /**********************************************************************
   * BOOK 04 — STORAGE HELPERS
   *
   * Purpose:
   *     Storage-focused helpers kept separate from feature rendering.
   *
   * Contains:
   *     - saveStewardRegistry()
   *
   * Dependencies:
   *     - localStorage
   *     - Steward state
   **********************************************************************/

  function saveStewardRegistry() {
    STEWARD_REGISTRY = (STEWARD_REGISTRY || []).map(function(steward) {
      return {
        id: sanitizePlainText(steward.id, 24),
        name: sanitizePlainText(steward.name, 48),
        role: normalizeStewardRole(steward.role)
      };
    }).filter(function(steward) {
      return steward.id && steward.name;
    });
    localStorage.setItem(CONFIG_STEWARD_KEY, JSON.stringify(STEWARD_REGISTRY));
  }

  function loadSubmittedRaceMap() {
    try {
      return JSON.parse(localStorage.getItem(CONFIG_RACE_SENT_KEY) || '{}') || {};
    } catch (err) {
      console.warn('[NB Racing] Submitted-race cache was invalid and has been reset.', err);
      return {};
    }
  }

  function saveSubmittedRaceMap(map) {
    localStorage.setItem(CONFIG_RACE_SENT_KEY, JSON.stringify(map || {}));
  }

  function hasSubmittedRace(raceID) {
    var map = loadSubmittedRaceMap();
    return !!map[String(raceID)];
  }

  function markRaceSubmitted(raceID, statusText) {
    var map = loadSubmittedRaceMap();
    map[String(raceID)] = {
      status: statusText || 'submitted',
      at: new Date().toISOString()
    };
    saveSubmittedRaceMap(map);
  }

  function clearSubmittedRaceMap() {
    localStorage.removeItem(CONFIG_RACE_SENT_KEY);
  }

  function loadLastIngestionStatus() {
    try {
      return JSON.parse(localStorage.getItem(CONFIG_INGEST_LOG_KEY) || 'null') || {
        state: 'none',
        message: 'No race uploaded yet.',
        race_id: '—',
        results: '—',
        at: '—'
      };
    } catch (err) {
      return { state: 'error', message: 'Saved ingestion status was invalid.', race_id: '—', results: '—', at: '—' };
    }
  }

  function saveLastIngestionStatus(status) {
    LAST_INGESTION_STATUS = status || LAST_INGESTION_STATUS;
    localStorage.setItem(CONFIG_INGEST_LOG_KEY, JSON.stringify(LAST_INGESTION_STATUS));
  }

  function setLastIngestionStatus(state, message, raceID, resultsCount) {
    addActivityLog((raceID && raceID !== '—' ? 'Race #' + raceID + ': ' : '') + (message || ''), state === 'success' ? 'success' : (state === 'error' ? 'error' : (state === 'duplicate' ? 'warning' : 'info')));
    saveLastIngestionStatus({
      state: state || 'info',
      message: message || '',
      race_id: raceID || '—',
      results: resultsCount !== undefined && resultsCount !== null ? resultsCount : '—',
      at: formatBackendCheckTime()
    });
  }

  function clearLastIngestionStatus() {
    localStorage.removeItem(CONFIG_INGEST_LOG_KEY);
    LAST_INGESTION_STATUS = loadLastIngestionStatus();
  }


  /**********************************************************************
   * BOOK 05 — DASHBOARD SHELL & CORE UI
   *
   * Purpose:
   *     Creates the floating launch button, modal, toolbar, key panel, and primary shell.
   *
   * Contains:
   *     - mountFloatingInterface()
   *     - renderModalInterface()
   *     - displayKeySetupPanel()
   *
   * Dependencies:
   *     - Theme Engine
   *     - Router
   *     - Leaderboard
   *     - Storage
   *     - API Sync
   **********************************************************************/

  function mountFloatingInterface() {
    // v6.6.5: Racing-wide safe launcher.
    // Visible on every sid=racing page. Uses inline heading anchoring when safe,
    // otherwise a top-right fallback that never blocks chat.
    if (document.getElementById('nbf-action-trigger-root')) return;
    if (document.getElementById('nbf-action-trigger-fallback')) return;
    if (document.getElementById('nbf-action-trigger-button')) return;
    if (!document.body) return;

    function getLauncherStatus() {
      try {
        if (UPLOAD_QUEUE_PROCESSING) return { label: 'Uploading', color: '#2563eb', cls: 'uploading' };
      } catch (err1) {}

      try {
        if (STATE_SYNC_ACTIVE || (window.__NBF_SYNC_PROGRESS_STATE && window.__NBF_SYNC_PROGRESS_STATE.active)) {
          return { label: 'Syncing', color: '#d97706', cls: 'syncing' };
        }
      } catch (err2) {}

      try {
        if (BACKEND_LOGIN_IDENTITY && BACKEND_LOGIN_IDENTITY.role) {
          var roleLabel = String(BACKEND_LOGIN_IDENTITY.role).replace('_', ' ');
          return { label: roleLabel, color: '#16a34a', cls: 'logged-in' };
        }
      } catch (err3) {}

      try {
        if (STATE_ADMIN_TOKEN_SESSION) return { label: 'Admin', color: '#16a34a', cls: 'admin' };
      } catch (err4) {}

      try {
        if (BACKEND_STATUS && BACKEND_STATUS.state === 'online') {
          return { label: 'Online', color: '#16a34a', cls: 'online' };
        }
      } catch (err5) {}

      try {
        if (BACKEND_STATUS && BACKEND_STATUS.state === 'error') {
          return { label: 'Backend check', color: '#f59e0b', cls: 'check' };
        }
      } catch (err6) {}

      try {
        if (LAST_INGESTION_STATUS && LAST_INGESTION_STATUS.state === 'error') {
          return { label: 'Check', color: '#dc2626', cls: 'error' };
        }
      } catch (err7) {}

      return { label: 'Ready', color: '#16a34a', cls: 'ready' };
    }

    function updateLauncherStatus() {
      var btn = document.getElementById('nbf-action-trigger-button');
      if (!btn) return;

      var status = getLauncherStatus();
      var statusEl = btn.querySelector('.nbf-native-status-text');
      var dotEl = btn.querySelector('.nbf-native-dot');

      if (statusEl) statusEl.textContent = status.label;
      if (dotEl) {
        dotEl.style.background = status.color;
        dotEl.style.boxShadow = '0 0 0 1px ' + status.color + '33, 0 0 5px ' + status.color + '66';
      }

      btn.setAttribute('data-nbf-status', status.cls);
      btn.title = 'Nuclear Family Engine v' + ENGINE_VERSION + ' — ' + status.label;
    }

    window.NBF_UPDATE_LAUNCHER_STATUS = updateLauncherStatus;

    function openOrCloseNuclearFamily(e) {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }

      var existingBackdrop = document.getElementById('nbf-backdrop-mask');
      if (existingBackdrop) {
        existingBackdrop.parentNode.removeChild(existingBackdrop);
      } else {
        renderModalInterface();
      }

      updateLauncherStatus();
    }

    function ensureLauncherCSS() {
      if (document.getElementById('nbf-native-launcher-style')) return;

      var style = document.createElement('style');
      style.id = 'nbf-native-launcher-style';
      style.textContent = ''
        + '#nbf-action-trigger-root{'
        + 'display:inline-flex;align-items:center;gap:6px;margin-left:12px;vertical-align:middle;font-family:inherit;position:relative;z-index:20;'
        + '}'
        + '#nbf-action-trigger-button{'
        + 'display:inline-flex!important;align-items:center!important;gap:7px!important;height:32px!important;min-width:108px!important;'
        + 'box-sizing:border-box!important;padding:3px 9px 3px 5px!important;margin:0!important;'
        + 'border-radius:20px!important;border:1px solid rgba(0,0,0,.14)!important;'
        + 'background:rgba(0,0,0,.05)!important;'
        + 'color:#2f3742!important;font-family:inherit!important;cursor:pointer!important;vertical-align:middle!important;'
        + 'box-shadow:none!important;text-align:left!important;transition:background .14s ease,border-color .14s ease,box-shadow .14s ease,filter .14s ease!important;'
        + '}'
        + '#nbf-action-trigger-button .nbf-native-icon{'
        + 'display:flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:50%;'
        + 'background:rgba(255,255,255,.72);color:#1f2937;font-size:14px;font-weight:900;'
        + 'box-shadow:inset 0 1px 0 rgba(255,255,255,.8),0 1px 2px rgba(0,0,0,.18);'
        + '}'
        + '#nbf-action-trigger-button .nbf-native-copy{display:flex;flex-direction:column;align-items:flex-start;line-height:1.05;}'
        + '#nbf-action-trigger-button .nbf-native-title{font-size:11px;font-weight:800;color:#27313d;white-space:nowrap;}'
        + '#nbf-action-trigger-button .nbf-native-status{display:flex;align-items:center;gap:4px;margin-top:2px;font-size:9px;font-weight:700;color:#12813a;white-space:nowrap;}'
        + '#nbf-action-trigger-button .nbf-native-dot{width:6px;height:6px;border-radius:50%;background:#16a34a;box-shadow:0 0 0 1px rgba(22,163,74,.22),0 0 5px rgba(22,163,74,.45);}'
        + '#nbf-action-trigger-button:hover{background:rgba(0,0,0,.075)!important;border-color:rgba(0,0,0,.22)!important;box-shadow:0 1px 2px rgba(0,0,0,.10)!important;filter:brightness(1.03)!important;}'
        + '#nbf-action-trigger-button:active{filter:brightness(.98)!important;}'
        + '#nbf-action-trigger-button[data-nbf-status="offline"] .nbf-native-status,'
        + '#nbf-action-trigger-button[data-nbf-status="error"] .nbf-native-status{color:#dc2626!important;}'
        + '#nbf-action-trigger-button[data-nbf-status="syncing"] .nbf-native-status{color:#d97706!important;}'
        + '#nbf-action-trigger-button[data-nbf-status="uploading"] .nbf-native-status{color:#2563eb!important;}'
        + '#nbf-action-trigger-fallback{position:fixed!important;top:74px!important;right:18px!important;z-index:999999!important;}';

      document.head.appendChild(style);
    }

    function buildLauncherRoot(fallbackMode) {
      ensureLauncherCSS();

      var root = document.createElement('span');
      root.id = fallbackMode ? 'nbf-action-trigger-fallback' : 'nbf-action-trigger-root';

      var capsule = document.createElement('button');
      capsule.id = 'nbf-action-trigger-button';
      capsule.type = 'button';
      capsule.innerHTML =
        '<span class="nbf-native-icon">⚡</span>' +
        '<span class="nbf-native-copy">' +
        '  <span class="nbf-native-title">NF Engine</span>' +
        '  <span class="nbf-native-status"><span class="nbf-native-dot"></span><span class="nbf-native-status-text">Connected</span></span>' +
        '</span>';

      capsule.addEventListener('click', openOrCloseNuclearFamily);
      root.appendChild(capsule);
      return root;
    }

    function isUsefulAnchor(el) {
      if (!el || el === document.body || !el.offsetParent) return false;
      if (el.closest && el.closest('#nbf-action-trigger-root,#nbf-action-trigger-fallback,#nbf-backdrop-mask')) return false;
      return true;
    }

    function findRacingAnchor() {
      var headings = Array.prototype.slice.call(document.querySelectorAll('h1,h2,h3,h4'));
      for (var i = 0; i < headings.length; i++) {
        var headingText = (headings[i].textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
        if ((headingText === 'torn city raceway' || headingText.indexOf('torn city raceway') === 0) && isUsefulAnchor(headings[i])) {
          return headings[i];
        }
      }

      var titleCandidates = Array.prototype.slice.call(document.querySelectorAll('[class*="title" i], [class*="heading" i]'));
      for (var j = 0; j < titleCandidates.length; j++) {
        var el = titleCandidates[j];
        if (!isUsefulAnchor(el) || el.children.length > 4) continue;

        var t = (el.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
        if (!t || t.length > 80) continue;

        if (
          t.indexOf('race') !== -1 ||
          t.indexOf('racing') !== -1 ||
          t.indexOf('official events') !== -1 ||
          t.indexOf('custom events') !== -1 ||
          t.indexOf('your cars') !== -1 ||
          t.indexOf('parts') !== -1 ||
          t.indexOf('statistics') !== -1
        ) {
          return el;
        }
      }

      return null;
    }

    function mountLauncher() {
      if (document.getElementById('nbf-action-trigger-root') || document.getElementById('nbf-action-trigger-fallback')) {
        updateLauncherStatus();
        return true;
      }

      var anchor = findRacingAnchor();

      if (anchor) {
        try {
          var inlineRoot = buildLauncherRoot(false);
          anchor.appendChild(inlineRoot);
          updateLauncherStatus();
          return true;
        } catch (err) {}
      }

      var fallbackRoot = buildLauncherRoot(true);
      document.body.appendChild(fallbackRoot);
      updateLauncherStatus();
      return true;
    }

    mountLauncher();

    var attempts = 0;
    var timer = window.setInterval(function() {
      attempts++;

      var current = document.getElementById('nbf-action-trigger-root') || document.getElementById('nbf-action-trigger-fallback');
      var anchor = findRacingAnchor();

      if (anchor && current && current.parentNode !== anchor && !document.getElementById('nbf-backdrop-mask')) {
        try {
          current.parentNode.removeChild(current);
          current.id = 'nbf-action-trigger-root';
          anchor.appendChild(current);
        } catch (err) {}
      }

      updateLauncherStatus();
      if (attempts > 20) window.clearInterval(timer);
    }, 600);

    window.setInterval(updateLauncherStatus, 2000);
  }

  function renderModalInterface() {
    dynamicCSSRefresh();

    var backdropMask = document.createElement('div');
    backdropMask.id = 'nbf-backdrop-mask';
    backdropMask.style.cssText = 'position: fixed !important; top: 0 !important; left: 0 !important; width: 100vw !important; height: 100vh !important; background: rgba(0, 0, 0, 0.75) !important; z-index: 2147483640 !important; display: flex !important; align-items: center !important; justify-content: center !important; box-sizing: border-box !important; padding: 12px !important;';

    var modalContainer = document.createElement('div');
    modalContainer.id = 'nbf-modal-container';
    applyModalThemeMatrix(modalContainer);

    var viewHtml = '<div id="nbf-layout-header" style="padding:10px 14px; border-bottom:1px solid var(--nbf-bld); display:flex; flex-direction:column; gap:8px; background:var(--nbf-alt);">';
    viewHtml += '  <div id="nbf-title-row" style="display:flex; align-items:center; gap:8px; flex-wrap:nowrap; width:100%;">';
    viewHtml += '    <button id="nbf-btn-close" title="Close Nuclear Family" style="flex:0 0 auto; padding:6px 10px; border:1px solid var(--nbf-btn-border); border-radius:6px; font-size:12px; cursor:pointer; background:var(--nbf-btn-base); color:var(--nbf-txt); font-weight:600; white-space:nowrap;">✕ Close</button>';
    viewHtml += '    <span style="font-size:15px; font-weight:600; color:var(--nbf-txt); white-space:nowrap;">Nuclear Family Engine</span>';
    viewHtml += '    <span style="font-size:10px; color:var(--nbf-mut); background:var(--nbf-bdg); border:1px solid var(--nbf-bld); padding:1px 5px; border-radius:4px;">v' + ENGINE_VERSION + '</span>';
    viewHtml += '    <button id="nbf-ctrl-theme" style="font-size:13px; background:none; border:none; cursor:pointer; padding:2px 4px;">' + (STATE_DARK_MODE ? '☀️' : '🌙') + '</button>';
    viewHtml += '  </div>';
    viewHtml += '  <div id="nbf-main-nav-row" style="display:flex; align-items:center; justify-content:space-between; gap:8px; width:100%;">';
    viewHtml += '    <div style="display:flex; gap:4px; flex-wrap:wrap;">';
    viewHtml += '      <button id="nbf-tab-leaderboard" class="nbf-tab-btn active">Leaderboard</button>';
    viewHtml += '      <button id="nbf-tab-setup" class="nbf-tab-btn">League Setup</button>';
    viewHtml += '      <button id="nbf-tab-urt" class="nbf-tab-btn">🏁 URT Wizard</button>';
    viewHtml += '      <button id="nbf-tab-standings" class="nbf-tab-btn">🏆 Standings</button>';
    viewHtml += '      <button id="nbf-tab-help" class="nbf-tab-btn">Help Central</button>';
    viewHtml += '      <button id="nbf-tab-stewards" class="nbf-tab-btn">Control Center</button>';
    viewHtml += '    </div>';
    viewHtml += '  </div>';

    viewHtml += '  <div id="nbf-context-controls" style="display:flex; gap:6px; flex-wrap:wrap; align-items:center; width:100%;">';
    viewHtml += '    <select id="nbf-field-faction" style="padding:6px; border:1px solid var(--nbf-btn-border); border-radius:6px; font-size:12px; min-width:130px; background:var(--nbf-field-bg); color:var(--nbf-txt);"><option value="all">All Factions</option>';
    TARGET_FACTIONS.forEach(function(fac) { viewHtml += '<option value="' + fac.id + '">' + fac.name + '</option>'; });
    viewHtml += '    </select>';
    viewHtml += '    <input type="text" name="username" autocomplete="username" tabindex="-1" aria-hidden="true" style="position:absolute; left:-9999px; top:-9999px; width:1px; height:1px; opacity:0;" />';
    viewHtml += '    <input type="password" name="password" autocomplete="current-password" tabindex="-1" aria-hidden="true" style="position:absolute; left:-9999px; top:-9999px; width:1px; height:1px; opacity:0;" />';
    viewHtml += '    <input id="nbf-field-search" type="text" role="searchbox" readonly name="nf_' + Math.random().toString(36).slice(2) + '_driver_filter" placeholder="Search driver name..." autocomplete="new-password" autocorrect="off" autocapitalize="none" spellcheck="false" inputmode="search" data-lpignore="true" data-1p-ignore="true" data-form-type="other" aria-autocomplete="none" style="padding:6px 8px; border:1px solid var(--nbf-btn-border); border-radius:6px; font-size:12px; width:160px; background:var(--nbf-field-bg); color:var(--nbf-txt);" />';
    viewHtml += '    <select id="nbf-field-sort" style="padding:6px; border:1px solid var(--nbf-btn-border); border-radius:6px; font-size:12px; background:var(--nbf-field-bg); color:var(--nbf-txt);"><option value="racing_skill">Skill</option><option value="racing_ratio">Efficiency %</option><option value="racing_wins">Wins</option><option value="racing_points">Points</option><option value="handicap">Handicap</option><option value="name">Name</option></select>';
    viewHtml += '    <select id="nbf-field-direction" style="padding:6px; border:1px solid var(--nbf-btn-border); border-radius:6px; font-size:12px; background:var(--nbf-field-bg); color:var(--nbf-txt);"><option value="desc">Desc</option><option value="asc">Asc</option></select>';
    viewHtml += '    <button id="nbf-btn-sync" style="padding:6px 10px; border:1px solid var(--nbf-btn-border); border-radius:6px; font-size:12px; cursor:pointer; background:#16a34a; color:#fff; font-weight:600;">🔄 Sync</button>';

    viewHtml += '    <button id="nbf-btn-csv" style="padding:6px 12px; border:1px solid var(--nbf-btn-border); border-radius:6px; font-size:12px; cursor:pointer; background:var(--nbf-btn-acc); color:var(--nbf-btn-acc-txt); font-weight:600;">📥 Export</button>';
    viewHtml += '    <span id="nbf-txt-counter" style="font-size:11px; color:var(--nbf-txt); background:var(--nbf-bdg); padding:4px 8px; border-radius:20px; margin-left:auto;">Loading...</span>';
    viewHtml += '    <span id="nbf-txt-cache" style="font-size:11px; font-weight:600;"></span>';
    viewHtml += '  </div>';
    viewHtml += '</div>';
    viewHtml += '<div id="nbf-layout-duel" style="display:none; padding:10px 14px; background:linear-gradient(90deg, #312e81, #1e1b4b); color:#fff; border-bottom:1px solid #4338ca; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px;"></div>';
    viewHtml += '<div id="nbf-layout-summary" style="display:flex; gap:6px; padding:10px 14px; border-bottom:1px solid var(--nbf-bld); flex-wrap:wrap; background:var(--nbf-alt2);"></div>';
    viewHtml += '<div id="nbf-layout-progress" style="text-align:center; font-size:11px; color:#1e40af; font-weight:bold; padding:6px 0; background:#eff6ff; border-bottom:1px solid #bfdbfe; display:none;"></div>';
    viewHtml += '<div id="nbf-frame-scrollbox" style="background:var(--nbf-main);"><div id="nbf-layout-body"></div></div>';

    modalContainer.innerHTML = viewHtml;
    backdropMask.appendChild(modalContainer);
    document.body.appendChild(backdropMask);

    nbfBindOnce(document.getElementById('nbf-btn-close'), 'click', function() { if (backdropMask.parentNode) backdropMask.parentNode.removeChild(backdropMask); }, 'modal_close');
    backdropMask.addEventListener('click', function(e) { if (e.target === backdropMask) backdropMask.parentNode.removeChild(backdropMask); });

    nbfBindOnce(document.getElementById('nbf-tab-leaderboard'), 'click', function() { switchViewRoute('leaderboard'); }, 'tab_leaderboard');
    nbfBindOnce(document.getElementById('nbf-tab-setup'), 'click', function() { switchViewRoute('setup'); }, 'tab_setup');
    nbfBindOnce(document.getElementById('nbf-tab-urt'), 'click', function() { switchViewRoute('urt'); }, 'tab_urt');
    nbfBindOnce(document.getElementById('nbf-tab-stewards'), 'click', function() { switchViewRoute('stewards'); }, 'tab_stewards');
    nbfBindOnce(document.getElementById('nbf-tab-standings'), 'click', function() { switchViewRoute('standings'); }, 'tab_standings');
    nbfBindOnce(document.getElementById('nbf-tab-help'), 'click', function() { switchViewRoute('help'); }, 'tab_help');

    nbfBindOnce(document.getElementById('nbf-field-faction'), 'change', function() { routerViewRefresh(); }, 'field_faction');
    var searchField = document.getElementById('nbf-field-search');
    if (searchField) {
      searchField.value = '';
      searchField.setAttribute('autocomplete', 'new-password');
      searchField.setAttribute('readonly', 'readonly');

      window.setTimeout(function() {
        if (searchField) {
          searchField.value = '';
          searchField.removeAttribute('readonly');
        }
      }, 500);

      searchField.addEventListener('focus', function() {
        var field = this;
        window.setTimeout(function() {
          field.removeAttribute('readonly');
          if (field.value && field.value.indexOf('@') !== -1) {
            field.value = '';
            routerViewRefresh();
          }
        }, 0);
      });

      nbfBindOnce(searchField, 'input', function() { nbfDebouncedRouterRefresh(); }, 'driver_search_input');
    }
    nbfBindOnce(document.getElementById('nbf-field-sort'), 'change', function() { routerViewRefresh(); }, 'field_sort');
    nbfBindOnce(document.getElementById('nbf-field-direction'), 'change', function() { routerViewRefresh(); }, 'field_direction');

    nbfBindOnce(document.getElementById('nbf-btn-csv'), 'click', processDataExportToCSV, 'csv_export');
    nbfBindOnce(document.getElementById('nbf-btn-sync'), 'click', function() { if (!FLAG_IS_FETCHING) baseCacheRouter(true); }, 'sync');

    nbfBindOnce(document.getElementById('nbf-ctrl-theme'), 'click', function() {
      STATE_DARK_MODE = !STATE_DARK_MODE;
      localStorage.setItem(CONFIG_THEME_KEY, STATE_DARK_MODE ? 'dark' : 'light');
      var themeBtn = document.getElementById('nbf-ctrl-theme');
      if (themeBtn) themeBtn.textContent = STATE_DARK_MODE ? '☀️' : '🌙';
      dynamicCSSRefresh();
      applyModalThemeMatrix(modalContainer);
      routerViewRefresh();
    }, 'theme_toggle');

    if (!STATE_API_KEY) { displayKeySetupPanel(modalContainer, function() { baseCacheRouter(true); }); } else { baseCacheRouter(false); }
    window.setTimeout(processUploadQueue, 1000);
  }

  function displayKeySetupPanel(modalWrapper, triggerOnSuccess) {
    var layoutBody = document.getElementById('nbf-layout-body');
    if (!layoutBody) return;
    switchViewRoute('leaderboard');
    var subControls = document.getElementById('nbf-context-controls');
    if (subControls) subControls.style.display = 'none';

    var keyLength = STATE_API_KEY ? STATE_API_KEY.trim().length : 0;
    var cleanMask = '';
    if (keyLength > 0) {
      cleanMask = STATE_API_KEY.trim().slice(0, 4);
      for (var m = 0; m < Math.max(0, keyLength - 4); m++) { cleanMask += '•'; }
    }

    var initializationHtml = '<div style="display:flex; flex-direction:column; align-items:center; justify-content:center; padding:3rem; background:var(--nbf-main);">';
    initializationHtml += '<div style="width:100%; max-width:420px; background:var(--nbf-alt2); border:1px solid var(--nbf-bld); border-radius:10px; padding:24px 20px;">';
    initializationHtml += '<div style="font-size:15px; font-weight:600; color:var(--nbf-txt); margin-bottom:4px;">Enter Family Alliance Key</div>';
    initializationHtml += '<div style="font-size:12px; color:var(--nbf-mut); margin-bottom:16px; line-height:1.5;">Saved locally inside your browser sandbox structure. Only explicitly shared with <code style="font-size:11px; background:var(--nbf-bdg); color:var(--nbf-txt); padding:1px 5px; border-radius:4px;">api.torn.com</code>.</div>';
    initializationHtml += '<div style="position:relative; display:flex; align-items:center; margin-bottom:12px; width:100%;">';
    initializationHtml += '<input id="nbf-auth-entry" type="password" placeholder="' + (cleanMask ? 'Current: ' + cleanMask : 'Paste limited API key here...') + '" autocomplete="off" style="width:100%; padding:8px 36px 8px 10px; border:1px solid var(--nbf-btn-border); border-radius:6px; font-size:13px; box-sizing:border-box; background:var(--nbf-field-bg); color:var(--nbf-txt);" />';
    initializationHtml += '<button id="nbf-auth-reveal" style="position:absolute; right:10px; background:none; border:none; cursor:pointer; font-size:14px; color:var(--nbf-mut); padding:0;">👁</button></div>';
    initializationHtml += '<div id="nbf-auth-warning" style="font-size:11px; color:#c62828; margin-bottom:8px; display:none;">Please enter a valid API key.</div>';
    initializationHtml += '<div style="display:flex; gap:8px; margin-top:4px;"><button id="nbf-auth-commit" style="flex:1; padding:9px; background:#6366f1; color:#fff; border:none; border-radius:6px; font-size:13px; font-weight:600; cursor:pointer;">Save and Load Data</button>';
    initializationHtml += (STATE_API_KEY ? '<button id="nbf-auth-wipe" style="padding:9px 14px; background:var(--nbf-field-bg); color:#c62828; border:1px solid #fca5a5; border-radius:6px; font-size:13px; cursor:pointer;">Clear</button>' : '');
    initializationHtml += '</div></div></div>';

    layoutBody.innerHTML = initializationHtml;

    document.getElementById('nbf-auth-reveal').addEventListener('click', function() {
      var field = document.getElementById('nbf-auth-entry');
      field.type = field.type === 'password' ? 'text' : 'password';
    });
    var purgeButton = document.getElementById('nbf-auth-wipe');
    if (purgeButton) {
      purgeButton.addEventListener('click', function() {
        STATE_API_KEY = '';
        secureDeleteValue(CONFIG_STORAGE_KEY);
        document.getElementById('nbf-auth-entry').value = '';
        document.getElementById('nbf-auth-entry').placeholder = 'Paste limited API key here...';
        purgeButton.parentNode.removeChild(purgeButton);
      });
    }

    document.getElementById('nbf-auth-commit').addEventListener('click', function() {
      var field = document.getElementById('nbf-auth-entry');
      var standardValue = field.value.trim();
      if (!standardValue && !STATE_API_KEY) { document.getElementById('nbf-auth-warning').style.display = 'block'; return; }
      if (standardValue) { STATE_API_KEY = standardValue; secureSetValue(CONFIG_STORAGE_KEY, STATE_API_KEY); }
      if (subControls) subControls.style.display = 'flex';
      layoutBody.innerHTML = '<p style="padding:2rem; text-align:center; color:var(--nbf-mut);">Preparing connections...</p>';
      triggerOnSuccess();
    });
  }

  // ============================================================
  // STEWARD PANEL
  // ============================================================


  /**********************************************************************
   * BOOK 06 — ROUTER & NAVIGATION
   *
   * Purpose:
   *     Controls active tabs and delegates rendering to the correct feature shelf.
   *
   * Contains:
   *     - switchViewRoute()
   *     - routerViewRefresh()
   *
   * Dependencies:
   *     - Dashboard Shell
   *     - Leaderboard
   *     - League
   *     - Standings
   *     - Stewards
   *     - Help
   **********************************************************************/

  function switchViewRoute(targetTab) {
    

    STATE_ACTIVE_TAB = targetTab;
    var tabs = ['leaderboard', 'setup', 'urt', 'stewards', 'standings', 'help'];
    tabs.forEach(function(t) {
      var btn = document.getElementById('nbf-tab-' + t);
      if (btn) { btn.classList.toggle('active', t === targetTab); }
    });
    var subControls = document.getElementById('nbf-context-controls');
    var summaryLine = document.getElementById('nbf-layout-summary');
    var duelBar     = document.getElementById('nbf-layout-duel');
    if (targetTab === 'leaderboard') {
      if (subControls) subControls.style.display = 'flex';
      if (summaryLine) summaryLine.style.display = 'flex';
      if (duelBar && STATE_COMPARE_A && STATE_COMPARE_B) duelBar.style.display = 'flex';
    } else {
      if (subControls) subControls.style.display = 'none';
      if (summaryLine) summaryLine.style.display = 'none';
      if (duelBar) duelBar.style.display = 'none';
    }
    routerViewRefresh();
  }

  function routerViewRefresh() {
    if (STATE_ACTIVE_TAB === 'leaderboard') {
      runTableRenderer();
      refreshSummaryCards();
    } else if (STATE_ACTIVE_TAB === 'setup') {
      renderSetupPanelContent();
    } else if (STATE_ACTIVE_TAB === 'stewards') {
      renderStewardPanelContent();
    } else if (STATE_ACTIVE_TAB === 'standings') {
      renderStandingsPanelContent();
    } else if (STATE_ACTIVE_TAB === 'urt') {
      renderURTWizardPanelContent();
    } else if (STATE_ACTIVE_TAB === 'help') {
      renderHelpPanelContent();
    }
  }

  // ============================================================
  // API KEY SETUP PANEL
  // ============================================================


  /**********************************************************************
   * BOOK 07 — LEADERBOARD ENGINE
   *
   * Purpose:
   *     Handles driver filtering, sorting, summary cards, table rendering, and comparison mode.
   *
   * Contains:
   *     - parseRuntimePipeline()
   *     - runTableRenderer()
   *     - refreshSummaryCards()
   *     - executeInteractiveComparison()
   *
   * Dependencies:
   *     - Runtime State
   *     - Utilities
   *     - Router
   **********************************************************************/

  function parseRuntimePipeline() {
    var facEl = document.getElementById('nbf-field-faction');
    var selectedFactionId = facEl ? facEl.value : 'all';
    var searchEl = document.getElementById('nbf-field-search');
    var filteringKey = (searchEl ? searchEl.value : '').toLowerCase();
    var sortEl = document.getElementById('nbf-field-sort');
    var sortedProperty = sortEl ? sortEl.value : 'racing_skill';
    var dirEl = document.getElementById('nbf-field-direction');
    var directionMode = dirEl ? dirEl.value : 'desc';

    var dataPool = RUNTIME_MEMBERS.filter(function(item) {
      if (selectedFactionId !== 'all' && String(item.factionId) !== selectedFactionId) return false;
      return item.name.toLowerCase().indexOf(filteringKey) !== -1;
    });

    dataPool.forEach(function(item) {
      var skill = item.racing_skill !== undefined ? item.racing_skill : 0;
      item.handicap = Math.max(0, RUNTIME_MAX_SKILL - skill);
    });

    dataPool.sort(function(alpha, beta) {
      var nodeA = alpha[sortedProperty] !== undefined ? alpha[sortedProperty] : 0;
      var nodeB = beta[sortedProperty] !== undefined ? beta[sortedProperty] : 0;
      if (typeof nodeA === 'string') { nodeA = nodeA.toLowerCase(); nodeB = nodeB.toLowerCase(); }
      if (nodeA < nodeB) return directionMode === 'asc' ? -1 : 1;
      if (nodeA > nodeB) return directionMode === 'asc' ?  1 : -1;
      return 0;
    });

    return dataPool;
  }

  function runTableRenderer() {
    var dataset = parseRuntimePipeline();
    var separationLineStyle  = STATE_DARK_MODE ? 'border-bottom:1px solid #1f2937;' : 'border-bottom:1px solid #f1f5f9;';
    var dynamicAnchorColor   = STATE_DARK_MODE ? '#60a5fa' : '#1d6fa4';
    var descriptionMutedText = STATE_DARK_MODE ? '#9ca3af' : '#475569';
    var highlightBoldText    = STATE_DARK_MODE ? '#f3f4f6' : '#0f172a';

    var markupRows = dataset.map(function(player, slot) {
      var absoluteSkill   = player.racing_skill !== undefined ? player.racing_skill : 0;
      var progressWidth   = RUNTIME_MAX_SKILL > 0 ? Math.round((absoluteSkill / RUNTIME_MAX_SKILL) * 100) : 0;
      var badgeObject     = resolveRankBadge(absoluteSkill);
      var calculatedRatio = (player.racing_ratio !== undefined ? player.racing_ratio : 0).toFixed(1) + '%';
      var handicapDisplay = player.handicap !== undefined ? '+' + player.handicap.toFixed(1) : '0.0';
      var rowClass = '';
      if (String(player.id) === STATE_COMPARE_A || String(player.id) === STATE_COMPARE_B) { rowClass = ' class="nbf-row-selected"'; }

      var rowString = '<tr' + rowClass + ' style="' + separationLineStyle + ' cursor:pointer;" data-pid="' + player.id + '">';
      rowString += '<td style="padding:8px 14px; color:var(--nbf-mut);">' + (slot + 1) + '</td>';
      rowString += '<td style="padding:8px 4px;"><a href="https://www.torn.com/profiles.php?XID=' + player.id + '" target="_blank" style="color:' + dynamicAnchorColor + '; text-decoration:none; font-weight:600;" onclick="event.stopPropagation();">' + player.name + '</a></td>';
      rowString += '<td style="padding:8px 4px; color:' + descriptionMutedText + '; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:120px;" title="' + player.factionName + '">' + (player.factionName || '—') + '</td>';
      rowString += '<td style="padding:8px 4px;"><span style="background:' + badgeObject.bg + '; color:' + badgeObject.text + '; font-size:10px; padding:1px 6px; border-radius:20px;">' + badgeObject.title + '</span></td>';
      rowString += '<td style="padding:8px 4px;"><div style="display:flex; align-items:center; gap:4px;"><div style="flex:1; height:5px; border-radius:3px; background:var(--nbf-bdg); min-width:40px;"><div style="width:' + progressWidth + '%; height:100%; border-radius:3px; background:#6366f1;"></div></div><span style="font-size:11px; color:' + descriptionMutedText + '; min-width:28px; text-align:right;">' + absoluteSkill.toFixed(2) + '</span></div></td>';
      rowString += '<td style="padding:8px 4px; color:' + descriptionMutedText + '; text-align:right;">' + (player.racing_wins !== undefined ? player.racing_wins : '—') + '</td>';
      rowString += '<td style="padding:8px 4px; color:' + descriptionMutedText + '; text-align:right;">' + (player.races_entered !== undefined ? player.races_entered : '—') + '</td>';
      rowString += '<td style="padding:8px 4px; font-weight:600; color:' + highlightBoldText + '; text-align:right;">' + calculatedRatio + '</td>';
      rowString += '<td style="padding:8px 4px; color:' + descriptionMutedText + '; text-align:right;">' + (player.racing_points !== undefined ? player.racing_points : '—') + '</td>';
      rowString += '<td style="padding:8px 14px 8px 4px; font-weight:600; color:#e11d48; text-align:right;">' + handicapDisplay + '</td>';
      rowString += '</tr>';
      return rowString;
    }).join('');

    var targetBodyDOM = document.getElementById('nbf-layout-body');
    if (!targetBodyDOM) return;
    targetBodyDOM.innerHTML = '<table id="nbf-table-view"><thead><tr><th>#</th><th>Driver</th><th>Faction</th><th>Class Tier</th><th>Skill Matrix</th><th style="text-align:right;">Wins</th><th style="text-align:right;">Runs</th><th style="text-align:right;">Efficiency</th><th style="text-align:right;">Pts</th><th style="text-align:right;">Handicap</th></tr></thead><tbody>' + markupRows + '</tbody></table>';

    var rows = targetBodyDOM.querySelectorAll('tbody tr');
    for (var r = 0; r < rows.length; r++) {
      rows[r].addEventListener('click', function() {
        executeInteractiveComparison(this.getAttribute('data-pid'));
      });
    }

    var totalCounterNode = document.getElementById('nbf-txt-counter');
    if (totalCounterNode) { totalCounterNode.textContent = dataset.length + ' Drivers Filtered'; }
  }

  function refreshSummaryCards() {
    var summaryWrapper = document.getElementById('nbf-layout-summary');
    if (!summaryWrapper) return;
    if (!RUNTIME_MEMBERS || RUNTIME_MEMBERS.length === 0) {
      summaryWrapper.innerHTML = '<div style="color:var(--nbf-mut); padding:4px 0;">' + (FLAG_IS_FETCHING ? 'Sync in progress — faction rosters are loading.' : 'No active dataset pool loaded. Please run network synchronization.') + '</div>';
      return;
    }

    var driversCount = RUNTIME_MEMBERS.length;
    var trackingWins = 0, trackingRuns = 0, accumulatedSkill = 0;
    for (var i = 0; i < driversCount; i++) {
      trackingWins     += (RUNTIME_MEMBERS[i].racing_wins  || 0);
      trackingRuns     += (RUNTIME_MEMBERS[i].races_entered || 0);
      accumulatedSkill += (RUNTIME_MEMBERS[i].racing_skill  || 0);
    }

    var networkAverageSkill = (accumulatedSkill / driversCount).toFixed(2);
    var generalEfficiency   = trackingRuns > 0 ? ((trackingWins / trackingRuns) * 100).toFixed(1) + '%' : '0.0%';

    summaryWrapper.innerHTML =
      renderStatModule('Total Pool', driversCount) +
      renderStatModule('Combined Wins', trackingWins.toLocaleString()) +
      renderStatModule('Alliance Runs', trackingRuns.toLocaleString()) +
      renderStatModule('Average Skill', networkAverageSkill) +
      renderStatModule('Win Ratio', generalEfficiency);
  }

  // ============================================================
  // DRIVER COMPARISON (DUEL BAR)
  // ============================================================

  function executeInteractiveComparison(selectedId) {
    if (!selectedId) return;
    if (STATE_COMPARE_A === selectedId)      { STATE_COMPARE_A = ''; }
    else if (STATE_COMPARE_B === selectedId) { STATE_COMPARE_B = ''; }
    else if (!STATE_COMPARE_A)               { STATE_COMPARE_A = selectedId; }
    else if (!STATE_COMPARE_B)               { STATE_COMPARE_B = selectedId; }
    else                                     { STATE_COMPARE_A = selectedId; STATE_COMPARE_B = ''; }

    var duelBar = document.getElementById('nbf-layout-duel');
    if (!STATE_COMPARE_A || !STATE_COMPARE_B) {
      if (duelBar) duelBar.style.display = 'none';
      runTableRenderer();
      return;
    }

    var driverObjA = null, driverObjB = null;
    for (var i = 0; i < RUNTIME_MEMBERS.length; i++) {
      if (String(RUNTIME_MEMBERS[i].id) === STATE_COMPARE_A) driverObjA = RUNTIME_MEMBERS[i];
      if (String(RUNTIME_MEMBERS[i].id) === STATE_COMPARE_B) driverObjB = RUNTIME_MEMBERS[i];
    }

    if (!driverObjA || !driverObjB) {
      if (duelBar) duelBar.style.display = 'none';
      runTableRenderer();
      return;
    }

    if (duelBar) {
      duelBar.style.display = 'flex';
      var skillDiff  = (driverObjA.racing_skill || 0) - (driverObjB.racing_skill || 0);
      var leaderText = skillDiff > 0
        ? driverObjA.name + ' leads by +' + skillDiff.toFixed(2)
        : (skillDiff < 0 ? driverObjB.name + ' leads by +' + Math.abs(skillDiff).toFixed(2) : 'Perfectly Matched');

      duelBar.innerHTML =
        '<div style="font-weight:600; font-size:12px;">📊 Matchup: <span style="color:#6366f1;">' + driverObjA.name + '</span> (' + (driverObjA.racing_skill || 0).toFixed(2) + ') vs <span style="color:#ec4899;">' + driverObjB.name + '</span> (' + (driverObjB.racing_skill || 0).toFixed(2) + ')</div>' +
        '<div style="font-size:12px; font-weight:bold; background:rgba(255,255,255,0.1); padding:4px 10px; border-radius:4px;">' + leaderText + '</div>' +
        '<button id="nbf-btn-duel-clear" style="background:none; border:1px solid rgba(255,255,255,0.3); color:#fff; padding:2px 8px; border-radius:4px; cursor:pointer; font-size:11px;">Clear Context</button>';

      document.getElementById('nbf-btn-duel-clear').addEventListener('click', function(e) {
        e.stopPropagation();
        STATE_COMPARE_A = ''; STATE_COMPARE_B = '';
        duelBar.style.display = 'none';
        runTableRenderer();
      });
    }
    runTableRenderer();
  }




  /**********************************************************************
   * BOOK 08 — LEAGUE SETUP ENGINE
   *
   * Purpose:
   *     Handles competition setup UI, team draft generation, tracks, laps, and handicap toggles.
   *
   * Contains:
   *     - renderSetupPanelContent()
   *     - processSnakeDraftCalculations()
   *     - renderDraftZoneMarkup()
   *
   * Dependencies:
   *     - Runtime State
   *     - Storage
   *     - Leaderboard data
   **********************************************************************/

  function renderSetupPanelContent() {
    var targetContainer = document.getElementById('nbf-layout-body');
    if (!targetContainer) return;

    var selectedCount = (LEAGUE_STATE.selectedTracks || []).length;
    var dropdownLabel = selectedCount === 0 ? "Select Tracks..." : selectedCount + " Tracks Selected";

    var panelHtml = '<div style="padding:24px; max-width:840px; margin:0 auto; background:var(--nbf-main); font-family:sans-serif;">';
    panelHtml += '<div style="margin-bottom:20px; border-bottom:1px solid var(--nbf-bld); padding-bottom:12px;">';
    panelHtml += '  <h2 style="margin:0; font-size:16px; font-weight:600; color:var(--nbf-txt);">Tournament & League Setup Profile</h2>';
    panelHtml += '  <p style="margin:4px 0 0 0; font-size:12px; color:var(--nbf-mut);">Configure tracks, structural format rules, and balance algorithms for your active alliance tournament session.</p>';
    panelHtml += '</div>';

    panelHtml += '<div style="display:grid; grid-template-columns:1fr 1fr; gap:20px; margin-bottom:24px;">';

    // Column 1: Format & Balance
    panelHtml += '<div style="background:var(--nbf-alt2); border:1px solid var(--nbf-bld); border-radius:8px; padding:16px; display:flex; flex-direction:column; gap:14px;">';
    panelHtml += '  <h3 style="margin:0; font-size:13px; font-weight:600; color:var(--nbf-txt); border-bottom:1px solid var(--nbf-bld); padding-bottom:6px;">Format & Balance Settings</h3>';

    panelHtml += '  <div style="display:flex; flex-direction:column; gap:4px;"><label style="font-size:11px; color:var(--nbf-mut); font-weight:600;">System Format</label>';
    panelHtml += '    <select id="nbf-cfg-type" style="padding:8px; border:1px solid var(--nbf-btn-border); border-radius:6px; background:var(--nbf-field-bg); color:var(--nbf-txt); font-size:12px; width:100%;"><option value="solo"' + (LEAGUE_STATE.compType === 'solo' ? ' selected' : '') + '>Individual Solo Race</option><option value="teams"' + (LEAGUE_STATE.compType === 'teams' ? ' selected' : '') + '>Alliance Squad Draft</option></select></div>';

    var teamsVis = (LEAGUE_STATE.compType === 'teams') ? 'display:flex;' : 'display:none;';
    var soloVis  = (LEAGUE_STATE.compType === 'solo')  ? 'display:flex;' : 'display:none;';

    panelHtml += '  <div id="nbf-wrap-teamcount" style="' + teamsVis + ' flex-direction:column; gap:4px;"><label style="font-size:11px; color:var(--nbf-mut); font-weight:600;">Team Count</label>';
    panelHtml += '    <input id="nbf-cfg-teams" type="number" min="2" max="12" value="' + LEAGUE_STATE.teamCount + '" style="padding:8px; border:1px solid var(--nbf-btn-border); border-radius:6px; background:var(--nbf-field-bg); color:var(--nbf-txt); font-size:12px; width:100%; box-sizing:border-box;" /></div>';

    panelHtml += '  <div id="nbf-wrap-handicapstoggle" style="' + soloVis + ' flex-direction:column; gap:4px;"><label style="font-size:11px; color:var(--nbf-mut); font-weight:600;">Automated Settings</label>';
    panelHtml += '    <label style="display:flex; align-items:center; gap:8px; padding:8px; background:var(--nbf-field-bg); border:1px solid var(--nbf-btn-border); border-radius:6px; cursor:pointer; font-size:12px; color:var(--nbf-txt); font-weight:normal;">';
    panelHtml += '      <input id="nbf-cfg-usehandicaps" type="checkbox"' + (LEAGUE_STATE.useHandicaps !== false ? ' checked' : '') + ' style="margin:0; cursor:pointer;" /> Enable Skill Class Handicaps (KISS Matrix)';
    panelHtml += '    </label></div>';

    panelHtml += '  <div style="display:flex; flex-direction:column; gap:4px;"><label style="font-size:11px; color:var(--nbf-mut); font-weight:600;">Scoring Rules ' + createTooltip('Standard tracks pure positions. Class handicaps apply automated point variations to post-race standings.') + '</label>';
    panelHtml += '    <select id="nbf-cfg-scoring" style="padding:8px; border:1px solid var(--nbf-btn-border); border-radius:6px; background:var(--nbf-field-bg); color:var(--nbf-txt); font-size:12px; width:100%;"><option value="standard"' + (LEAGUE_STATE.scoringType === 'standard' ? ' selected' : '') + '>Standard Points Hierarchy</option><option value="handicap"' + (LEAGUE_STATE.scoringType === 'handicap' ? ' selected' : '') + '>Dynamic Skill Equalized</option></select></div>';
    panelHtml += '</div>';

    // Column 2: Track & Scope
    panelHtml += '<div style="background:var(--nbf-alt2); border:1px solid var(--nbf-bld); border-radius:8px; padding:16px; display:flex; flex-direction:column; gap:14px;">';
    panelHtml += '  <h3 style="margin:0; font-size:13px; font-weight:600; color:var(--nbf-txt); border-bottom:1px solid var(--nbf-bld); padding-bottom:6px;">Track & Tournament Scope</h3>';

    panelHtml += '  <div style="display:flex; flex-direction:column; gap:4px;"><label style="font-size:11px; color:var(--nbf-mut); font-weight:600;">League Scope Context</label>';
    panelHtml += '    <select id="nbf-cfg-scope" style="padding:8px; border:1px solid var(--nbf-btn-border); border-radius:6px; background:var(--nbf-field-bg); color:var(--nbf-txt); font-size:12px; width:100%;"><option value="all"' + (LEAGUE_STATE.scopeType === 'all' ? ' selected' : '') + '>All Nuclear Family Factions</option><option value="single"' + (LEAGUE_STATE.scopeType === 'single' ? ' selected' : '') + '>Single Faction of Choice</option></select></div>';

    var choiceVis = (LEAGUE_STATE.scopeType === 'single') ? 'display:flex;' : 'display:none;';
    panelHtml += '  <div id="nbf-cfg-scope-faction-wrap" style="' + choiceVis + ' flex-direction:column; gap:4px;"><label style="font-size:11px; color:var(--nbf-mut); font-weight:600;">Target Faction Profile</label>';
    panelHtml += '    <select id="nbf-cfg-scope-faction" style="padding:8px; border:1px solid var(--nbf-btn-border); border-radius:6px; background:var(--nbf-field-bg); color:var(--nbf-txt); font-size:12px; width:100%;">';
    TARGET_FACTIONS.forEach(function(fac) {
      panelHtml += '<option value="' + fac.id + '"' + (String(LEAGUE_STATE.scopeFactionId) === String(fac.id) ? ' selected' : '') + '>' + fac.name + '</option>';
    });
    panelHtml += '  </select></div>';

    panelHtml += '  <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">';
    panelHtml += '    <div style="display:flex; flex-direction:column; gap:4px; position:relative;"><label style="font-size:11px; color:var(--nbf-mut); font-weight:600;">Track Playlist</label>';
    panelHtml += '      <button id="nbf-dropdown-trigger" style="padding:8px; text-align:left; border:1px solid var(--nbf-btn-border); border-radius:6px; background:var(--nbf-field-bg); color:var(--nbf-txt); font-size:12px; width:100%; cursor:pointer; overflow:hidden; white-space:nowrap; text-overflow:ellipsis;">' + dropdownLabel + ' ▼</button>';
    panelHtml += '      <div id="nbf-dropdown-list" class="nbf-dropdown-menu">';
    AVAILABLE_TRACKS.forEach(function(track) {
      var isChecked = (LEAGUE_STATE.selectedTracks || []).indexOf(track) !== -1 ? ' checked' : '';
      panelHtml += '<label class="nbf-track-option"><input type="checkbox" class="nbf-track-checkbox" value="' + track + '"' + isChecked + ' style="margin:0; cursor:pointer;" /><span style="color:var(--nbf-txt);">' + track + '</span></label>';
    });
    panelHtml += '      </div></div>';

    panelHtml += '    <div style="display:flex; flex-direction:column; gap:4px;"><label style="font-size:11px; color:var(--nbf-mut); font-weight:600;">Target Laps</label>';
    panelHtml += '      <input id="nbf-cfg-laps" type="number" min="1" max="100" value="' + (LEAGUE_STATE.lapsCount || 10) + '" style="padding:8px; border:1px solid var(--nbf-btn-border); border-radius:6px; background:var(--nbf-field-bg); color:var(--nbf-txt); font-size:12px; width:100%; box-sizing:border-box;" /></div>';
    panelHtml += '  </div>';

    panelHtml += '  <div style="margin-top:auto; padding-top:4px;">';
    panelHtml += '    <button id="nbf-cfg-generate" style="padding:10px 20px; background:#6366f1; color:#fff; border:none; border-radius:6px; font-weight:600; cursor:pointer; font-size:12px; width:100%; text-align:center; box-shadow:0 1px 3px rgba(0,0,0,0.1);">⚡ Process Live Standings Matrix</button>';
    panelHtml += '  </div>';
    panelHtml += '</div>';

    panelHtml += '</div>'; // end grid

    panelHtml += '<div id="nbf-cfg-results-zone"></div>';
    panelHtml += '</div>';

    targetContainer.innerHTML = panelHtml;
    bindCompetitionSetupButtons();

    document.getElementById('nbf-cfg-generate').addEventListener('click', processSnakeDraftCalculations);

    
    function syncStateTracker() {
      LEAGUE_STATE.compType      = document.getElementById('nbf-cfg-type').value;
      if (teamInput) LEAGUE_STATE.teamCount = parseInt(teamInput.value) || 4;
      var hcCheck = document.getElementById('nbf-cfg-usehandicaps');
      if (hcCheck) LEAGUE_STATE.useHandicaps = hcCheck.checked;
      LEAGUE_STATE.scoringType    = document.getElementById('nbf-cfg-scoring').value;
      LEAGUE_STATE.scopeType      = document.getElementById('nbf-cfg-scope').value;
      LEAGUE_STATE.scopeFactionId = document.getElementById('nbf-cfg-scope-faction').value;
      LEAGUE_STATE.lapsCount      = parseInt(document.getElementById('nbf-cfg-laps').value) || 10;
      localStorage.setItem(CONFIG_LEAGUE_KEY, JSON.stringify(LEAGUE_STATE));
    }

document.getElementById('nbf-cfg-type').addEventListener('change', function() {
      var wrapTeam     = document.getElementById('nbf-wrap-teamcount');
      var wrapHandicap = document.getElementById('nbf-wrap-handicapstoggle');
      if (this.value === 'solo') {
        if (wrapTeam)     wrapTeam.style.display = 'none';
        if (wrapHandicap) wrapHandicap.style.display = 'flex';
      } else {
        if (wrapTeam)     wrapTeam.style.display = 'flex';
        if (wrapHandicap) wrapHandicap.style.display = 'none';
      }
      syncStateTracker();
    });

    document.getElementById('nbf-cfg-scope').addEventListener('change', function() {
      var wrap = document.getElementById('nbf-cfg-scope-faction-wrap');
      if (wrap) wrap.style.display = (this.value === 'single') ? 'flex' : 'none';
      syncStateTracker();
    });

    var dropTrigger = document.getElementById('nbf-dropdown-trigger');
    var dropMenu    = document.getElementById('nbf-dropdown-list');
    dropTrigger.addEventListener('click', function(e) { e.stopPropagation(); dropMenu.classList.toggle('show'); });
    bindSingletonEvent('setupOutsideClick', document, 'click', function(e) {
      if (dropMenu && !dropTrigger.contains(e.target) && !dropMenu.contains(e.target)) dropMenu.classList.remove('show');
    });

    var checkboxes = targetContainer.querySelectorAll('.nbf-track-checkbox');
    for (var c = 0; c < checkboxes.length; c++) {
      checkboxes[c].addEventListener('change', function() {
        var activeSelections = [];
        var targets = targetContainer.querySelectorAll('.nbf-track-checkbox:checked');
        for (var k = 0; k < targets.length; k++) { activeSelections.push(targets[k].value); }
        LEAGUE_STATE.selectedTracks = activeSelections;
        dropTrigger.textContent = activeSelections.length === 0 ? "Select Tracks..." : activeSelections.length + " Tracks Selected ▼";
        syncStateTracker();
      });
    }

    var teamInput = document.getElementById('nbf-cfg-teams');

    var hcBox = document.getElementById('nbf-cfg-usehandicaps');
    if (hcBox) hcBox.addEventListener('change', syncStateTracker);
    if (teamInput) teamInput.addEventListener('input', syncStateTracker);
    document.getElementById('nbf-cfg-scoring').addEventListener('change', syncStateTracker);
    document.getElementById('nbf-cfg-scope-faction').addEventListener('change', syncStateTracker);
    document.getElementById('nbf-cfg-laps').addEventListener('input', syncStateTracker);

    if (LEAGUE_STATE.compType === 'teams' && LEAGUE_STATE.generatedTeams && LEAGUE_STATE.generatedTeams.length > 0) {
      renderDraftZoneMarkup();
    }
  }

  // ============================================================
  // SNAKE DRAFT CALCULATOR
  // ============================================================

  function processSnakeDraftCalculations() {
    if (LEAGUE_STATE.compType === 'solo') {
      alert('Live standings tracking initialized using individual parameters. Track settings verified successfully.');
      return;
    }

    var rawDataset = RUNTIME_MEMBERS.slice();
    if (!rawDataset || rawDataset.length === 0) {
      alert('The core dashboard dataset cache is currently blank. Please return to the leaderboard and hit Sync.');
      return;
    }

    if (LEAGUE_STATE.scopeType === 'single') {
      rawDataset = rawDataset.filter(function(driver) {
        return String(driver.factionId) === String(LEAGUE_STATE.scopeFactionId);
      });
    }

    if (rawDataset.length === 0) {
      alert('The chosen target faction criteria profile contains 0 matching driver instances inside the loaded cache.');
      return;
    }

    var targetsCount = LEAGUE_STATE.teamCount;
    var arrayBuckets = [];
    for (var t = 0; t < targetsCount; t++) { arrayBuckets.push({ id: t + 1, score: 0, members: [] }); }

    var pool = rawDataset.sort(function(m1, m2) { return (m2.racing_skill || 0) - (m1.racing_skill || 0); });
    var forward = true, pointer = 0;

    for (var p = 0; p < pool.length; p++) {
      arrayBuckets[pointer].members.push(pool[p]);
      arrayBuckets[pointer].score += (pool[p].racing_skill || 0);
      if (forward) {
        if (pointer === targetsCount - 1) { forward = false; } else { pointer++; }
      } else {
        if (pointer === 0) { forward = true; } else { pointer--; }
      }
    }

    LEAGUE_STATE.generatedTeams = arrayBuckets;
    localStorage.setItem(CONFIG_LEAGUE_KEY, JSON.stringify(LEAGUE_STATE));
    renderDraftZoneMarkup();
  }

  function renderDraftZoneMarkup() {
    var zone = document.getElementById('nbf-cfg-results-zone');
    if (!zone || !LEAGUE_STATE.generatedTeams) return;

    var areaHtml = '<div style="display:grid; grid-template-columns:repeat(auto-fill, minmax(240px, 1fr)); gap:12px; background:var(--nbf-main);">';
    LEAGUE_STATE.generatedTeams.forEach(function(squad) {
      var avgVal = squad.members.length > 0 ? (squad.score / squad.members.length).toFixed(2) : '0.00';
      areaHtml += '<div style="background:var(--nbf-alt); border:1px solid var(--nbf-bld); border-radius:8px; padding:12px; display:flex; flex-direction:column; gap:6px;">';
      areaHtml += '  <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--nbf-bld); padding-bottom:6px; margin-bottom:4px;">';
      areaHtml += '    <span style="font-weight:600; font-size:12px; color:var(--nbf-txt);">Squad Pool ' + squad.id + '</span>';
      areaHtml += '    <span style="font-size:10px; font-weight:bold; background:var(--nbf-bdg); color:var(--nbf-mut); padding:2px 6px; border-radius:4px;">Avg: ' + avgVal + '</span>';
      areaHtml += '  </div>';
      squad.members.forEach(function(driver, idx) {
        areaHtml += '<div style="display:flex; justify-content:space-between; font-size:11px; color:var(--nbf-txt); padding:2px 0;">';
        areaHtml += '  <span>' + (idx + 1) + '. ' + driver.name + '</span>';
        areaHtml += '  <span style="color:var(--nbf-mut); font-family:monospace;">' + (driver.racing_skill || 0).toFixed(2) + '</span>';
        areaHtml += '</div>';
      });
      if (squad.members.length === 0) {
        areaHtml += '<div style="font-size:11px; color:var(--nbf-mut); text-align:center; padding:10px 0;">No context distributed.</div>';
      }
      areaHtml += '</div>';
    });
    areaHtml += '</div>';
    zone.innerHTML = areaHtml;
  }

  // ============================================================
  // CSV EXPORT
  // ============================================================


  /**********************************************************************
   * BOOK 09 — STANDINGS ENGINE
   *
   * Purpose:
   *     Displays league standings from Cloudflare or placeholder data.
   *
   * Contains:
   *     - STANDINGS_PLACEHOLDER
   *     - renderStandingsPanelContent()
   *     - drawStandingsTable()
   *
   * Dependencies:
   *     - Cloudflare endpoint
   *     - Theme State
   **********************************************************************/

  // ============================================================
  // LEAGUE STANDINGS PANEL
  // Fetches from CF_STANDINGS_ENDPOINT when live.
  // Falls back to placeholder data when endpoint is still set
  // to the placeholder URL so the UI is fully testable now.
  // ============================================================

  // Placeholder dataset — replace with nothing once CF is live,
  // the live fetch path will take over automatically.
  var STANDINGS_PLACEHOLDER = [
    { rank:1,  name:'CowboyUpp',      faction:'Nuclear Blast',      points:118, wins:3, podiums:5, races:6, best:1 },
    { rank:2,  name:'IronwheelX',     faction:'Nuclear Armageddon', points:97,  wins:2, podiums:4, races:6, best:1 },
    { rank:3,  name:'DriftKing99',    faction:'Nuclear Winter',     points:84,  wins:1, podiums:3, races:5, best:2 },
    { rank:4,  name:'TarmacGhost',    faction:'Nuclear Fusion',     points:76,  wins:1, podiums:2, races:6, best:2 },
    { rank:5,  name:'BlazeRunner',    faction:'Nuclear Clinic',     points:63,  wins:0, podiums:3, races:5, best:3 },
    { rank:6,  name:'OversteerOlaf',  faction:'Nuclear Therapy',    points:55,  wins:0, podiums:2, races:6, best:3 },
    { rank:7,  name:'PedalToMetal',   faction:'Torn Medical',       points:44,  wins:0, podiums:1, races:4, best:4 },
    { rank:8,  name:'SlipstreamSue',  faction:'Evolution',          points:38,  wins:0, podiums:1, races:5, best:4 },
    { rank:9,  name:'ApexHunter',     faction:'Ionization',         points:29,  wins:0, podiums:0, races:4, best:5 },
    { rank:10, name:'GravelTrap',     faction:'Emergency Room',     points:18,  wins:0, podiums:0, races:3, best:6 }
  ];




  function nbfSeriesLabel(raw) {
    raw = String(raw || '').trim();
    return raw || 'Unnamed Series';
  }

  function nbfRoundLabel(raw) {
    raw = String(raw || '').trim();
    return raw || 'Unnamed Round/Event';
  }

  function refreshLeagueSetupAndStandings(options) {
    options = options || {};
    STANDINGS_FILTER_STATE.loadedOnce = false;
    var promises = [];

    try {
      var p1 = fetchChampionshipData();
      if (p1 && typeof p1.then === 'function') promises.push(p1);
    } catch (err1) {}

    try {
      var p2 = fetchCompetitionSetupData();
      if (p2 && typeof p2.then === 'function') promises.push(p2);
    } catch (err2) {}

    window.setTimeout(function() {
      try { loadStandingsCompetitionOptions(true); } catch (err3) {}
      if (options.openStandings) {
        STATE_ACTIVE_TAB = 'standings';
        try { switchViewRoute('standings'); } catch (err4) { renderStandingsPanelContent(); }
      } else if (STATE_ACTIVE_TAB === 'standings') {
        try { renderStandingsPanelContent(); } catch (err5) {}
      }
    }, 250);

    return promises.length ? Promise.allSettled(promises) : Promise.resolve([]);
  }

  function setStandingsScopeAndOpen(scopeValue) {
    STANDINGS_FILTER_STATE.selectedCompetitionId = String(scopeValue || 'all');
    localStorage.setItem(CONFIG_STANDINGS_COMPETITION_KEY, STANDINGS_FILTER_STATE.selectedCompetitionId);
    STATE_ACTIVE_TAB = 'standings';
    try { switchViewRoute('standings'); } catch (err) { renderStandingsPanelContent(); }
  }


  function getStandingsScopeOptions() {
    var options = [];
    var seen = {};

    function addOption(opt) {
      if (!opt || !opt.value || seen[opt.value]) return;
      seen[opt.value] = true;
      options.push(opt);
    }

    ((CHAMPIONSHIP_STATE && CHAMPIONSHIP_STATE.seasons) || []).forEach(function(s) {
      if (!s || !s.id) return;
      addOption({
        value: 'season:' + String(s.id),
        type: 'season',
        group: 'Series',
        id: String(s.id),
        label: 'Series: ' + nbfSeriesLabel(s.name) + (s.year ? ' (' + s.year + ')' : '')
      });
    });

    ((CHAMPIONSHIP_STATE && CHAMPIONSHIP_STATE.events) || []).forEach(function(e) {
      if (!e || !e.id) return;
      addOption({
        value: 'event:' + String(e.id),
        type: 'event',
        group: 'Rounds / Events',
        id: String(e.id),
        season_id: e.season_id ? String(e.season_id) : '',
        label: 'Round/Event: ' + (e.season_name ? nbfSeriesLabel(e.season_name) + ' · ' : '') + 'R' + (e.round_number || '?') + ' · ' + nbfRoundLabel(e.name)
      });
    });

    (STANDINGS_FILTER_STATE.competitions || []).forEach(function(c) {
      if (!c || !c.id) return;
      addOption({
        value: 'competition:' + String(c.id),
        type: 'competition',
        group: 'Templates / Legacy Series',
        id: String(c.id),
        label: 'Series Template: ' + nbfSeriesLabel(c.name) + (c.template_type ? ' · ' + String(c.template_type).toUpperCase() : '') + (c.status ? ' · ' + c.status : '')
      });
    });

    return options;
  }

  function parseStandingsScope(value) {
    value = String(value || 'all');
    if (value === 'all') return { type: 'all', id: '', value: 'all', label: 'All Submitted Races' };

    var parts = value.split(':');
    if (parts.length < 2) return { type: 'all', id: '', value: 'all', label: 'All Submitted Races' };

    var type = parts[0];
    var id = parts.slice(1).join(':');
    var opts = getStandingsScopeOptions();

    for (var i = 0; i < opts.length; i++) {
      if (opts[i].value === value) return opts[i];
    }

    return {
      type: type,
      id: id,
      value: value,
      label: (type === 'season' ? 'Series' : (type === 'event' ? 'Round/Event' : 'Series Template')) + ' #' + id
    };
  }

  function normalizeCompetitionListResponse(payload) {
    if (!payload) return [];
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload.competitions)) return payload.competitions;
    if (Array.isArray(payload.items)) return payload.items;
    if (Array.isArray(payload.data)) return payload.data;
    return [];
  }

  function loadStandingsCompetitionOptions(force) {
    if (STANDINGS_FILTER_STATE.loadingSeries) return;

    if (COMPETITION_SETUP_STATE && Array.isArray(COMPETITION_SETUP_STATE.competitions) && COMPETITION_SETUP_STATE.competitions.length) {
      STANDINGS_FILTER_STATE.competitions = COMPETITION_SETUP_STATE.competitions.map(function(c) {
        return {
          id: String(c.id || c.competition_id || ''),
          name: String(c.name || c.title || ('Competition #' + (c.id || c.competition_id || ''))),
          template_type: String(c.template_type || c.type || ''),
          status: String(c.status || '')
        };
      }).filter(function(c) { return c.id; });
      STANDINGS_FILTER_STATE.loadedOnce = true;
    }

    if (isAdminUnlocked() && CHAMPIONSHIP_STATE && !CHAMPIONSHIP_STATE.loading && !CHAMPIONSHIP_STATE.message && !(CHAMPIONSHIP_STATE.seasons || []).length && !(CHAMPIONSHIP_STATE.events || []).length) {
      window.setTimeout(fetchChampionshipData, 50);
    }

    var now = Date.now();
    if (!force && STANDINGS_FILTER_STATE.loadedOnce) return;
    if (!force && STANDINGS_FILTER_STATE.lastFetchAt && now - STANDINGS_FILTER_STATE.lastFetchAt < 30000) return;

    STANDINGS_FILTER_STATE.loadingSeries = true;
    STANDINGS_FILTER_STATE.lastFetchAt = now;

    backendRequest(CF_COMPETITIONS_ENDPOINT, {
      method: 'GET',
      headers: STATE_ADMIN_TOKEN_SESSION ? { 'Authorization': 'Bearer ' + STATE_ADMIN_TOKEN_SESSION } : {}
    }, 8000)
      .then(function(res) {
        return res.json().then(function(body) {
          if (!res.ok || (body && body.ok === false)) throw new Error(body && body.error ? body.error : 'HTTP ' + res.status);

          STANDINGS_FILTER_STATE.competitions = normalizeCompetitionListResponse(body).map(function(c) {
            return {
              id: String(c.id || c.competition_id || ''),
              name: String(c.name || c.title || ('Competition #' + (c.id || c.competition_id || ''))),
              template_type: String(c.template_type || c.type || ''),
              status: String(c.status || '')
            };
          }).filter(function(c) { return c.id; });

          STANDINGS_FILTER_STATE.loadedOnce = true;
          STANDINGS_FILTER_STATE.message = getStandingsScopeOptions().length ? 'Scope list loaded.' : 'No series or round/events found yet.';
        });
      })
      .catch(function(err) {
        STANDINGS_FILTER_STATE.loadedOnce = true;
        STANDINGS_FILTER_STATE.message = getStandingsScopeOptions().length ? 'Using loaded seasons/events. Competition endpoint unavailable.' : 'Scope list unavailable. Create a season/event or refresh after creating one.';
        console.warn('[NB Racing] Standings scope list unavailable:', err);
      })
      .finally(function() {
        STANDINGS_FILTER_STATE.loadingSeries = false;

        if (force && document.getElementById('nbf-layout-body')) {
          renderStandingsPanelContent();
          return;
        }

        var bar = document.getElementById('nbf-standings-filter-bar');
        if (bar) {
          var tmp = document.createElement('div');
          tmp.innerHTML = renderStandingsCompetitionSelector();
          if (tmp.firstChild) {
            bar.parentNode.replaceChild(tmp.firstChild, bar);
            bindStandingsCompetitionSelector();
          }
        }
      });
  }

  function getSelectedStandingsCompetition() {
    return parseStandingsScope(STANDINGS_FILTER_STATE.selectedCompetitionId || 'all');
  }

  function buildStandingsEndpoint() {
    var selected = getSelectedStandingsCompetition();
    if (!selected || selected.type === 'all' || !selected.id) return CF_STANDINGS_ENDPOINT;

    var base = CF_CHAMPIONSHIP_STANDINGS_ENDPOINT || CF_STANDINGS_ENDPOINT;
    var sep = base.indexOf('?') === -1 ? '?' : '&';

    if (selected.type === 'competition') return base + sep + 'competition_id=' + encodeURIComponent(selected.id);
    if (selected.type === 'season') return base + sep + 'season_id=' + encodeURIComponent(selected.id);
    if (selected.type === 'event') return base + sep + 'event_id=' + encodeURIComponent(selected.id);

    return CF_STANDINGS_ENDPOINT;
  }

  function renderStandingsCompetitionSelector() {
    var selectedValue = String(STANDINGS_FILTER_STATE.selectedCompetitionId || 'all');
    var scopeOptions = getStandingsScopeOptions();

    var options = '<option value="all"' + (selectedValue === 'all' ? ' selected' : '') + '>All Submitted Races</option>';

    var groups = {
      'Series': [],
      'Rounds / Events': [],
      'Templates / Legacy Series': []
    };

    scopeOptions.forEach(function(opt) {
      var group = opt.group || 'Series';
      if (!groups[group]) groups[group] = [];
      groups[group].push(opt);
    });

    function renderGroup(label, items) {
      if (!items.length) return '';
      return '<optgroup label="' + escapeHTML(label) + '">' +
        items.map(function(opt) {
          var cleanLabel = opt.label
            .replace(/^Series: /, '')
            .replace(/^Round\/Event: /, '')
            .replace(/^Series Template: /, '');
          return '<option value="' + escapeHTML(opt.value) + '"' + (opt.value === selectedValue ? ' selected' : '') + '>' + escapeHTML(cleanLabel) + '</option>';
        }).join('') +
      '</optgroup>';
    }

    options += renderGroup('Series', groups['Series']);
    options += renderGroup('Rounds / Events', groups['Rounds / Events']);
    options += renderGroup('Templates / Legacy Series', groups['Templates / Legacy Series']);

    var selected = getSelectedStandingsCompetition();
    var subtitle = selected && selected.type !== 'all'
      ? selected.label.replace(/^Series: |^Round\/Event: |^Series Template: /, '')
      : 'All backend race results';

    var emptyMsg = !scopeOptions.length
      ? '<div style="flex-basis:100%; font-size:11px; color:#b45309;">No Series or Round/Event found yet. Create one in League Setup, then press Refresh.</div>'
      : '';

    return '' +
      '<div id="nbf-standings-filter-bar" style="display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; padding:10px 16px; border-bottom:1px solid var(--nbf-bld); background:var(--nbf-alt2);">' +
      '  <div style="display:flex; flex-direction:column; gap:3px;">' +
      '    <strong style="font-size:12px; color:var(--nbf-txt);">Standings</strong>' +
      '    <span style="font-size:11px; color:var(--nbf-mut);">' + escapeHTML(subtitle) + '</span>' +
      '  </div>' +
      '  <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">' +
      '    <select id="nbf-standings-competition-select" style="min-width:320px; padding:6px 9px; background:var(--nbf-field-bg); color:var(--nbf-txt); border:1px solid var(--nbf-btn-border); border-radius:6px; font-size:12px;">' + options + '</select>' +
      '    <button id="nbf-standings-competition-refresh" style="padding:6px 10px; background:var(--nbf-field-bg); color:var(--nbf-txt); border:1px solid var(--nbf-btn-border); border-radius:6px; font-size:11px; cursor:pointer;">Refresh</button>' +
      '  </div>' +
      emptyMsg +
      (STANDINGS_FILTER_STATE.message ? '<div style="flex-basis:100%; font-size:11px; color:var(--nbf-mut);">' + escapeHTML(STANDINGS_FILTER_STATE.message) + '</div>' : '') +
      '</div>';
  }

  function bindStandingsCompetitionSelector() {
    var select = document.getElementById('nbf-standings-competition-select');
    if (select) nbfBindOnce(select, 'change', function() {
      STANDINGS_FILTER_STATE.selectedCompetitionId = this.value || 'all';
      localStorage.setItem(CONFIG_STANDINGS_COMPETITION_KEY, STANDINGS_FILTER_STATE.selectedCompetitionId);
      renderStandingsPanelContent();
    }, 'standingsScopeSelect');

    var refreshBtn = document.getElementById('nbf-standings-competition-refresh');
    if (refreshBtn) nbfBindOnce(refreshBtn, 'click', function() {
      STANDINGS_FILTER_STATE.loadedOnce = false;
      fetchChampionshipData();
      refreshLeagueSetupAndStandings();
    }, 'standingsScopeRefresh');
  }


  function renderStandingsPanelContent() {
    function safeNormalizeStandingsDataset(input) {
      try {
        return normalizeStandingsDataset(input);
      } catch (err) {
        console.error('[NB Racing] Standings normalization failed:', err);
        try { return normalizeStandingsDataset(STANDINGS_PLACEHOLDER || []); }
        catch (fallbackErr) { return []; }
      }
    }

    var targetContainer = document.getElementById('nbf-layout-body');
    if (!targetContainer) return;

    loadStandingsCompetitionOptions(false);

    var selectedCompetition = getSelectedStandingsCompetition();
    var endpoint = buildStandingsEndpoint();
    var isPlaceholder = endpoint.indexOf('YOUR-WORKER') !== -1;

    targetContainer.innerHTML =
      '<div style="display:flex; flex-direction:column; min-height:100%; background:var(--nbf-main);">' +
      renderStandingsCompetitionSelector() +
      '<div style="display:flex; flex-direction:column; align-items:center; justify-content:center; padding:3rem; background:var(--nbf-main);">' +
      '  <div style="font-size:12px; color:var(--nbf-mut);">' + (isPlaceholder ? '📋 Showing placeholder data — backend not yet connected.' : '⏳ Loading standings...') + '</div>' +
      '</div>' +
      '</div>';
    bindStandingsCompetitionSelector();

    if (isPlaceholder) {
      window.setTimeout(function() {
        drawStandingsTable(targetContainer, STANDINGS_PLACEHOLDER, true);
      }, 300);
    } else {
      backendRequest(endpoint, { method: 'GET' }, 5000)
      .then(function(res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function(data) {
        var normalizedDataset = safeNormalizeStandingsDataset(data);
        drawStandingsTable(targetContainer, normalizedDataset, false);
      })
      .catch(function(err) {
        console.error('[NB Racing] Standings fetch error:', err);

        var selectedNotice = selectedCompetition
          ? 'Selected scope endpoint failed. The backend may not support this standings filter yet.'
          : 'All-races standings failed to load.';

        targetContainer.innerHTML =
          '<div style="display:flex; flex-direction:column; min-height:100%; background:var(--nbf-main);">' +
          renderStandingsCompetitionSelector() +
          '<div style="display:flex; flex-direction:column; align-items:center; justify-content:center; padding:3rem; background:var(--nbf-main); gap:8px;">' +
          '  <div style="font-size:13px; font-weight:600; color:#c62828;">⚠️ Failed to load standings</div>' +
          '  <div style="font-size:11px; color:var(--nbf-mut);">' + escapeHTML(err.message || String(err)) + '</div>' +
          '  <div style="font-size:11px; color:var(--nbf-mut);">' + escapeHTML(selectedNotice) + '</div>' +
          '  <button id="nbf-standings-retry" style="margin-top:8px; padding:8px 16px; background:#6366f1; color:#fff; border:none; border-radius:6px; font-size:12px; font-weight:600; cursor:pointer;">Retry</button>' +
          '</div>' +
          '</div>';
        bindStandingsCompetitionSelector();
        var retryBtn = document.getElementById('nbf-standings-retry');
        if (retryBtn) retryBtn.addEventListener('click', renderStandingsPanelContent);
      });
    }
  }

  function normalizeStandingsDataset(rawPayload) {
    var rawRows = [];

    if (Array.isArray(rawPayload)) {
      rawRows = rawPayload;
    } else if (rawPayload && Array.isArray(rawPayload.standings)) {
      rawRows = rawPayload.standings;
    } else if (rawPayload && rawPayload.ok === false) {
      throw new Error(rawPayload.error || 'Backend returned an error');
    } else {
      throw new Error('Unexpected standings response format');
    }

    return rawRows.map(function(row, index) {
      return {
        rank: row.rank || (index + 1),
        name: row.name || row.driver_name || 'Unknown Driver',
        faction: row.faction || '—',
        points: Number(row.points || 0),
        wins: Number(row.wins || 0),
        podiums: Number(row.podiums || 0),
        races: Number(row.races || 0),
        best: row.best || row.best_finish || '—',
        avg_finish: row.avg_finish !== undefined && row.avg_finish !== null ? Number(row.avg_finish).toFixed(2) : '—'
      };
    });
  }

  function drawStandingsTable(container, dataset, isPlaceholder) {
    if (!document.getElementById('nbf-standings-sticky-style')) {
      var standingsStickyStyle = document.createElement('style');
      standingsStickyStyle.id = 'nbf-standings-sticky-style';
      standingsStickyStyle.textContent =
        '#nbf-standings-scroll-frame{' +
        'max-height:calc(100vh - 310px);min-height:260px;overflow:auto;position:relative;background:var(--nbf-main);' +
        '}' +
        '#nbf-standings-table thead{position:sticky;top:0;z-index:50;}' +
        '#nbf-standings-table thead th,' +
        '#nbf-standings-panel thead th,' +
        '.nbf-standings-table thead th{' +
        'position:sticky!important;top:0!important;z-index:51!important;background:var(--nbf-alt,#f1f5f9)!important;' +
        'box-shadow:0 2px 0 var(--nbf-bld,#d7dde5),0 3px 8px rgba(0,0,0,.08)!important;' +
        '}' +
        '#nbf-standings-table{border-collapse:separate!important;border-spacing:0!important;}';
      document.head.appendChild(standingsStickyStyle);
    }

    dataset = Array.isArray(dataset) ? dataset : [];

    var mutedColor  = STATE_DARK_MODE ? '#9ca3af' : '#475569';
    var boldColor   = STATE_DARK_MODE ? '#f3f4f6' : '#0f172a';
    var anchorColor = STATE_DARK_MODE ? '#60a5fa' : '#1d6fa4';
    var rowSep      = STATE_DARK_MODE ? 'border-bottom:1px solid #1f2937;' : 'border-bottom:1px solid #f1f5f9;';

    // Summary stat cards
    var totalRaces = dataset.length ? Math.max.apply(Math, dataset.map(function(row) { return Number(row.races || 0); }).filter(function(v) { return Number.isFinite(v); })) : 0;
    var totalDrivers = dataset.length;
    var leader       = dataset.length > 0 ? dataset[0] : null;

    var summaryHtml = '<div style="display:flex; gap:6px; padding:12px 16px; flex-wrap:wrap; border-bottom:1px solid var(--nbf-bld); background:var(--nbf-alt2);">';
    summaryHtml += renderStatModule('Drivers', totalDrivers);
    summaryHtml += renderStatModule('Races Run', totalRaces);
    if (leader) {
      summaryHtml += renderStatModule('Leader', leader.name);
      summaryHtml += renderStatModule('Leader Pts', leader.points);
    }
    if (isPlaceholder) {
      summaryHtml += '<div style="display:flex; align-items:center; padding:4px 10px; background:#1e1b4b; border:1px solid #4338ca; border-radius:6px; font-size:11px; color:#c7d2fe; margin-left:auto;">📋 Placeholder data — live once CF Worker is deployed</div>';
    } else {
      summaryHtml += '<div style="display:flex; align-items:center; gap:6px; margin-left:auto;">';
      summaryHtml += '  <button id="nbf-standings-refresh" style="padding:5px 10px; background:#6366f1; color:#fff; border:none; border-radius:6px; font-size:11px; font-weight:600; cursor:pointer;">🔄 Refresh</button>';
      summaryHtml += '</div>';
    }
    summaryHtml += '</div>';

    // Table rows
    var rowsHtml = dataset.map(function(driver) {
      var medalIcon = driver.rank === 1 ? '🥇' : driver.rank === 2 ? '🥈' : driver.rank === 3 ? '🥉' : '';
      var rankDisplay = medalIcon ? medalIcon : driver.rank;

      // Points gap to leader
      var leaderPts = dataset[0] ? dataset[0].points : 0;
      var gapDisplay = driver.rank === 1 ? '<span style="color:#16a34a; font-weight:700;">LEAD</span>' : '<span style="color:' + mutedColor + ';">-' + (leaderPts - driver.points) + '</span>';

      var rowHtml = '<tr style="' + rowSep + ' cursor:default;">';
      rowHtml += '<td style="padding:8px 14px; font-weight:600; color:' + boldColor + '; font-size:13px;">' + rankDisplay + '</td>';
      rowHtml += '<td style="padding:8px 4px; font-weight:600; color:' + anchorColor + ';">' + escapeHTML(driver.name || '') + '</td>';
      rowHtml += '<td style="padding:8px 4px; color:' + mutedColor + '; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:130px;" title="' + escapeHTML(driver.faction || '') + '">' + escapeHTML(driver.faction || '') + '</td>';
      rowHtml += '<td style="padding:8px 4px; font-weight:700; color:' + boldColor + '; font-size:13px;">' + driver.points + '</td>';
      rowHtml += '<td style="padding:8px 4px; text-align:center;">' + gapDisplay + '</td>';
      rowHtml += '<td style="padding:8px 4px; color:' + mutedColor + '; text-align:center;">' + driver.wins + '</td>';
      rowHtml += '<td style="padding:8px 4px; color:' + mutedColor + '; text-align:center;">' + driver.podiums + '</td>';
      rowHtml += '<td style="padding:8px 4px; color:' + mutedColor + '; text-align:center;">' + driver.races + '</td>';
      var bestDisplay = driver.best === '—' ? '—' : (Number(driver.best) === 1 ? '🥇 P1' : 'P' + driver.best);
      rowHtml += '<td style="padding:8px 4px; color:' + mutedColor + '; text-align:center;">' + bestDisplay + '</td>';
      rowHtml += '<td style="padding:8px 14px 8px 4px; color:' + mutedColor + '; text-align:center;">' + driver.avg_finish + '</td>';
      rowHtml += '</tr>';
      return rowHtml;
    }).join('');

    var tableHtml =
      '<table id="nbf-standings-table" style="width:100%; border-collapse:separate; border-spacing:0; font-size:11px; min-width:640px;">' +
      '  <thead>' +
      '    <tr>' +
      '      <th style="position:sticky; top:0; z-index:9999; background:var(--nbf-alt); color:var(--nbf-mut); font-weight:600; padding:10px 14px; text-align:left; border-bottom:2px solid var(--nbf-bld);">#</th>' +
      '      <th style="position:sticky; top:0; z-index:9999; background:var(--nbf-alt); color:var(--nbf-mut); font-weight:600; padding:10px 4px; text-align:left; border-bottom:2px solid var(--nbf-bld);">Driver</th>' +
      '      <th style="position:sticky; top:0; z-index:9999; background:var(--nbf-alt); color:var(--nbf-mut); font-weight:600; padding:10px 4px; text-align:left; border-bottom:2px solid var(--nbf-bld);">Faction</th>' +
      '      <th style="position:sticky; top:0; z-index:9999; background:var(--nbf-alt); color:var(--nbf-mut); font-weight:600; padding:10px 4px; text-align:left; border-bottom:2px solid var(--nbf-bld);">Points</th>' +
      '      <th style="position:sticky; top:0; z-index:9999; background:var(--nbf-alt); color:var(--nbf-mut); font-weight:600; padding:10px 4px; text-align:center; border-bottom:2px solid var(--nbf-bld);">Gap</th>' +
      '      <th style="position:sticky; top:0; z-index:9999; background:var(--nbf-alt); color:var(--nbf-mut); font-weight:600; padding:10px 4px; text-align:center; border-bottom:2px solid var(--nbf-bld);">Wins</th>' +
      '      <th style="position:sticky; top:0; z-index:9999; background:var(--nbf-alt); color:var(--nbf-mut); font-weight:600; padding:10px 4px; text-align:center; border-bottom:2px solid var(--nbf-bld);">Podiums</th>' +
      '      <th style="position:sticky; top:0; z-index:9999; background:var(--nbf-alt); color:var(--nbf-mut); font-weight:600; padding:10px 4px; text-align:center; border-bottom:2px solid var(--nbf-bld);">Races</th>' +
      '      <th style="position:sticky; top:0; z-index:9999; background:var(--nbf-alt); color:var(--nbf-mut); font-weight:600; padding:10px 4px; text-align:center; border-bottom:2px solid var(--nbf-bld);">Best Finish</th>' +
      '      <th style="position:sticky; top:0; z-index:9999; background:var(--nbf-alt); color:var(--nbf-mut); font-weight:600; padding:10px 14px 10px 4px; text-align:center; border-bottom:2px solid var(--nbf-bld);">Avg Finish</th>' +
      '    </tr>' +
      '  </thead>' +
      '  <tbody>' + rowsHtml + '</tbody>' +
      '</table>';

    container.innerHTML =
      '<div style="display:flex; flex-direction:column; min-height:100%; background:var(--nbf-main);">' +
      renderStandingsCompetitionSelector() +
      summaryHtml +
      '<div id="nbf-standings-scroll-frame" style="overflow:auto; max-height:calc(100vh - 310px); min-height:260px; flex:1; background:var(--nbf-main); position:relative;">' +
      tableHtml +
      '</div>' +
      '</div>';
    bindStandingsCompetitionSelector();

    // Wire refresh button if live
    var refreshBtn = document.getElementById('nbf-standings-refresh');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', renderStandingsPanelContent);
    }
  }

  // ============================================================
  // HELP PANEL
  // ============================================================


  /**********************************************************************
   * BOOK 10 — STEWARD MANAGEMENT
   *
   * Purpose:
   *     Manages steward token, authorization checks, local steward registry, and steward UI.
   *
   * Contains:
   *     - isStewardAuthorized()
   *     - renderStewardPanelContent()
   *
   * Dependencies:
   *     - Storage Helpers
   *     - Runtime State
   *     - Theme State
   **********************************************************************/

  function isStewardAuthorized() {
    // A user is an authorized Steward if they have a non-empty token stored locally.
    // The token is what gets validated server-side by Cloudflare.
    return STATE_STEWARD_TOKEN && STATE_STEWARD_TOKEN.trim().length > 0;
  }

  // ============================================================
  // SCRAPER TOAST NOTIFICATION
  // ============================================================



  function loadControlSectionState() {
    try {
      var raw = JSON.parse(localStorage.getItem(CONFIG_CC_SECTION_KEY) || '{}') || {};
      // v6.5.17 migration: old versions stored {sectionId: true}.
      // New version stores { open: "sectionId" } or { open: "" }.
      if (raw && raw.open !== undefined) return raw;
      var keys = Object.keys(raw || {}).filter(function(k) { return !!raw[k]; });
      return { open: keys.length ? keys[0] : '' };
    } catch (err) {
      return { open: '' };
    }
  }

  function saveControlSectionState(state) {
    localStorage.setItem(CONFIG_CC_SECTION_KEY, JSON.stringify(state || { open: '' }));
  }

  function isControlSectionOpen(sectionId, defaultOpen) {
    var state = loadControlSectionState();
    if (state && state.open !== undefined) return state.open === sectionId;
    return false;
  }


  function renderControlAccordion(sectionId, title, subtitle, bodyHtmlOrRenderer, defaultOpen) {
    var isOpen = isControlSectionOpen(sectionId, defaultOpen);
    var safeSectionId = escapeHTML(sectionId || '');
    var safeTitle = escapeHTML(title || '');
    var safeSubtitle = escapeHTML(subtitle || '');
    var bodyHtml = '';

    if (isOpen) {
      try {
        bodyHtml = (typeof bodyHtmlOrRenderer === 'function') ? bodyHtmlOrRenderer() : (bodyHtmlOrRenderer || '');
      } catch (err) {
        console.error('[NB Racing] Accordion body render failed:', sectionId, err);
        bodyHtml = '<div style="font-size:12px; color:#dc2626; padding:10px;">Section failed to render: ' + escapeHTML(err && err.message ? err.message : String(err)) + '</div>';
      }
    }

    return '' +
      '<div class="nbf-control-accordion" data-nbf-section="' + safeSectionId + '" style="background:var(--nbf-alt2); border:1px solid var(--nbf-bld); border-radius:8px; margin-bottom:10px; overflow:hidden;">' +
      '  <div class="nbf-control-accordion-toggle" data-nbf-section="' + safeSectionId + '" style="padding:11px 14px; cursor:pointer; display:flex; justify-content:space-between; align-items:center; gap:12px; background:var(--nbf-alt);">' +
      '    <strong style="font-size:13px; color:var(--nbf-txt);">' + (isOpen ? '▲ ' : '▼ ') + safeTitle + '</strong>' +
      '    <span style="font-size:11px; color:var(--nbf-mut); text-align:right; max-width:55%; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">' + safeSubtitle + '</span>' +
      '  </div>' +
      '  <div class="nbf-control-accordion-body" data-nbf-section="' + safeSectionId + '" style="display:' + (isOpen ? 'block' : 'none') + '; padding:16px;">' +
      bodyHtml +
      '  </div>' +
      '</div>';
  }

  

  function renderAdminSystemHealthBody() {
    var statusColor = BACKEND_STATUS.state === 'online' ? '#16a34a' : (BACKEND_STATUS.state === 'error' ? '#dc2626' : '#64748b');
    var roleText = BACKEND_LOGIN_IDENTITY
      ? ((BACKEND_LOGIN_IDENTITY.display_name || BACKEND_LOGIN_IDENTITY.name || BACKEND_LOGIN_IDENTITY.torn_id || 'logged in') + ' · ' + (BACKEND_LOGIN_IDENTITY.role || 'role unknown'))
      : 'Not logged in';

    return '' +
      '<div style="display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:7px 16px; font-size:12px; color:var(--nbf-mut);">' +
      '  <div><strong style="color:var(--nbf-txt);">Userscript:</strong> v' + escapeHTML(ENGINE_VERSION) + '</div>' +
      '  <div><strong style="color:var(--nbf-txt);">Backend:</strong> <span style="color:' + statusColor + '; font-weight:700;">● ' + escapeHTML(BACKEND_STATUS.backend || 'Not checked') + '</span></div>' +
      '  <div><strong style="color:var(--nbf-txt);">Database:</strong> ' + escapeHTML(BACKEND_STATUS.database || '—') + '</div>' +
      '  <div><strong style="color:var(--nbf-txt);">Worker Version:</strong> ' + escapeHTML(BACKEND_STATUS.version || '—') + '</div>' +
      '  <div><strong style="color:var(--nbf-txt);">Latency:</strong> ' + (BACKEND_STATUS.latency !== null ? escapeHTML(BACKEND_STATUS.latency + ' ms') : '—') + '</div>' +
      '  <div><strong style="color:var(--nbf-txt);">Admin Session:</strong> ' + escapeHTML(roleText) + '</div>' +
      '  <div style="grid-column:1 / -1;"><strong style="color:var(--nbf-txt);">Last Check:</strong> ' + escapeHTML(BACKEND_STATUS.lastCheck || '—') + '</div>' +
      (BACKEND_STATUS.error ? '  <div style="grid-column:1 / -1; color:#dc2626;"><strong>Last Error:</strong> ' + escapeHTML(BACKEND_STATUS.error) + '</div>' : '') +
      '</div>' +
      '<div style="margin-top:12px; display:flex; gap:8px; flex-wrap:wrap;">' +
      '  <button id="nbf-system-health-run-btn" style="padding:7px 12px; background:#6366f1; color:#fff; border:none; border-radius:6px; font-size:12px; font-weight:600; cursor:pointer;">Run System Check</button>' +
      '  <button id="nbf-system-health-database-btn" style="padding:7px 12px; background:var(--nbf-field-bg); color:var(--nbf-txt); border:1px solid var(--nbf-btn-border); border-radius:6px; font-size:12px; cursor:pointer;">Open Database Tools</button>' +
      '</div>';
  }



  function isAdminUnlocked() {
    return !!STATE_ADMIN_TOKEN_SESSION;
  }

  function adminBackendRequest(url, options, timeoutMs) {
    options = options || {};
    options.headers = options.headers || {};
    options.headers.Authorization = 'Bearer ' + STATE_ADMIN_TOKEN_SESSION;
    return backendRequest(url, options, timeoutMs || 7000);
  }


  function renderGarageLight(status, label, detail) {
    var color = '#64748b';
    var glow = 'rgba(100,116,139,0.25)';
    var text = 'Offline';

    if (status === 'green') {
      color = '#16a34a';
      glow = 'rgba(22,163,74,0.45)';
      text = 'OK';
    } else if (status === 'yellow') {
      color = '#f59e0b';
      glow = 'rgba(245,158,11,0.45)';
      text = 'Check';
    } else if (status === 'red') {
      color = '#dc2626';
      glow = 'rgba(220,38,38,0.45)';
      text = 'Fault';
    }

    return '' +
      '<div style="display:flex; align-items:center; gap:8px; padding:8px 10px; background:var(--nbf-main); border:1px solid var(--nbf-bld); border-radius:8px; min-width:150px;">' +
      '  <span title="' + escapeHTML(text) + '" style="width:13px; height:13px; border-radius:50%; background:' + color + '; box-shadow:0 0 10px 2px ' + glow + '; flex:0 0 auto;"></span>' +
      '  <div style="min-width:0;">' +
      '    <div style="font-size:11px; font-weight:700; color:var(--nbf-txt); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">' + escapeHTML(label) + '</div>' +
      '    <div style="font-size:10px; color:var(--nbf-mut); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">' + escapeHTML(detail || text) + '</div>' +
      '  </div>' +
      '</div>';
  }

  function backendRegistryLightState() {
    if (BACKEND_STEWARD_REGISTRY.state === 'loaded') return 'green';
    if (BACKEND_STEWARD_REGISTRY.state === 'loading') return 'yellow';
    if (BACKEND_STEWARD_REGISTRY.state === 'error') return 'red';
    return 'yellow';
  }

  function renderStewardConsoleLights() {
    var stewards = BACKEND_STEWARD_REGISTRY.stewards || [];
    var activeCount = stewards.filter(function(s) { return Number(s.active) === 1; }).length;
    var disabledCount = stewards.length - activeCount;

    return '' +
      '<div style="display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:8px; margin-bottom:12px;">' +
      renderGarageLight(isAdminUnlocked() ? 'green' : 'yellow', 'Admin Mode', isAdminUnlocked() ? 'Unlocked' : 'Locked') +
      renderGarageLight(backendRegistryLightState(), 'Registry', BACKEND_STEWARD_REGISTRY.state) +
      renderGarageLight(activeCount > 0 ? 'green' : 'yellow', 'Active Stewards', String(activeCount) + ' active') +
      renderGarageLight(disabledCount > 0 ? 'yellow' : 'green', 'Disabled', String(disabledCount) + ' disabled') +
      '</div>';
  }

  function renderRoleBadge(role) {
    var safeRole = String(role || 'event');
    var label = '🏁 STEWARD';
    var bg = 'rgba(22,163,74,0.12)';
    var color = '#16a34a';
    var border = 'rgba(22,163,74,0.25)';

    if (safeRole === 'super_admin') {
      label = '👑 SUPER ADMIN';
      bg = 'rgba(99,102,241,0.16)';
      color = '#4f46e5';
      border = 'rgba(99,102,241,0.30)';
    } else if (safeRole === 'admin') {
      label = '🛡 ADMIN';
      bg = 'rgba(37,99,235,0.13)';
      color = '#2563eb';
      border = 'rgba(37,99,235,0.28)';
    } else if (safeRole === 'chief') {
      label = '⭐ CHIEF';
      bg = 'rgba(14,165,233,0.13)';
      color = '#0284c7';
      border = 'rgba(14,165,233,0.28)';
    } else if (safeRole === 'observer') {
      label = '👀 OBSERVER';
      bg = 'rgba(100,116,139,0.13)';
      color = '#64748b';
      border = 'rgba(100,116,139,0.28)';
    }

    return '<span style="display:inline-block; padding:2px 6px; border-radius:999px; background:' + bg + '; color:' + color + '; border:1px solid ' + border + '; font-size:9px; font-weight:800; letter-spacing:.02em; white-space:nowrap;">' + escapeHTML(label) + '</span>';
  }

  function renderStatusLight(active, lastSeen) {
    if (Number(active) !== 1) {
      return '<span style="display:inline-flex; align-items:center; gap:4px; color:#f59e0b; font-weight:700; font-size:10px;"><span style="width:10px; height:10px; border-radius:50%; background:#f59e0b; box-shadow:0 0 8px rgba(245,158,11,0.55);"></span>Disabled</span>';
    }

    var detail = lastSeen ? 'Seen' : 'Active';
    return '<span style="display:inline-flex; align-items:center; gap:4px; color:#16a34a; font-weight:700; font-size:10px;"><span style="width:10px; height:10px; border-radius:50%; background:#16a34a; box-shadow:0 0 8px rgba(22,163,74,0.55);"></span>' + detail + '</span>';
  }

  function renderAdminUnlockBox() {
    if (isAdminUnlocked()) {
      var who = BACKEND_LOGIN_IDENTITY && BACKEND_LOGIN_IDENTITY.display_name ? BACKEND_LOGIN_IDENTITY.display_name : 'Admin Session';
      var role = BACKEND_LOGIN_IDENTITY && BACKEND_LOGIN_IDENTITY.role ? BACKEND_LOGIN_IDENTITY.role : 'bootstrap';
      return '' +
        '<div style="font-size:11px; color:var(--nbf-txt); line-height:1.5; padding:10px 12px; border:1px solid #16a34a; border-radius:7px; background:rgba(22,163,74,0.08); margin-bottom:12px; display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap;">' +
        '  <div>' +
        '    <strong>🟢 Steward Registry Login Active</strong><br>' +
        '    <span style="color:var(--nbf-mut);">Logged in as ' + escapeHTML(who) + ' · ' + escapeHTML(role) + '. Session is stored only in this browser tab.</span>' +
        '  </div>' +
        '  <button id="nbf-admin-lock-btn" style="padding:7px 12px; background:var(--nbf-field-bg); color:#dc2626; border:1px solid #fca5a5; border-radius:6px; font-size:12px; cursor:pointer;">Logout</button>' +
        '</div>';
    }

    return '' +
      '<div style="font-size:11px; color:var(--nbf-txt); line-height:1.5; padding:12px; border:1px solid #60a5fa; border-radius:7px; background:rgba(96,165,250,0.10); margin-bottom:12px;">' +
      '  <strong>🔐 Steward Registry Login</strong><br>' +
      '  <span style="color:var(--nbf-mut);">Enter your Torn ID and personal backend steward token. Only super_admin/admin sessions can manage stewards.</span>' +
      '  <div style="display:grid; grid-template-columns:110px 1fr auto; gap:8px; margin-top:10px; align-items:center;">' +
      '    <input id="nbf-admin-login-torn-id" type="text" placeholder="Torn ID" autocomplete="username" maxlength="24" style="padding:7px 9px; border:1px solid var(--nbf-btn-border); border-radius:6px; font-size:12px; background:var(--nbf-field-bg); color:var(--nbf-txt);" />' +
      '    <input id="nbf-admin-token-input" type="password" placeholder="Personal steward token" autocomplete="current-password" style="padding:7px 9px; border:1px solid var(--nbf-btn-border); border-radius:6px; font-size:12px; background:var(--nbf-field-bg); color:var(--nbf-txt);" />' +
      '    <button id="nbf-admin-unlock-btn" style="padding:7px 12px; background:#6366f1; color:#fff; border:none; border-radius:6px; font-size:12px; font-weight:600; cursor:pointer;">Login</button>' +
      '  </div>' +
      '  <div style="font-size:10px; color:var(--nbf-mut); margin-top:8px;">Emergency ADMIN_TOKEN remains available for API clients only.</div>' +
      '</div>';
  }

  function canManageBackendStewards() {
    if (!BACKEND_LOGIN_IDENTITY) return false;
    var role = String(BACKEND_LOGIN_IDENTITY.role || '');
    return role === 'super_admin' || role === 'admin';
  }

  function renderBackendStewardRows() {
    if (BACKEND_STEWARD_REGISTRY.state === 'locked') {
      return '<div style="font-size:12px; color:var(--nbf-mut); padding:10px 0;">Unlock Admin Mode to load backend stewards.</div>';
    }

    if (BACKEND_STEWARD_REGISTRY.state === 'loading') {
      return '<div style="font-size:12px; color:var(--nbf-mut); padding:10px 0;">Loading backend stewards...</div>';
    }

    if (BACKEND_STEWARD_REGISTRY.state === 'error') {
      return '<div style="font-size:12px; color:#dc2626; padding:10px 0;">' + escapeHTML(BACKEND_STEWARD_REGISTRY.message || 'Backend steward load failed.') + '</div>';
    }

    var stewards = BACKEND_STEWARD_REGISTRY.stewards || [];
    if (!stewards.length) {
      return '<div style="font-size:12px; color:var(--nbf-mut); padding:10px 0;">No backend stewards registered yet.</div>';
    }

    var grid = '42px 72px minmax(120px, 1fr) 118px 84px 82px 150px';

    var rows = '<div style="display:grid; grid-template-columns:' + grid + '; gap:7px; padding:7px 0; border-bottom:1px solid var(--nbf-bld); font-size:11px; font-weight:700; color:var(--nbf-txt); min-width:0;">' +
      '<div>ID</div><div>Torn</div><div>Name</div><div>Role</div><div>Status</div><div>Created</div><div>Actions</div></div>';

    stewards.forEach(function(steward) {
      var isActive = Number(steward.active) === 1;
      rows += '<div style="display:grid; grid-template-columns:' + grid + '; gap:7px; align-items:center; padding:8px 0; border-bottom:1px solid var(--nbf-bld); font-size:11px; color:var(--nbf-mut); min-width:0;">' +
        '<div style="font-family:monospace; overflow:hidden; text-overflow:ellipsis;">' + escapeHTML(steward.id || '—') + '</div>' +
        '<div style="font-family:monospace; overflow:hidden; text-overflow:ellipsis;">' + escapeHTML(steward.torn_id || '—') + '</div>' +
        '<div style="color:var(--nbf-txt); font-weight:700; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">' + escapeHTML(steward.display_name || 'Unknown') + '</div>' +
        '<div>' + renderRoleBadge(steward.role || 'event') + '</div>' +
        '<div>' + renderStatusLight(steward.active, steward.last_seen_at) + '</div>' +
        '<div style="font-family:monospace; font-size:10px; overflow:hidden; text-overflow:ellipsis;">' + escapeHTML((steward.created_at || '—').slice(0, 10)) + '</div>' +
        '<div style="display:flex; gap:4px; flex-wrap:nowrap; justify-content:flex-start;">' +
        '  <button class="nbf-backend-steward-edit-btn" data-id="' + escapeHTML(steward.id) + '" title="Edit steward" style="padding:4px 6px; background:var(--nbf-field-bg); color:var(--nbf-txt); border:1px solid var(--nbf-btn-border); border-radius:5px; font-size:10px; cursor:pointer;">Edit</button>' +
        '  <button class="nbf-backend-steward-toggle-btn" data-id="' + escapeHTML(steward.id) + '" data-active="' + (isActive ? '1' : '0') + '" title="' + (isActive ? 'Disable steward' : 'Enable steward') + '" style="padding:4px 6px; background:var(--nbf-field-bg); color:' + (isActive ? '#f59e0b' : '#16a34a') + '; border:1px solid var(--nbf-btn-border); border-radius:5px; font-size:10px; cursor:pointer;">' + (isActive ? 'Off' : 'On') + '</button>' +
        '  <button class="nbf-backend-steward-token-btn" data-id="' + escapeHTML(steward.id) + '" title="Regenerate token" style="padding:4px 6px; background:var(--nbf-field-bg); color:#6366f1; border:1px solid var(--nbf-btn-border); border-radius:5px; font-size:10px; cursor:pointer;">Token</button>' +
        '</div>' +
        '</div>';
    });

    return rows;
  }




  function getBackendStewardById(id) {
    var stewards = BACKEND_STEWARD_REGISTRY.stewards || [];
    return stewards.find(function(s) { return String(s.id) === String(id); }) || null;
  }

  function renderRoleOption(value, current) {
    return '<option value="' + escapeHTML(value) + '"' + (String(current || '') === value ? ' selected' : '') + '>' + escapeHTML(value) + '</option>';
  }

  function renderBackendStewardEditForm() {
    if (!isAdminUnlocked() || !BACKEND_STEWARD_EDITOR.editingId) return '';

    var steward = getBackendStewardById(BACKEND_STEWARD_EDITOR.editingId);
    if (!steward) return '';

    return '' +
      '<div style="margin-top:12px; padding:10px 12px; border:1px solid #60a5fa; border-radius:7px; background:rgba(96,165,250,0.08);">' +
      '  <h4 style="margin:0 0 8px 0; font-size:12px; color:var(--nbf-txt);">Edit Steward #' + escapeHTML(steward.id) + '</h4>' +
      '  <div style="display:grid; grid-template-columns:1fr 140px; gap:8px; align-items:center;">' +
      '    <input id="nbf-edit-steward-name" type="text" value="' + escapeHTML(steward.display_name || '') + '" maxlength="48" style="padding:7px 9px; border:1px solid var(--nbf-btn-border); border-radius:6px; font-size:12px; background:var(--nbf-field-bg); color:var(--nbf-txt);" />' +
      '    <select id="nbf-edit-steward-role" style="padding:7px 9px; border:1px solid var(--nbf-btn-border); border-radius:6px; font-size:12px; background:var(--nbf-field-bg); color:var(--nbf-txt);">' +
      renderRoleOption('super_admin', steward.role) +
      renderRoleOption('admin', steward.role) +
      renderRoleOption('chief', steward.role) +
      renderRoleOption('event', steward.role) +
      renderRoleOption('observer', steward.role) +
      '    </select>' +
      '  </div>' +
      '  <textarea id="nbf-edit-steward-notes" placeholder="Notes" maxlength="200" style="margin-top:8px; width:100%; min-height:56px; padding:7px 9px; box-sizing:border-box; border:1px solid var(--nbf-btn-border); border-radius:6px; font-size:12px; background:var(--nbf-field-bg); color:var(--nbf-txt);">' + escapeHTML(steward.notes || '') + '</textarea>' +
      '  <div style="display:flex; gap:8px; margin-top:8px; flex-wrap:wrap;">' +
      '    <button id="nbf-edit-steward-save-btn" data-id="' + escapeHTML(steward.id) + '" style="padding:7px 12px; background:#16a34a; color:#fff; border:none; border-radius:6px; font-size:12px; font-weight:600; cursor:pointer;">Save Changes</button>' +
      '    <button id="nbf-edit-steward-cancel-btn" style="padding:7px 12px; background:var(--nbf-field-bg); color:var(--nbf-mut); border:1px solid var(--nbf-btn-border); border-radius:6px; font-size:12px; cursor:pointer;">Cancel</button>' +
      '  </div>' +
      '</div>';
  }

  function renderBackendStewardCreateForm() {
    if (!isAdminUnlocked()) return '';

    var tokenBox = '';
    if (BACKEND_STEWARD_REGISTRY.lastToken && BACKEND_STEWARD_REGISTRY.lastToken.token_once) {
      tokenBox = '<div style="margin-top:12px; padding:10px 12px; border:1px solid #f59e0b; border-radius:7px; background:rgba(245,158,11,0.08); font-size:11px; line-height:1.5;">' +
        '<strong style="color:#f59e0b;">One-time token generated. Copy it now:</strong>' +
        '<textarea readonly style="margin-top:8px; width:100%; min-height:54px; padding:8px; box-sizing:border-box; font-family:monospace; font-size:11px; background:var(--nbf-field-bg); color:var(--nbf-txt); border:1px solid var(--nbf-btn-border); border-radius:6px;">' + escapeHTML(BACKEND_STEWARD_REGISTRY.lastToken.token_once) + '</textarea>' +
        '<div style="color:var(--nbf-mut); margin-top:6px;">This token is shown once. The backend stores only a hash.</div>' +
        '</div>';
    }

    return '' +
      '<div style="margin-top:12px; padding:10px 12px; border:1px solid var(--nbf-bld); border-radius:7px; background:var(--nbf-main);">' +
      '  <h4 style="margin:0 0 8px 0; font-size:12px; color:var(--nbf-txt);">Create Backend Steward</h4>' +
      '  <div style="display:grid; grid-template-columns:90px 1fr 130px auto; gap:8px; align-items:center;">' +
      '    <input id="nbf-backend-steward-torn-id" type="text" placeholder="Torn ID" autocomplete="off" maxlength="24" style="padding:7px 9px; border:1px solid var(--nbf-btn-border); border-radius:6px; font-size:12px; background:var(--nbf-field-bg); color:var(--nbf-txt);" />' +
      '    <input id="nbf-backend-steward-name" type="text" placeholder="Display name" autocomplete="off" maxlength="48" style="padding:7px 9px; border:1px solid var(--nbf-btn-border); border-radius:6px; font-size:12px; background:var(--nbf-field-bg); color:var(--nbf-txt);" />' +
      '    <select id="nbf-backend-steward-role" style="padding:7px 9px; border:1px solid var(--nbf-btn-border); border-radius:6px; font-size:12px; background:var(--nbf-field-bg); color:var(--nbf-txt);">' +
      '      <option value="super_admin">Super Admin</option>' +
      '      <option value="admin">Admin</option>' +
      '      <option value="chief">Chief Steward</option>' +
      '      <option value="event">Event Steward</option>' +
      '      <option value="observer">Observer</option>' +
      '    </select>' +
      '    <button id="nbf-backend-steward-create-btn" style="padding:7px 12px; background:#16a34a; color:#fff; border:none; border-radius:6px; font-size:12px; font-weight:600; cursor:pointer;">Create</button>' +
      '  </div>' +
      '  <div id="nbf-backend-steward-msg" style="display:none; font-size:11px; margin-top:8px;"></div>' +
      tokenBox +
      '</div>';
  }


  function renderLoggedInIdentityCard() {
    if (!BACKEND_LOGIN_IDENTITY) return '';
    var displayName = BACKEND_LOGIN_IDENTITY.display_name || BACKEND_LOGIN_IDENTITY.name || 'Logged-in steward';
    var tornId = BACKEND_LOGIN_IDENTITY.torn_id || BACKEND_LOGIN_IDENTITY.id || '—';
    var role = BACKEND_LOGIN_IDENTITY.role || 'steward';
    return '' +
      '<div style="margin:10px 0; padding:10px 12px; border:1px solid #16a34a55; background:#dcfce7; border-radius:8px;">' +
      '  <div style="font-size:12px; font-weight:800; color:#166534;">● Logged in as ' + escapeHTML(displayName) + '</div>' +
      '  <div style="font-size:11px; color:#166534; margin-top:3px;">Torn ID: ' + escapeHTML(tornId) + ' · Role: ' + escapeHTML(role) + '</div>' +
      '</div>';
  }

  function renderBackendStewardRegistryCard() {
    var count = (BACKEND_STEWARD_REGISTRY.stewards || []).length;
    return '' +
      renderAdminUnlockBox() +
      renderStewardConsoleLights() +
      '<div style="display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:8px; margin-bottom:12px;">' +
      renderStatModule('Backend Stewards', count) +
      renderStatModule('State', BACKEND_STEWARD_REGISTRY.state) +
      renderStatModule('Identity Source', 'Backend') +
      '</div>' +
      '<div style="display:flex; gap:8px; margin-bottom:10px; flex-wrap:wrap;">' +
      '  <button id="nbf-backend-stewards-refresh-btn" style="padding:7px 12px; background:#6366f1; color:#fff; border:none; border-radius:6px; font-size:12px; font-weight:600; cursor:pointer;">Refresh Backend Registry</button>' +
      '</div>' +
      renderLoggedInIdentityCard() +
      '<div style="background:var(--nbf-main); border:1px solid var(--nbf-bld); border-radius:7px; padding:10px 12px; margin-bottom:12px; overflow-x:visible;">' +
      renderBackendStewardRows() +
      '</div>' +
      renderBackendStewardEditForm() +
      renderBackendStewardCreateForm();
  }

  function fetchBackendStewards() {
    if (!isAdminUnlocked()) {
      BACKEND_STEWARD_REGISTRY.state = 'locked';
      BACKEND_STEWARD_REGISTRY.message = 'Admin mode locked.';
      renderStewardPanelContent();
      return;
    }

    BACKEND_STEWARD_REGISTRY.state = 'loading';
    BACKEND_STEWARD_REGISTRY.message = 'Loading backend stewards...';

    adminBackendRequest(CF_ADMIN_STEWARDS_ENDPOINT, { method: 'GET' }, 7000)
      .then(function(res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function(payload) {
        if (!payload || !payload.ok) throw new Error(payload && payload.error ? payload.error : 'Invalid response');
        BACKEND_STEWARD_REGISTRY.state = 'loaded';
        BACKEND_STEWARD_REGISTRY.message = 'Loaded backend stewards.';
        BACKEND_STEWARD_REGISTRY.stewards = payload.stewards || [];
        addActivityLog('Backend steward registry loaded (' + BACKEND_STEWARD_REGISTRY.stewards.length + ').', 'success');
        renderStewardPanelContent();
      })
      .catch(function(err) {
        BACKEND_STEWARD_REGISTRY.state = 'error';
        BACKEND_STEWARD_REGISTRY.message = err && err.message ? err.message : String(err);
        addActivityLog('Backend steward registry failed: ' + BACKEND_STEWARD_REGISTRY.message, 'error');
        renderStewardPanelContent();
      });
  }

  function createBackendSteward() {
    if (!isAdminUnlocked()) return;

    var idEl = document.getElementById('nbf-backend-steward-torn-id');
    var nameEl = document.getElementById('nbf-backend-steward-name');
    var roleEl = document.getElementById('nbf-backend-steward-role');
    var msg = document.getElementById('nbf-backend-steward-msg');

    var tornId = sanitizePlainText(idEl ? idEl.value : '', 24);
    var displayName = sanitizePlainText(nameEl ? nameEl.value : '', 48);
    var role = sanitizePlainText(roleEl ? roleEl.value : 'event', 24);

    if (!tornId || !/^\d{1,12}$/.test(tornId)) {
      if (msg) {
        msg.style.display = 'block';
        msg.style.color = '#dc2626';
        msg.textContent = 'Torn ID must be numeric.';
      }
      return;
    }

    if (!displayName) {
      if (msg) {
        msg.style.display = 'block';
        msg.style.color = '#dc2626';
        msg.textContent = 'Display name is required.';
      }
      return;
    }

    if (msg) {
      msg.style.display = 'block';
      msg.style.color = 'var(--nbf-mut)';
      msg.textContent = 'Creating backend steward...';
    }

    adminBackendRequest(CF_ADMIN_STEWARDS_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ torn_id: tornId, display_name: displayName, role: role })
    }, 7000)
      .then(function(res) {
        return res.json().then(function(payload) {
          if (!res.ok || !payload.ok) throw new Error(payload && payload.error ? payload.error : 'HTTP ' + res.status);
          return payload;
        });
      })
      .then(function(payload) {
        BACKEND_STEWARD_REGISTRY.lastToken = {
          token_once: payload.token_once,
          display_name: payload.steward && payload.steward.display_name
        };
        addActivityLog('Backend steward created: ' + displayName + '.', 'success');
        showScraperToast('Backend steward created.', 'success', 2500);
        fetchBackendStewards();
      })
      .catch(function(err) {
        if (msg) {
          msg.style.display = 'block';
          msg.style.color = '#dc2626';
          msg.textContent = err && err.message ? err.message : String(err);
        }
        addActivityLog('Backend steward create failed: ' + (err && err.message ? err.message : String(err)), 'error');
      });
  }


  function updateBackendSteward(stewardId) {
    var nameEl = document.getElementById('nbf-edit-steward-name');
    var roleEl = document.getElementById('nbf-edit-steward-role');
    var notesEl = document.getElementById('nbf-edit-steward-notes');

    var displayName = sanitizePlainText(nameEl ? nameEl.value : '', 48);
    var role = sanitizePlainText(roleEl ? roleEl.value : 'event', 24);
    var notes = sanitizePlainText(notesEl ? notesEl.value : '', 200);

    if (!displayName) {
      showScraperToast('Display name required.', 'error', 2500);
      return;
    }

    adminBackendRequest(CF_ADMIN_STEWARDS_ENDPOINT + '/' + encodeURIComponent(stewardId), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ display_name: displayName, role: role, notes: notes })
    }, 7000)
      .then(function(res) {
        return res.json().then(function(payload) {
          if (!res.ok || !payload.ok) throw new Error(payload && payload.error ? payload.error : 'HTTP ' + res.status);
          return payload;
        });
      })
      .then(function() {
        BACKEND_STEWARD_EDITOR.editingId = null;
        showScraperToast('Steward updated.', 'success', 2200);
        fetchBackendStewards();
      })
      .catch(function(err) {
        showScraperToast('Update failed: ' + (err && err.message ? err.message : String(err)), 'error', 3500);
      });
  }

  function toggleBackendSteward(stewardId, currentlyActive) {
    var action = currentlyActive ? 'disable' : 'enable';

    adminBackendRequest(CF_ADMIN_STEWARDS_ENDPOINT + '/' + encodeURIComponent(stewardId) + '/' + action, {
      method: 'POST'
    }, 7000)
      .then(function(res) {
        return res.json().then(function(payload) {
          if (!res.ok || !payload.ok) throw new Error(payload && payload.error ? payload.error : 'HTTP ' + res.status);
          return payload;
        });
      })
      .then(function() {
        showScraperToast('Steward ' + action + 'd.', 'success', 2200);
        fetchBackendStewards();
      })
      .catch(function(err) {
        showScraperToast('Action failed: ' + (err && err.message ? err.message : String(err)), 'error', 3500);
      });
  }

  function regenerateBackendStewardToken(stewardId) {
    if (!window.confirm('Regenerate token for steward #' + stewardId + '? The old token will stop working.')) return;

    adminBackendRequest(CF_ADMIN_STEWARDS_ENDPOINT + '/' + encodeURIComponent(stewardId) + '/regenerate-token', {
      method: 'POST'
    }, 7000)
      .then(function(res) {
        return res.json().then(function(payload) {
          if (!res.ok || !payload.ok) throw new Error(payload && payload.error ? payload.error : 'HTTP ' + res.status);
          return payload;
        });
      })
      .then(function(payload) {
        BACKEND_STEWARD_REGISTRY.lastToken = {
          token_once: payload.token_once,
          display_name: payload.steward && payload.steward.display_name
        };
        showScraperToast('New one-time token generated.', 'success', 2600);
        fetchBackendStewards();
      })
      .catch(function(err) {
        showScraperToast('Token regeneration failed: ' + (err && err.message ? err.message : String(err)), 'error', 3500);
      });
  }

  function renderAdminStewardRegistryBody() {
    var total = STEWARD_REGISTRY.length;
    var rows = '';

    if (!total) {
      rows = '<div style="font-size:12px; color:var(--nbf-mut); padding:10px 0;">No local steward notes saved.</div>';
    } else {
      rows += '<div style="display:grid; grid-template-columns:90px 1fr 110px 70px; gap:8px; padding:7px 0; border-bottom:1px solid var(--nbf-bld); font-size:11px; font-weight:700; color:var(--nbf-txt);">' +
        '<div>Torn ID</div><div>Name</div><div>Role</div><div></div></div>';

      STEWARD_REGISTRY.forEach(function(steward, idx) {
        var safeId = escapeHTML(sanitizePlainText(steward.id, 24) || '—');
        var safeName = escapeHTML(sanitizePlainText(steward.name, 48) || 'Unknown');
        var safeRole = escapeHTML(normalizeStewardRole(steward.role));

        rows += '<div style="display:grid; grid-template-columns:90px 1fr 110px 70px; gap:8px; align-items:center; padding:7px 0; border-bottom:1px solid var(--nbf-bld); font-size:11px; color:var(--nbf-mut);">' +
          '<div style="font-family:monospace;">' + safeId + '</div>' +
          '<div style="color:var(--nbf-txt); font-weight:600;">' + safeName + '</div>' +
          '<div>' + safeRole + '</div>' +
          '<button class="nbf-steward-remove-btn" data-idx="' + idx + '" style="padding:4px 7px; background:var(--nbf-field-bg); color:#dc2626; border:1px solid #fca5a5; border-radius:5px; font-size:10px; cursor:pointer;">Remove</button>' +
          '</div>';
      });
    }

    return '' +
      renderBackendStewardRegistryCard() +
      '<div style="height:12px;"></div>' +
      isLocalRegistryOnlyNotice() +
      '<details style="background:var(--nbf-alt2); border:1px solid var(--nbf-bld); border-radius:8px; padding:10px 12px;">' +
      '<summary style="cursor:pointer; font-size:12px; color:var(--nbf-txt); font-weight:600;">Local Notebook Registry (' + total + ' local)</summary>' +
      '<div style="display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:8px; margin:12px 0;">' +
      renderStatModule('Local Entries', total) +
      renderStatModule('Authority', 'None') +
      renderStatModule('Purpose', 'Notes') +
      '</div>' +
      '<div style="background:var(--nbf-main); border:1px solid var(--nbf-bld); border-radius:7px; padding:10px 12px; margin-bottom:12px;">' + rows + '</div>' +
      '<div style="display:grid; grid-template-columns:90px 1fr 120px auto; gap:8px; align-items:center;">' +
      '  <input id="nbf-new-steward-id" type="text" placeholder="Torn ID" autocomplete="off" maxlength="24" style="padding:7px 9px; border:1px solid var(--nbf-btn-border); border-radius:6px; font-size:12px; background:var(--nbf-field-bg); color:var(--nbf-txt);" />' +
      '  <input id="nbf-new-steward-name" type="text" placeholder="Display name" autocomplete="off" maxlength="48" style="padding:7px 9px; border:1px solid var(--nbf-btn-border); border-radius:6px; font-size:12px; background:var(--nbf-field-bg); color:var(--nbf-txt);" />' +
      '  <select id="nbf-new-steward-role" style="padding:7px 9px; border:1px solid var(--nbf-btn-border); border-radius:6px; font-size:12px; background:var(--nbf-field-bg); color:var(--nbf-txt);">' +
      '    <option value="event">Event Steward</option><option value="chief">Chief Steward</option><option value="admin">Admin</option><option value="observer">Observer</option>' +
      '  </select>' +
      '  <button id="nbf-steward-add-btn" style="padding:7px 12px; background:#16a34a; color:#fff; border:none; border-radius:6px; font-size:12px; font-weight:600; cursor:pointer;">Add Local Note</button>' +
      '</div>' +
      '<div id="nbf-steward-add-msg" style="display:none; font-size:11px; margin-top:8px;"></div>' +
      '</details>';
  }


  


  function getDatabaseToolsLocalSnapshot() {
    var queue = [];
    var history = [];
    var activity = [];
    var submitted = {};

    try { queue = loadUploadQueue(); } catch (err) { queue = []; }
    try { history = loadUploadHistory(); } catch (err2) { history = []; }
    try { activity = loadActivityLog(); } catch (err3) { activity = []; }
    try { submitted = loadSubmittedRaceMap(); } catch (err4) { submitted = {}; }

    var seasons = (CHAMPIONSHIP_STATE && CHAMPIONSHIP_STATE.seasons) || [];
    var events = (CHAMPIONSHIP_STATE && CHAMPIONSHIP_STATE.events) || [];
    var unassigned = (CHAMPIONSHIP_STATE && CHAMPIONSHIP_STATE.unassigned) || [];
    var standings = (CHAMPIONSHIP_STATE && CHAMPIONSHIP_STATE.standings) || [];
    var competitions = (COMPETITION_SETUP_STATE && COMPETITION_SETUP_STATE.competitions) || [];
    var participants = (COMPETITION_SETUP_STATE && COMPETITION_SETUP_STATE.participants) || [];

    return {
      queue_total: queue.length,
      queue_pending: queue.filter(function(q) { return q.state !== 'completed' && q.state !== 'failed_permanent'; }).length,
      queue_completed: queue.filter(function(q) { return q.state === 'completed'; }).length,
      queue_failed: queue.filter(function(q) { return q.state === 'failed_permanent'; }).length,
      history_total: history.length,
      submitted_total: Object.keys(submitted || {}).length,
      activity_total: activity.length,
      seasons_total: seasons.length,
      events_total: events.length,
      unassigned_total: unassigned.length,
      standings_total: standings.length,
      competitions_total: competitions.length,
      participants_total: participants.length,
      latest_queue: queue.slice(0, 5),
      latest_history: history.slice(0, 5),
      latest_activity: activity.slice(0, 5)
    };
  }

  function renderDbToolCard(title, value, detail) {
    return '' +
      '<div style="background:var(--nbf-main); border:1px solid var(--nbf-bld); border-radius:8px; padding:10px 12px;">' +
      '  <div style="font-size:10px; color:var(--nbf-mut); text-transform:uppercase; font-weight:700; letter-spacing:.04em;">' + escapeHTML(title) + '</div>' +
      '  <div style="font-size:18px; font-weight:800; color:var(--nbf-txt); margin-top:3px;">' + escapeHTML(value) + '</div>' +
      (detail ? '  <div style="font-size:11px; color:var(--nbf-mut); margin-top:3px;">' + escapeHTML(detail) + '</div>' : '') +
      '</div>';
  }

  function renderDbToolsMiniRows(items, emptyText) {
    if (!items || !items.length) {
      return '<div style="font-size:12px; color:var(--nbf-mut); padding:8px 0;">' + escapeHTML(emptyText || 'No data.') + '</div>';
    }

    return items.map(function(item) {
      var race = item.race_id || item.raceID || '—';
      var state = item.state || item.type || 'info';
      var msg = item.message || item.last_error || item.fingerprint || item.at || '—';
      return '<div style="display:grid; grid-template-columns:90px 90px 1fr; gap:8px; padding:5px 0; border-bottom:1px solid var(--nbf-bld); font-size:11px;">' +
        '<div style="font-family:monospace; color:var(--nbf-txt);">#' + escapeHTML(race) + '</div>' +
        '<div>' + uploadStateBadge(state) + '</div>' +
        '<div style="color:var(--nbf-mut); overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">' + escapeHTML(msg) + '</div>' +
      '</div>';
    }).join('');
  }

  function renderDbToolsLockedAction(label, reason) {
    var actionId = 'nbf-db-maint-' + String(label || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return '<button id="' + escapeHTML(actionId) + '" type="button" title="' + escapeHTML(reason || '') + '" style="padding:7px 10px; background:var(--nbf-field-bg); color:var(--nbf-txt); border:1px solid var(--nbf-btn-border); border-radius:6px; font-size:11px; cursor:pointer;">🔧 ' + escapeHTML(label) + '</button>';
  }

  
  function getDatabaseToolsBackendReadiness() {
    var health = DATABASE_TOOLS_STATE.health || {};
    var config = DATABASE_TOOLS_STATE.config || {};
    var archive = DATABASE_TOOLS_STATE.archive || {};
    var devReset = DATABASE_TOOLS_STATE.devReset || {};

    return {
      health_ok: health.ok === true,
      config_ok: config.ok === true || config.overall === 'ready',
      archive_ok: archive.ok === true && archive.installed === true,
      dev_reset_known: devReset.ok === true || devReset.http_status === 400 || devReset.http_status === 401 || devReset.http_status === 403,
      authorized: !!BACKEND_LOGIN_IDENTITY && String(BACKEND_LOGIN_IDENTITY.role || '') === 'super_admin'
    };
  }

  function renderDbToolsButtonStatus(scope) {
    var ready = getDatabaseToolsBackendReadiness();
    var localOnly = scope === 'queue' || scope === 'submitted';

    if (localOnly) {
      return { label: 'Local', bg: '#eef2ff', fg: '#3730a3', border: '#c7d2fe' };
    }

    if (!ready.authorized) {
      return { label: 'Super admin', bg: '#f1f5f9', fg: '#475569', border: '#cbd5e1' };
    }

    if (ready.dev_reset_known) {
      return { label: 'Backend ready', bg: '#ecfdf5', fg: '#047857', border: '#a7f3d0' };
    }

    return { label: 'Verify backend', bg: '#fffbeb', fg: '#92400e', border: '#fde68a' };
  }

  function runDatabaseMaintenanceAction(action) {
    DATABASE_TOOLS_STATE.loading = true;
    DATABASE_TOOLS_STATE.message = 'Running maintenance: ' + action + '...';
    updateDatabaseToolsPanel();

    if (action === 'refresh-cache') {
      DATABASE_TOOLS_STATE.local = getDatabaseToolsLocalSnapshot();
      STANDINGS_FILTER_STATE.loadedOnce = false;
      fetchChampionshipData();
      fetchCompetitionSetupData();
      loadStandingsCompetitionOptions(true);
      DATABASE_TOOLS_STATE.loading = false;
      DATABASE_TOOLS_STATE.message = 'Cache refreshed: local snapshot, series choices and standings data reloaded.';
      DATABASE_TOOLS_STATE.lastRun = formatBackendCheckTime();
      updateDatabaseToolsPanel();
      showScraperToast('Cache refreshed.', 'success', 2500);
      return;
    }

    if (action === 'verify-assignments') {
      var local = getDatabaseToolsLocalSnapshot();
      var issues = [];
      if (local.unassigned_total > 0) issues.push(local.unassigned_total + ' unassigned uploaded race(s)');
      if (local.events_total === 0) issues.push('no rounds/events loaded');
      if (local.seasons_total === 0) issues.push('no series loaded');
      DATABASE_TOOLS_STATE.loading = false;
      DATABASE_TOOLS_STATE.message = issues.length
        ? 'Assignment check finished: ' + issues.join(', ') + '.'
        : 'Assignment check finished: no obvious local assignment issues.';
      DATABASE_TOOLS_STATE.lastRun = formatBackendCheckTime();
      DATABASE_TOOLS_STATE.local = local;
      updateDatabaseToolsPanel();
      showScraperToast('Assignment check finished.', issues.length ? 'warning' : 'success', 3000);
      return;
    }

    if (action === 'integrity-check') {
      runDatabaseToolsDiagnostics();
      return;
    }

    if (action === 'recalculate-standings') {
      STANDINGS_FILTER_STATE.loadedOnce = false;
      loadStandingsCompetitionOptions(true);
      DATABASE_TOOLS_STATE.loading = false;
      DATABASE_TOOLS_STATE.message = 'Standings recalculation requested. Current backend has no dedicated rebuild endpoint, so the UI refreshed live standings from D1.';
      DATABASE_TOOLS_STATE.lastRun = formatBackendCheckTime();
      updateDatabaseToolsPanel();
      showScraperToast('Standings refreshed from backend.', 'success', 3000);
      return;
    }

    DATABASE_TOOLS_STATE.loading = false;
    DATABASE_TOOLS_STATE.message = 'Unknown maintenance action: ' + action;
    updateDatabaseToolsPanel();
  }


function runDatabaseToolsDiagnostics() {
    DATABASE_TOOLS_STATE.loading = true;
    DATABASE_TOOLS_STATE.message = 'Running backend verification...';
    DATABASE_TOOLS_STATE.local = getDatabaseToolsLocalSnapshot();
    DATABASE_TOOLS_STATE.lastRun = formatBackendCheckTime();
    updateDatabaseToolsPanel();

    var authHeader = { 'Authorization': 'Bearer ' + STATE_ADMIN_TOKEN_SESSION };

    var healthPromise = backendRequest(CF_ADMIN_HEALTH_ENDPOINT, {
      method: 'GET',
      headers: authHeader
    }, 8000).then(function(res) {
      return res.json().then(function(body) {
        DATABASE_TOOLS_STATE.health = Object.assign({ http_status: res.status }, body || {});
      });
    }).catch(function(err) {
      DATABASE_TOOLS_STATE.health = { ok: false, error: err && err.message ? err.message : String(err) };
    });

    var configPromise = backendRequest(CF_ADMIN_CONFIG_ENDPOINT, {
      method: 'GET',
      headers: authHeader
    }, 8000).then(function(res) {
      return res.json().then(function(body) {
        DATABASE_TOOLS_STATE.config = Object.assign({ http_status: res.status }, body || {});
      });
    }).catch(function(err) {
      DATABASE_TOOLS_STATE.config = { ok: false, error: err && err.message ? err.message : String(err) };
    });

    var archivePromise = backendRequest(CF_ADMIN_ARCHIVE_ENDPOINT, {
      method: 'GET',
      headers: authHeader
    }, 8000).then(function(res) {
      return res.json().then(function(body) {
        DATABASE_TOOLS_STATE.archive = Object.assign({ http_status: res.status }, body || {});
      });
    }).catch(function(err) {
      DATABASE_TOOLS_STATE.archive = { ok: false, error: err && err.message ? err.message : String(err) };
    });

    var resetPromise = backendRequest(CF_ADMIN_DEV_RESET_ENDPOINT, {
      method: 'POST',
      headers: Object.assign({}, authHeader, { 'Content-Type': 'application/json' }),
      body: JSON.stringify({ scope: '__verify_only__', confirm: 'VERIFY' })
    }, 8000).then(function(res) {
      return res.json().then(function(body) {
        // A 400 with supported_scopes means the endpoint exists and rejected the harmless verify payload.
        DATABASE_TOOLS_STATE.devReset = Object.assign({ http_status: res.status, endpoint_seen: res.status !== 404 }, body || {});
      });
    }).catch(function(err) {
      DATABASE_TOOLS_STATE.devReset = { ok: false, error: err && err.message ? err.message : String(err) };
    });

    Promise.all([healthPromise, configPromise, archivePromise, resetPromise]).then(function() {
      DATABASE_TOOLS_STATE.loading = false;
      var ready = getDatabaseToolsBackendReadiness();
      var score = [ready.health_ok, ready.config_ok, ready.archive_ok, ready.dev_reset_known, ready.authorized].filter(Boolean).length;
      DATABASE_TOOLS_STATE.message = 'Backend verification finished: ' + score + ' / 5 checks ready.';
      DATABASE_TOOLS_STATE.lastRun = formatBackendCheckTime();
      addActivityLog('Database Tools: backend verification finished (' + score + '/5).', score === 5 ? 'success' : 'warning');
      updateDatabaseToolsPanel();
    });
  }

  function updateDatabaseToolsPanel() {
    var panel = document.getElementById('nbf-database-tools-panel');
    if (!panel) return;

    var replacement = document.createElement('div');
    replacement.innerHTML = renderAdminDatabaseToolsBody();
    panel.parentNode.replaceChild(replacement.firstChild, panel);
    bindDatabaseToolsButtons();
  }

  function bindDatabaseToolsButtons() {
    var runBtn = document.getElementById('nbf-db-tools-run');
    if (runBtn) nbfBindOnce(runBtn, 'click', runDatabaseToolsDiagnostics, 'dbToolsRun');

    var refreshLocalBtn = document.getElementById('nbf-db-tools-refresh-local');
    if (refreshLocalBtn) nbfBindOnce(refreshLocalBtn, 'click', function() {
      DATABASE_TOOLS_STATE.local = getDatabaseToolsLocalSnapshot();
      DATABASE_TOOLS_STATE.message = 'Local snapshot refreshed.';
      DATABASE_TOOLS_STATE.lastRun = formatBackendCheckTime();
      updateDatabaseToolsPanel();
    }, 'dbToolsRefreshLocal');

    var maintenanceActions = [
      ['nbf-db-maint-refresh-cache', 'refresh-cache'],
      ['nbf-db-maint-recalculate-standings', 'recalculate-standings'],
      ['nbf-db-maint-verify-assignments', 'verify-assignments'],
      ['nbf-db-maint-integrity-check', 'integrity-check']
    ];

    maintenanceActions.forEach(function(pair) {
      var btn = document.getElementById(pair[0]);
      if (btn) nbfBindOnce(btn, 'click', function() { runDatabaseMaintenanceAction(pair[1]); }, 'dbMaint' + pair[1]);
    });

    var actions = [
      ['nbf-db-delete-standings', 'standings'],
      ['nbf-db-delete-assignments', 'assignments'],
      ['nbf-db-delete-events', 'events'],
      ['nbf-db-delete-seasons', 'seasons'],
      ['nbf-db-delete-competitions', 'competitions'],
      ['nbf-db-delete-uploaded-races', 'uploaded_races'],
      ['nbf-db-delete-factory', 'factory'],
      ['nbf-db-delete-queue', 'queue'],
      ['nbf-db-delete-submitted', 'submitted']
    ];

    actions.forEach(function(pair) {
      var btn = document.getElementById(pair[0]);
      if (btn) nbfBindOnce(btn, 'click', function() { runDatabaseDevReset(pair[1]); }, 'dbDevReset' + pair[1]);
    });
  }


  


  function renderDbToolsHealthChecklist(local, health, config) {
    var checks = [
      ['Userscript', 'v' + ENGINE_VERSION, true],
      ['Backend', health && health.ok === true ? 'online' : (BACKEND_STATUS.backend || 'not checked'), health && health.ok === true],
      ['D1 Database', health.database || config.database || BACKEND_STATUS.database || '—', String(health.database || config.database || BACKEND_STATUS.database || '').toLowerCase().indexOf('connected') !== -1],
      ['Admin Login', BACKEND_LOGIN_IDENTITY ? (BACKEND_LOGIN_IDENTITY.name || BACKEND_LOGIN_IDENTITY.torn_id || 'active') : 'locked', !!BACKEND_LOGIN_IDENTITY],
      ['Steward Token', STATE_STEWARD_TOKEN ? 'configured' : 'missing', !!STATE_STEWARD_TOKEN],
      ['Upload Queue', local.queue_failed ? (local.queue_failed + ' failed') : 'clean', !local.queue_failed],
      ['Championship Data', (local.seasons_total + ' season(s), ' + local.events_total + ' event(s)'), true],
      ['Race Assignments', local.standings_total ? 'standings available' : 'no assigned standings yet', true]
    ];

    return '<div style="display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:6px 12px; margin-top:8px;">' +
      checks.map(function(c) {
        return '<div style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding:6px 8px; border:1px solid var(--nbf-bld); border-radius:7px; background:var(--nbf-main); font-size:11px;">' +
          '<span style="font-weight:700; color:var(--nbf-txt);">' + escapeHTML(c[0]) + '</span>' +
          '<span style="color:' + (c[2] ? '#16a34a' : '#f59e0b') + '; font-weight:700;">' + (c[2] ? '● ' : '● ') + escapeHTML(c[1]) + '</span>' +
        '</div>';
      }).join('') +
    '</div>';
  }

  function renderDbToolsDangerButton(id, label, count, enabled) {
    var disabled = enabled ? '' : ' disabled';
    var scopeMap = {
      'nbf-db-delete-standings': 'standings',
      'nbf-db-delete-assignments': 'assignments',
      'nbf-db-delete-events': 'events',
      'nbf-db-delete-seasons': 'seasons',
      'nbf-db-delete-competitions': 'competitions',
      'nbf-db-delete-uploaded-races': 'uploaded_races',
      'nbf-db-delete-factory': 'factory',
      'nbf-db-delete-queue': 'queue',
      'nbf-db-delete-submitted': 'submitted'
    };
    var scope = scopeMap[id] || '';
    var status = renderDbToolsButtonStatus(scope);

    return '' +
      '<button id="' + escapeHTML(id) + '"' + disabled + ' style="' +
      'display:flex; align-items:center; justify-content:space-between; gap:10px;' +
      'padding:8px 10px; background:' + (enabled ? '#991b1b' : '#94a3b8') + '; color:#fff;' +
      'border:1px solid ' + (enabled ? '#7f1d1d' : '#94a3b8') + '; border-radius:6px;' +
      'font-size:11px; font-weight:700; cursor:' + (enabled ? 'pointer' : 'not-allowed') + ';' +
      'min-width:230px; max-width:280px; text-align:left; box-shadow:none;">' +
      '  <span style="display:flex; align-items:center; gap:6px; min-width:0; overflow:hidden;">' +
      '    <span>🗑</span><span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">' + escapeHTML(label) + '</span>' +
      '    <span style="opacity:.85;">(' + escapeHTML(count || 0) + ')</span>' +
      '  </span>' +
      '  <span style="flex:0 0 auto; padding:2px 6px; border-radius:999px; background:' + status.bg + '; color:' + status.fg + '; border:1px solid ' + status.border + '; font-size:9px; font-weight:800; line-height:1.2; text-transform:uppercase; letter-spacing:.02em;">' + escapeHTML(status.label) + '</span>' +
      '</button>';
  }

  function getDbToolsTypedConfirmation() {
    var input = document.getElementById('nbf-db-tools-confirm');
    return input ? String(input.value || '').trim().toUpperCase() : '';
  }


  function clearDatabaseToolsLocalFallback(scope) {
    var cleared = [];

    function removeLocal(key, label) {
      try {
        localStorage.removeItem(key);
        cleared.push(label);
      } catch (err) {}
    }

    function setLocalJson(key, value, label) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
        cleared.push(label);
      } catch (err) {}
    }

    if (scope === 'queue' || scope === 'factory') {
      setLocalJson(CONFIG_UPLOAD_QUEUE_KEY, [], 'local upload queue');
      setLocalJson(CONFIG_UPLOAD_HISTORY_KEY, [], 'local upload history');
    }

    if (scope === 'submitted' || scope === 'assignments' || scope === 'standings' || scope === 'factory') {
      try {
        // Submitted map is only a local duplicate guard. Clearing it does not delete server races.
        removeLocal(CONFIG_SUBMITTED_RACES_KEY, 'local submitted-race duplicate guard');
      } catch (err2) {}
    }

    if (scope === 'factory') {
      try { RUNTIME_MEMBERS = []; } catch (err3) {}
      try { RUNTIME_MAX_SKILL = 1; } catch (err4) {}
      removeLocal(CONFIG_CACHE_KEY, 'leaderboard cache');
      removeLocal(CONFIG_TIME_KEY, 'leaderboard cache timestamp');
      try {
        CHAMPIONSHIP_STATE.seasons = [];
        CHAMPIONSHIP_STATE.events = [];
        CHAMPIONSHIP_STATE.unassigned = [];
        CHAMPIONSHIP_STATE.standings = [];
      } catch (err5) {}
      try {
        COMPETITION_SETUP_STATE.competitions = [];
        COMPETITION_SETUP_STATE.participants = [];
      } catch (err6) {}
    }

    DATABASE_TOOLS_STATE.local = getDatabaseToolsLocalSnapshot();
    return cleared;
  }

  function runDatabaseDevResetLocalOnly(scope) {
    if (getDbToolsTypedConfirmation() !== 'DELETE') {
      showScraperToast('Type DELETE first.', 'warning', 2500);
      return;
    }

    var label = {
      queue: 'local queue/history',
      submitted: 'local submitted-race guard',
      factory: 'local development cache/state'
    }[scope] || scope;

    if (!window.confirm('Clear ' + label + ' locally in this browser? This does not delete remote D1 database records.')) return;

    var cleared = clearDatabaseToolsLocalFallback(scope);
    DATABASE_TOOLS_STATE.message = cleared.length
      ? 'Local cleanup completed: ' + cleared.join(', ') + '.'
      : 'Nothing local to clear for: ' + label + '.';
    DATABASE_TOOLS_STATE.lastRun = formatBackendCheckTime();

    addActivityLog('Database Tools local cleanup: ' + label + '.', 'warning');
    showScraperToast('Local cleanup completed.', 'success', 2500);
    updateDatabaseToolsPanel();
  }


  function runDatabaseDevReset(scope) {
    if (!BACKEND_LOGIN_IDENTITY || String(BACKEND_LOGIN_IDENTITY.role || '') !== 'super_admin') {
      showScraperToast('Development delete actions require super_admin.', 'error', 3000);
      return;
    }

    if (getDbToolsTypedConfirmation() !== 'DELETE') {
      showScraperToast('Type DELETE in Database Tools confirmation box first.', 'warning', 3500);
      return;
    }

    var label = {
      standings: 'global uploaded-race standings',
      assignments: 'race assignments',
      events: 'round/events',
      seasons: 'series',
      competitions: 'series records',
      uploaded_races: 'uploaded race results',
      queue: 'local queue/history',
      submitted: 'local submitted-race guard',
      factory: 'development test data'
    }[scope] || scope;

    if (scope === 'queue' || scope === 'submitted') {
      runDatabaseDevResetLocalOnly(scope);
      return;
    }

    if (!window.confirm('Delete ' + label + '? This requires Worker v1.0.13+ backend support and cannot be undone.')) return;

    DATABASE_TOOLS_STATE.loading = true;
    DATABASE_TOOLS_STATE.message = 'Requesting remote delete: ' + label + '...';
    updateDatabaseToolsPanel();

    backendRequest(CF_ADMIN_DEV_RESET_ENDPOINT, {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + STATE_ADMIN_TOKEN_SESSION,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ scope: scope, confirm: 'DELETE' })
    }, 15000)
      .then(function(res) {
        return res.json().then(function(body) {
          if (!res.ok || !body.ok) {
            var errMsg = body && body.error ? body.error : 'HTTP ' + res.status;
            var err = new Error(errMsg);
            err.httpStatus = res.status;
            err.body = body;
            throw err;
          }
          return body;
        });
      })
      .then(function(body) {
        DATABASE_TOOLS_STATE.loading = false;
        DATABASE_TOOLS_STATE.message =
          'Remote delete completed: ' + label +
          '. Deleted rows: ' + (body.deleted_total !== undefined ? body.deleted_total : 'unknown') + '.';
        DATABASE_TOOLS_STATE.lastRun = formatBackendCheckTime();
        DATABASE_TOOLS_STATE.local = getDatabaseToolsLocalSnapshot();

        addActivityLog('Database Tools remote delete completed: ' + label + '.', 'warning');
        showScraperToast('Deleted: ' + label + '.', 'success', 3000);

        // Reset stale frontend state after destructive backend actions.
        if (scope === 'uploaded_races' || scope === 'standings' || scope === 'factory') {
          clearDatabaseToolsLocalFallback('submitted');
          STANDINGS_FILTER_STATE.loadedOnce = false;
        }

        fetchChampionshipData();
        fetchCompetitionSetupData();
        loadStandingsCompetitionOptions(true);
        updateDatabaseToolsPanel();
      })
      .catch(function(err) {
        DATABASE_TOOLS_STATE.loading = false;

        var missingEndpoint = err && (
          err.httpStatus === 404 ||
          String(err.message || '').indexOf('404') !== -1 ||
          String(err.message || '').toLowerCase().indexOf('not found') !== -1
        );

        var authProblem = err && (
          err.httpStatus === 401 ||
          err.httpStatus === 403 ||
          String(err.message || '').toLowerCase().indexOf('unauthorized') !== -1 ||
          String(err.message || '').toLowerCase().indexOf('super_admin') !== -1
        );

        if (missingEndpoint) {
          DATABASE_TOOLS_STATE.message =
            'Remote delete endpoint is not installed/deployed yet. Deploy worker.js v1.0.13 first.';
        } else if (authProblem) {
          DATABASE_TOOLS_STATE.message =
            'Remote delete blocked by backend authorization. Re-login as super_admin and retry.';
        } else {
          DATABASE_TOOLS_STATE.message =
            'Remote delete failed: ' + (err && err.message ? err.message : String(err));
        }

        addActivityLog('Database Tools remote delete failed for: ' + label + '.', 'warning');
        showScraperToast(DATABASE_TOOLS_STATE.message, 'error', 5000);
        updateDatabaseToolsPanel();
      });
  }


  function renderAdminDatabaseToolsBody() {
    if (!BACKEND_LOGIN_IDENTITY || !canManageBackendStewards()) {
      return '<div id="nbf-database-tools-panel" style="font-size:12px; color:var(--nbf-mut); padding:12px; border:1px solid var(--nbf-bld); border-radius:8px; background:var(--nbf-main);">Database Tools are admin-only. Log in as admin or super_admin to view diagnostics.</div>';
    }

    if (!DATABASE_TOOLS_STATE.local) DATABASE_TOOLS_STATE.local = getDatabaseToolsLocalSnapshot();

    var local = DATABASE_TOOLS_STATE.local || getDatabaseToolsLocalSnapshot();
    var health = DATABASE_TOOLS_STATE.health || {};
    var config = DATABASE_TOOLS_STATE.config || {};
    var isSuperAdmin = BACKEND_LOGIN_IDENTITY && String(BACKEND_LOGIN_IDENTITY.role || '') === 'super_admin';

    var healthLabel = health.ok === true ? 'Online' : (health.ok === false ? 'Check failed' : 'Not run');
    var dbLabel = health.database || config.database || BACKEND_STATUS.database || '—';
    var configLabel = config.ok === true ? 'OK' : (config.ok === false ? 'Check failed' : 'Not run');

    var msg = DATABASE_TOOLS_STATE.message
      ? '<div style="margin:10px 0; padding:8px 10px; border:1px solid var(--nbf-bld); border-radius:7px; background:var(--nbf-main); font-size:12px; color:var(--nbf-mut);">' + escapeHTML(DATABASE_TOOLS_STATE.message) + '</div>'
      : '';

    var healthError = health.error ? '<div style="font-size:11px; color:#dc2626; margin-top:5px;">Health error: ' + escapeHTML(health.error) + '</div>' : '';
    var configError = config.error ? '<div style="font-size:11px; color:#dc2626; margin-top:5px;">Config error: ' + escapeHTML(config.error) + '</div>' : '';

    return '' +
      '<div id="nbf-database-tools-panel">' +
      '  <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; border-bottom:1px solid var(--nbf-bld); padding-bottom:8px; margin-bottom:12px;">' +
      '    <div>' +
      '      <h3 style="margin:0; font-size:14px; color:var(--nbf-txt);">Database Tools</h3>' +
      '      <div style="font-size:11px; color:var(--nbf-mut); margin-top:3px;">Diagnostics, health checklist, maintenance preview, and guarded development cleanup.</div>' +
      '    </div>' +
      '    <div style="display:flex; gap:8px; flex-wrap:wrap;">' +
      '      <button id="nbf-db-tools-run" style="padding:7px 11px; background:#6366f1; color:#fff; border:none; border-radius:6px; font-size:11px; font-weight:700; cursor:pointer;">' + (DATABASE_TOOLS_STATE.loading ? 'Running...' : 'Run Diagnostics') + '</button>' +
      '      <button id="nbf-db-tools-refresh-local" style="padding:7px 11px; background:var(--nbf-field-bg); color:var(--nbf-txt); border:1px solid var(--nbf-btn-border); border-radius:6px; font-size:11px; cursor:pointer;">Refresh Snapshot</button>' +
      '    </div>' +
      '  </div>' +
      msg +

      '  <h4 style="margin:0 0 6px 0; font-size:12px; color:var(--nbf-txt);">Database Diagnostics</h4>' +
      '  <div style="display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:8px; margin-bottom:10px;">' +
      renderDbToolCard('Admin Health', healthLabel, 'Worker admin endpoint') +
      renderDbToolCard('Database', dbLabel, 'D1 binding status') +
      renderDbToolCard('Config Check', configLabel, 'Bindings / secrets') +
      renderDbToolCard('Last Run', DATABASE_TOOLS_STATE.lastRun || '—', 'Local time') +
      '  </div>' +
      healthError + configError +
      renderDbToolsHealthChecklist(local, health, config) +

      '  <h4 style="margin:16px 0 6px 0; font-size:12px; color:var(--nbf-txt);">Database Snapshot</h4>' +
      '  <div style="display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:8px; margin-bottom:10px;">' +
      renderDbToolCard('Series', local.competitions_total, 'competition records') +
      renderDbToolCard('Seasons', local.seasons_total, 'championship seasons') +
      renderDbToolCard('Events', local.events_total, 'championship events') +
      renderDbToolCard('Standings Rows', local.standings_total, 'assigned result standings') +
      '  </div>' +
      '  <div style="display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:8px; margin-bottom:10px;">' +
      renderDbToolCard('Unassigned Races', local.unassigned_total, 'uploaded but not linked') +
      renderDbToolCard('Participants', local.participants_total, 'loaded participant rows') +
      renderDbToolCard('Queue Items', local.queue_total, 'local upload queue') +
      renderDbToolCard('Activity Entries', local.activity_total, 'local steward log') +
      '  </div>' +

      '  <h4 style="margin:16px 0 6px 0; font-size:12px; color:var(--nbf-txt);">Upload Queue Snapshot</h4>' +
      '  <div style="display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:8px; margin-bottom:10px;">' +
      renderDbToolCard('Pending', local.queue_pending, 'not terminal') +
      renderDbToolCard('Completed', local.queue_completed, 'still stored locally') +
      renderDbToolCard('Failed', local.queue_failed, 'failed_permanent') +
      renderDbToolCard('Submitted Guard', local.submitted_total, 'local duplicate map') +
      '  </div>' +
      '  <h4 style="margin:12px 0 6px 0; font-size:12px; color:var(--nbf-txt);">Latest Queue Items</h4>' +
      renderDbToolsMiniRows(local.latest_queue, 'No local queue items.') +
      '  <h4 style="margin:12px 0 6px 0; font-size:12px; color:var(--nbf-txt);">Latest Upload History</h4>' +
      renderDbToolsMiniRows(local.latest_history, 'No local upload history.') +

      '  <h4 style="margin:16px 0 6px 0; font-size:12px; color:var(--nbf-txt);">Database Maintenance</h4>' +
      '  <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px;">' +
      renderDbToolsLockedAction('Refresh Cache', 'Requires backend maintenance endpoint') +
      renderDbToolsLockedAction('Recalculate Standings', 'Requires backend maintenance endpoint') +
      renderDbToolsLockedAction('Verify Assignments', 'Requires backend maintenance endpoint') +
      renderDbToolsLockedAction('Integrity Check', 'Requires backend maintenance endpoint') +
      '  </div>' +

      '  <h4 style="margin:16px 0 6px 0; font-size:12px; color:#dc2626;">Development Utilities</h4>' +
      '  <div style="font-size:11px; color:var(--nbf-mut); line-height:1.45; margin-bottom:8px;">Use only for test cleanup. Requires <strong>super_admin</strong>, typed confirmation, backend support, and audit logging. Type <strong>DELETE</strong> to enable requests.</div>' +
      '  <input id="nbf-db-tools-confirm" placeholder="Type DELETE to enable development delete requests" style="width:100%; box-sizing:border-box; margin-bottom:8px; padding:7px 9px; border:1px solid var(--nbf-btn-border); border-radius:6px; background:var(--nbf-field-bg); color:var(--nbf-txt); font-size:12px;">' +
      '  <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px;">' +
      renderDbToolsDangerButton('nbf-db-delete-standings', 'Delete Standings', local.standings_total, isSuperAdmin) +
      renderDbToolsDangerButton('nbf-db-delete-assignments', 'Delete Assignments', local.standings_total, isSuperAdmin) +
      renderDbToolsDangerButton('nbf-db-delete-events', 'Delete Events', local.events_total, isSuperAdmin) +
      renderDbToolsDangerButton('nbf-db-delete-seasons', 'Delete Seasons', local.seasons_total, isSuperAdmin) +
      renderDbToolsDangerButton('nbf-db-delete-competitions', 'Delete Series', local.competitions_total, isSuperAdmin) +
      renderDbToolsDangerButton('nbf-db-delete-uploaded-races', 'Delete Uploaded Race Results', local.submitted_total || local.history_total || 0, isSuperAdmin) +
      renderDbToolsDangerButton('nbf-db-delete-factory', 'Factory Reset Tests', (local.seasons_total + local.events_total + local.competitions_total), isSuperAdmin) +
      renderDbToolsDangerButton('nbf-db-delete-queue', 'Clear Local Queue', local.queue_total + local.history_total, true) +
      renderDbToolsDangerButton('nbf-db-delete-submitted', 'Clear Local Submitted Guard', local.submitted_total, true) +
      '  </div>' +
      '  <div style="font-size:11px; color:var(--nbf-mut); line-height:1.45; border-top:1px solid var(--nbf-bld); padding-top:10px;">No raw SQL is exposed in the userscript. Run Backend Verification first: buttons show whether they are local-only, backend-ready, or blocked by permissions/deployment.</div>' +
      '</div>';
  }

  function renderAdminArchiveBody() {
    return '' +
      '<div style="border:1px solid #16a34a55; background:#f0fdf4; border-radius:10px; padding:12px 14px; color:#166534; font-size:12px; line-height:1.5;">' +
      '  <div style="font-weight:800; margin-bottom:5px;">Archive backend support expected in Worker v1.0.13+</div>' +
      '  <div>Use the check button after deploying the updated Worker. GET /admin/archive should return installed:true.</div>' +
      '  <div style="margin-top:8px; font-family:monospace; font-size:11px;">Endpoint: /admin/archive</div>' +
      '</div>' +
      '<div style="margin-top:10px; display:flex; gap:8px; flex-wrap:wrap;">' +
      '  <button id="nbf-archive-check-btn" style="padding:7px 12px; background:var(--nbf-field-bg); color:var(--nbf-txt); border:1px solid var(--nbf-btn-border); border-radius:6px; font-size:12px; cursor:pointer;">Check Archive Endpoint</button>' +
      '  <button disabled style="padding:7px 12px; background:#94a3b8; color:#fff; border:none; border-radius:6px; font-size:12px; cursor:not-allowed;">Archive Series UI Next</button>' +
      '</div>';
  }

  function renderStewardUploadStatusBody() {
    var html = renderIngestionStatusMarkup('✅ ' + CF_INGEST_ENDPOINT);

    try {
      if (typeof renderUploadCompletionSummary === 'function') {
        html += renderUploadCompletionSummary();
      }
    } catch (err) {
      console.error('[NB Racing] Upload summary render failed:', err);
      html += '<div style="margin-top:10px; color:#f59e0b; font-size:12px;">Summary render error — check console.</div>';
    }

    return html;
  }

  function renderStewardActivityBody() {
    return '' +
      '<div style="display:flex; justify-content:space-between; align-items:center; margin:0 0 8px 0;">' +
      '  <h3 style="margin:0; font-size:13px; color:var(--nbf-txt);">Activity Log</h3>' +
      '  <button id="nbf-activity-clear" style="padding:4px 8px; background:var(--nbf-field-bg); color:var(--nbf-mut); border:1px solid var(--nbf-btn-border); border-radius:6px; font-size:11px; cursor:pointer;">Clear Log</button>' +
      '</div>' +
      renderActivityLogMarkup();
  }

  function renderStewardManualBody() {
    return '' +
      '<div style="font-size:12px; color:var(--nbf-mut); line-height:1.6;">' +
      '  <strong style="color:var(--nbf-txt);">Steward Manual</strong><br>' +
      '  1. Open only completed race log pages.<br>' +
      '  2. Make sure the Torn window is focused.<br>' +
      '  3. Confirm upload status after submission.<br>' +
      '  4. Check Activity Log if anything looks wrong.<br>' +
      '  5. For official competitions later: submit only to your assigned event slot.' +
      '</div>';
  }

  function renderStewardChecklistBody() {
    return '<h3 style="margin:0 0 8px 0; font-size:13px; color:var(--nbf-txt);">Upload Readiness</h3>' +
      '<div style="font-size:11px; color:var(--nbf-mut); margin-bottom:8px;">Full system health is now in Database Tools. This checklist only shows upload gates for the current race page.</div>' +
      renderGateChecklistMarkup();
  }

  function renderApiKeyControlCard() {
    var keyLength = STATE_API_KEY ? STATE_API_KEY.trim().length : 0;
    var keyMask = keyLength > 0 ? STATE_API_KEY.trim().slice(0, 4) + '••••••••••••••••' : 'Not configured';

    return '' +
      '<p style="margin:0 0 12px 0; font-size:11px; color:var(--nbf-mut); line-height:1.5;">Used only for syncing alliance driver data. Stored locally in your browser and sent only to Torn API.</p>' +
      '<div style="display:flex; align-items:center; gap:8px; padding:8px 10px; background:var(--nbf-main); border:1px solid var(--nbf-bld); border-radius:6px; margin-bottom:12px;">' +
      '  <span style="font-size:11px; color:var(--nbf-txt); font-weight:600;">Current API Key:</span>' +
      '  <span style="font-size:11px; color:var(--nbf-mut); font-family:monospace;">' + keyMask + '</span>' +
      '</div>' +
      '<button id="nbf-control-api-open" style="padding:8px; background:#6366f1; color:#fff; border:none; border-radius:6px; font-size:12px; font-weight:600; cursor:pointer; width:100%;">Configure Torn API Key</button>';
  }



  function normalizeControlAccordionStorage() {
    var state = loadControlSectionState();
    if (!state || state.open === undefined) saveControlSectionState({ open: '' });
  }




  function urtTooltip(text) {
    return '<span title="' + escapeHTML(text) + '" style="display:inline-flex; align-items:center; justify-content:center; width:16px; height:16px; border-radius:999px; background:#dbeafe; color:#1d4ed8; font-size:11px; font-weight:800; cursor:help;">?</span>';
  }

  function urtStepCard(step, title, body, tip) {
    var active = URT_WIZARD_STATE.step === step;
    return '' +
      '<div style="border:1px solid ' + (active ? '#6366f1' : 'var(--nbf-bld)') + '; border-radius:10px; padding:12px; background:' + (active ? 'rgba(99,102,241,.07)' : 'var(--nbf-main)') + '; margin-bottom:10px;">' +
      '  <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; margin-bottom:8px;">' +
      '    <strong style="font-size:13px; color:var(--nbf-txt);">Step ' + step + ' — ' + escapeHTML(title) + '</strong>' +
      '    ' + urtTooltip(tip || title) +
      '  </div>' +
      '  <div style="font-size:12px; color:var(--nbf-mut); line-height:1.45;">' + body + '</div>' +
      '</div>';
  }

  function renderURTWizardPanelContent() {
    var targetContainer = document.getElementById('nbf-layout-body');
    if (!targetContainer) return;

    var cfg = URT_SUMMER_2026_CONFIG;
    var progress = Math.max(0, Math.min(100, Number(URT_WIZARD_STATE.progress || 0)));
    var qualifierRows = cfg.qualifiers.map(function(q) {
      return '<tr>' +
        '<td style="padding:6px 8px; border:1px solid var(--nbf-bld); font-weight:800; color:var(--nbf-txt);">' + escapeHTML(q.code) + '</td>' +
        '<td style="padding:6px 8px; border:1px solid var(--nbf-bld);">' + escapeHTML(q.date) + '</td>' +
        '<td style="padding:6px 8px; border:1px solid var(--nbf-bld);">' + escapeHTML(q.track) + '</td>' +
        '<td style="padding:6px 8px; border:1px solid var(--nbf-bld); text-align:center;">Top ' + escapeHTML(cfg.cutoff) + '</td>' +
      '</tr>';
    }).join('');

    var tournamentRows = cfg.tournament.map(function(r) {
      return '<tr><td style="padding:5px 8px; border:1px solid var(--nbf-bld);">' + escapeHTML(r.date) + '</td><td style="padding:5px 8px; border:1px solid var(--nbf-bld);">' + escapeHTML(r.name) + '</td></tr>';
    }).join('');

    var body = '' +
      '<div style="padding:16px; background:var(--nbf-main); min-height:100%; overflow:auto;">' +
      '  <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:14px;">' +
      '    <div>' +
      '      <h2 style="margin:0; color:var(--nbf-txt); font-size:20px;">🏁 URT Summer 2026 Wizard</h2>' +
      '      <div style="font-size:12px; color:var(--nbf-mut); margin-top:3px;">KISS setup for this one URT event. Fastest verified time wins qualifier ranking.</div>' +
      '    </div>' +
      '    <div style="min-width:170px; text-align:right;">' +
      '      <div style="font-size:11px; color:var(--nbf-mut); font-weight:700;">Build Progress</div>' +
      '      <div style="height:8px; border-radius:999px; background:#e5e7eb; overflow:hidden; margin-top:5px;">' +
      '        <div style="height:100%; width:' + progress + '%; background:#16a34a;"></div>' +
      '      </div>' +
      '    </div>' +
      '  </div>' +

      (URT_WIZARD_STATE.message ? '<div style="margin-bottom:12px; padding:9px 11px; border:1px solid var(--nbf-bld); border-radius:8px; background:var(--nbf-alt2); font-size:12px; color:var(--nbf-txt);">' + escapeHTML(URT_WIZARD_STATE.message) + '</div>' : '') +

      urtStepCard(1, 'Welcome', 'Creates the full URT Summer 2026 structure from one screen. No generic database wording.', 'This is intentionally hardcoded for the upcoming URT so we can learn from one real event first.') +
      urtStepCard(2, 'Tournament', '<strong style="color:var(--nbf-txt);">' + escapeHTML(cfg.name) + '</strong><br>Format: ' + escapeHTML(cfg.format) + '<br>Qualifiers: 4<br>Cutoff: Top ' + cfg.cutoff, 'Creates the main Series object.') +

      '<div style="margin-bottom:10px;">' +
      '  <table style="width:100%; border-collapse:collapse; font-size:12px;">' +
      '    <thead><tr style="background:var(--nbf-alt2); color:var(--nbf-txt);"><th style="padding:6px; border:1px solid var(--nbf-bld);">Qualifier</th><th style="padding:6px; border:1px solid var(--nbf-bld);">Date</th><th style="padding:6px; border:1px solid var(--nbf-bld);">Track</th><th style="padding:6px; border:1px solid var(--nbf-bld);">Cutoff</th></tr></thead>' +
      '    <tbody>' + qualifierRows + '</tbody>' +
      '  </table>' +
      '</div>' +

      urtStepCard(3, 'Sessions', 'Hourly qualifying sessions are represented in config for each qualifier. The current backend stores them inside event config until a dedicated sessions table exists.', 'KISS: do not manually create dozens of session rows yet.') +
      urtStepCard(4, 'Main Tournament', '<table style="width:100%; border-collapse:collapse;">' + tournamentRows + '</table>', 'Creates post-qualifier placeholder rounds so the full event outline is visible.') +
      urtStepCard(5, 'Summary', 'Will create: 1 Series, 4 Qualifier Rounds, tournament placeholder rounds, and standings selector entries.', 'After build, go to Standings and select URT Summer 2026 or a qualifier track.') +

      '<div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:12px;">' +
      '  <button id="nbf-urt-build-btn" ' + (URT_WIZARD_STATE.building ? 'disabled' : '') + ' style="padding:10px 16px; background:#16a34a; color:#fff; border:none; border-radius:7px; font-size:13px; font-weight:800; cursor:' + (URT_WIZARD_STATE.building ? 'not-allowed' : 'pointer') + ';">Build URT Summer 2026</button>' +
      '  <button id="nbf-urt-open-standings-btn" style="padding:10px 16px; background:#6366f1; color:#fff; border:none; border-radius:7px; font-size:13px; font-weight:800; cursor:pointer;">Open Standings</button>' +
      '  <button id="nbf-urt-refresh-btn" style="padding:10px 16px; background:var(--nbf-field-bg); color:var(--nbf-txt); border:1px solid var(--nbf-btn-border); border-radius:7px; font-size:13px; font-weight:700; cursor:pointer;">Refresh Data</button>' +
      '</div>' +

      '</div>';

    targetContainer.innerHTML = body;
    bindURTWizardButtons();
  }

  function bindURTWizardButtons() {
    var buildBtn = document.getElementById('nbf-urt-build-btn');
    if (buildBtn) nbfBindOnce(buildBtn, 'click', buildURTSummer2026, 'urtBuild');

    var standingsBtn = document.getElementById('nbf-urt-open-standings-btn');
    if (standingsBtn) nbfBindOnce(standingsBtn, 'click', function() {
      var series = findURTSummer2026Season();
      if (series && series.id) setStandingsScopeAndOpen('season:' + series.id);
      else setStandingsScopeAndOpen('all');
    }, 'urtOpenStandings');

    var refreshBtn = document.getElementById('nbf-urt-refresh-btn');
    if (refreshBtn) nbfBindOnce(refreshBtn, 'click', function() {
      URT_WIZARD_STATE.message = 'Refreshing League Setup and Standings data...';
      refreshLeagueSetupAndStandings();
      renderURTWizardPanelContent();
    }, 'urtRefresh');
  }

  function findURTSummer2026Season() {
    var seasons = (CHAMPIONSHIP_STATE && CHAMPIONSHIP_STATE.seasons) || [];
    for (var i = 0; i < seasons.length; i++) {
      if (String(seasons[i].name || '').toLowerCase() === 'urt summer 2026') return seasons[i];
    }
    return null;
  }

  function postURTSeason() {
    var cfg = URT_SUMMER_2026_CONFIG;
    var existing = findURTSummer2026Season();
    if (existing && existing.id) return Promise.resolve(existing);

    var seasonConfig = {
      status: 'draft',
      format: cfg.format,
      cutoff: cfg.cutoff,
      qualifier_rule: cfg.qualifierRule,
      created_from: 'urt_wizard',
      created_by_version: ENGINE_VERSION
    };

    return championshipRequest(CF_CHAMPIONSHIP_SEASONS_ENDPOINT, {
      method: 'POST',
      body: JSON.stringify({
        name: cfg.name,
        year: cfg.year,
        scoring_type: 'fastest_time',
        status: 'draft',
        config_json: JSON.stringify(seasonConfig),
        config: seasonConfig
      })
    }).then(function(r) {
      return r.json().then(function(b) {
        if (!r.ok || !b.ok) throw new Error(b && b.error ? b.error : 'HTTP ' + r.status);
        return b.season || b.item || b.data || { id: b.id, name: cfg.name };
      });
    });
  }

  function postURTEvent(seasonId, item, kind) {
    var eventName = kind === 'qualifier'
      ? item.code + ' ' + item.track
      : item.name;

    var eventConfig = {
      kind: kind,
      date: item.date || '',
      track: item.track || '',
      format: kind === 'qualifier' ? 'fastest_time' : 'tournament_phase',
      cutoff: kind === 'qualifier' ? URT_SUMMER_2026_CONFIG.cutoff : null,
      qualifier_rule: kind === 'qualifier' ? URT_SUMMER_2026_CONFIG.qualifierRule : '',
      sessions: kind === 'qualifier' ? { mode: 'hourly', slots_per_hour: 3, start: '00:00', end: '24:00' } : null,
      created_from: 'urt_wizard',
      created_by_version: ENGINE_VERSION
    };

    return championshipRequest(CF_CHAMPIONSHIP_EVENTS_ENDPOINT, {
      method: 'POST',
      body: JSON.stringify({
        season_id: Number(seasonId),
        name: eventName,
        track: item.track || '',
        round_number: item.round || 1,
        status: 'draft',
        config_json: JSON.stringify(eventConfig),
        config: eventConfig
      })
    }).then(function(r) {
      return r.json().then(function(b) {
        if (!r.ok || !b.ok) throw new Error(b && b.error ? b.error : 'HTTP ' + r.status);
        return b;
      });
    });
  }

  function buildURTSummer2026() {
    if (!isAdminUnlocked()) {
      showScraperToast('Login as admin/super_admin first.', 'error', 3000);
      return;
    }

    if (URT_WIZARD_STATE.building) return;
    var cfg = URT_SUMMER_2026_CONFIG;

    if (!window.confirm('Build URT Summer 2026 now? This creates the Series, qualifiers and tournament placeholder rounds.')) return;

    URT_WIZARD_STATE.building = true;
    URT_WIZARD_STATE.progress = 5;
    URT_WIZARD_STATE.message = 'Creating Series...';
    renderURTWizardPanelContent();

    var seasonObj = null;
    postURTSeason()
      .then(function(season) {
        seasonObj = season || findURTSummer2026Season();
        var seasonId = seasonObj && seasonObj.id;
        if (!seasonId) throw new Error('Series created but no series id returned. Refresh data and retry.');
        URT_WIZARD_STATE.builtSeasonId = String(seasonId);
        URT_WIZARD_STATE.progress = 20;
        URT_WIZARD_STATE.message = 'Creating qualifier rounds...';
        renderURTWizardPanelContent();

        var chain = Promise.resolve();
        cfg.qualifiers.forEach(function(q, index) {
          chain = chain.then(function() {
            URT_WIZARD_STATE.progress = 20 + Math.round((index / cfg.qualifiers.length) * 35);
            URT_WIZARD_STATE.message = 'Creating ' + q.code + ' ' + q.track + '...';
            renderURTWizardPanelContent();
            return postURTEvent(seasonId, q, 'qualifier');
          });
        });
        return chain.then(function() { return seasonId; });
      })
      .then(function(seasonId) {
        URT_WIZARD_STATE.progress = 60;
        URT_WIZARD_STATE.message = 'Creating tournament placeholder rounds...';
        renderURTWizardPanelContent();

        var chain = Promise.resolve();
        cfg.tournament.forEach(function(r, index) {
          chain = chain.then(function() {
            URT_WIZARD_STATE.progress = 60 + Math.round((index / cfg.tournament.length) * 30);
            URT_WIZARD_STATE.message = 'Creating ' + r.name + '...';
            renderURTWizardPanelContent();
            return postURTEvent(seasonId, r, 'tournament');
          });
        });
        return chain;
      })
      .then(function() {
        URT_WIZARD_STATE.progress = 100;
        URT_WIZARD_STATE.message = 'URT Summer 2026 created. Refreshing standings selector...';
        showScraperToast('URT Summer 2026 built.', 'success', 3000);
        return refreshLeagueSetupAndStandings();
      })
      .then(function() {
        URT_WIZARD_STATE.building = false;
        URT_WIZARD_STATE.message = 'Done. Open Standings and select URT Summer 2026 or a qualifier.';
        renderURTWizardPanelContent();
      })
      .catch(function(err) {
        URT_WIZARD_STATE.building = false;
        URT_WIZARD_STATE.message = 'URT build failed: ' + (err && err.message ? err.message : String(err));
        showScraperToast(URT_WIZARD_STATE.message, 'error', 5000);
        renderURTWizardPanelContent();
      });
  }


  function championshipRequest(url, options, timeoutMs) {
    options = options || {};
    options.headers = options.headers || {};
    options.headers['Authorization'] = 'Bearer ' + STATE_ADMIN_TOKEN_SESSION;
    if (options.body && !options.headers['Content-Type']) options.headers['Content-Type'] = 'application/json';
    return backendRequest(url, options, timeoutMs || 8000);
  }

  function fetchChampionshipData() {
    if (!isAdminUnlocked()) return;
    CHAMPIONSHIP_STATE.loading = true;
    return Promise.all([
      championshipRequest(CF_CHAMPIONSHIP_SEASONS_ENDPOINT,{method:'GET'}),
      championshipRequest(CF_CHAMPIONSHIP_EVENTS_ENDPOINT,{method:'GET'}),
      championshipRequest(CF_CHAMPIONSHIP_UNASSIGNED_ENDPOINT,{method:'GET'}),
      championshipRequest(CF_CHAMPIONSHIP_STANDINGS_ENDPOINT,{method:'GET'})
    ]).then(function(rs){ return Promise.all(rs.map(function(r){ return r.json().then(function(b){ if(!r.ok || !b.ok) throw new Error(b && b.error ? b.error : 'HTTP '+r.status); return b; }); })); })
    .then(function(p){ CHAMPIONSHIP_STATE.seasons=p[0].seasons||[]; CHAMPIONSHIP_STATE.events=p[1].events||[]; CHAMPIONSHIP_STATE.unassigned=p[2].races||[]; CHAMPIONSHIP_STATE.standings=p[3].standings||[]; CHAMPIONSHIP_STATE.loading=false; CHAMPIONSHIP_STATE.message='Championship data loaded.'; renderStewardPanelContent(); })
    .catch(function(e){ CHAMPIONSHIP_STATE.loading=false; CHAMPIONSHIP_STATE.message='Championship load failed: '+(e.message||e); showScraperToast(CHAMPIONSHIP_STATE.message,'error',3500); renderStewardPanelContent(); });
  }

  function createChampionshipSeason() {
    var name = sanitizePlainText((document.getElementById('nbf-champ-season-name') || {}).value || '', 80);
    var year = Number((document.getElementById('nbf-champ-season-year') || {}).value || new Date().getFullYear());

    if (!name) {
      showScraperToast('Series name required.', 'error', 2500);
      return;
    }

    if (!year || year < 2020 || year > 2100) {
      showScraperToast('Valid season year required.', 'error', 2500);
      return;
    }

    var seasonConfig = {
      scoring_type: 'standard',
      status: 'draft',
      created_from: 'userscript',
      created_by_version: ENGINE_VERSION
    };

    var payload = {
      name: name,
      year: year,
      scoring_type: 'standard',
      status: 'draft',

      // Compatibility fields for stricter/newer backend schemas.
      config_json: JSON.stringify(seasonConfig),
      config: seasonConfig
    };

    CHAMPIONSHIP_STATE.loading = true;
    CHAMPIONSHIP_STATE.message = 'Creating season...';
    renderStewardPanelContent();

    championshipRequest(CF_CHAMPIONSHIP_SEASONS_ENDPOINT, {
      method: 'POST',
      body: JSON.stringify(payload)
    })
      .then(function(r) {
        return r.json().then(function(b) {
          if (!r.ok || !b.ok) throw new Error(b && b.error ? b.error : ('HTTP ' + r.status));
          return b;
        });
      })
      .then(function() {
        CHAMPIONSHIP_STATE.loading = false;
        CHAMPIONSHIP_STATE.message = 'Season created: ' + name + '.';
        showScraperToast('Season created.', 'success', 2200);
        fetchChampionshipData();
      })
      .catch(function(e) {
        CHAMPIONSHIP_STATE.loading = false;
        CHAMPIONSHIP_STATE.message = 'Season create failed: ' + (e && e.message ? e.message : String(e));
        showScraperToast(CHAMPIONSHIP_STATE.message, 'error', 4500);
        renderStewardPanelContent();
      });
  }

  function createChampionshipEvent() {
    var seasonId = Number((document.getElementById('nbf-champ-event-season') || {}).value || 0);
    var name = sanitizePlainText((document.getElementById('nbf-champ-event-name') || {}).value || '', 80);
    var track = sanitizePlainText((document.getElementById('nbf-champ-event-track') || {}).value || '', 40);
    var round = Number((document.getElementById('nbf-champ-event-round') || {}).value || 1);

    if (!seasonId) {
      showScraperToast('Create or select a season first.', 'error', 3000);
      return;
    }

    if (!name) {
      showScraperToast('Round/Event name required.', 'error', 2500);
      return;
    }

    if (!round || round < 1) round = 1;

    var eventConfig = {
      track: track || '',
      round_number: round,
      status: 'draft',
      created_from: 'userscript',
      created_by_version: ENGINE_VERSION
    };

    var payload = {
      season_id: seasonId,
      name: name,
      track: track || '',
      round_number: round,
      status: 'draft',

      // Compatibility aliases for backend handlers that use different naming.
      seasonId: seasonId,
      round: round,

      // Compatibility fields for stricter/newer backend schemas.
      config_json: JSON.stringify(eventConfig),
      config: eventConfig
    };

    CHAMPIONSHIP_STATE.loading = true;
    CHAMPIONSHIP_STATE.message = 'Creating event...';
    renderStewardPanelContent();

    championshipRequest(CF_CHAMPIONSHIP_EVENTS_ENDPOINT, {
      method: 'POST',
      body: JSON.stringify(payload)
    })
      .then(function(r) {
        return r.json().then(function(b) {
          if (!r.ok || !b.ok) throw new Error(b && b.error ? b.error : ('HTTP ' + r.status));
          return b;
        });
      })
      .then(function() {
        CHAMPIONSHIP_STATE.loading = false;
        CHAMPIONSHIP_STATE.message = 'Event created: ' + name + '.';
        showScraperToast('Event created.', 'success', 2200);
        fetchChampionshipData();
      })
      .catch(function(e) {
        CHAMPIONSHIP_STATE.loading = false;
        CHAMPIONSHIP_STATE.message = 'Event create failed: ' + (e && e.message ? e.message : String(e));
        showScraperToast(CHAMPIONSHIP_STATE.message, 'error', 4500);
        renderStewardPanelContent();
      });
  }

  function assignRaceToChampionshipEvent() {
    var raceId=sanitizePlainText((document.getElementById('nbf-champ-assign-race')||{}).value||'',40);
    var eventId=Number((document.getElementById('nbf-champ-assign-event')||{}).value||0);
    if(!raceId||!eventId) return showScraperToast('Race and event required.','error',2500);
    championshipRequest(CF_CHAMPIONSHIP_ASSIGN_ENDPOINT,{method:'POST',body:JSON.stringify({race_id:raceId,event_id:eventId})})
      .then(function(r){return r.json().then(function(b){if(!r.ok||!b.ok)throw new Error(b.error||('HTTP '+r.status));return b;});})
      .then(function(){showScraperToast('Race assigned.','success',2200);refreshLeagueSetupAndStandings();})
      .catch(function(e){showScraperToast('Assign failed: '+(e.message||e),'error',3500);});
  }


  function competitionRequest(url, options, timeoutMs) {
    options = options || {};
    options.headers = options.headers || {};
    options.headers['Authorization'] = 'Bearer ' + STATE_ADMIN_TOKEN_SESSION;
    if (options.body && !options.headers['Content-Type']) options.headers['Content-Type'] = 'application/json';
    return backendRequest(url, options, timeoutMs || 9000);
  }

  function fetchCompetitionSetupData() {
    if (!isAdminUnlocked()) return;
    COMPETITION_SETUP_STATE.loading = true;

    return Promise.all([
      competitionRequest(CF_COMPETITION_TEMPLATES_ENDPOINT, { method: 'GET' }),
      competitionRequest(CF_COMPETITIONS_ENDPOINT, { method: 'GET' })
    ]).then(function(rs) {
      return Promise.all(rs.map(function(r) {
        return r.json().then(function(b) {
          if (!r.ok || !b.ok) throw new Error(b && b.error ? b.error : 'HTTP ' + r.status);
          return b;
        });
      }));
    }).then(function(payloads) {
      COMPETITION_SETUP_STATE.templates = payloads[0].templates || {};
      COMPETITION_SETUP_STATE.competitions = payloads[1].competitions || [];
      COMPETITION_SETUP_STATE.loading = false;
      COMPETITION_SETUP_STATE.message = 'Competition setup loaded.';
      renderStewardPanelContent();
    }).catch(function(err) {
      COMPETITION_SETUP_STATE.loading = false;
      COMPETITION_SETUP_STATE.message = 'Competition setup load failed: ' + (err && err.message ? err.message : String(err));
      showScraperToast(COMPETITION_SETUP_STATE.message, 'error', 3500);
      renderStewardPanelContent();
    });
  }

  function createCompetitionFromTemplate() {
    var nameEl = document.getElementById('nbf-comp-name');
    var typeEl = document.getElementById('nbf-comp-template');
    var seasonEl = document.getElementById('nbf-comp-season-id');

    var name = sanitizePlainText(nameEl ? nameEl.value : '', 100);
    var templateType = sanitizePlainText(typeEl ? typeEl.value : 'CUSTOM', 20);
    var seasonId = Number(seasonEl ? seasonEl.value : 0);

    if (!name) {
      showScraperToast('Series name required.', 'error', 2500);
      return;
    }

    var templates = COMPETITION_SETUP_STATE.templates || {};
    var template = templates[templateType] || templates[templateType.toUpperCase()] || templates.CUSTOM || {};
    var defaultConfig = template.default_config || template.config || {
      phases: ['registration'],
      grouping: {},
      scoring: { type: 'standard' },
      schedule: {},
      advancement: {}
    };

    var payload = {
      name: name,
      template_type: templateType,
      season_id: seasonId || null,

      // Required by the D1 competitions schema.
      // Some backend versions expect config_json as a string, newer ones may accept config.
      config_json: JSON.stringify(defaultConfig),
      config: defaultConfig,

      status: 'draft'
    };

    COMPETITION_SETUP_STATE.loading = true;
    COMPETITION_SETUP_STATE.message = 'Creating Series template...';
    renderStewardPanelContent();

    competitionRequest(CF_COMPETITIONS_ENDPOINT, {
      method: 'POST',
      body: JSON.stringify(payload)
    }).then(function(res) {
      return res.json().then(function(body) {
        if (!res.ok || !body.ok) throw new Error(body && body.error ? body.error : 'HTTP ' + res.status);
        return body;
      });
    }).then(function(body) {
      COMPETITION_SETUP_STATE.loading = false;
      COMPETITION_SETUP_STATE.message = 'Series template created: ' + name + '.';
      showScraperToast('Series template created.', 'success', 2200);
      fetchCompetitionSetupData();
      loadStandingsCompetitionOptions(true);
    }).catch(function(err) {
      COMPETITION_SETUP_STATE.loading = false;
      COMPETITION_SETUP_STATE.message = 'Competition create failed: ' + (err && err.message ? err.message : String(err));
      showScraperToast(COMPETITION_SETUP_STATE.message, 'error', 4500);
      renderStewardPanelContent();
    });
  }

  function importCompetitionParticipants() {
    var compEl = document.getElementById('nbf-participant-competition');
    var textEl = document.getElementById('nbf-participant-import-text');

    var competitionId = Number(compEl ? compEl.value : 0);
    var raw = textEl ? textEl.value.trim() : '';

    if (!competitionId || !raw) {
      showScraperToast('Competition and participant rows required.', 'error', 2500);
      return;
    }

    competitionRequest(CF_COMPETITION_IMPORT_ENDPOINT, {
      method: 'POST',
      body: JSON.stringify({
        competition_id: competitionId,
        text: raw
      })
    }, 12000).then(function(res) {
      return res.json().then(function(body) {
        if (!res.ok || !body.ok) throw new Error(body && body.error ? body.error : 'HTTP ' + res.status);
        return body;
      });
    }).then(function(body) {
      showScraperToast('Participants imported: ' + body.imported + ', skipped: ' + body.skipped, 'success', 3500);
      COMPETITION_SETUP_STATE.message = 'Imported ' + body.imported + ' participant(s), skipped ' + body.skipped + '.';
      fetchCompetitionParticipants(competitionId);
      fetchCompetitionSetupData();
    }).catch(function(err) {
      showScraperToast('Participant import failed: ' + (err && err.message ? err.message : String(err)), 'error', 4000);
    });
  }

  function fetchCompetitionParticipants(competitionId) {
    if (!competitionId) return;

    competitionRequest(CF_COMPETITION_PARTICIPANTS_ENDPOINT + '?competition_id=' + encodeURIComponent(competitionId), { method: 'GET' })
      .then(function(res) {
        return res.json().then(function(body) {
          if (!res.ok || !body.ok) throw new Error(body && body.error ? body.error : 'HTTP ' + res.status);
          return body;
        });
      })
      .then(function(body) {
        COMPETITION_SETUP_STATE.participants = body.participants || [];
        renderStewardPanelContent();
      })
      .catch(function(err) {
        showScraperToast('Participant list failed: ' + (err && err.message ? err.message : String(err)), 'error', 3500);
      });
  }

  function renderCompetitionTemplateHint(type) {
    var templates = COMPETITION_SETUP_STATE.templates || {};
    var t = templates[type] || templates.CUSTOM || {};
    var desc = t.description || '';
    var cfg = t.default_config ? JSON.stringify(t.default_config, null, 2) : '{}';

    return '' +
      '<div style="border:1px solid var(--nbf-bld); border-radius:7px; padding:10px; background:var(--nbf-main); margin-top:8px;">' +
      '  <div style="font-size:12px; font-weight:700; color:var(--nbf-txt);">' + escapeHTML(t.name || type) + '</div>' +
      '  <div style="font-size:11px; color:var(--nbf-mut); line-height:1.45; margin-top:4px;">' + escapeHTML(desc) + '</div>' +
      '  <pre style="white-space:pre-wrap; font-size:10px; color:var(--nbf-mut); background:var(--nbf-alt); padding:8px; border-radius:6px; max-height:160px; overflow:auto;">' + escapeHTML(cfg) + '</pre>' +
      '</div>';
  }

  function renderCompetitionSetupBody() {
    if (!isAdminUnlocked()) {
      return '<div style="font-size:12px; color:var(--nbf-mut); padding:8px 0;">Login as Super Admin/Admin/Chief to manage competition setup.</div>';
    }

    var templates = COMPETITION_SETUP_STATE.templates || {};
    var competitions = COMPETITION_SETUP_STATE.competitions || [];
    var participants = COMPETITION_SETUP_STATE.participants || [];
    var templateKeys = Object.keys(templates).length ? Object.keys(templates) : ['JLT', 'URT', 'CUSTOM'];

    var templateOptions = templateKeys.map(function(k) {
      return '<option value="' + escapeHTML(k) + '">' + escapeHTML((templates[k] && templates[k].name) || k) + '</option>';
    }).join('');

    var compOptions = competitions.map(function(c) {
      return '<option value="' + escapeHTML(c.id) + '">' + escapeHTML('#' + c.id + ' · ' + c.name + ' · ' + c.template_type) + '</option>';
    }).join('');

    var seasonOptions = (CHAMPIONSHIP_STATE.seasons || []).map(function(s) {
      return '<option value="' + escapeHTML(s.id) + '">' + escapeHTML(s.name + ' (' + s.year + ')') + '</option>';
    }).join('');

    var html = '<div id="nbf-competition-setup-panel">' +
      '<div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px; flex-wrap:wrap;">' +
      '<div style="font-size:12px; color:var(--nbf-mut);">' + escapeHTML(COMPETITION_SETUP_STATE.message || 'Template and participant database foundation.') + '</div>' +
      '<button id="nbf-comp-refresh-btn" style="padding:6px 10px; background:#6366f1; color:#fff; border:none; border-radius:6px; font-size:11px; font-weight:600; cursor:pointer;">Refresh</button>' +
      '</div>' +

      '<div style="display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:8px; margin-bottom:12px;">' +
      renderStatModule('Templates', templateKeys.length) +
      renderStatModule('Series', competitions.length) +
      renderStatModule('Participants Loaded', participants.length) +
      renderStatModule('Status', COMPETITION_SETUP_STATE.loading ? 'Loading' : 'Ready') +
      '</div>' +

      '<div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-bottom:12px;">' +
      '<div style="border:1px solid var(--nbf-bld); border-radius:7px; padding:10px; background:var(--nbf-main);">' +
      '<h4 style="margin:0 0 8px 0; color:var(--nbf-txt); font-size:12px;">Create Series</h4>' +
      '<input id="nbf-comp-name" placeholder="Series name, e.g. Nuclear Family JLT" style="width:100%; box-sizing:border-box; margin-bottom:6px; padding:7px 9px; border:1px solid var(--nbf-btn-border); border-radius:6px; background:var(--nbf-field-bg); color:var(--nbf-txt); font-size:12px;">' +
      '<select id="nbf-comp-template" style="width:100%; box-sizing:border-box; margin-bottom:6px; padding:7px 9px; border:1px solid var(--nbf-btn-border); border-radius:6px; background:var(--nbf-field-bg); color:var(--nbf-txt); font-size:12px;">' + templateOptions + '</select>' +
      '<select id="nbf-comp-season-id" style="width:100%; box-sizing:border-box; margin-bottom:8px; padding:7px 9px; border:1px solid var(--nbf-btn-border); border-radius:6px; background:var(--nbf-field-bg); color:var(--nbf-txt); font-size:12px;"><option value="">No linked season yet</option>' + seasonOptions + '</select>' +
      '<button id="nbf-comp-create-btn" style="padding:7px 12px; background:#16a34a; color:#fff; border:none; border-radius:6px; font-size:12px; font-weight:600; cursor:pointer;">Create Series</button>' +
      renderCompetitionTemplateHint('JLT') +
      '</div>' +

      '<div style="border:1px solid var(--nbf-bld); border-radius:7px; padding:10px; background:var(--nbf-main);">' +
      '<h4 style="margin:0 0 8px 0; color:var(--nbf-txt); font-size:12px;">Participant Import</h4>' +
      '<select id="nbf-participant-competition" style="width:100%; box-sizing:border-box; margin-bottom:6px; padding:7px 9px; border:1px solid var(--nbf-btn-border); border-radius:6px; background:var(--nbf-field-bg); color:var(--nbf-txt); font-size:12px;">' + compOptions + '</select>' +
      '<textarea id="nbf-participant-import-text" placeholder="Paste CSV or TSV rows here. Header examples: torn_id,display_name,faction,racing_skill,racer_class,car_class" style="width:100%; box-sizing:border-box; min-height:160px; margin-bottom:8px; padding:8px 9px; border:1px solid var(--nbf-btn-border); border-radius:6px; background:var(--nbf-field-bg); color:var(--nbf-txt); font-size:11px; font-family:monospace;"></textarea>' +
      '<div style="display:flex; gap:8px; flex-wrap:wrap;">' +
      '<button id="nbf-participant-import-btn" style="padding:7px 12px; background:#16a34a; color:#fff; border:none; border-radius:6px; font-size:12px; font-weight:600; cursor:pointer;">Import Participants</button>' +
      '<button id="nbf-participant-load-btn" style="padding:7px 12px; background:#6366f1; color:#fff; border:none; border-radius:6px; font-size:12px; font-weight:600; cursor:pointer;">Load Participants</button>' +
      '</div>' +
      '</div>' +
      '</div>';

    html += '<h4 style="margin:8px 0; font-size:12px; color:var(--nbf-txt);">Series</h4>';
    if (!competitions.length) {
      html += '<div style="font-size:12px; color:var(--nbf-mut); padding:8px 0;">No competitions created yet.</div>';
    } else {
      competitions.slice(0, 12).forEach(function(c) {
        html += '<div style="display:grid; grid-template-columns:54px 1fr 110px 90px 80px; gap:8px; padding:6px 0; border-bottom:1px solid var(--nbf-bld); font-size:11px;">' +
          '<div>#' + escapeHTML(c.id) + '</div>' +
          '<div style="font-weight:700; color:var(--nbf-txt);">' + escapeHTML(c.name || '') + '</div>' +
          '<div>' + escapeHTML(c.template_type || '') + '</div>' +
          '<div>' + escapeHTML(c.status || '') + '</div>' +
          '<div>' + escapeHTML(c.season_id || '—') + '</div>' +
          '</div>';
      });
    }

    html += '<h4 style="margin:12px 0 8px 0; font-size:12px; color:var(--nbf-txt);">Loaded Participants</h4>';
    if (!participants.length) {
      html += '<div style="font-size:12px; color:var(--nbf-mut); padding:8px 0;">No participant list loaded.</div>';
    } else {
      participants.slice(0, 20).forEach(function(p) {
        html += '<div style="display:grid; grid-template-columns:90px 1fr 100px 70px 70px; gap:8px; padding:5px 0; border-bottom:1px solid var(--nbf-bld); font-size:11px;">' +
          '<div style="font-family:monospace;">' + escapeHTML(p.torn_id || '—') + '</div>' +
          '<div style="font-weight:700; color:var(--nbf-txt);">' + escapeHTML(p.display_name || '') + '</div>' +
          '<div>' + escapeHTML(p.faction || '—') + '</div>' +
          '<div>' + escapeHTML(p.racing_skill || '—') + '</div>' +
          '<div>' + escapeHTML(p.racer_class || '—') + '</div>' +
          '</div>';
      });
    }

    return html + '</div>';
  }

  function bindCompetitionSetupButtons() {
    var refreshBtn = document.getElementById('nbf-comp-refresh-btn');
    if (refreshBtn) refreshBtn.addEventListener('click', fetchCompetitionSetupData);

    var createBtn = document.getElementById('nbf-comp-create-btn');
    if (createBtn) createBtn.addEventListener('click', createCompetitionFromTemplate);

    var importBtn = document.getElementById('nbf-participant-import-btn');
    if (importBtn) importBtn.addEventListener('click', importCompetitionParticipants);

    var loadBtn = document.getElementById('nbf-participant-load-btn');
    if (loadBtn) loadBtn.addEventListener('click', function() {
      var compEl = document.getElementById('nbf-participant-competition');
      fetchCompetitionParticipants(Number(compEl ? compEl.value : 0));
    });
  }

  function renderChampionshipEngineBody() {
    if (!isAdminUnlocked()) return '<div style="font-size:12px; color:var(--nbf-mut); padding:8px 0;">Login to manage championships.</div>';

    var seasons = CHAMPIONSHIP_STATE.seasons || [];
    var events = CHAMPIONSHIP_STATE.events || [];
    var unassigned = CHAMPIONSHIP_STATE.unassigned || [];
    var standings = CHAMPIONSHIP_STATE.standings || [];

    var seasonOptions = seasons.length
      ? seasons.map(function(s) { return '<option value="' + escapeHTML(s.id) + '">' + escapeHTML(s.name + ' (' + s.year + ')') + '</option>'; }).join('')
      : '<option value="">Create a series first</option>';

    var eventOptions = events.length
      ? events.map(function(e) { return '<option value="' + escapeHTML(e.id) + '">' + escapeHTML((e.season_name || 'Season') + ' · R' + (e.round_number || '?') + ' · ' + e.name) + '</option>'; }).join('')
      : '<option value="">Create a round/event first</option>';

    var raceOptions = unassigned.length
      ? unassigned.map(function(r) { return '<option value="' + escapeHTML(r.race_id) + '">' + escapeHTML(r.race_id + ' · ' + (r.result_count || 0) + ' results') + '</option>'; }).join('')
      : '<option value="">No unassigned races</option>';

    var html = '<div id="nbf-championship-panel">' +
      '<div style="display:flex;justify-content:space-between;gap:8px;align-items:center;margin-bottom:10px;">' +
      '<span style="font-size:12px;color:var(--nbf-mut);">' + escapeHTML(CHAMPIONSHIP_STATE.message || 'Simple flow: create series → create round/event → assign uploaded race.') + '</span>' +
      '<button id="nbf-champ-refresh-btn" style="padding:6px 10px;background:#6366f1;color:#fff;border:none;border-radius:6px;font-size:11px;font-weight:600;cursor:pointer;">Refresh</button>' +
      '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-bottom:12px;">' +
      renderStatModule('Seasons', seasons.length) + renderStatModule('Events', events.length) + renderStatModule('Unassigned', unassigned.length) + renderStatModule('Ranked Drivers', standings.length) +
      '</div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px;">' +
      '<div style="border:1px solid var(--nbf-bld);border-radius:7px;padding:10px;background:var(--nbf-main);"><h4 style="margin:0 0 4px;color:var(--nbf-txt);font-size:12px;">1. Create Series</h4><div style="font-size:11px;color:var(--nbf-mut);margin-bottom:8px;">Container for events and assigned races.</div><input id="nbf-champ-season-name" placeholder="Series name" style="width:100%;box-sizing:border-box;margin-bottom:6px;padding:7px 9px;border:1px solid var(--nbf-btn-border);border-radius:6px;background:var(--nbf-field-bg);color:var(--nbf-txt);font-size:12px;"><input id="nbf-champ-season-year" type="number" value="' + new Date().getFullYear() + '" style="width:100%;box-sizing:border-box;margin-bottom:8px;padding:7px 9px;border:1px solid var(--nbf-btn-border);border-radius:6px;background:var(--nbf-field-bg);color:var(--nbf-txt);font-size:12px;"><button id="nbf-champ-create-season-btn" style="padding:7px 12px;background:#16a34a;color:#fff;border:none;border-radius:6px;font-size:12px;font-weight:600;cursor:pointer;">Create Series</button></div>' +
      '<div style="border:1px solid var(--nbf-bld);border-radius:7px;padding:10px;background:var(--nbf-main);"><h4 style="margin:0 0 4px;color:var(--nbf-txt);font-size:12px;">2. Create Round/Event</h4><div style="font-size:11px;color:var(--nbf-mut);margin-bottom:8px;">Round/Event inside a series.</div><select id="nbf-champ-event-season" style="width:100%;box-sizing:border-box;margin-bottom:6px;padding:7px 9px;border:1px solid var(--nbf-btn-border);border-radius:6px;background:var(--nbf-field-bg);color:var(--nbf-txt);font-size:12px;">' + seasonOptions + '</select>' + (!seasons.length ? '<div style="font-size:11px;color:#b45309;margin-bottom:6px;">Create a series first.</div>' : '') + '<input id="nbf-champ-event-name" placeholder="Round/Event name" style="width:100%;box-sizing:border-box;margin-bottom:6px;padding:7px 9px;border:1px solid var(--nbf-btn-border);border-radius:6px;background:var(--nbf-field-bg);color:var(--nbf-txt);font-size:12px;"><input id="nbf-champ-event-track" placeholder="Track optional" style="width:100%;box-sizing:border-box;margin-bottom:6px;padding:7px 9px;border:1px solid var(--nbf-btn-border);border-radius:6px;background:var(--nbf-field-bg);color:var(--nbf-txt);font-size:12px;"><input id="nbf-champ-event-round" type="number" value="' + (events.length + 1) + '" style="width:100%;box-sizing:border-box;margin-bottom:8px;padding:7px 9px;border:1px solid var(--nbf-btn-border);border-radius:6px;background:var(--nbf-field-bg);color:var(--nbf-txt);font-size:12px;"><button id="nbf-champ-create-event-btn" ' + (!seasons.length ? 'disabled ' : '') + 'style="padding:7px 12px;background:' + (!seasons.length ? '#94a3b8' : '#16a34a') + ';color:#fff;border:none;border-radius:6px;font-size:12px;font-weight:600;cursor:' + (!seasons.length ? 'not-allowed' : 'pointer') + ';">Create Round/Event</button></div>' +
      '</div>' +
      '<div style="border:1px solid var(--nbf-bld);border-radius:7px;padding:10px;background:var(--nbf-main);margin-bottom:12px;"><h4 style="margin:0 0 4px;color:var(--nbf-txt);font-size:12px;">3. Assign Race to Round/Event</h4><div style="font-size:11px;color:var(--nbf-mut);margin-bottom:8px;">Only assigned races count toward selected series standings.</div><div style="display:grid;grid-template-columns:1fr 1fr auto;gap:8px;"><select id="nbf-champ-assign-race" style="width:100%;box-sizing:border-box;padding:7px 9px;border:1px solid var(--nbf-btn-border);border-radius:6px;background:var(--nbf-field-bg);color:var(--nbf-txt);font-size:12px;">' + raceOptions + '</select><select id="nbf-champ-assign-event" style="width:100%;box-sizing:border-box;padding:7px 9px;border:1px solid var(--nbf-btn-border);border-radius:6px;background:var(--nbf-field-bg);color:var(--nbf-txt);font-size:12px;">' + eventOptions + '</select><button id="nbf-champ-assign-btn" ' + (!events.length || !unassigned.length ? 'disabled ' : '') + 'style="padding:7px 12px;background:' + (!events.length || !unassigned.length ? '#94a3b8' : '#6366f1') + ';color:#fff;border:none;border-radius:6px;font-size:12px;font-weight:600;cursor:' + (!events.length || !unassigned.length ? 'not-allowed' : 'pointer') + ';">Assign</button></div></div>' +
      '<div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin:0 0 8px 0;">' +
      '<h4 style="margin:0;color:var(--nbf-txt);font-size:12px;">Championship Standings</h4>' +
      '<button id="nbf-champ-view-standings" style="padding:6px 10px;background:#6366f1;color:#fff;border:none;border-radius:6px;font-size:11px;font-weight:700;cursor:pointer;">View Standings</button>' +
      '</div>';

    if (!standings.length) {
      html += '<div style="font-size:12px;color:var(--nbf-mut);padding:8px 0;">No assigned race results yet.</div>';
    } else {
      html += '<div style="overflow:auto;border:1px solid var(--nbf-bld);border-radius:7px;"><table style="width:100%;border-collapse:collapse;font-size:11px;"><thead><tr style="background:var(--nbf-alt);color:var(--nbf-txt);"><th style="text-align:left;padding:6px;">#</th><th style="text-align:left;padding:6px;">Driver</th><th style="text-align:right;padding:6px;">Points</th><th style="text-align:right;padding:6px;">Wins</th><th style="text-align:right;padding:6px;">Races</th></tr></thead><tbody>';
      standings.forEach(function(r, i) {
        html += '<tr style="border-top:1px solid var(--nbf-bld);"><td style="padding:6px;">' + (i + 1) + '</td><td style="padding:6px;">' + escapeHTML(r.driver_name || r.name || 'Unknown') + '</td><td style="padding:6px;text-align:right;font-weight:700;">' + escapeHTML(r.points || 0) + '</td><td style="padding:6px;text-align:right;">' + escapeHTML(r.wins || 0) + '</td><td style="padding:6px;text-align:right;">' + escapeHTML(r.races || 0) + '</td></tr>';
      });
      html += '</tbody></table></div>';
    }
    return html + '</div>';
  }

  function bindChampionshipButtons() {
    function bindClick(id, handler, key) {
      var el = document.getElementById(id);
      if (!el || typeof handler !== 'function') return;

      var guardKey = 'nbfBound' + key;
      if (el.dataset && el.dataset[guardKey] === '1') return;
      if (el.dataset) el.dataset[guardKey] = '1';

      el.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        console.log('[NB Racing] Championship button clicked:', id);
        handler();
      });
    }

    bindClick('nbf-champ-refresh-btn', fetchChampionshipData, 'Refresh');
    bindClick('nbf-champ-create-season-btn', createChampionshipSeason, 'CreateSeason');
    bindClick('nbf-champ-create-event-btn', createChampionshipEvent, 'CreateEvent');
    bindClick('nbf-champ-assign-btn', assignRaceToChampionshipEvent, 'AssignRace');
  
    var viewStandingsBtn = document.getElementById('nbf-champ-view-standings');
    if (viewStandingsBtn) nbfBindOnce(viewStandingsBtn, 'click', function() {
      var seasonSelect = document.getElementById('nbf-champ-event-season') || document.getElementById('nbf-champ-season-select');
      var seasonId = seasonSelect && seasonSelect.value ? seasonSelect.value : '';

      // If the event selector is the more relevant current choice, prefer its parent Series when available.
      var eventSelect = document.getElementById('nbf-champ-assign-event');
      var eventId = eventSelect && eventSelect.value ? String(eventSelect.value) : '';
      if (eventId) {
        var events = (CHAMPIONSHIP_STATE && CHAMPIONSHIP_STATE.events) || [];
        for (var i = 0; i < events.length; i++) {
          if (String(events[i].id) === eventId && events[i].season_id) {
            seasonId = String(events[i].season_id);
            break;
          }
        }
      }

      if (seasonId) setStandingsScopeAndOpen('season:' + seasonId);
      else setStandingsScopeAndOpen('all');
    }, 'champViewStandings');

  }

  function renderStewardPanelContent() {
    normalizeControlAccordionStorage();
    if (isAdminUnlocked() && !CHAMPIONSHIP_STATE.loading && !CHAMPIONSHIP_STATE.seasons.length && !CHAMPIONSHIP_STATE.message) window.setTimeout(fetchChampionshipData, 50);
    if (isAdminUnlocked() && !COMPETITION_SETUP_STATE.loading && !COMPETITION_SETUP_STATE.templates && !COMPETITION_SETUP_STATE.message) window.setTimeout(fetchCompetitionSetupData, 80);
    var targetContainer = document.getElementById('nbf-layout-body');
    if (!targetContainer) return;

    var stewardStatus = isStewardAuthorized()
      ? '<span style="color:#16a34a; font-weight:600;">● Steward token configured</span>'
      : '<span style="color:#f59e0b; font-weight:600;">● Steward token missing</span>';

    var tokenMask = STATE_STEWARD_TOKEN ? STATE_STEWARD_TOKEN.slice(0, 4) + '••••••••••••••••' : '';

    var stewardTokenBody = '' +
      '<div style="display:grid; grid-template-columns:1fr; gap:10px;">' +
      '  <div style="font-size:12px; color:var(--nbf-mut);">' + stewardStatus + '</div>' +
      (STATE_STEWARD_TOKEN ? '<div style="font-size:11px; color:var(--nbf-mut); font-family:monospace; padding:8px 10px; border:1px solid #16a34a; border-radius:6px; background:var(--nbf-main);">Current: ' + tokenMask + '</div>' : '') +
      '  <input id="nbf-steward-token-input" type="password" placeholder="' + (STATE_STEWARD_TOKEN ? 'Replace existing token...' : 'Paste Steward token here...') + '" autocomplete="new-password" style="width:100%; padding:8px 10px; border:1px solid var(--nbf-btn-border); border-radius:6px; font-size:12px; box-sizing:border-box; background:var(--nbf-field-bg); color:var(--nbf-txt);" />' +
      '  <div style="display:flex; gap:8px; flex-wrap:wrap;">' +
      '    <button id="nbf-steward-token-save" style="padding:7px 12px; background:#6366f1; color:#fff; border:none; border-radius:6px; font-size:12px; font-weight:600; cursor:pointer;">Save Steward Token</button>' +
      '    <button id="nbf-steward-token-clear" style="padding:7px 12px; background:var(--nbf-field-bg); color:#dc2626; border:1px solid #fca5a5; border-radius:6px; font-size:12px; cursor:pointer;">Clear Token</button>' +
      '  </div>' +
      '  <div id="nbf-steward-token-msg" style="display:none; font-size:11px;"></div>' +
      '</div>';

    var adminHtml = '' +
      '<div style="margin-bottom:18px;">' +
      '  <div style="display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid var(--nbf-bld); padding-bottom:6px; margin-bottom:10px;">' +
      '    <h3 style="margin:0; font-size:14px; color:var(--nbf-txt);">Admin</h3>' +
      '    <span style="font-size:11px; color:var(--nbf-mut);">Garage diagnostics and identity tools — admin token is session-only</span>' +
      '  </div>' +
      renderControlAccordion('admin-system-health', 'System Health', BACKEND_STATUS.backend || 'Not checked', renderAdminSystemHealthBody, false) +
      renderControlAccordion('admin-steward-registry', 'Steward Registry', STEWARD_REGISTRY.length + ' local', renderAdminStewardRegistryBody, false) +
      renderControlAccordion('admin-competition-manager', 'Series Manager', (COMPETITION_SETUP_STATE.competitions.length || 0) + ' competition(s)', renderCompetitionSetupBody, false) +
      renderControlAccordion('admin-championship-engine', 'Championship Engine', (CHAMPIONSHIP_STATE.seasons.length || 0) + ' season(s)', renderChampionshipEngineBody, false) +
      renderControlAccordion('admin-database-tools', 'Database Tools', 'coming later', renderAdminDatabaseToolsBody, false) +
      renderControlAccordion('admin-archive', 'Archive', 'coming later', renderAdminArchiveBody, false) +
      '</div>';

    var stewardHtml = '' +
      '<div>' +
      '  <div style="display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid var(--nbf-bld); padding-bottom:6px; margin-bottom:10px;">' +
      '    <h3 style="margin:0; font-size:14px; color:var(--nbf-txt);">Steward</h3>' +
      '    <span style="font-size:11px; color:var(--nbf-mut);">Race upload workflow and daily tools</span>' +
      '  </div>' +
      renderControlAccordion('steward-torn-account', 'Torn Account', STATE_API_KEY ? 'API key configured' : 'API key missing', renderApiKeyControlCard, false) +
      renderControlAccordion('steward-auth', 'Steward Access', STATE_STEWARD_TOKEN ? 'configured' : 'missing', stewardTokenBody, false) +
      renderControlAccordion('steward-upload-status', 'Upload Status', (LAST_INGESTION_STATUS.message || 'No upload yet').slice(0, 120), renderStewardUploadStatusBody, false) +
      renderControlAccordion('steward-upload-queue-forced', 'Upload Queue', (loadUploadQueue().length || 0) + ' item(s)', renderSafeUploadQueueBody, false) +
      renderControlAccordion('steward-activity-log', 'Activity Log', 'last events', renderStewardActivityBody, false) +
      renderControlAccordion('steward-manual', 'Manual', 'quick guide', renderStewardManualBody, false) +
      renderControlAccordion('steward-checklist', 'Checklist', 'upload gates', renderStewardChecklistBody, false) +
      '</div>';

    var panelHtml = '<div style="padding:20px; max-width:900px; margin:0 auto; background:var(--nbf-main); font-family:sans-serif;">';
    panelHtml += '<div style="margin-bottom:18px;">';
    panelHtml += '<h2 style="margin:0; font-size:16px; font-weight:600; color:var(--nbf-txt);">Control Center</h2>';
    panelHtml += '<p style="margin:4px 0 0 0; font-size:12px; color:var(--nbf-mut); line-height:1.5;">Admin and Steward operations live here. Daily race actions stay visible; non-daily tools stay folded until needed. Security authority always belongs to the backend, never to local UI entries.</p>';
    panelHtml += '</div>';
    panelHtml += adminHtml;
    panelHtml += stewardHtml;
    panelHtml += '</div>';

    targetContainer.innerHTML = panelHtml;

    bindUploadQueueButtons();
    bindChampionshipButtons();
    bindDatabaseToolsButtons();

    var toggles = targetContainer.querySelectorAll('.nbf-control-accordion-toggle');
    for (var t = 0; t < toggles.length; t++) {
      toggles[t].addEventListener('click', function() {
        var sectionId = this.getAttribute('data-nbf-section');
        var currentlyOpen = isControlSectionOpen(sectionId, false);
        saveControlSectionState({ open: currentlyOpen ? '' : sectionId });
        renderStewardPanelContent();
      });
    }

    var controlApiBtn = document.getElementById('nbf-control-api-open');
    if (controlApiBtn) controlApiBtn.addEventListener('click', function() {
      var modalContainer = document.getElementById('nbf-modal-container');
      displayKeySetupPanel(modalContainer, function() { baseCacheRouter(true); });
    });

    var backendCheckBtn = document.getElementById('nbf-backend-check-btn');
    if (backendCheckBtn) backendCheckBtn.addEventListener('click', function() { refreshBackendStatus(true); });

    var systemHealthBtn = document.getElementById('nbf-system-health-run-btn');
    if (systemHealthBtn) systemHealthBtn.addEventListener('click', function() {
      refreshBackendStatus(true);
      if (typeof runDatabaseToolsDiagnostics === 'function') runDatabaseToolsDiagnostics();
      if (typeof window.NBF_UPDATE_LAUNCHER_STATUS === 'function') window.NBF_UPDATE_LAUNCHER_STATUS();
    });

    var systemHealthDbBtn = document.getElementById('nbf-system-health-database-btn');
    if (systemHealthDbBtn) systemHealthDbBtn.addEventListener('click', function() {
      CONTROL_ACCORDION_STATE.adminDatabaseTools = true;
      renderStewardPanelContent();
    });

    var archiveCheckBtn = document.getElementById('nbf-archive-check-btn');
    if (archiveCheckBtn) archiveCheckBtn.addEventListener('click', function() {
      adminBackendRequest(CF_ADMIN_ARCHIVE_ENDPOINT, { method: 'GET' }, 6000)
        .then(function(res) {
          if (res.status === 404) throw new Error('Archive endpoint not installed yet.');
          if (!res.ok) throw new Error('Archive endpoint HTTP ' + res.status);
          showScraperToast('Archive endpoint responded.', 'success', 2500);
        })
        .catch(function(err) {
          showScraperToast(err && err.message ? err.message : String(err), 'warning', 4500);
        });
    });

    var saveBtn = document.getElementById('nbf-steward-token-save');
    if (saveBtn) saveBtn.addEventListener('click', function() {
      var input = document.getElementById('nbf-steward-token-input');
      var msg = document.getElementById('nbf-steward-token-msg');
      var val = input ? input.value.trim() : '';
      if (!val) {
        if (msg) {
          msg.style.display = 'block';
          msg.style.color = '#c62828';
          msg.textContent = 'Token cannot be empty.';
        }
        return;
      }
      STATE_STEWARD_TOKEN = val;
      secureSetValue(CONFIG_STOKEN_KEY, val);
      try { localStorage.removeItem(CONFIG_STOKEN_KEY); } catch (err) {}
      setGateStatus('token', 'pass');
      addActivityLog('Steward token saved locally.', 'success');
      showScraperToast('Steward token saved.', 'success', 2500);
      renderStewardPanelContent();
    });

    var clearBtn = document.getElementById('nbf-steward-token-clear');
    if (clearBtn) clearBtn.addEventListener('click', function() {
      STATE_STEWARD_TOKEN = '';
      secureDeleteValue(CONFIG_STOKEN_KEY);
      setGateStatus('token', 'missing');
      addActivityLog('Steward token cleared.', 'warning');
      showScraperToast('Steward token cleared.', 'info', 2500);
      renderStewardPanelContent();
    });

    var clearLocalBtn = document.getElementById('nbf-ingest-clear-local');
    if (clearLocalBtn) clearLocalBtn.addEventListener('click', function() {
      clearSubmittedRaceMap();
      clearLastIngestionStatus();
      addActivityLog('Local race upload history cleared.', 'warning');
      showScraperToast('Local race history cleared.', 'info', 2500);
      renderStewardPanelContent();
    });

    var activityClearBtn = document.getElementById('nbf-activity-clear');
    if (activityClearBtn) activityClearBtn.addEventListener('click', function() {
      clearActivityLog();
      renderStewardPanelContent();
    });

    var adminUnlockBtn = document.getElementById('nbf-admin-unlock-btn');
    if (adminUnlockBtn) adminUnlockBtn.addEventListener('click', function() {
      var tornEl = document.getElementById('nbf-admin-login-torn-id');
      var tokenEl = document.getElementById('nbf-admin-token-input');
      var tornId = sanitizePlainText(tornEl ? tornEl.value : '', 24);
      var token = tokenEl ? tokenEl.value.trim() : '';

      if (!tornId || !/^\d{1,12}$/.test(tornId)) {
        showScraperToast('Valid Torn ID required.', 'error', 2500);
        return;
      }

      if (!token) {
        showScraperToast('Steward token required.', 'error', 2500);
        return;
      }

      backendRequest(CF_AUTH_LOGIN_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ torn_id: tornId, token: token })
      }, 7000)
        .then(function(res) {
          return res.json().then(function(payload) {
            if (!res.ok || !payload.ok) throw new Error(payload && payload.error ? payload.error : 'HTTP ' + res.status);
            return payload;
          });
        })
        .then(function(payload) {
          STATE_ADMIN_TOKEN_SESSION = payload.session_token;
          BACKEND_LOGIN_IDENTITY = payload.steward || null;
          sessionStorage.setItem(CONFIG_ADMIN_SESSION_KEY, payload.session_token);
          sessionStorage.setItem('nbf_v6529_login_identity', JSON.stringify(BACKEND_LOGIN_IDENTITY || {}));
          showScraperToast('Steward registry login successful.', 'success', 2500);
          fetchBackendStewards();
        })
        .catch(function(err) {
          showScraperToast('Login failed: ' + (err && err.message ? err.message : String(err)), 'error', 3500);
        });
    });

    var adminLockBtn = document.getElementById('nbf-admin-lock-btn');
    if (adminLockBtn) adminLockBtn.addEventListener('click', function() {
      STATE_ADMIN_TOKEN_SESSION = '';
      sessionStorage.removeItem(CONFIG_ADMIN_SESSION_KEY);
      sessionStorage.removeItem('nbf_v6529_login_identity');
      BACKEND_LOGIN_IDENTITY = null;
      BACKEND_STEWARD_REGISTRY.lastToken = null;
      BACKEND_STEWARD_EDITOR.editingId = null;
      BACKEND_STEWARD_REGISTRY.state = 'locked';
      BACKEND_STEWARD_REGISTRY.message = 'Admin mode locked.';
      BACKEND_STEWARD_REGISTRY.stewards = [];
      BACKEND_STEWARD_REGISTRY.lastToken = null;
      showScraperToast('Admin mode locked.', 'info', 2200);
      renderStewardPanelContent();
    });

    var backendRefreshBtn = document.getElementById('nbf-backend-stewards-refresh-btn');
    if (backendRefreshBtn) backendRefreshBtn.addEventListener('click', fetchBackendStewards);

    var backendCreateBtn = document.getElementById('nbf-backend-steward-create-btn');
    if (backendCreateBtn) backendCreateBtn.addEventListener('click', createBackendSteward);

    var backendEditBtns = document.querySelectorAll('.nbf-backend-steward-edit-btn');
    Array.prototype.forEach.call(backendEditBtns, function(btn) {
      btn.addEventListener('click', function() {
        BACKEND_STEWARD_EDITOR.editingId = this.getAttribute('data-id');
        renderStewardPanelContent();
      });
    });

    var backendToggleBtns = document.querySelectorAll('.nbf-backend-steward-toggle-btn');
    Array.prototype.forEach.call(backendToggleBtns, function(btn) {
      btn.addEventListener('click', function() {
        toggleBackendSteward(this.getAttribute('data-id'), this.getAttribute('data-active') === '1');
      });
    });

    var backendTokenBtns = document.querySelectorAll('.nbf-backend-steward-token-btn');
    Array.prototype.forEach.call(backendTokenBtns, function(btn) {
      btn.addEventListener('click', function() {
        regenerateBackendStewardToken(this.getAttribute('data-id'));
      });
    });

    var editSaveBtn = document.getElementById('nbf-edit-steward-save-btn');
    if (editSaveBtn) editSaveBtn.addEventListener('click', function() {
      updateBackendSteward(this.getAttribute('data-id'));
    });

    var editCancelBtn = document.getElementById('nbf-edit-steward-cancel-btn');
    if (editCancelBtn) editCancelBtn.addEventListener('click', function() {
      BACKEND_STEWARD_EDITOR.editingId = null;
      renderStewardPanelContent();
    });

    var addStewardBtn = document.getElementById('nbf-steward-add-btn');
    if (addStewardBtn) addStewardBtn.addEventListener('click', function() {
      var newIdEl = document.getElementById('nbf-new-steward-id');
      var newNameEl = document.getElementById('nbf-new-steward-name');
      var newRoleEl = document.getElementById('nbf-new-steward-role');
      var addMsg = document.getElementById('nbf-steward-add-msg');

      var newId = sanitizePlainText(newIdEl ? newIdEl.value : '', 24);
      var newName = sanitizePlainText(newNameEl ? newNameEl.value : '', 48);
      var newRole = normalizeStewardRole(newRoleEl ? newRoleEl.value : 'event');

      if (newId && !/^\d{1,12}$/.test(newId)) {
        if (addMsg) {
          addMsg.style.display = 'block';
          addMsg.style.color = '#dc2626';
          addMsg.textContent = 'Torn ID should contain numbers only.';
        }
        return;
      }

      if (!newId || !newName) {
        if (addMsg) {
          addMsg.style.display = 'block';
          addMsg.style.color = '#dc2626';
          addMsg.textContent = 'Torn ID and display name are required.';
        }
        return;
      }

      var duplicate = STEWARD_REGISTRY.some(function(s) { return String(s.id) === String(newId); });
      if (duplicate) {
        if (addMsg) {
          addMsg.style.display = 'block';
          addMsg.style.color = '#dc2626';
          addMsg.textContent = 'A steward with that Torn ID already exists.';
        }
        return;
      }

      STEWARD_REGISTRY.push({ id: newId, name: newName, role: newRole });
      saveStewardRegistry();
      addActivityLog('Local steward entry added: ' + newName + ' (' + newRole + ').', 'success');
      showScraperToast('Local steward entry added.', 'success', 2200);
      renderStewardPanelContent();
    });

    var removeBtns = document.querySelectorAll('.nbf-steward-remove-btn');
    Array.prototype.forEach.call(removeBtns, function(btn) {
      btn.addEventListener('click', function() {
        var idx = parseInt(this.getAttribute('data-idx'), 10);
        if (isNaN(idx) || !STEWARD_REGISTRY[idx]) return;
        var removed = STEWARD_REGISTRY[idx];
        STEWARD_REGISTRY.splice(idx, 1);
        saveStewardRegistry();
        addActivityLog('Local steward entry removed: ' + sanitizePlainText((removed.name || removed.id), 48) + '.', 'warning');
        showScraperToast('Local steward entry removed.', 'info', 2200);
        renderStewardPanelContent();
      });
    });

    if (isAdminUnlocked() && BACKEND_STEWARD_REGISTRY.state === 'locked') {
      fetchBackendStewards();
    }

    refreshBackendStatus(false);
  }


  function buildPayloadSummary(payload) {
    var resultCount = payload && Array.isArray(payload.results) ? payload.results.length : 0;
    var firstResult = resultCount > 0 ? payload.results[0] : null;
    var lastResult  = resultCount > 0 ? payload.results[resultCount - 1] : null;

    return {
      race_id: payload && payload.race_id ? String(payload.race_id) : null,
      scraped_at: payload && payload.scraped_at ? String(payload.scraped_at) : null,
      result_count: resultCount,
      first_driver: firstResult ? {
        position: firstResult.position || null,
        name: firstResult.name || null,
        time: firstResult.time || null
      } : null,
      last_driver: lastResult ? {
        position: lastResult.position || null,
        name: lastResult.name || null,
        time: lastResult.time || null
      } : null,
      has_token: !!(payload && payload.steward_token),
      endpoint: CF_INGEST_ENDPOINT
    };
  }

  function logPayloadPreview(payload) {
    var summary = buildPayloadSummary(payload);
    console.group('[NB Racing] Payload Preview — Race #' + (summary.race_id || 'unknown'));
    console.log('Summary:', summary);
    console.log('Full payload:', payload);
    console.groupEnd();

    addActivityLog(
      'Race #' + (summary.race_id || 'unknown') +
      ': Payload ready — ' + summary.result_count + ' driver result row(s).'
    );
  }

  function checkAndScrapeRace() {
    resetGateStatus();
    var context = getRacingURLContext();
    var tab    = context.tab;
    var raceID = context.raceID;

    if (tab !== 'log' || !raceID) {
      setGateStatus('url', 'skip: not race log');
      console.log('[NB Racing] Scraper skipped: not a race log page.');
      return;
    }

    setGateStatus('url', 'pass: race log #' + raceID);

    // Torn compliance guard: never scrape DOM or transmit data from an unfocused/hidden window.
    if (!canScrapeRace('initial race log check')) {
      setGateStatus('focus', 'waiting: not focused');
      setLastIngestionStatus('info', 'Skipped — window not focused.', raceID, '—');
      return;
    }

    setGateStatus('focus', 'pass');

    // Must be an authorized Steward
    if (!isStewardAuthorized()) {
      setGateStatus('token', 'missing');
      console.log('[NB Racing] Scraper skipped: Steward token is not set.');
      setLastIngestionStatus('info', 'Skipped — Steward token is not set.', raceID, '—');
      return;
    }

    setGateStatus('token', 'pass');

    if (hasSubmittedRace(raceID)) {
      setGateStatus('duplicate', 'duplicate: local');
      console.log('[NB Racing] Scraper skipped: race ' + raceID + ' is already marked as submitted locally.');
      setLastIngestionStatus('duplicate', 'Skipped — already submitted locally.', raceID, '—');
      showScraperToast('🟡 Race #' + raceID + ' already submitted from this browser. Upload skipped.', 'info', 4000);
      return;
    }

    setGateStatus('duplicate', 'pass');

    // Wait for the leaderboard DOM to be present (page may still be loading)
    var attempts = 0;
    var maxAttempts = 20;

    function tryExtract() {
      // Torn compliance guard repeated because extraction may be delayed while the DOM loads.
      if (!canScrapeRace('delayed DOM extraction')) {
        setGateStatus('focus', 'waiting: lost focus');
        setLastIngestionStatus('info', 'Skipped — window lost focus before extraction.', raceID, '—');
        return;
      }

      attempts++;
      var leaderBoard = document.getElementById('leaderBoard');

      if (!leaderBoard) {
        if (attempts < maxAttempts) {
          window.setTimeout(tryExtract, 500);
        } else {
          setGateStatus('dom', 'failed: not found');
          console.warn('[NB Racing] Scraper: leaderBoard element not found after ' + maxAttempts + ' attempts.');
          setLastIngestionStatus('error', 'Failed — race leaderboard DOM not found.', raceID, '—');
        }
        return;
      }

      setGateStatus('dom', 'found');
      var drivers = leaderBoard.querySelectorAll('li[id^="lbr-"]');
      if (drivers.length === 0) {
        if (attempts < maxAttempts) {
          window.setTimeout(tryExtract, 500);
          return;
        }
        setGateStatus('drivers', 'failed: none');
        console.warn('[NB Racing] Scraper: no race result rows found after ' + maxAttempts + ' attempts.');
        setLastIngestionStatus('error', 'Failed — no race result rows found.', raceID, 0);
        return;
      }

      var results = [];
      drivers.forEach(function(driverLi) {
        results.push({
          position: driverLi.querySelector('.race-place')  ? driverLi.querySelector('.race-place').textContent.trim()  : null,
          name:     driverLi.querySelector('.race-name')   ? driverLi.querySelector('.race-name').textContent.trim()   : null,
          time:     driverLi.querySelector('.time')        ? driverLi.querySelector('.time').textContent.trim()        : null
        });
      });

      results = results.filter(function(result) {
        return result && result.name && result.position;
      });

      if (results.length === 0) {
        setGateStatus('drivers', 'failed: zero valid');
        console.warn('[NB Racing] Scraper: parsed zero valid race results for race ' + raceID + '.');
        setLastIngestionStatus('error', 'Failed — zero valid results parsed.', raceID, 0);
        return;
      }

      setGateStatus('drivers', 'pass: ' + results.length + ' result row(s)');
      if (!/^\d+$/.test(String(raceID))) {
        setGateStatus('payload', 'invalid raceID');
        setLastIngestionStatus('error', 'Failed — raceID is not numeric.', raceID, results.length);
        return;
      }
      setGateStatus('payload', 'valid');

      var payload = {
        race_id:        raceID,
        scraped_at:     new Date().toISOString(),
        steward_token:  STATE_STEWARD_TOKEN.trim(),
        results:        results
      };

      console.log('[NB Racing] Scraper payload ready:', payload);
      logPayloadPreview(payload);
      showScraperToast('⚡ Race #' + raceID + ' detected — transmitting ' + results.length + ' results...', 'info', 3000);
      addActivityLog('Race #' + raceID + ': Upload attempt started.');
      transmitRacePayload(payload);
    }

    tryExtract();
  }

  // ============================================================
  // CLOUDFLARE POST — TRANSMIT RACE PAYLOAD
  // ============================================================

  function transmitRacePayload(payload) {
    console.log('[NB Racing] transmitRacePayload called with:', payload);

    // Torn compliance guard: never transmit or queue data from an unfocused/hidden window.
    if (!canScrapeRace('payload transmission')) {
      setLastIngestionStatus('info', 'Skipped — window lost focus before upload.', payload && payload.race_id, payload && payload.results ? payload.results.length : '—');
      return;
    }

    if (!payload || !payload.race_id || !Array.isArray(payload.results) || !payload.results.length) {
      console.error('[NB Racing] Invalid payload:', payload);
      setLastIngestionStatus('error', 'Payload invalid — upload not queued.', payload && payload.race_id, '—');
      return;
    }

    // Abort if endpoint is still the placeholder.
    if (CF_INGEST_ENDPOINT.indexOf('YOUR-WORKER') !== -1) {
      console.warn('[NB Racing] CF endpoint is still a placeholder. Set CF_INGEST_ENDPOINT before deploying.');
      setLastIngestionStatus('error', 'Cloudflare endpoint not configured.', payload.race_id, payload.results.length);
      showScraperToast('⚠️ Cloudflare endpoint not configured yet.', 'error', 5000);
      return;
    }

    // Use the personal steward session whenever available. The old steward_token field is retained only
    // for backward compatibility with older local states.
    payload.steward_token = '';
    payload.fingerprint = payload.fingerprint || computeRaceFingerprint(payload);

    if (!confirmFirstRaceUpload(payload.race_id, payload.results.length)) {
      setLastIngestionStatus('info', 'Upload cancelled by user.', payload.race_id, payload.results.length);
      return;
    }

    setGateStatus('backend', 'queued');
    queueRaceUpload(payload);
  }

  // ============================================================
  // FLOATING TRIGGER BUTTON (Dashboard)
  // ============================================================


  /**********************************************************************
   * BOOK 12 — DATA EXPORT
   *
   * Purpose:
   *     Exports the current runtime driver dataset to CSV.
   *
   * Contains:
   *     - processDataExportToCSV()
   *
   * Dependencies:
   *     - Runtime Members
   *     - Browser Blob API
   **********************************************************************/

  function processDataExportToCSV() {
    var rawExportCollection = parseRuntimePipeline();
    if (!rawExportCollection || rawExportCollection.length === 0) { alert('The target collection contains no items to structure.'); return; }

    var lineHeaders = ['Rank', 'Driver ID', 'Driver Name', 'Faction Name', 'Racing Skill', 'Wins Count', 'Runs Executed', 'Calculated Efficiency', 'Racing Points', 'Handicap Applied'];
    var matrixRows  = [lineHeaders.join(',')];

    rawExportCollection.forEach(function(item, idx) {
      matrixRows.push([
        idx + 1,
        item.id,
        '"' + item.name.replace(/"/g, '""') + '"',
        '"' + (item.factionName || '').replace(/"/g, '""') + '"',
        (item.racing_skill || 0).toFixed(4),
        item.racing_wins   || 0,
        item.races_entered || 0,
        (item.racing_ratio || 0).toFixed(2),
        item.racing_points || 0,
        (item.handicap     || 0).toFixed(2)
      ].join(','));
    });

    var dataBlob       = new Blob([matrixRows.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    var layoutAnchor   = document.createElement('a');
    var downloadUri    = URL.createObjectURL(dataBlob);
    layoutAnchor.setAttribute('href', downloadUri);
    layoutAnchor.setAttribute('download', 'nuclear_family_alliance_export_' + Date.now() + '.csv');
    layoutAnchor.style.visibility = 'hidden';
    document.body.appendChild(layoutAnchor);
    layoutAnchor.click();
    document.body.removeChild(layoutAnchor);
    URL.revokeObjectURL(downloadUri);
  }

  // ============================================================
  // CACHE ROUTER & API FETCH PIPELINE
  // ============================================================


  /**********************************************************************
   * BOOK 13 — TORN API SYNC PIPELINE
   *
   * Purpose:
   *     Loads cached data, fetches faction rosters, fetches individual racing stats, and completes sync.
   *
   * Contains:
   *     - baseCacheRouter()
   *     - processFactionQueueBatches()
   *     - processIndividualDriversSequence()
   *     - completePipelineProcessing()
   *
   * Dependencies:
   *     - Torn API
   *     - Runtime State
   *     - Storage
   *     - Router
   *     - Utilities
   **********************************************************************/

  
  function getSyncProgressState() {
    try {
      if (!window.__NBF_SYNC_PROGRESS_STATE) {
        window.__NBF_SYNC_PROGRESS_STATE = {
          active: false,
          factionIndex: 0,
          factionTotal: 0,
          driverIndex: 0,
          driverTotal: 0,
          currentFaction: '',
          currentDriver: '',
          message: '',
          lastRenderAt: 0,
          lastRenderedDriverIndex: -1,
          lastRenderedFactionIndex: -1
        };
      }
      return window.__NBF_SYNC_PROGRESS_STATE;
    } catch (err) {
      return {
        active: false,
        factionIndex: 0,
        factionTotal: 0,
        driverIndex: 0,
        driverTotal: 0,
        currentFaction: '',
        currentDriver: '',
        message: '',
        lastRenderAt: 0,
        lastRenderedDriverIndex: -1,
        lastRenderedFactionIndex: -1
      };
    }
  }

  function safeUpdateLeaderboardSyncProgress(patch, forceRender) {
    try {
      var state = getSyncProgressState();
      Object.assign(state, patch || {});

      var now = Date.now();
      var driverIndex = Number(state.driverIndex || 0);
      var factionIndex = Number(state.factionIndex || 0);

      var shouldRender = !!forceRender ||
        !state.lastRenderAt ||
        now - state.lastRenderAt > 1000 ||
        driverIndex === 0 ||
        driverIndex % 10 === 0 ||
        factionIndex !== state.lastRenderedFactionIndex ||
        !state.active;

      if (!shouldRender) return;

      state.lastRenderAt = now;
      state.lastRenderedDriverIndex = driverIndex;
      state.lastRenderedFactionIndex = factionIndex;
      safeRenderLeaderboardSyncProgress();
    } catch (err) {
      // Never let progress UI interfere with the API sync loop.
    }
  }

  function safeRenderLeaderboardSyncProgress() {
    try {
      var state = getSyncProgressState();
      var node = document.getElementById('nbf-layout-progress');
      if (!node) return;

      if (!state.active) {
        node.style.display = 'none';
        node.innerHTML = '';
        return;
      }

      var factionTotal = Math.max(1, Number(state.factionTotal || TARGET_FACTIONS.length || 1));
      var factionIndex = Math.max(0, Number(state.factionIndex || 0));
      var driverTotal = Math.max(1, Number(state.driverTotal || 1));
      var driverIndex = Math.max(0, Number(state.driverIndex || 0));

      var pct = Math.round(Math.max(0, Math.min(100,
        ((Math.min(factionIndex, factionTotal) / factionTotal) +
        ((Math.min(driverIndex, driverTotal) / driverTotal) / factionTotal)) * 100
      )));

      var msg = state.message || 'Syncing leaderboard...';
      var factionLine = state.currentFaction
        ? 'Faction ' + Math.min(factionIndex + 1, factionTotal) + ' / ' + factionTotal + ' · ' + state.currentFaction
        : 'Faction ' + Math.min(factionIndex + 1, factionTotal) + ' / ' + factionTotal;

      var driverLine = state.currentDriver
        ? 'Driver ' + Math.min(driverIndex + 1, driverTotal) + ' / ' + driverTotal + ' · ' + state.currentDriver
        : (driverTotal > 1 ? 'Driver ' + Math.min(driverIndex + 1, driverTotal) + ' / ' + driverTotal : 'Preparing drivers');

      node.style.display = 'block';
      node.innerHTML =
        '<div style="padding:7px 12px; background:#eff6ff; border-bottom:1px solid #bfdbfe; color:#1e40af;">' +
        '  <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; font-size:11px; font-weight:800; margin-bottom:5px;">' +
        '    <span>' + escapeHTML(msg) + '</span>' +
        '    <span>' + pct + '%</span>' +
        '  </div>' +
        '  <div style="height:7px; border-radius:999px; background:#dbeafe; overflow:hidden;">' +
        '    <div style="height:100%; width:' + pct + '%; border-radius:999px; background:#2563eb; transition:width .2s ease;"></div>' +
        '  </div>' +
        '  <div style="display:flex; justify-content:space-between; gap:10px; margin-top:5px; font-size:10px; color:#1d4ed8; font-weight:700;">' +
        '    <span>' + escapeHTML(factionLine) + '</span>' +
        '    <span>' + escapeHTML(driverLine) + '</span>' +
        '  </div>' +
        '</div>';
    } catch (err) {
      // Progress UI is non-critical.
    }
  }


function baseCacheRouter(bypassCacheMode) {
    if (FLAG_IS_FETCHING) return;

    var targetCacheBlob = localStorage.getItem(CONFIG_CACHE_KEY);
    var timestampMarker = localStorage.getItem(CONFIG_TIME_KEY);
    var cachedLabel     = document.getElementById('nbf-txt-cache');

    if (!bypassCacheMode && targetCacheBlob && timestampMarker) {
      var ageOfData = Date.now() - parseInt(timestampMarker);
      if (ageOfData < CACHE_DURATION) {
        RUNTIME_MEMBERS = JSON.parse(targetCacheBlob);
        var skillsArray = RUNTIME_MEMBERS.map(function(m) { return m.racing_skill || 0; });
        RUNTIME_MAX_SKILL = skillsArray.length ? Math.max.apply(Math, skillsArray) : 1;
    if (RUNTIME_MAX_SKILL < 1) RUNTIME_MAX_SKILL = 1;
        if (cachedLabel) { cachedLabel.style.color = '#16a34a'; cachedLabel.textContent = '⚡ Cache Active'; }
        safeUpdateLeaderboardSyncProgress({ active: false, message: 'Cache active.' }, true);
        routerViewRefresh();
        return;
      }
    }

    if (!STATE_API_KEY) return;
    if (cachedLabel) { cachedLabel.style.color = '#ef4444'; cachedLabel.textContent = '🔄 Fetching Server Records...'; }
    FLAG_IS_FETCHING = true;
    RUNTIME_MEMBERS  = [];
    safeUpdateLeaderboardSyncProgress({ active: true, factionIndex: 0, factionTotal: TARGET_FACTIONS.length, driverIndex: 0, driverTotal: 0, currentFaction: '', currentDriver: '', message: 'Starting leaderboard sync...' }, true);
    processFactionQueueBatches(0);
  }

  function processFactionQueueBatches(factionPointer) {
    if (factionPointer >= TARGET_FACTIONS.length) { completePipelineProcessing(); return; }

    var activeTargetFactionObj = TARGET_FACTIONS[factionPointer];
    safeUpdateLeaderboardSyncProgress({
      active: true,
      factionIndex: factionPointer,
      factionTotal: TARGET_FACTIONS.length,
      driverIndex: 0,
      driverTotal: 0,
      currentFaction: activeTargetFactionObj.name,
      currentDriver: '',
      message: 'Loading faction roster...'
    }, true);

    fetch('https://api.torn.com/faction/' + activeTargetFactionObj.id + '?selections=basic&key=' + STATE_API_KEY)
      .then(function(res) { return res.json(); })
      .then(function(payload) {
        if (payload.error) {
          console.error('[NB Racing] Faction fetch error for ' + activeTargetFactionObj.name + ' (ID: ' + activeTargetFactionObj.id + '):', payload.error.error || 'Unknown error', '| Code:', payload.error.code);
          executeAsyncDelay(750, function() { processFactionQueueBatches(factionPointer + 1); });
          return;
        }
        var rosterDataset = payload.members || {};
        if (Object.keys(rosterDataset).length === 0) {
          console.warn('[NB Racing] No members for faction: ' + activeTargetFactionObj.name + ' (ID: ' + activeTargetFactionObj.id + ')');
        }
        var extractedProfileCollection = [];
        for (var keyId in rosterDataset) {
          if (rosterDataset.hasOwnProperty(keyId)) {
            extractedProfileCollection.push({
              id: keyId,
              name: rosterDataset[keyId].name,
              factionId: activeTargetFactionObj.id,
              factionName: activeTargetFactionObj.name
            });
          }
        }
        safeUpdateLeaderboardSyncProgress({ active: true, factionIndex: factionPointer, factionTotal: TARGET_FACTIONS.length, driverIndex: 0, driverTotal: extractedProfileCollection.length, currentFaction: activeTargetFactionObj.name, currentDriver: '', message: 'Syncing driver stats...' }, true);
        processIndividualDriversSequence(extractedProfileCollection, 0, function() {
          executeAsyncDelay(750, function() { processFactionQueueBatches(factionPointer + 1); });
        });
      })
      .catch(function(err) {
        console.error(err);
        executeAsyncDelay(750, function() { processFactionQueueBatches(factionPointer + 1); });
      });
  }


  function readNumericStat(source, keys, fallback) {
    source = source || {};
    for (var i = 0; i < keys.length; i++) {
      var value = source[keys[i]];
      if (value !== undefined && value !== null && value !== '') {
        var num = Number(value);
        return Number.isFinite(num) ? num : (fallback || 0);
      }
    }
    return fallback || 0;
  }

  function commitRuntimeMember(member) {
    if (!member || !member.id) return;
    var memberId = String(member.id);
    for (var i = 0; i < RUNTIME_MEMBERS.length; i++) {
      if (String(RUNTIME_MEMBERS[i].id) === memberId) {
        RUNTIME_MEMBERS[i] = Object.assign(RUNTIME_MEMBERS[i], member);
        return;
      }
    }
    RUNTIME_MEMBERS.push(member);
  }


  function processIndividualDriversSequence(profileCollection, memberIndex, continuousCallback) {
    if (memberIndex >= profileCollection.length) { continuousCallback(); return; }

    var trackingMemberNode = profileCollection[memberIndex];
    safeUpdateLeaderboardSyncProgress({
      active: true,
      driverIndex: memberIndex,
      driverTotal: profileCollection.length,
      currentDriver: trackingMemberNode.name,
      message: 'Syncing leaderboard driver stats...'
    }, false);

    fetch('https://api.torn.com/user/' + trackingMemberNode.id + '?selections=personalstats&key=' + STATE_API_KEY)
      .then(function(res) { return res.json(); })
      .then(function(payload) {
        if (payload.error) {
          console.error('[NB Racing] User fetch error for ID ' + trackingMemberNode.id + ' (' + trackingMemberNode.name + '):', payload.error.error);

          // Keep the roster visible even if personalstats are blocked, missing, rate-limited, or changed by Torn.
          trackingMemberNode.racing_skill = trackingMemberNode.racing_skill || 0;
          trackingMemberNode.racing_wins = trackingMemberNode.racing_wins || 0;
          trackingMemberNode.races_entered = trackingMemberNode.races_entered || 0;
          trackingMemberNode.racing_points = trackingMemberNode.racing_points || 0;
          trackingMemberNode.racing_ratio = 0;
          trackingMemberNode.stats_status = 'personalstats unavailable';
          commitRuntimeMember(trackingMemberNode);

          executeAsyncDelay(650, function() { processIndividualDriversSequence(profileCollection, memberIndex + 1, continuousCallback); });
          return;
        }

        var s = payload.personalstats || payload.personal_stats || payload.stats || {};

        trackingMemberNode.racing_skill = readNumericStat(s, [
          'racingskill',
          'racing_skill',
          'racing_skill_earned',
          'racingSkill'
        ], 0);

        trackingMemberNode.racing_wins = readNumericStat(s, [
          'raceswon',
          'races_won',
          'racing_wins',
          'racesWon'
        ], 0);

        trackingMemberNode.races_entered = readNumericStat(s, [
          'racesentered',
          'races_entered',
          'racing_races_entered',
          'racesEntered'
        ], 0);

        trackingMemberNode.racing_points = readNumericStat(s, [
          'racingpointsearned',
          'racing_points_earned',
          'racing_points',
          'racingPointsEarned'
        ], 0);

        trackingMemberNode.racing_ratio = trackingMemberNode.races_entered > 0
          ? (trackingMemberNode.racing_wins / trackingMemberNode.races_entered) * 100 : 0;
        trackingMemberNode.stats_status = 'ok';

        commitRuntimeMember(trackingMemberNode);
        executeAsyncDelay(650, function() { processIndividualDriversSequence(profileCollection, memberIndex + 1, continuousCallback); });
      })
      .catch(function(err) {
        console.error('[NB Racing] User fetch network error for ID ' + trackingMemberNode.id + ' (' + trackingMemberNode.name + '):', err);

        // Network failure should not wipe the visible leaderboard roster.
        trackingMemberNode.racing_skill = trackingMemberNode.racing_skill || 0;
        trackingMemberNode.racing_wins = trackingMemberNode.racing_wins || 0;
        trackingMemberNode.races_entered = trackingMemberNode.races_entered || 0;
        trackingMemberNode.racing_points = trackingMemberNode.racing_points || 0;
        trackingMemberNode.racing_ratio = 0;
        trackingMemberNode.stats_status = 'stats fetch failed';
        commitRuntimeMember(trackingMemberNode);

        executeAsyncDelay(650, function() { processIndividualDriversSequence(profileCollection, memberIndex + 1, continuousCallback); });
      });
  }

  function completePipelineProcessing() {
    safeUpdateLeaderboardSyncProgress({
      active: true,
      factionIndex: TARGET_FACTIONS.length,
      factionTotal: TARGET_FACTIONS.length,
      driverIndex: 1,
      driverTotal: 1,
      currentFaction: '',
      currentDriver: '',
      message: 'Finalizing leaderboard cache...'
    }, true);

    var calculatedSkillsArray = RUNTIME_MEMBERS.map(function(m) { return m.racing_skill || 0; });
    RUNTIME_MAX_SKILL = calculatedSkillsArray.length ? Math.max.apply(Math, calculatedSkillsArray) : 1;
    if (RUNTIME_MAX_SKILL < 1) RUNTIME_MAX_SKILL = 1;

    localStorage.setItem(CONFIG_CACHE_KEY, JSON.stringify(RUNTIME_MEMBERS));
    localStorage.setItem(CONFIG_TIME_KEY, Date.now().toString());

    var secondaryCacheLabel = document.getElementById('nbf-txt-cache');
    if (secondaryCacheLabel) { secondaryCacheLabel.style.color = '#16a34a'; secondaryCacheLabel.textContent = '⚡ Cache Active'; }

    FLAG_IS_FETCHING = false;
    window.setTimeout(function() {
      safeUpdateLeaderboardSyncProgress({ active: false, message: '' }, true);
    }, 900);
    routerViewRefresh();
  }


  /**********************************************************************
   * BOOK 14 — HELP LIBRARY
   *
   * Purpose:
   *     Renders the internal help and FAQ panel.
   *
   * Contains:
   *     - renderHelpPanelContent()
   *
   * Dependencies:
   *     - FAQ database
   *     - Dashboard shell
   **********************************************************************/

  
  function nbfDocBox(type, title, body) {
    var map = { info:['#dbeafe','#1d4ed8','ℹ️'], tip:['#dcfce7','#15803d','💡'], warn:['#fef3c7','#b45309','⚠️'], soon:['#f3e8ff','#7e22ce','🚧'], secure:['#e0f2fe','#0369a1','🔒'] };
    var c = map[type] || map.info;
    return '<div style="border:1px solid '+c[1]+'33;background:'+c[0]+';border-radius:10px;padding:12px 14px;margin:12px 0;"><div style="font-weight:800;color:'+c[1]+';font-size:13px;margin-bottom:5px;">'+c[2]+' '+escapeHTML(title)+'</div><div style="font-size:12px;line-height:1.55;color:#334155;">'+body+'</div></div>';
  }

  function nbfDocStep(num, title, body, tip) {
    return '<div style="display:grid;grid-template-columns:42px 1fr;gap:12px;margin:12px 0;align-items:flex-start;"><div title="'+escapeHTML(tip||title)+'" style="width:34px;height:34px;border-radius:50%;background:#6366f1;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:900;box-shadow:0 4px 12px rgba(99,102,241,.25);cursor:help;">'+escapeHTML(num)+'</div><div style="border:1px solid var(--nbf-bld);background:var(--nbf-main);border-radius:10px;padding:10px 12px;"><div style="font-size:13px;font-weight:800;color:var(--nbf-txt);margin-bottom:4px;">'+escapeHTML(title)+'</div><div style="font-size:12px;line-height:1.55;color:var(--nbf-mut);">'+body+'</div></div></div>';
  }

  function nbfDocProgress(label, pct) {
    var blocks = Math.max(0, Math.min(10, Math.round(Number(pct || 0) / 10)));
    return '<div style="display:grid;grid-template-columns:190px 110px 48px;gap:8px;align-items:center;font-size:12px;margin:4px 0;"><div style="color:var(--nbf-txt);font-weight:700;">'+escapeHTML(label)+'</div><div style="font-family:monospace;letter-spacing:.5px;color:#6366f1;">'+'█'.repeat(blocks)+'░'.repeat(10-blocks)+'</div><div style="color:var(--nbf-mut);text-align:right;">'+escapeHTML(pct)+'%</div></div>';
  }

  function nbfDocFlow(items) {
    return '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0;">'+items.map(function(item,i){ var text=(item.text||item); return '<span title="'+escapeHTML(item.tip||text)+'" style="display:inline-flex;align-items:center;gap:6px;"><span style="background:var(--nbf-alt);border:1px solid var(--nbf-bld);border-radius:999px;padding:6px 10px;font-size:11px;font-weight:800;color:var(--nbf-txt);cursor:help;">'+escapeHTML(text)+'</span>'+(i<items.length-1?'<span style="color:var(--nbf-mut);font-weight:900;">→</span>':'')+'</span>'; }).join('')+'</div>';
  }

  function nbfDocTable(rows) {
    return '<div style="overflow:auto;border:1px solid var(--nbf-bld);border-radius:10px;margin:10px 0;"><table style="width:100%;border-collapse:collapse;font-size:12px;">'+rows.map(function(row,idx){ return '<tr>'+row.map(function(cell){ return (idx===0?'<th':'<td')+' style="padding:8px 10px;border-bottom:1px solid var(--nbf-bld);text-align:left;color:var(--nbf-'+(idx===0?'txt':'mut')+');background:'+(idx===0?'var(--nbf-alt)':'transparent')+';">'+cell+(idx===0?'</th>':'</td>'); }).join('')+'</tr>'; }).join('')+'</table></div>';
  }

  function nbfArticleWelcome() {
    return '<h2 style="margin:0 0 8px;color:var(--nbf-txt);">Nuclear Family Championship Engine</h2><p style="font-size:13px;line-height:1.6;color:var(--nbf-mut);">The Nuclear Family Engine is a Torn Racing competition platform. It combines a browser userscript, Cloudflare Worker backend, D1 database, steward authentication, verified race uploads, participant imports, and reusable competition templates.</p>'+
      nbfDocBox('info','What this is for','The goal is to remove repetitive spreadsheet work from Torn racing competitions. Organizers configure a competition, import participants, collect verified race uploads, and let the engine produce structured standings and participant records.')+
      nbfDocFlow([{text:'Torn Race Log',tip:'A completed Torn race page is detected.'},{text:'Upload Queue',tip:'Uploads are queued and retried if needed.'},{text:'Cloudflare Worker',tip:'Backend validates and stores data.'},{text:'D1 Database',tip:'Central store for races, participants and audit records.'},{text:'Competition Engine',tip:'Templates transform verified data into standings.'}])+
      nbfDocBox('tip','Organizer pitch','For JLT or URT organizers, this does not force a new format. It provides templates designed around those workflows so the engine supports existing formats rather than replacing them.');
  }

  function nbfArticleGettingStarted() {
    return '<h2 style="margin:0 0 8px;color:var(--nbf-txt);">Getting Started</h2>'+
      nbfDocStep(1,'Install the userscript','Install in Violentmonkey or Tampermonkey. Open Torn Racing and use the floating button to launch the dashboard.','Start here.')+
      nbfDocStep(2,'Add your Torn API key','Used for local racing profile data and dashboard enrichment. It is stored in userscript storage, not in the league database.','Your Torn API key is not a steward token.')+
      nbfDocStep(3,'Login as steward','Open Control Center and login with your Torn ID and personal steward token. The backend stores only a hash.','Use nf_steward_..., not nf_session_...')+
      nbfDocStep(4,'Open completed race logs','The focused race log is checked, extracted, queued, uploaded and verified.','Background race pages are skipped intentionally.')+
      nbfDocStep(5,'Create a competition template','In Series Manager, choose JLT, URT or Custom. Templates store rules for grouping, scoring and advancement.','Templates are rule blueprints.')+
      nbfDocStep(6,'Import participants','Paste CSV, TSV, Excel copy/paste, or Google Sheets copy/paste. Torn ID is the strongest identity.','Names can change; Torn IDs are stable.');
  }

  function nbfArticleUploads() {
    return '<h2 style="margin:0 0 8px;color:var(--nbf-txt);">Race Upload System</h2><p style="font-size:13px;line-height:1.6;color:var(--nbf-mut);">The upload system waits for a focused completed race log, extracts the leaderboard, fingerprints the payload, queues the upload, and verifies storage with the backend.</p>'+
      nbfDocFlow(['Race detected','Focus check','Payload built','First confirmation','Queue','POST /ingest-race','Verify','Complete'])+
      nbfDocBox('secure','Why focus matters','The script only scrapes race logs while the Torn tab is focused. This avoids background scraping behavior and keeps upload actions intentional.')+
      nbfDocTable([['Status','Meaning','Organizer action'],['Queued','Race payload is waiting locally.','Usually none.'],['Uploading','Payload is being sent to Cloudflare.','Wait.'],['Verifying','Backend accepted the race and storage is checked.','Wait.'],['Completed','Race is stored and verified.','No action.'],['Retrying','A network/backend problem happened.','Let retry or inspect status.'],['Duplicate','Race already exists.','Usually no action.']]);
  }

  function nbfArticleStewards() {
    return '<h2 style="margin:0 0 8px;color:var(--nbf-txt);">Steward System</h2><p style="font-size:13px;line-height:1.6;color:var(--nbf-mut);">Stewards are backend identities. The UI can display buttons, but the Cloudflare Worker decides whether a request is allowed.</p>'+
      nbfDocTable([['Role','Typical use','Permissions'],['Super Admin','League owner','Everything: stewards, tokens, competitions, uploads.'],['Admin','Competition administrator','Manage competitions and stewards where allowed.'],['Chief','Senior race steward','Manage competition setup and review workflows.'],['Event','Race steward','Upload valid race results.'],['Observer','Read-only/helper','View-only tools where supported.']])+
      nbfDocBox('secure','Token model','Personal steward tokens are shown once. The backend stores only a hash. Login creates a session token stored for the browser session only.')+
      nbfDocBox('warn','Do not share tokens','If a steward token is exposed, regenerate it immediately in the Steward Registry.');
  }

  function nbfArticleTemplates() {
    return '<h2 style="margin:0 0 8px;color:var(--nbf-txt);">Series Templates</h2><p style="font-size:13px;line-height:1.6;color:var(--nbf-mut);">A template is a rule blueprint. It defines registration, grouping, scheduling, scoring and advancement.</p>'+
      nbfDocFlow(['Competition','Template','Participants','Divisions / Groups','Events / Races','Standings'])+
      nbfDocTable([['Template','Best for','Core logic'],['JLT-style League','League/group championships','Registered racers are grouped by class/RS and scored by group-size descending points.'],['URT-style Qualifier','Time-trial qualifiers','Fastest valid times on selected tracks qualify drivers for a tournament/final phase.'],['Custom','Experimental competitions','Generic setup for future formats.']])+
      nbfDocBox('tip','Why templates matter','Hardcoding JLT or URT would make future formats difficult. A template-driven setup lets new competition formats become configuration instead of rewriting the upload pipeline.');
  }

  function nbfArticleJLT() {
    return '<h2 style="margin:0 0 8px;color:var(--nbf-txt);">JLT-style League Template</h2><p style="font-size:13px;line-height:1.6;color:var(--nbf-mut);">The JLT-style template is designed for league/group based championships. It supports registration, class and Racing Skill grouping, a qualification phase, championship week and group-size based points.</p>'+
      nbfDocBox('info','Template identity','JLT is treated as a league championship, not a fastest-time qualifier. Participants are sorted into leagues/groups, race in scheduled phases, and score against their registered group size.')+
      '<h3 style="color:var(--nbf-txt);margin-top:18px;">Organizer workflow</h3>'+nbfDocFlow(['Create JLT competition','Import roster','Generate leagues','Run QP races','Collect uploads','Score groups','Run Championship Week','Publish champion'])+
      '<h3 style="color:var(--nbf-txt);margin-top:18px;">Registration</h3><p style="font-size:12px;line-height:1.6;color:var(--nbf-mut);">Registration starts with a participant database. The importer accepts pasted CSV/TSV rows, Excel copy/paste and Google Sheets copy/paste. Recommended columns are torn_id, display_name, faction, racing_skill, racer_class and car_class.</p>'+
      nbfDocBox('tip','Roster imports','If an organizer already maintains a RaceDOC or spreadsheet, copy the relevant columns into Participant Import. Direct XLSX/Google Sheets sync can be added later.')+
      '<h3 style="color:var(--nbf-txt);margin-top:18px;">League assignment</h3><p style="font-size:12px;line-height:1.6;color:var(--nbf-mut);">The template stores grouping rules: group by racer class, sort by Racing Skill, and split oversized leagues into groups. The default max group size is 80 racers.</p>'+
      nbfDocTable([['Rule','Default','Purpose'],['Group by class','Enabled','Keeps racers in appropriate class pools.'],['Sort by Racing Skill','Enabled','Supports fairer league bands.'],['Max group size','80','Splits very large leagues into multiple groups.'],['Participant status','registered','Tracks active/withdrawn/replacement racers later.']])+
      '<h3 style="color:var(--nbf-txt);margin-top:18px;">Qualification Phase</h3><p style="font-size:12px;line-height:1.6;color:var(--nbf-mut);">Default configuration: seven qualification races at fifty laps. These values are template config and can become organizer-editable.</p>'+
      '<h3 style="color:var(--nbf-txt);margin-top:18px;">Championship Week</h3><p style="font-size:12px;line-height:1.6;color:var(--nbf-mut);">Default configuration: seven championship races at twenty laps. Verified uploads can later count automatically toward the correct week, group and division.</p>'+
      '<h3 style="color:var(--nbf-txt);margin-top:18px;">Points model</h3>'+nbfDocBox('info','Group-size descending points','If a group has 50 registered racers, 1st receives 50 points, 2nd receives 49, and so on. Points are based on registered group size, not only the number who show up.')+
      nbfDocTable([['Example group size','Finish','Points'],['50 registered','1st','50'],['50 registered','2nd','49'],['50 registered','10th','41'],['50 registered','Missed race','0']])+
      '<h3 style="color:var(--nbf-txt);margin-top:18px;">Current status</h3>'+nbfDocProgress('Participant Database',100)+nbfDocProgress('Race Uploads',100)+nbfDocProgress('Verification',100)+nbfDocProgress('Template Storage',100)+nbfDocProgress('League Generator',40)+nbfDocProgress('Schedule Generator',30)+nbfDocProgress('Automatic JLT Standings',30)+
      nbfDocBox('soon','Planned next steps','Automatic league generation, editable template config, race-to-event helpers, JLT-specific standings and tie-breaker configuration.');
  }

  function nbfArticleURT() {
    return '<h2 style="margin:0 0 8px;color:var(--nbf-txt);">URT-style Qualifier Template</h2><p style="font-size:13px;line-height:1.6;color:var(--nbf-mut);">The URT-style template is designed for qualification tournaments. Instead of league points, it focuses on fastest valid times on selected tracks and advancement into a main tournament or final phase.</p>'+
      nbfDocBox('info','Template identity','URT is treated as a qualifier format. The engine identifies participants, collects verified uploads, ranks times per track, and selects top qualifiers according to configured advancement rules.')+
      '<h3 style="color:var(--nbf-txt);margin-top:18px;">Organizer workflow</h3>'+nbfDocFlow(['Create URT competition','Import roster','Configure tracks','Collect qualifier uploads','Rank fastest times','Select finalists','Run tournament','Publish champion'])+
      '<h3 style="color:var(--nbf-txt);margin-top:18px;">Qualifier structure</h3><p style="font-size:12px;line-height:1.6;color:var(--nbf-mut);">The default URT-style configuration stores multiple qualifier tracks, default lap count, and fastest_per_track. A common setup is fastest 16 per track, but it remains configurable.</p>'+
      nbfDocTable([['Rule','Default','Purpose'],['Qualifier tracks','Organizer-defined','Each track has its own ranking.'],['Lap count','10','Short qualifiers reduce time burden and increase accessibility.'],['Fastest per track','16','Top N advance from each track.'],['Best time per player','Enabled','A player is ranked by best valid attempt per track.']])+
      '<h3 style="color:var(--nbf-txt);margin-top:18px;">Fastest-time ranking</h3>'+nbfDocBox('tip','Different from JLT','URT does not need group-size descending points for qualifiers. The core result is time: fastest valid time per track wins the ranking slot.')+
      nbfDocFlow(['Track selected','Race uploaded','Time parsed','Best time stored','Ranking updated','Top N qualify'])+
      '<h3 style="color:var(--nbf-txt);margin-top:18px;">Current status</h3>'+nbfDocProgress('Participant Database',100)+nbfDocProgress('Race Uploads',100)+nbfDocProgress('Verification',100)+nbfDocProgress('Template Storage',100)+nbfDocProgress('Qualifier Track Config',35)+nbfDocProgress('Fastest-Time Ranking',25)+nbfDocProgress('Finalist Generation',15)+nbfDocProgress('Bracket Tools',10)+
      nbfDocBox('soon','Planned next steps','Editable track configuration, fastest-time standings, top-N finalist generation and bracket/final phase tools.');
  }

  function nbfArticleImport() {
    return '<h2 style="margin:0 0 8px;color:var(--nbf-txt);">Participant Import</h2><p style="font-size:13px;line-height:1.6;color:var(--nbf-mut);">Participant import bridges existing organizer spreadsheets and the backend participant database.</p>'+
      nbfDocBox('tip','Supported today','Paste CSV, TSV, Excel copy/paste or Google Sheets copy/paste. Direct XLSX upload and Google Sheets API sync are future enhancements.')+
      '<pre style="background:var(--nbf-alt);border:1px solid var(--nbf-bld);border-radius:10px;padding:12px;font-size:11px;overflow:auto;color:var(--nbf-mut);">torn_id,display_name,faction,racing_skill,racer_class,car_class\n1496324,cowboyup,Nuclear Family,92.4,A,A\n1234567,Example Racer,Other Faction,41.8,B,B</pre>'+
      nbfDocTable([['Column','Required','Notes'],['torn_id','Recommended','Best stable identifier.'],['display_name','Recommended','Used in UI and fallback matching.'],['faction','Optional','Useful for faction/team stats.'],['racing_skill','Optional','Needed for JLT-style RS grouping.'],['racer_class','Optional','Needed for class-based grouping.'],['car_class','Optional','Useful for restrictions or reporting.'],['status','Optional','Defaults to registered.'],['notes','Optional','Organizer notes.']])+
      nbfDocBox('warn','Data quality matters','If Torn IDs are missing, matching falls back to names. That works for testing but is weaker because names can change.');
  }

  function nbfArticleSecurity() {
    return '<h2 style="margin:0 0 8px;color:var(--nbf-txt);">Security and Audit Model</h2><p style="font-size:13px;line-height:1.6;color:var(--nbf-mut);">The engine separates local UI state from backend authority. The browser can display buttons, but the Worker decides whether a request is allowed.</p>'+
      nbfDocBox('secure','No Torn passwords','The engine never asks for a Torn password. It uses Torn API keys for local profile features and personal steward tokens for league authority.')+
      nbfDocTable([['Layer','Protection'],['Torn API key','Stored in userscript storage; used for local features.'],['Steward token','Shown once; backend stores only a hash.'],['Session token','Created after login; stored only for browser session.'],['Race uploads','Require authorized steward/session and are duplicate protected.'],['Audit log','Backend records important actions like login, imports and race ingestion.']])+
      nbfDocBox('warn','Admin token is emergency mode','Cloudflare ADMIN_TOKEN should be treated as bootstrap/recovery. Normal operations should use personal steward login.');
  }

  
  function roadmapRow(module, status, progress, next) {
    return '<tr>' +
      '<td style="padding:7px 8px; border:1px solid var(--nbf-bld); color:var(--nbf-txt); font-weight:700;">' + escapeHTML(module) + '</td>' +
      '<td style="padding:7px 8px; border:1px solid var(--nbf-bld); text-align:center;">' + escapeHTML(status) + '</td>' +
      '<td style="padding:7px 8px; border:1px solid var(--nbf-bld); text-align:center; color:var(--nbf-txt); font-weight:700;">' + escapeHTML(progress) + '</td>' +
      '<td style="padding:7px 8px; border:1px solid var(--nbf-bld); color:var(--nbf-mut);">' + escapeHTML(next) + '</td>' +
      '</tr>';
  }

  function priorityTable(items) {
    return '<table style="width:100%; border-collapse:collapse; font-size:12px;">' +
      items.map(function(item) {
        return '<tr>' +
          '<td style="width:42px; padding:6px 8px; border:1px solid var(--nbf-bld); text-align:center; color:#f59e0b; font-weight:800;">TODO</td>' +
          '<td style="padding:6px 8px; border:1px solid var(--nbf-bld); color:var(--nbf-txt);">' + escapeHTML(item) + '</td>' +
          '</tr>';
      }).join('') +
      '</table>';
  }

function nbfArticleRoadmap() {
    return '' +
      '<h2 style="margin:0 0 10px;color:var(--nbf-txt);">Roadmap</h2>' +
      '<p style="margin:0 0 12px;font-size:12px;color:var(--nbf-mut);">Data-focused project status. No filler.</p>' +

      '<table style="width:100%; border-collapse:collapse; font-size:12px; margin-bottom:14px;">' +
      '  <thead><tr style="background:var(--nbf-alt2); color:var(--nbf-txt);">' +
      '    <th style="text-align:left; padding:8px; border:1px solid var(--nbf-bld);">Module</th>' +
      '    <th style="text-align:center; padding:8px; border:1px solid var(--nbf-bld);">Status</th>' +
      '    <th style="text-align:center; padding:8px; border:1px solid var(--nbf-bld);">Progress</th>' +
      '    <th style="text-align:left; padding:8px; border:1px solid var(--nbf-bld);">Next</th>' +
      '  </tr></thead>' +
      '  <tbody>' +
      roadmapRow('Leaderboard', '✅', '100%', '—') +
      roadmapRow('Upload Queue', '✅', '100%', '—') +
      roadmapRow('League Setup', '✅', '100%', 'Standings selector verification') +
      roadmapRow('Standings', '🟡', '80%', 'Backend filter support / live test') +
      roadmapRow('Database Tools', '🟡', '90%', 'Deploy Worker v1.0.13 + test reset') +
      roadmapRow('Archive', '🟡', '50%', 'Verify /admin/archive after Worker deploy') +
      roadmapRow('Backend', '🟡', '90%', 'Deploy v1.0.13 admin maintenance') +
      roadmapRow('Help Central', '✅', '100%', 'Keep data focused') +
      roadmapRow('Security', '🟢', '95%', 'Final audit') +
      roadmapRow('Release Candidate', '🔴', '70%', 'Finish P0 backend verification') +
      '  </tbody>' +
      '</table>' +

      '<h3 style="margin:12px 0 8px;color:var(--nbf-txt);">P0 — Next</h3>' +
      priorityTable(['Deploy Worker v1.0.13 admin maintenance backend', 'Verify /admin/dev-reset, /admin/archive, /admin/health, /admin/config-check', 'Test factory reset on test data only']) +

      '<h3 style="margin:12px 0 8px;color:var(--nbf-txt);">P1 — After P0</h3>' +
      priorityTable(['Standings by Series live backend verification', 'Archive workflow UI activation', 'End-to-end release test']) +

      '<h3 style="margin:12px 0 8px;color:var(--nbf-txt);">P2 — Release Prep</h3>' +
      priorityTable(['GreasyFork screenshots and description', 'Backend deployment checklist', 'Admin/steward quick-start docs']) +

      '<div style="margin-top:12px; padding:10px; border:1px solid var(--nbf-bld); border-radius:8px; background:var(--nbf-alt2); font-size:12px; color:var(--nbf-mut);">' +
      '<strong style="color:var(--nbf-txt);">Overall:</strong> 82% · Blocker: Worker v1.0.13 deployment and live backend verification.' +
      '</div>';
  }

  function renderHelpCentralDocs() {
    var docs = [
      ['welcome','Welcome',nbfArticleWelcome],
      ['getting','Getting Started',nbfArticleGettingStarted],
      ['uploads','Race Upload System',nbfArticleUploads],
      ['stewards','Steward System',nbfArticleStewards],
      ['templates','Series Templates',nbfArticleTemplates],
      ['jlt','JLT Setup',nbfArticleJLT],
      ['urt','URT Setup',nbfArticleURT],
      ['import','Participant Import',nbfArticleImport],
      ['security','Security',nbfArticleSecurity],
      ['roadmap','Roadmap',nbfArticleRoadmap]
    ];
    var active = sessionStorage.getItem('nbf_help_doc_active') || 'welcome';
    var selected = docs.find(function(d){ return d[0] === active; }) || docs[0];
    var nav = docs.map(function(d){
      var isActive = d[0] === selected[0];
      return '<button class="nbf-help-doc-nav" data-doc="'+escapeHTML(d[0])+'" title="Open '+escapeHTML(d[1])+' help" style="width:100%;text-align:left;padding:8px 10px;margin-bottom:5px;border:1px solid '+(isActive?'#6366f1':'var(--nbf-bld)')+';background:'+(isActive?'#eef2ff':'var(--nbf-main)')+';color:'+(isActive?'#3730a3':'var(--nbf-txt)')+';border-radius:8px;font-size:12px;font-weight:'+(isActive?'800':'600')+';cursor:pointer;">'+escapeHTML(d[1])+'</button>';
    }).join('');
    return '<div style="padding:20px;max-width:1180px;margin:0 auto;background:var(--nbf-main);font-family:sans-serif;"><div style="display:flex;justify-content:space-between;align-items:flex-start;gap:14px;border-bottom:1px solid var(--nbf-bld);padding-bottom:12px;margin-bottom:14px;"><div><h1 style="margin:0;font-size:18px;color:var(--nbf-txt);">Help Central</h1><p style="margin:5px 0 0;font-size:12px;color:var(--nbf-mut);">Built-in documentation for organizers, stewards, JLT-style leagues, URT-style qualifiers and future custom formats.</p></div><div title="Documentation version included in this userscript" style="font-size:11px;color:var(--nbf-mut);text-align:right;cursor:help;">Docs v1.0<br>Script v'+escapeHTML(ENGINE_VERSION)+'<br>Backend v1.0.12+</div></div><div style="display:grid;grid-template-columns:220px minmax(0,1fr);gap:16px;align-items:start;"><div style="position:sticky;top:8px;">'+nav+'</div><article style="border:1px solid var(--nbf-bld);border-radius:12px;padding:18px;background:var(--nbf-alt2);min-height:520px;">'+selected[2]()+'</article></div></div>';
  }

  function bindHelpCentralDocs() {
    var buttons = document.querySelectorAll('.nbf-help-doc-nav');
    Array.prototype.forEach.call(buttons, function(btn) {
      btn.addEventListener('click', function() {
        sessionStorage.setItem('nbf_help_doc_active', this.getAttribute('data-doc') || 'welcome');
        var target = document.getElementById('nbf-layout-body');
        if (target) {
          target.innerHTML = renderHelpCentralDocs();
          bindHelpCentralDocs();
        }
      });
    });
  }

function renderHelpPanelContent() {
    var targetContainer = document.getElementById('nbf-layout-body');
    if (!targetContainer) return;
    targetContainer.innerHTML = renderHelpCentralDocs();
    bindHelpCentralDocs();
  }

  // ============================================================
  // LEAGUE SETUP PANEL
  // ============================================================


  /**********************************************************************
   * BOOK 15 — ENTRY POINT
   *
   * Purpose:
   *     Chooses dashboard mode or steward scraper mode based on the current Torn Racing URL.
   *
   * Contains:
   *     - URL context detection
   *     - DOMContentLoaded handling
   *
   * Dependencies:
   *     - Dashboard Shell
   *     - Race Log Scraper
   **********************************************************************/



  /**********************************************************************
   * BOOK 16 — SPA NAVIGATION & PAGE LIFECYCLE MANAGER
   *
   * Torn Racing submenus can swap DOM content without changing the visible
   * URL and without reloading userscripts. This manager keeps Nuclear Family
   * mounted across those internal page transitions.
   **********************************************************************/

  var NBF_LIFECYCLE = window.NBF_LIFECYCLE || {
    started: false,
    observer: null,
    timer: null,
    lastSignature: '',
    listeners: {}
  };
  window.NBF_LIFECYCLE = NBF_LIFECYCLE;

  

  

  function nbfIsRacingPageNow() {
    try {
      var ctx = getRacingURLContext();
      if (ctx && ctx.isRacing) return true;
    } catch (err) {}

    try {
      return /sid=racing/i.test(location.search || location.href || '');
    } catch (err2) {
      return false;
    }
  }

  function nbfGetPageSignature() {
    var ctx = {};
    try { ctx = getRacingURLContext() || {}; } catch (err) {}

    var visibleTitle = '';
    try {
      var titleNode = document.querySelector('h1,h2,h3,h4,[class*="title" i],[class*="heading" i]');
      visibleTitle = titleNode ? String(titleNode.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 140) : '';
    } catch (err2) {}

    return [
      location.pathname,
      location.search,
      location.hash,
      ctx.tab || '',
      ctx.raceID || '',
      visibleTitle
    ].join('|');
  }

  function nbfEnsureRacingLauncher() {
    if (!nbfIsRacingPageNow()) return;

    try {
      var hasLauncher =
        document.getElementById('nbf-action-trigger-root') ||
        document.getElementById('nbf-action-trigger-fallback') ||
        document.getElementById('nbf-action-trigger-button');

      if (!hasLauncher) {
        mountFloatingInterface();
      } else if (typeof window.NBF_UPDATE_LAUNCHER_STATUS === 'function') {
        window.NBF_UPDATE_LAUNCHER_STATUS();
      }
    } catch (err) {
      console.error('[NB Racing] Launcher lifecycle refresh failed:', err);
    }
  }

  function nbfLifecycleRefresh(reason) {
    if (!nbfIsRacingPageNow()) return;

    var signature = nbfGetPageSignature();
    var changed = signature !== NBF_LIFECYCLE.lastSignature;
    NBF_LIFECYCLE.lastSignature = signature;

    nbfEnsureRacingLauncher();

    var context = {};
    try { context = getRacingURLContext() || {}; } catch (err) {}

    if (context && context.tab === 'log' && context.raceID && typeof checkAndScrapeRace === 'function') {
      if (!document.hidden && document.hasFocus()) {
        try {
          var raceId = String(context.raceID || '');
          if (raceId && !SCRAPER_SESSION_RACES[raceId]) {
            SCRAPER_SESSION_RACES[raceId] = true;
            checkAndScrapeRace();
          }
        } catch (err2) {
          console.error('[NB Racing] Lifecycle race scraper check failed:', err2);
        }
      }
    }
  }

  function nbfScheduleLifecycleRefresh(reason) {
    window.clearTimeout(NBF_LIFECYCLE.timer);
    NBF_LIFECYCLE.timer = window.setTimeout(function() {
      nbfLifecycleRefresh(reason || 'scheduled');
    }, 140);
  }

  function nbfStartLifecycleManager() {
    if (NBF_LIFECYCLE.started) {
      nbfScheduleLifecycleRefresh('already-started');
      return;
    }

    NBF_LIFECYCLE.started = true;

    if (!history.__nbfLifecyclePatched) {
      var originalPushState = history.pushState;
      var originalReplaceState = history.replaceState;

      history.pushState = function() {
        var result = originalPushState.apply(this, arguments);
        nbfScheduleLifecycleRefresh('pushState');
        return result;
      };

      history.replaceState = function() {
        var result = originalReplaceState.apply(this, arguments);
        nbfScheduleLifecycleRefresh('replaceState');
        return result;
      };

      history.__nbfLifecyclePatched = true;
    }

    window.addEventListener('popstate', function() { nbfScheduleLifecycleRefresh('popstate'); });
    window.addEventListener('hashchange', function() { nbfScheduleLifecycleRefresh('hashchange'); });
    window.addEventListener('focus', function() { nbfScheduleLifecycleRefresh('focus'); });
    document.addEventListener('visibilitychange', function() {
      if (!document.hidden) nbfScheduleLifecycleRefresh('visibilitychange');
    });

    if (NBF_LIFECYCLE.observer) {
      try { NBF_LIFECYCLE.observer.disconnect(); } catch (err) {}
    }

    NBF_LIFECYCLE.observer = new MutationObserver(function(mutations) {
      if (!nbfIsRacingPageNow()) return;

      var hasLauncher = document.getElementById('nbf-action-trigger-button');
      var relevant = !hasLauncher;

      for (var i = 0; i < mutations.length && !relevant; i++) {
        var mutation = mutations[i];
        if (!mutation.addedNodes || !mutation.addedNodes.length) continue;

        for (var j = 0; j < mutation.addedNodes.length; j++) {
          var node = mutation.addedNodes[j];
          if (!node || node.nodeType !== 1) continue;
          if (node.id === 'nbf-action-trigger-root' || node.id === 'nbf-action-trigger-fallback' || node.id === 'nbf-backdrop-mask') continue;

          var txt = String(node.textContent || '').toLowerCase();
          if (
            txt.indexOf('race') !== -1 ||
            txt.indexOf('racing') !== -1 ||
            txt.indexOf('official events') !== -1 ||
            txt.indexOf('custom events') !== -1 ||
            txt.indexOf('your cars') !== -1 ||
            txt.indexOf('parts') !== -1 ||
            txt.indexOf('statistics') !== -1
          ) {
            relevant = true;
            break;
          }

          if (node.querySelector && node.querySelector('h1,h2,h3,h4,[class*="title" i],[class*="heading" i],[class*="racing" i]')) {
            relevant = true;
            break;
          }
        }
      }

      if (relevant) nbfScheduleLifecycleRefresh('mutation');
    });

    if (document.body || document.documentElement) NBF_LIFECYCLE.observer.observe(document.body || document.documentElement, {
      childList: true,
      subtree: true
    });

    window.setInterval(function() {
      if (nbfIsRacingPageNow() && !document.getElementById('nbf-action-trigger-button')) {
        nbfScheduleLifecycleRefresh('safety-pulse');
      }
    }, 1500);

    nbfScheduleLifecycleRefresh('start');
  }


  // ============================================================
  // ENTRY POINT — URL CONTEXT DETECTION
  // Two modes:
  //   1. sid=racing (no tab=log) → mount the dashboard float button
  //   2. sid=racing&tab=log&raceID=X → fire the Steward scraper
  // ============================================================

  var racingContext = getRacingURLContext();
  if (racingContext.isRacing) {
    var isLogPage = racingContext.tab === 'log' && racingContext.raceID;

    function bootDashboardButton() {
      // Always show Nuclear Hyper-Drive on racing pages, including race logs.
      mountFloatingInterface();
    }

    function bootRaceScraperIfNeeded() {
      if (!isLogPage) return;

      var currentContext = getRacingURLContext();
      var currentRaceId = currentContext && currentContext.raceID ? String(currentContext.raceID) : '';

      if (!currentRaceId) return;

      if (SCRAPER_SESSION_RACES[currentRaceId]) {
        console.log('[NB Racing] Scraper boot skipped for race #' + currentRaceId + ': already processed in this page session.');
        return;
      }

      // Compliance: if the page loads in the background, it waits until the Torn window is focused.
      if (!document.hidden && document.hasFocus()) {
        SCRAPER_SESSION_RACES[currentRaceId] = true;
        checkAndScrapeRace();
      } else {
        console.log('[NB Racing] Race log detected, waiting for focused Torn window before scraping.');
      }
    }

    function bootNuclearFamily() {
      bootDashboardButton();
      bootRaceScraperIfNeeded();
      nbfStartLifecycleManager();
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', bootNuclearFamily);
    } else {
      bootNuclearFamily();
    }

    if (isLogPage) {
      window.addEventListener('focus', function() {
        bootRaceScraperIfNeeded();
        nbfScheduleLifecycleRefresh('race-log-focus');
      });
      document.addEventListener('visibilitychange', function() {
        bootRaceScraperIfNeeded();
        if (!document.hidden) nbfScheduleLifecycleRefresh('race-log-visibility');
      });
    }
  }

})(window, document);
