(function () {
  'use strict';

  var STORAGE_KEY = 'szoping_app_v2';
  var LEGACY_STORAGE_KEY = 'lista_zakupow_pro_v1';
  var GH_CONFIG_KEY = 'szoping_github_cfg_v1';
  var GH_SYNC_FILE = 'szoping-sync.json';
  var TOMBSTONE_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 dni

  /* ==================== KATALOG SKLEPÓW (100% OFFLINE SVG) ==================== */
  var STORES_CATALOG = [
    {
      key: 'biedronka',
      name: 'Biedronka',
      accent: '#facc15',
      svg: '<svg viewBox="0 0 64 64" width="100%" height="100%"><rect width="64" height="64" rx="14" fill="#FFD100"/><circle cx="32" cy="36" r="17" fill="#E30613"/><path d="M22 22 C24 14 40 14 42 22 Z" fill="#18181B"/><line x1="32" y1="22" x2="32" y2="53" stroke="#18181B" stroke-width="2.6"/><circle cx="24" cy="33" r="3.2" fill="#18181B"/><circle cx="40" cy="33" r="3.2" fill="#18181B"/><circle cx="25" cy="43" r="2.8" fill="#18181B"/><circle cx="39" cy="43" r="2.8" fill="#18181B"/></svg>'
    },
    {
      key: 'lidl',
      name: 'Lidl',
      accent: '#3b82f6',
      svg: '<svg viewBox="0 0 64 64" width="100%" height="100%"><rect width="64" height="64" rx="14" fill="#0050AA"/><circle cx="32" cy="32" r="23" fill="#FFF000" stroke="#E60A14" stroke-width="3.5"/><text x="32" y="40" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="21" fill="#0050AA">LIDL</text></svg>'
    },
    {
      key: 'kaufland',
      name: 'Kaufland',
      accent: '#ef4444',
      svg: '<svg viewBox="0 0 64 64" width="100%" height="100%"><rect width="64" height="64" rx="14" fill="#E10915"/><rect x="14" y="14" width="16" height="16" rx="2" fill="#FFFFFF"/><rect x="14" y="34" width="16" height="16" rx="2" fill="#FFFFFF"/><polygon points="34,14 50,14 34,30" fill="#FFFFFF"/><polygon points="34,34 50,50 34,50" fill="#FFFFFF"/></svg>'
    },
    {
      key: 'action',
      name: 'Action',
      accent: '#0ea5e9',
      svg: '<svg viewBox="0 0 64 64" width="100%" height="100%"><rect width="64" height="64" rx="14" fill="#003DA5"/><rect x="0" y="48" width="64" height="16" fill="#00A9E0"/><text x="32" y="37" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="17" letter-spacing="0.5" fill="#FFFFFF">ACTION</text></svg>'
    },
    {
      key: 'dino',
      name: 'Dino',
      accent: '#dc2626',
      svg: '<svg viewBox="0 0 64 64" width="100%" height="100%"><rect width="64" height="64" rx="14" fill="#D91E2A"/><rect x="8" y="47" width="48" height="7" rx="3.5" fill="#16A34A"/><text x="32" y="38" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="21" fill="#FFFFFF">dino</text></svg>'
    },
    {
      key: 'rossmann',
      name: 'Rossmann',
      accent: '#e11d48',
      svg: '<svg viewBox="0 0 64 64" width="100%" height="100%"><rect width="64" height="64" rx="14" fill="#C8102E"/><circle cx="32" cy="32" r="21" fill="none" stroke="#FFFFFF" stroke-width="3"/><text x="32" y="42" text-anchor="middle" font-family="Georgia,serif" font-weight="900" font-size="30" fill="#FFFFFF">R</text></svg>'
    },
    {
      key: 'zabka',
      name: 'Żabka',
      accent: '#22c55e',
      svg: '<svg viewBox="0 0 64 64" width="100%" height="100%"><rect width="64" height="64" rx="14" fill="#008C3B"/><circle cx="23" cy="24" r="5" fill="#FFFFFF"/><circle cx="41" cy="24" r="5" fill="#FFFFFF"/><circle cx="23" cy="24" r="2.2" fill="#004B20"/><circle cx="41" cy="24" r="2.2" fill="#004B20"/><path d="M18 37 Q32 51 46 37" fill="none" stroke="#FFEB00" stroke-width="5" stroke-linecap="round"/></svg>'
    },
    {
      key: 'netto',
      name: 'Netto',
      accent: '#facc15',
      svg: '<svg viewBox="0 0 64 64" width="100%" height="100%"><rect width="64" height="64" rx="14" fill="#FFE600"/><text x="32" y="40" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="18" fill="#111827">NETTO</text><rect x="12" y="46" width="40" height="4" rx="2" fill="#111827"/></svg>'
    },
    {
      key: 'pepco',
      name: 'Pepco',
      accent: '#2563eb',
      svg: '<svg viewBox="0 0 64 64" width="100%" height="100%"><rect width="64" height="64" rx="14" fill="#004B93"/><circle cx="49" cy="17" r="6" fill="#E30613"/><text x="30" y="41" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="17" fill="#FFFFFF">PEPCO</text></svg>'
    },
    {
      key: 'auchan',
      name: 'Auchan',
      accent: '#ef4444',
      svg: '<svg viewBox="0 0 64 64" width="100%" height="100%"><rect width="64" height="64" rx="14" fill="#FFFFFF"/><path d="M12 44 C18 20 34 14 52 24 C42 28 38 38 42 48 C30 44 22 48 12 44 Z" fill="#E11D48"/><circle cx="38" cy="26" r="3" fill="#FFFFFF"/><rect x="12" y="51" width="40" height="5" rx="2.5" fill="#16A34A"/></svg>'
    },
    {
      key: 'carrefour',
      name: 'Carrefour',
      accent: '#2563eb',
      svg: '<svg viewBox="0 0 64 64" width="100%" height="100%"><rect width="64" height="64" rx="14" fill="#FFFFFF"/><polygon points="32,12 10,32 32,52 32,39 23,32 32,25" fill="#E11D48"/><polygon points="32,12 54,32 32,52 32,39 41,32 32,25" fill="#004E9E"/></svg>'
    },
    {
      key: 'castorama',
      name: 'Castorama',
      accent: '#0284c7',
      svg: '<svg viewBox="0 0 64 64" width="100%" height="100%"><rect width="64" height="64" rx="14" fill="#0055A4"/><rect x="8" y="44" width="48" height="10" rx="3" fill="#FFD100"/><text x="32" y="36" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="25" fill="#FFFFFF">C</text></svg>'
    },
    {
      key: 'leroy',
      name: 'Leroy Merlin',
      accent: '#16a34a',
      svg: '<svg viewBox="0 0 64 64" width="100%" height="100%"><rect width="64" height="64" rx="14" fill="#FFFFFF"/><polygon points="32,10 56,50 8,50" fill="#67B32E"/><text x="32" y="44" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="16" fill="#FFFFFF">LM</text></svg>'
    },
    {
      key: 'brico',
      name: 'Bricomarché',
      accent: '#dc2626',
      svg: '<svg viewBox="0 0 64 64" width="100%" height="100%"><rect width="64" height="64" rx="14" fill="#C8102E"/><polygon points="32,12 52,28 46,28 46,50 18,50 18,28 12,28" fill="#FFFFFF"/><text x="32" y="44" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="18" fill="#C8102E">B</text></svg>'
    },
    {
      key: 'mediaexpert',
      name: 'Media Expert',
      accent: '#eab308',
      svg: '<svg viewBox="0 0 64 64" width="100%" height="100%"><rect width="64" height="64" rx="14" fill="#FFD100"/><polygon points="36,10 18,35 31,35 27,54 46,29 33,29" fill="#111827"/></svg>'
    },
    {
      key: 'empik',
      name: 'Empik',
      accent: '#f97316',
      svg: '<svg viewBox="0 0 64 64" width="100%" height="100%"><rect width="64" height="64" rx="14" fill="#111827"/><text x="32" y="41" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="18" fill="#FFFFFF">empik</text><circle cx="52" cy="18" r="4.5" fill="#F97316"/></svg>'
    },
    {
      key: 'apteka',
      name: 'Apteka',
      accent: '#10b981',
      svg: '<svg viewBox="0 0 64 64" width="100%" height="100%"><rect width="64" height="64" rx="14" fill="#059669"/><rect x="26" y="14" width="12" height="36" rx="3" fill="#FFFFFF"/><rect x="14" y="26" width="36" height="12" rx="3" fill="#FFFFFF"/></svg>'
    },
    {
      key: 'piekarnia',
      name: 'Piekarnia',
      accent: '#d97706',
      svg: '<svg viewBox="0 0 64 64" width="100%" height="100%"><rect width="64" height="64" rx="14" fill="#B45309"/><ellipse cx="32" cy="36" rx="20" ry="13" fill="#FDE68A"/><path d="M22 27 L27 36 M32 25 L35 36 M41 27 L43 36" stroke="#B45309" stroke-width="3" stroke-linecap="round"/></svg>'
    },
    {
      key: 'miesny',
      name: 'Mięsny',
      accent: '#b91c1c',
      svg: '<svg viewBox="0 0 64 64" width="100%" height="100%"><rect width="64" height="64" rx="14" fill="#991B1B"/><ellipse cx="32" cy="34" rx="19" ry="14" fill="#FCA5A5"/><ellipse cx="32" cy="34" rx="14" ry="9.5" fill="#DC2626"/><circle cx="25" cy="34" r="4" fill="#FFFFFF"/></svg>'
    },
    {
      key: 'custom',
      name: 'Inny sklep',
      accent: '#64748b',
      svg: '<svg viewBox="0 0 64 64" width="100%" height="100%"><rect width="64" height="64" rx="14" fill="#334155"/><path d="M16 26 L20 16 H44 L48 26 Z" fill="#94A3B8"/><rect x="18" y="26" width="28" height="22" rx="2" fill="#E2E8F0"/><rect x="27" y="34" width="10" height="14" fill="#334155"/></svg>'
    }
  ];

  /* ==================== STAN APLIKACJI ==================== */
  var state = {
    folders: [],
    deleted: {
      folders: {},
      stores: {},
      items: {}
    },
    settings: {
      theme: 'dark',
      sortCheckedToBottom: true
    }
  };

  var ghConfig = {
    owner: '',
    repo: '',
    token: '',
    userLabel: '',
    autoSync: true,
    lastSyncAt: 0
  };

  var currentFolderId = null;
  var currentStoreId = null;
  var shareTargetFolderId = null;
  var pendingImportedFolder = null;
  var confirmCallback = null;
  var wakeLockSentinel = null;
  var toastTimer = null;
  var isSyncing = false;
  var hasUnsyncedChanges = false;
  var lastSyncError = '';

  /* ==================== ELEMENTY DOM ==================== */
  var elViewFolders = document.getElementById('view-folders');
  var elViewDetail = document.getElementById('view-detail');
  var elFoldersList = document.getElementById('folders-list-container');
  var elFoldersSummary = document.getElementById('folders-summary');
  var elDetailName = document.getElementById('detail-folder-name');
  var elDetailMeta = document.getElementById('detail-folder-meta');
  var elStoreTabs = document.getElementById('store-tabs');
  var elStoreProgressWrap = document.getElementById('store-progress-wrap');
  var elActiveStoreLabel = document.getElementById('active-store-label');
  var elActiveStoreCounter = document.getElementById('active-store-counter');
  var elActiveStoreProgressFill = document.getElementById('active-store-progress-fill');
  var elItemsList = document.getElementById('items-list-container');
  var elAddItemForm = document.getElementById('add-item-form');
  var elInputItemName = document.getElementById('input-item-name');
  var elToast = document.getElementById('toast');
  var elSyncDot = document.getElementById('sync-status-dot');
  var elSyncBanner = document.getElementById('sync-banner');
  var elSyncBannerDot = document.getElementById('sync-banner-dot');
  var elSyncBannerText = document.getElementById('sync-banner-text');
  var elBtnQuickSync = document.getElementById('btn-quick-sync');
  var elBtnDetailSync = document.getElementById('btn-detail-sync');

  /* ==================== POMOCNICZE ==================== */
  function uid(prefix) {
    return prefix + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getTodayISO() {
    var d = new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function formatDatePL(iso) {
    if (!iso) return '';
    var parts = iso.split('-');
    if (parts.length !== 3) return iso;
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    var days = ['Niedziela', 'Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota'];
    return days[d.getDay()] + ', ' + parts[2] + '.' + parts[1] + '.' + parts[0];
  }

  function formatTimeShort(ts) {
    if (!ts) return '';
    var d = new Date(ts);
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  function getCatalogStore(key) {
    for (var i = 0; i < STORES_CATALOG.length; i++) {
      if (STORES_CATALOG[i].key === key) return STORES_CATALOG[i];
    }
    return STORES_CATALOG[STORES_CATALOG.length - 1];
  }

  function vibrate(ms) {
    try {
      if (navigator.vibrate) navigator.vibrate(ms || 15);
    } catch (e) {}
  }

  function showToast(msg) {
    elToast.textContent = msg;
    elToast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      elToast.classList.remove('show');
    }, 2600);
  }

  /* ==================== BEZPIECZNE UTF-8 BASE64 ==================== */
  function utf8ToBase64(str) {
    if (typeof TextEncoder !== 'undefined') {
      var bytes = new TextEncoder().encode(str);
      var bin = '';
      for (var i = 0; i < bytes.length; i++) {
        bin += String.fromCharCode(bytes[i]);
      }
      return btoa(bin);
    }
    return btoa(unescape(encodeURIComponent(str)));
  }

  function base64ToUtf8(b64) {
    var clean = String(b64).replace(/\s+/g, '');
    var bin = atob(clean);
    if (typeof TextDecoder !== 'undefined') {
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) {
        bytes[i] = bin.charCodeAt(i);
      }
      return new TextDecoder().decode(bytes);
    }
    return decodeURIComponent(escape(bin));
  }

  /* ==================== SCHOWEK (NIEZAWODNY W WEBVIEW) ==================== */
  function copyTextToClipboard(text, successMsg) {
    function fallbackCopy() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      var ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (e) {}
      document.body.removeChild(ta);
      showToast(ok ? (successMsg || 'Skopiowano do schowka') : 'Zaznacz i skopiuj tekst ręcznie');
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast(successMsg || 'Skopiowano do schowka');
      }).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }
  }

  /* ==================== NORMALIZACJA DANYCH I ZAPIS ==================== */
  function normalizeFolder(f) {
    var now = Date.now();
    var folder = {
      id: f.id || uid('f'),
      name: f.name || 'Lista zakupów',
      date: f.date || '',
      createdAt: f.createdAt || now,
      updatedAt: f.updatedAt || f.createdAt || now,
      metaUpdatedAt: f.metaUpdatedAt || f.updatedAt || now,
      updatedBy: f.updatedBy || '',
      stores: []
    };
    if (Array.isArray(f.stores)) {
      for (var i = 0; i < f.stores.length; i++) {
        var st = f.stores[i];
        var normSt = {
          id: st.id || uid('s'),
          storeKey: st.storeKey || 'custom',
          name: st.name || 'Sklep',
          updatedAt: st.updatedAt || folder.updatedAt,
          items: []
        };
        if (Array.isArray(st.items)) {
          for (var j = 0; j < st.items.length; j++) {
            var it = st.items[j];
            normSt.items.push({
              id: it.id || uid('i'),
              name: it.name || '',
              checked: !!it.checked,
              updatedAt: it.updatedAt || normSt.updatedAt
            });
          }
        }
        folder.stores.push(normSt);
      }
    }
    return folder;
  }

  function pruneTombstones() {
    var cutoff = Date.now() - TOMBSTONE_TTL_MS;
    var buckets = ['folders', 'stores', 'items'];
    for (var b = 0; b < buckets.length; b++) {
      var map = state.deleted[buckets[b]];
      if (!map) continue;
      var keys = Object.keys(map);
      for (var k = 0; k < keys.length; k++) {
        if (map[keys[k]] < cutoff) delete map[keys[k]];
      }
    }
  }

  function saveState(markDirty) {
    try {
      pruneTombstones();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      if (markDirty !== false && isGithubConfigured()) {
        hasUnsyncedChanges = true;
        updateSyncUI();
      }
    } catch (e) {
      showToast('Błąd zapisu w pamięci urządzenia');
    }
  }

  function saveGithubConfig() {
    try {
      localStorage.setItem(GH_CONFIG_KEY, JSON.stringify(ghConfig));
    } catch (e) {}
    updateSyncUI();
  }

  function loadGithubConfig() {
    try {
      var raw = localStorage.getItem(GH_CONFIG_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed) {
          ghConfig.owner = parsed.owner || '';
          ghConfig.repo = parsed.repo || '';
          ghConfig.token = parsed.token || '';
          ghConfig.userLabel = parsed.userLabel || '';
          ghConfig.autoSync = parsed.autoSync !== false;
          ghConfig.lastSyncAt = parsed.lastSyncAt || 0;
        }
      }
    } catch (e) {}
  }

  function isGithubConfigured() {
    return !!(ghConfig.owner && ghConfig.repo && ghConfig.token);
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.folders)) {
          state.folders = parsed.folders.map(normalizeFolder);
          if (parsed.deleted) {
            state.deleted.folders = parsed.deleted.folders || {};
            state.deleted.stores = parsed.deleted.stores || {};
            state.deleted.items = parsed.deleted.items || {};
          }
          if (parsed.settings) {
            state.settings.theme = parsed.settings.theme || 'dark';
            state.settings.sortCheckedToBottom = parsed.settings.sortCheckedToBottom !== false;
          }
          return;
        }
      }
    } catch (e) {}

    var now = Date.now();
    state.folders = [
      normalizeFolder({
        id: uid('f'),
        name: 'Przykładowe zakupy',
        date: getTodayISO(),
        createdAt: now,
        updatedAt: now,
        stores: [
          {
            id: uid('s'),
            storeKey: 'biedronka',
            name: 'Biedronka',
            updatedAt: now,
            items: [
              { id: uid('i'), name: 'Mleko 3.2%', checked: true, updatedAt: now },
              { id: uid('i'), name: 'Chleb razowy', checked: false, updatedAt: now },
              { id: uid('i'), name: 'Jajka (10 szt.)', checked: false, updatedAt: now }
            ]
          },
          {
            id: uid('s'),
            storeKey: 'action',
            name: 'Action',
            updatedAt: now,
            items: [
              { id: uid('i'), name: 'Baterie AA', checked: false, updatedAt: now },
              { id: uid('i'), name: 'Worki na śmieci 60L', checked: false, updatedAt: now }
            ]
          }
        ]
      })
    ];
    saveState(false);
  }

  /* ==================== KODOWANIE I DEKODOWANIE UDOSTĘPNIANIA ==================== */
  function encodeFolderToCode(folder) {
    var compact = {
      v: 2,
      id: folder.id,
      n: folder.name,
      d: folder.date || '',
      u: folder.updatedAt || Date.now(),
      by: ghConfig.userLabel || folder.updatedBy || '',
      s: folder.stores.map(function (st) {
        return {
          id: st.id,
          k: st.storeKey,
          n: st.name,
          i: st.items.map(function (it) {
            return [it.id, it.name, it.checked ? 1 : 0, it.updatedAt || Date.now()];
          })
        };
      })
    };
    return '[SZOPING:' + utf8ToBase64(JSON.stringify(compact)) + ']';
  }

  function decodeFolderFromText(text) {
    if (!text) return null;
    var match = String(text).match(/\[SZOPING:([A-Za-z0-9+/=\s_-]+)\]/);
    if (!match) return null;
    try {
      var jsonStr = base64ToUtf8(match[1]);
      var obj = JSON.parse(jsonStr);
      if (!obj || !obj.n || !Array.isArray(obj.s)) return null;
      var now = Date.now();
      return normalizeFolder({
        id: obj.id || uid('f'),
        name: obj.n,
        date: obj.d || '',
        createdAt: obj.u || now,
        updatedAt: obj.u || now,
        metaUpdatedAt: obj.u || now,
        updatedBy: obj.by || '',
        stores: obj.s.map(function (st) {
          return {
            id: st.id || uid('s'),
            storeKey: st.k || 'custom',
            name: st.n || 'Sklep',
            updatedAt: obj.u || now,
            items: Array.isArray(st.i) ? st.i.map(function (arr) {
              return {
                id: arr[0] || uid('i'),
                name: arr[1] || '',
                checked: !!arr[2],
                updatedAt: arr[3] || obj.u || now
              };
            }) : []
          };
        })
      });
    } catch (e) {
      return null;
    }
  }

  function buildShareMessage(folder, includeCode) {
    var lines = [];
    lines.push('🛒 SZOPING: ' + folder.name + (folder.date ? ' (' + formatDatePL(folder.date) + ')' : ''));
    if (folder.stores.length === 0) {
      lines.push('(Brak dodanych sklepów)');
    } else {
      for (var i = 0; i < folder.stores.length; i++) {
        var st = folder.stores[i];
        lines.push('');
        lines.push('🏪 ' + st.name.toUpperCase());
        if (st.items.length === 0) {
          lines.push('  (pusto)');
        } else {
          for (var j = 0; j < st.items.length; j++) {
            var it = st.items[j];
            lines.push((it.checked ? '✅ ' : '⬜ ') + it.name);
          }
        }
      }
    }
    if (includeCode) {
      lines.push('');
      lines.push('--- Wklej tę wiadomość w aplikacji SZOPING (Odbierz listę) ---');
      lines.push(encodeFolderToCode(folder));
    }
    return lines.join('\n');
  }

  /* ==================== INTELIGENTNE SCALANIE (SMART MERGE) ==================== */
  function mergeTwoFolders(localF, remoteF) {
    var delStores = state.deleted.stores || {};
    var delItems = state.deleted.items || {};

    var useRemoteMeta = (remoteF.metaUpdatedAt || 0) > (localF.metaUpdatedAt || 0);
    var merged = {
      id: localF.id,
      name: useRemoteMeta ? remoteF.name : localF.name,
      date: useRemoteMeta ? remoteF.date : localF.date,
      createdAt: Math.min(localF.createdAt || Date.now(), remoteF.createdAt || Date.now()),
      updatedAt: Math.max(localF.updatedAt || 0, remoteF.updatedAt || 0),
      metaUpdatedAt: Math.max(localF.metaUpdatedAt || 0, remoteF.metaUpdatedAt || 0),
      updatedBy: (remoteF.updatedAt || 0) > (localF.updatedAt || 0) ? (remoteF.updatedBy || localF.updatedBy) : (localF.updatedBy || remoteF.updatedBy),
      stores: []
    };

    var storeMap = {};
    var storeOrder = [];

    function registerStore(st) {
      // Łącz po ID lub (jeśli ten sam znany sklep sieciowy) po storeKey
      var key = st.id;
      if (!storeMap[key] && st.storeKey && st.storeKey !== 'custom') {
        for (var idx = 0; idx < storeOrder.length; idx++) {
          if (storeMap[storeOrder[idx]].storeKey === st.storeKey) {
            key = storeOrder[idx];
            break;
          }
        }
      }

      if (!storeMap[key]) {
        storeMap[key] = {
          id: st.id,
          storeKey: st.storeKey,
          name: st.name,
          updatedAt: st.updatedAt || 0,
          itemMap: {},
          itemOrder: []
        };
        storeOrder.push(key);
      } else {
        if ((st.updatedAt || 0) > storeMap[key].updatedAt) {
          storeMap[key].name = st.name;
          storeMap[key].updatedAt = st.updatedAt;
        }
      }

      var target = storeMap[key];
      for (var i = 0; i < st.items.length; i++) {
        var it = st.items[i];
        if (delItems[it.id] && delItems[it.id] >= (it.updatedAt || 0)) continue;
        var existing = target.itemMap[it.id];
        if (!existing) {
          target.itemMap[it.id] = {
            id: it.id,
            name: it.name,
            checked: !!it.checked,
            updatedAt: it.updatedAt || 0
          };
          target.itemOrder.push(it.id);
        } else if ((it.updatedAt || 0) > (existing.updatedAt || 0)) {
          existing.name = it.name;
          existing.checked = !!it.checked;
          existing.updatedAt = it.updatedAt;
        }
      }
    }

    for (var a = 0; a < localF.stores.length; a++) {
      var ls = localF.stores[a];
      if (delStores[ls.id] && delStores[ls.id] >= (ls.updatedAt || 0)) continue;
      registerStore(ls);
    }
    for (var b = 0; b < remoteF.stores.length; b++) {
      var rs = remoteF.stores[b];
      if (delStores[rs.id] && delStores[rs.id] >= (rs.updatedAt || 0)) continue;
      registerStore(rs);
    }

    for (var s = 0; s < storeOrder.length; s++) {
      var sm = storeMap[storeOrder[s]];
      var itemsArr = [];
      for (var m = 0; m < sm.itemOrder.length; m++) {
        itemsArr.push(sm.itemMap[sm.itemOrder[m]]);
      }
      merged.stores.push({
        id: sm.id,
        storeKey: sm.storeKey,
        name: sm.name,
        updatedAt: sm.updatedAt,
        items: itemsArr
      });
    }

    return merged;
  }

  function mergeRemotePayloadIntoLocal(remoteData) {
    if (!remoteData || !Array.isArray(remoteData.folders)) return;

    // Scal tombstones (usunięcia)
    var buckets = ['folders', 'stores', 'items'];
    if (remoteData.deleted) {
      for (var b = 0; b < buckets.length; b++) {
        var bName = buckets[b];
        var rMap = remoteData.deleted[bName] || {};
        var lMap = state.deleted[bName] || {};
        var rKeys = Object.keys(rMap);
        for (var k = 0; k < rKeys.length; k++) {
          var id = rKeys[k];
          if (!lMap[id] || rMap[id] > lMap[id]) {
            lMap[id] = rMap[id];
          }
        }
        state.deleted[bName] = lMap;
      }
    }

    var delFolders = state.deleted.folders || {};
    var folderMap = {};
    var folderOrder = [];

    for (var i = 0; i < state.folders.length; i++) {
      var lf = state.folders[i];
      if (delFolders[lf.id] && delFolders[lf.id] >= (lf.updatedAt || 0)) continue;
      folderMap[lf.id] = lf;
      folderOrder.push(lf.id);
    }

    for (var j = 0; j < remoteData.folders.length; j++) {
      var rf = normalizeFolder(remoteData.folders[j]);
      if (delFolders[rf.id] && delFolders[rf.id] >= (rf.updatedAt || 0)) continue;
      if (folderMap[rf.id]) {
        folderMap[rf.id] = mergeTwoFolders(folderMap[rf.id], rf);
      } else {
        folderMap[rf.id] = rf;
        folderOrder.unshift(rf.id);
      }
    }

    var mergedFolders = [];
    for (var x = 0; x < folderOrder.length; x++) {
      mergedFolders.push(folderMap[folderOrder[x]]);
    }

    // Sortuj najnowsze na górze (po dacie lub createdAt)
    mergedFolders.sort(function (a, b) {
      return (b.createdAt || 0) - (a.createdAt || 0);
    });

    state.folders = mergedFolders;
  }

  /* ==================== GITHUB REST API SYNC ==================== */
  function ghApiUrl() {
    return 'https://api.github.com/repos/' +
      encodeURIComponent(ghConfig.owner.trim()) + '/' +
      encodeURIComponent(ghConfig.repo.trim()) + '/contents/' + GH_SYNC_FILE;
  }

  function ghHeaders() {
    return {
      'Authorization': 'Bearer ' + ghConfig.token.trim(),
      'Accept': 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json'
    };
  }

  function fetchRemoteFile() {
    var url = ghApiUrl() + '?_t=' + Date.now();
    return fetch(url, {
      method: 'GET',
      headers: ghHeaders(),
      cache: 'no-store'
    }).then(function (res) {
      if (res.status === 404) {
        return { exists: false, sha: null, data: null };
      }
      if (!res.ok) {
        return res.json().catch(function () { return {}; }).then(function (errBody) {
          var msg = (errBody && errBody.message) ? errBody.message : ('HTTP ' + res.status);
          throw new Error(msg);
        });
      }
      return res.json().then(function (json) {
        var decoded = base64ToUtf8(json.content || '');
        var parsed = JSON.parse(decoded);
        return { exists: true, sha: json.sha, data: parsed };
      });
    });
  }

  function pushRemoteFile(sha, commitMessage) {
    var payload = {
      version: 2,
      updatedAt: Date.now(),
      updatedBy: ghConfig.userLabel || '',
      folders: state.folders,
      deleted: state.deleted
    };
    var bodyObj = {
      message: commitMessage || ('SZOPING sync ' + new Date().toISOString()),
      content: utf8ToBase64(JSON.stringify(payload, null, 2))
    };
    if (sha) bodyObj.sha = sha;

    return fetch(ghApiUrl(), {
      method: 'PUT',
      headers: ghHeaders(),
      body: JSON.stringify(bodyObj)
    }).then(function (res) {
      if (!res.ok) {
        var err = new Error('HTTP ' + res.status);
        err.status = res.status;
        return res.json().catch(function () { return {}; }).then(function (b) {
          if (b && b.message) err.message = b.message;
          throw err;
        });
      }
      return res.json();
    });
  }

  function syncWithGithub(opts) {
    opts = opts || {};
    if (!isGithubConfigured()) {
      if (!opts.silent) openGithubModal();
      return Promise.resolve(false);
    }
    if (isSyncing) return Promise.resolve(false);

    isSyncing = true;
    lastSyncError = '';
    updateSyncUI();

    function attempt(retryLeft) {
      return fetchRemoteFile().then(function (remote) {
        if (remote.exists && remote.data) {
          mergeRemotePayloadIntoLocal(remote.data);
        }
        return pushRemoteFile(remote.sha, opts.message || 'SZOPING sync').catch(function (err) {
          if (err && err.status === 409 && retryLeft > 0) {
            return attempt(retryLeft - 1);
          }
          throw err;
        });
      });
    }

    return attempt(1).then(function () {
      isSyncing = false;
      hasUnsyncedChanges = false;
      ghConfig.lastSyncAt = Date.now();
      saveState(false);
      saveGithubConfig();
      renderFoldersView();
      if (currentFolderId) renderDetailView();
      if (!opts.silent) showToast(opts.successToast || 'Zsynchronizowano z GitHub!');
      return true;
    }).catch(function (err) {
      isSyncing = false;
      lastSyncError = (err && err.message) ? err.message : 'Błąd połączenia';
      updateSyncUI();
      if (!opts.silent) {
        var hint = lastSyncError;
        if (hint.indexOf('401') !== -1 || hint.indexOf('Bad credentials') !== -1) {
          hint = 'Błędny token GitHub';
        } else if (hint.indexOf('404') !== -1 || hint.indexOf('Not Found') !== -1) {
          hint = 'Nie znaleziono repozytorium lub brak uprawnień';
        }
        showToast('Błąd GitHub: ' + hint);
      }
      return false;
    });
  }

  function updateSyncUI() {
    var configured = isGithubConfigured();
    elSyncBanner.style.display = configured ? 'flex' : 'none';
    elBtnDetailSync.style.display = configured ? 'flex' : 'none';

    elSyncDot.className = 'sync-dot';
    elSyncBannerDot.className = 'sync-banner-dot';

    if (isSyncing) {
      elBtnQuickSync.classList.add('spinning');
      elBtnDetailSync.classList.add('spinning');
      elSyncDot.classList.add('pending');
      elSyncBannerDot.classList.add('pending');
      elSyncBannerText.textContent = 'Synchronizowanie z GitHub...';
    } else {
      elBtnQuickSync.classList.remove('spinning');
      elBtnDetailSync.classList.remove('spinning');
      if (!configured) {
        // default gray dot
      } else if (lastSyncError) {
        elSyncDot.classList.add('error');
        elSyncBannerDot.classList.add('error');
        elSyncBannerText.textContent = 'Błąd sync: ' + lastSyncError;
      } else if (hasUnsyncedChanges) {
        elSyncDot.classList.add('pending');
        elSyncBannerDot.classList.add('pending');
        elSyncBannerText.textContent = 'Masz zmiany do wysłania';
      } else {
        elSyncDot.classList.add('ok');
        elSyncBannerText.textContent = ghConfig.lastSyncAt
          ? ('Zsynchronizowano ' + formatTimeShort(ghConfig.lastSyncAt))
          : ('Połączono: ' + ghConfig.repo);
      }
    }

    // Aktualizacja karty w modalu GitHub
    var badge = document.getElementById('gh-status-badge');
    var lastSyncEl = document.getElementById('gh-last-sync');
    var connectedActions = document.getElementById('gh-connected-actions');
    if (badge) {
      badge.className = 'gh-status-badge';
      if (configured) {
        if (lastSyncError) {
          badge.classList.add('error');
          badge.textContent = 'Błąd połączenia';
        } else {
          badge.classList.add('connected');
          badge.textContent = 'Połączono: ' + ghConfig.owner + '/' + ghConfig.repo;
        }
        lastSyncEl.textContent = ghConfig.lastSyncAt ? ('Ostatnio: ' + formatTimeShort(ghConfig.lastSyncAt)) : '';
        connectedActions.style.display = 'block';
      } else {
        badge.textContent = 'Niepołączono';
        lastSyncEl.textContent = '';
        connectedActions.style.display = 'none';
      }
    }
  }

  /* ==================== MOTYW ==================== */
  function applyTheme() {
    var isLight = state.settings.theme === 'light';
    document.documentElement.setAttribute('data-theme', isLight ? 'light' : 'dark');
    document.getElementById('icon-theme-sun').style.display = isLight ? 'none' : 'block';
    document.getElementById('icon-theme-moon').style.display = isLight ? 'block' : 'none';
    var metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', isLight ? '#f1f5f9' : '#0b1120');
  }

  /* ==================== WAKELOCK ==================== */
  function toggleWakeLock() {
    var btn = document.getElementById('btn-wakelock');
    if (wakeLockSentinel) {
      wakeLockSentinel.release().catch(function () {});
      wakeLockSentinel = null;
      btn.classList.remove('wakelock-on');
      showToast('Wygaszanie ekranu: normalne');
      return;
    }
    if ('wakeLock' in navigator && navigator.wakeLock && navigator.wakeLock.request) {
      navigator.wakeLock.request('screen').then(function (sentinel) {
        wakeLockSentinel = sentinel;
        btn.classList.add('wakelock-on');
        showToast('Ekran nie będzie się wygaszał');
        sentinel.addEventListener('release', function () {
          wakeLockSentinel = null;
          btn.classList.remove('wakelock-on');
        });
      }).catch(function () {
        showToast('Podtrzymanie ekranu niedostępne tutaj');
      });
    } else {
      showToast('Podtrzymanie ekranu niedostępne');
    }
  }

  /* ==================== MODALE ==================== */
  function openModal(id) {
    var el = document.getElementById(id);
    if (el) el.classList.add('open');
  }

  function closeModal(id) {
    var el = document.getElementById(id);
    if (el) el.classList.remove('open');
  }

  function closeAllModals() {
    var modals = document.querySelectorAll('.modal-backdrop.open');
    for (var i = 0; i < modals.length; i++) {
      modals[i].classList.remove('open');
    }
  }

  function openConfirm(title, message, onYes) {
    document.getElementById('confirm-title').textContent = title;
    document.getElementById('confirm-message').textContent = message;
    confirmCallback = onYes;
    openModal('modal-confirm');
  }

  /* ==================== NAWIGACJA ==================== */
  function getFolder(folderId) {
    for (var i = 0; i < state.folders.length; i++) {
      if (state.folders[i].id === folderId) return state.folders[i];
    }
    return null;
  }

  function getStore(folder, storeId) {
    if (!folder) return null;
    for (var i = 0; i < folder.stores.length; i++) {
      if (folder.stores[i].id === storeId) return folder.stores[i];
    }
    return null;
  }

  function touchFolder(folder) {
    folder.updatedAt = Date.now();
    if (ghConfig.userLabel) folder.updatedBy = ghConfig.userLabel;
  }

  function openFolderView(folderId, pushHistory) {
    var folder = getFolder(folderId);
    if (!folder) return;
    currentFolderId = folderId;
    currentStoreId = folder.stores.length > 0 ? folder.stores[0].id : null;

    elViewFolders.classList.remove('active');
    elViewDetail.classList.add('active');
    renderDetailView();

    if (pushHistory !== false) {
      try {
        history.pushState({ view: 'detail', folderId: folderId }, '');
      } catch (e) {}
    }
  }

  function openFoldersView() {
    currentFolderId = null;
    currentStoreId = null;
    elViewDetail.classList.remove('active');
    elViewFolders.classList.add('active');
    renderFoldersView();
  }

  /* ==================== RENDEROWANIE: FOLDERY ==================== */
  function getFolderStats(folder) {
    var total = 0;
    var checked = 0;
    for (var i = 0; i < folder.stores.length; i++) {
      var items = folder.stores[i].items;
      total += items.length;
      for (var j = 0; j < items.length; j++) {
        if (items[j].checked) checked++;
      }
    }
    return { total: total, checked: checked };
  }

  function renderFoldersView() {
    var count = state.folders.length;
    elFoldersSummary.textContent = count === 0
      ? 'Brak list — dodaj pierwszy dzień'
      : (count === 1 ? '1 lista zakupów' : count + ' listy zakupów');

    if (count === 0) {
      elFoldersList.innerHTML =
        '<div class="empty-state">' +
          '<div class="empty-state-icon">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
              '<path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>' +
            '</svg>' +
          '</div>' +
          '<h3>Brak list zakupów</h3>' +
          '<p>Kliknij <strong>+ Nowy dzień</strong> w prawym dolnym rogu, aby utworzyć folder, albo użyj ikony pobierania u góry, żeby odebrać listę od drugiej osoby.</p>' +
        '</div>';
      return;
    }

    var html = '';
    for (var i = 0; i < state.folders.length; i++) {
      var f = state.folders[i];
      var stats = getFolderStats(f);
      var pct = stats.total > 0 ? Math.round((stats.checked / stats.total) * 100) : 0;
      var allDone = stats.total > 0 && stats.checked === stats.total;

      var storesHtml = '';
      if (f.stores.length === 0) {
        storesHtml = '<span style="font-size:0.78rem;color:var(--text-muted);">Brak dodanych sklepów</span>';
      } else {
        for (var s = 0; s < f.stores.length; s++) {
          var st = f.stores[s];
          var cat = getCatalogStore(st.storeKey);
          var stDone = st.items.length > 0 && st.items.every(function (it) { return it.checked; });
          storesHtml +=
            '<span class="store-mini-pill' + (stDone ? ' done' : '') + '">' +
              '<span class="store-svg-wrap">' + cat.svg + '</span>' +
              '<span>' + escapeHtml(st.name) + '</span>' +
            '</span>';
        }
      }

      var badgesHtml = '';
      if (f.date) badgesHtml += '<span class="folder-date-badge">' + escapeHtml(formatDatePL(f.date)) + '</span>';
      if (f.updatedBy) badgesHtml += '<span class="folder-author-badge">' + escapeHtml(f.updatedBy) + '</span>';

      html +=
        '<article class="folder-card' + (allDone ? ' all-done' : '') + '" data-folder-id="' + f.id + '">' +
          '<div class="folder-card-top">' +
            '<div class="folder-info">' +
              (badgesHtml ? '<div class="folder-badges-row">' + badgesHtml + '</div>' : '') +
              '<h3 class="folder-name">' + escapeHtml(f.name) + '</h3>' +
            '</div>' +
            '<div class="folder-actions">' +
              '<button type="button" class="mini-action-btn share" data-action="share-folder" data-id="' + f.id + '" title="Udostępnij">' +
                '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line></svg>' +
              '</button>' +
              '<button type="button" class="mini-action-btn edit" data-action="edit-folder" data-id="' + f.id + '" title="Edytuj">' +
                '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>' +
              '</button>' +
              '<button type="button" class="mini-action-btn delete" data-action="delete-folder" data-id="' + f.id + '" title="Usuń">' +
                '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path></svg>' +
              '</button>' +
            '</div>' +
          '</div>' +
          '<div class="folder-stores-preview">' + storesHtml + '</div>' +
          '<div class="folder-progress-row">' +
            '<span>' + (allDone ? '<span class="done-label">Wszystko w koszyku!</span>' : (stats.checked + ' z ' + stats.total + ' w koszyku')) + '</span>' +
            '<span>' + pct + '%</span>' +
          '</div>' +
          '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%;"></div></div>' +
        '</article>';
    }

    elFoldersList.innerHTML = html;
  }

  /* ==================== RENDEROWANIE: WNĘTRZE FOLDERU ==================== */
  function renderDetailView() {
    var folder = getFolder(currentFolderId);
    if (!folder) {
      openFoldersView();
      return;
    }

    var fStats = getFolderStats(folder);
    elDetailName.textContent = folder.name;
    elDetailMeta.textContent = (folder.date ? formatDatePL(folder.date) + ' • ' : '') + fStats.checked + '/' + fStats.total + ' w koszyku';

    if (!getStore(folder, currentStoreId)) {
      currentStoreId = folder.stores.length > 0 ? folder.stores[0].id : null;
    }

    var tabsHtml = '';
    for (var i = 0; i < folder.stores.length; i++) {
      var st = folder.stores[i];
      var cat = getCatalogStore(st.storeKey);
      var isActive = st.id === currentStoreId;
      var stTotal = st.items.length;
      var stChecked = 0;
      for (var k = 0; k < stTotal; k++) {
        if (st.items[k].checked) stChecked++;
      }
      var stComplete = stTotal > 0 && stChecked === stTotal;

      tabsHtml +=
        '<button type="button" class="store-tab' + (isActive ? ' active' : '') + (stComplete ? ' store-complete' : '') + '"' +
          ' style="--tab-accent:' + cat.accent + ';" data-store-id="' + st.id + '">' +
          '<span class="store-icon-box">' + cat.svg + '</span>' +
          '<span>' + escapeHtml(st.name) + '</span>' +
          '<span class="tab-count">' + stChecked + '/' + stTotal + '</span>' +
        '</button>';
    }

    tabsHtml +=
      '<button type="button" class="store-tab-add" id="btn-open-store-picker">' +
        '<span>+ Sklep</span>' +
      '</button>';

    elStoreTabs.innerHTML = tabsHtml;

    var activeStore = getStore(folder, currentStoreId);

    if (!activeStore) {
      elStoreProgressWrap.style.display = 'none';
      elAddItemForm.classList.add('disabled');
      elItemsList.innerHTML =
        '<div class="empty-state">' +
          '<div class="empty-state-icon">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
              '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>' +
              '<polyline points="9 22 9 12 15 12 15 22"></polyline>' +
            '</svg>' +
          '</div>' +
          '<h3>Dodaj pierwszy sklep</h3>' +
          '<p>Wybierz z gotowej listy (Biedronka, Lidl, Action, Kaufland, Dino i inne) albo wpisz własny.</p>' +
          '<button type="button" class="btn btn-primary" id="btn-empty-add-store" style="padding:0 24px;flex:none;">+ Wybierz sklep</button>' +
        '</div>';
      return;
    }

    elAddItemForm.classList.remove('disabled');
    elStoreProgressWrap.style.display = 'block';

    var total = activeStore.items.length;
    var checked = activeStore.items.filter(function (x) { return x.checked; }).length;
    var pct = total > 0 ? Math.round((checked / total) * 100) : 0;

    elActiveStoreLabel.textContent = activeStore.name;
    elActiveStoreCounter.textContent = checked + ' / ' + total + ' w koszyku';
    elActiveStoreProgressFill.style.width = pct + '%';

    if (total === 0) {
      elItemsList.innerHTML =
        '<div class="empty-state">' +
          '<div class="empty-state-icon">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
              '<line x1="8" y1="6" x2="21" y2="6"></line>' +
              '<line x1="8" y1="12" x2="21" y2="12"></line>' +
              '<line x1="8" y1="18" x2="21" y2="18"></line>' +
              '<line x1="3" y1="6" x2="3.01" y2="6"></line>' +
              '<line x1="3" y1="12" x2="3.01" y2="12"></line>' +
              '<line x1="3" y1="18" x2="3.01" y2="18"></line>' +
            '</svg>' +
          '</div>' +
          '<h3>Pusta lista w: ' + escapeHtml(activeStore.name) + '</h3>' +
          '<p>Wpisz pierwszy produkt w polu na dole ekranu (np. <strong>Mleko</strong>) i naciśnij <strong>+</strong>.</p>' +
        '</div>';
      return;
    }

    var itemsToRender = activeStore.items.slice();
    if (state.settings.sortCheckedToBottom) {
      itemsToRender.sort(function (a, b) {
        if (a.checked === b.checked) return 0;
        return a.checked ? 1 : -1;
      });
    }

    var itemsHtml = '';
    for (var j = 0; j < itemsToRender.length; j++) {
      var it = itemsToRender[j];
      itemsHtml +=
        '<div class="item-card' + (it.checked ? ' checked' : '') + '" data-item-id="' + it.id + '">' +
          '<div class="item-checkbox" aria-hidden="true">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">' +
              '<polyline points="20 6 9 17 4 12"></polyline>' +
            '</svg>' +
          '</div>' +
          '<div class="item-text-wrap">' +
            '<div class="item-name">' + escapeHtml(it.name) + '</div>' +
            '<div class="item-status-tag">W koszyku</div>' +
          '</div>' +
          '<button type="button" class="item-delete-btn" data-delete-item="' + it.id + '" aria-label="Usuń produkt">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
              '<line x1="18" y1="6" x2="6" y2="18"></line>' +
              '<line x1="6" y1="6" x2="18" y2="18"></line>' +
            '</svg>' +
          '</button>' +
        '</div>';
    }

    elItemsList.innerHTML = itemsHtml;
  }

  /* ==================== MODAL: UDOSTĘPNIJ DZIEŃ ==================== */
  function openShareModal(folderId) {
    var folder = getFolder(folderId);
    if (!folder) return;
    shareTargetFolderId = folderId;
    document.getElementById('share-folder-subtitle').textContent = 'Dzień: „' + folder.name + '”';
    document.getElementById('share-github-card').style.display = isGithubConfigured() ? 'flex' : 'none';
    document.getElementById('toggle-share-code').checked = true;
    refreshSharePreview();
    openModal('modal-share');
  }

  function refreshSharePreview() {
    var folder = getFolder(shareTargetFolderId);
    if (!folder) return;
    var includeCode = document.getElementById('toggle-share-code').checked;
    document.getElementById('share-preview-text').value = buildShareMessage(folder, includeCode);
  }

  /* ==================== MODAL: ODBIERZ / IMPORTUJ LISTĘ ==================== */
  function openImportModal(prefillText) {
    pendingImportedFolder = null;
    document.getElementById('input-import-payload').value = prefillText || '';
    document.getElementById('import-conflict-box').style.display = 'none';
    document.getElementById('import-default-actions').style.display = 'flex';
    openModal('modal-import');
  }

  function finalizeImportFolder(imported, mode) {
    delete state.deleted.folders[imported.id];
    if (mode === 'copy') {
      imported.id = uid('f');
      imported.createdAt = Date.now();
      imported.updatedAt = Date.now();
      for (var i = 0; i < imported.stores.length; i++) {
        imported.stores[i].id = uid('s');
        for (var j = 0; j < imported.stores[i].items.length; j++) {
          imported.stores[i].items[j].id = uid('i');
        }
      }
      state.folders.unshift(imported);
    } else if (mode === 'merge') {
      for (var k = 0; k < state.folders.length; k++) {
        if (state.folders[k].id === imported.id) {
          state.folders[k] = mergeTwoFolders(state.folders[k], imported);
          break;
        }
      }
    } else {
      state.folders.unshift(imported);
    }

    saveState(true);
    closeModal('modal-import');
    renderFoldersView();
    openFolderView(imported.id);
    showToast(mode === 'merge' ? 'Scalono listę zakupów!' : 'Wczytano listę: ' + imported.name);
  }

  /* ==================== MODAL: GITHUB ==================== */
  function openGithubModal() {
    document.getElementById('input-gh-owner').value = ghConfig.owner || '';
    document.getElementById('input-gh-repo').value = ghConfig.repo || '';
    document.getElementById('input-gh-token').value = ghConfig.token || '';
    document.getElementById('input-gh-token').type = 'password';
    document.getElementById('input-gh-userlabel').value = ghConfig.userLabel || '';
    document.getElementById('toggle-gh-autosync').checked = ghConfig.autoSync !== false;
    document.getElementById('gh-paste-pair-box').style.display = 'none';
    document.getElementById('input-gh-pair-code').value = '';
    updateSyncUI();
    openModal('modal-github');
  }

  /* ==================== MODAL WYBORU SKLEPU ==================== */
  function openStorePicker() {
    document.getElementById('input-store-search').value = '';
    document.getElementById('custom-store-box').style.display = 'none';
    document.getElementById('input-custom-store-name').value = '';
    renderStoreGrid('');
    openModal('modal-store');
  }

  function renderStoreGrid(query) {
    var folder = getFolder(currentFolderId);
    var q = (query || '').trim().toLowerCase();
    var existingKeys = {};
    if (folder) {
      for (var i = 0; i < folder.stores.length; i++) {
        if (folder.stores[i].storeKey !== 'custom') {
          existingKeys[folder.stores[i].storeKey] = true;
        }
      }
    }

    var html = '';
    for (var j = 0; j < STORES_CATALOG.length; j++) {
      var st = STORES_CATALOG[j];
      if (q && st.name.toLowerCase().indexOf(q) === -1 && st.key !== 'custom') continue;
      var added = !!existingKeys[st.key];
      html +=
        '<button type="button" class="store-tile' + (added ? ' already-added' : '') + '" data-pick-store="' + st.key + '">' +
          (added ? '<span class="tile-badge">Jest</span>' : '') +
          '<div class="tile-icon">' + st.svg + '</div>' +
          '<div class="tile-name">' + escapeHtml(st.name) + '</div>' +
        '</button>';
    }
    document.getElementById('store-grid').innerHTML = html;
  }

  function addStoreToFolder(storeKey, customName) {
    var folder = getFolder(currentFolderId);
    if (!folder) return;

    if (storeKey !== 'custom') {
      for (var i = 0; i < folder.stores.length; i++) {
        if (folder.stores[i].storeKey === storeKey) {
          currentStoreId = folder.stores[i].id;
          closeModal('modal-store');
          renderDetailView();
          showToast('Przełączono na: ' + folder.stores[i].name);
          return;
        }
      }
    }

    var cat = getCatalogStore(storeKey);
    var name = storeKey === 'custom' ? (customName || 'Inny sklep') : cat.name;
    var now = Date.now();

    var newStore = {
      id: uid('s'),
      storeKey: storeKey,
      name: name,
      updatedAt: now,
      items: []
    };
    folder.stores.push(newStore);
    touchFolder(folder);
    currentStoreId = newStore.id;
    saveState(true);
    closeModal('modal-store');
    renderDetailView();
    showToast('Dodano sklep: ' + name);

    setTimeout(function () {
      elStoreTabs.scrollLeft = elStoreTabs.scrollWidth;
    }, 50);
  }

  /* ==================== MODAL FOLDERU ==================== */
  function openNewFolderModal() {
    document.getElementById('modal-folder-title').textContent = 'Nowy dzień zakupów';
    document.getElementById('btn-save-folder').textContent = 'Utwórz folder';
    document.getElementById('folder-edit-id').value = '';
    document.getElementById('input-folder-date').value = getTodayISO();
    document.getElementById('input-folder-name').value = '';
    openModal('modal-folder');
    setTimeout(function () {
      document.getElementById('input-folder-name').focus();
    }, 180);
  }

  function openEditFolderModal(folderId) {
    var f = getFolder(folderId);
    if (!f) return;
    document.getElementById('modal-folder-title').textContent = 'Edytuj folder';
    document.getElementById('btn-save-folder').textContent = 'Zapisz zmiany';
    document.getElementById('folder-edit-id').value = f.id;
    document.getElementById('input-folder-date').value = f.date || '';
    document.getElementById('input-folder-name').value = f.name;
    openModal('modal-folder');
  }

  /* ==================== ZDARZENIA ==================== */
  document.getElementById('btn-theme').addEventListener('click', function () {
    state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    saveState(false);
  });

  document.getElementById('btn-import-open').addEventListener('click', function () {
    openImportModal('');
  });

  document.getElementById('btn-github-open').addEventListener('click', openGithubModal);

  elBtnQuickSync.addEventListener('click', function () {
    syncWithGithub({});
  });

  elBtnDetailSync.addEventListener('click', function () {
    syncWithGithub({});
  });

  document.getElementById('btn-detail-share').addEventListener('click', function () {
    if (currentFolderId) openShareModal(currentFolderId);
  });

  document.getElementById('btn-wakelock').addEventListener('click', toggleWakeLock);
  document.getElementById('btn-add-folder').addEventListener('click', openNewFolderModal);

  document.getElementById('quick-folder-names').addEventListener('click', function (e) {
    var btn = e.target.closest('.chip');
    if (!btn) return;
    var preset = btn.getAttribute('data-preset');
    var nameInput = document.getElementById('input-folder-name');
    var dateInput = document.getElementById('input-folder-date');
    if (preset === 'Dzisiaj') {
      dateInput.value = getTodayISO();
      nameInput.value = 'Zakupy dzisiaj';
    } else if (preset === 'Jutro') {
      var d = new Date();
      d.setDate(d.getDate() + 1);
      var iso = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      dateInput.value = iso;
      nameInput.value = 'Zakupy jutro';
    } else {
      nameInput.value = preset;
    }
  });

  document.getElementById('form-folder').addEventListener('submit', function (e) {
    e.preventDefault();
    var editId = document.getElementById('folder-edit-id').value;
    var dateVal = document.getElementById('input-folder-date').value;
    var nameVal = document.getElementById('input-folder-name').value.trim();

    if (!nameVal) {
      nameVal = dateVal ? ('Zakupy ' + formatDatePL(dateVal)) : 'Nowa lista zakupów';
    }

    var now = Date.now();
    if (editId) {
      var existing = getFolder(editId);
      if (existing) {
        existing.name = nameVal;
        existing.date = dateVal;
        existing.metaUpdatedAt = now;
        touchFolder(existing);
        saveState(true);
        closeModal('modal-folder');
        if (currentFolderId === editId) renderDetailView();
        renderFoldersView();
        showToast('Zapisano zmiany');
      }
      return;
    }

    var newFolder = normalizeFolder({
      id: uid('f'),
      name: nameVal,
      date: dateVal,
      createdAt: now,
      updatedAt: now,
      metaUpdatedAt: now,
      updatedBy: ghConfig.userLabel || '',
      stores: []
    });
    state.folders.unshift(newFolder);
    saveState(true);
    closeModal('modal-folder');
    renderFoldersView();
    openFolderView(newFolder.id);
    showToast('Utworzono folder');
  });

  // Akcje na kartach folderów
  elFoldersList.addEventListener('click', function (e) {
    var actionBtn = e.target.closest('[data-action]');
    if (actionBtn) {
      e.stopPropagation();
      var action = actionBtn.getAttribute('data-action');
      var id = actionBtn.getAttribute('data-id');
      if (action === 'share-folder') {
        openShareModal(id);
      } else if (action === 'edit-folder') {
        openEditFolderModal(id);
      } else if (action === 'delete-folder') {
        var f = getFolder(id);
        openConfirm(
          'Usunąć folder?',
          'Usuniesz listę „' + (f ? f.name : '') + '” wraz ze wszystkimi sklepami i produktami.',
          function () {
            state.deleted.folders[id] = Date.now();
            state.folders = state.folders.filter(function (item) { return item.id !== id; });
            saveState(true);
            renderFoldersView();
            showToast('Usunięto folder');
          }
        );
      }
      return;
    }

    var card = e.target.closest('.folder-card');
    if (card) {
      openFolderView(card.getAttribute('data-folder-id'));
    }
  });

  document.getElementById('btn-back').addEventListener('click', function () {
    openFoldersView();
  });

  elStoreTabs.addEventListener('click', function (e) {
    if (e.target.closest('#btn-open-store-picker')) {
      openStorePicker();
      return;
    }
    var tab = e.target.closest('.store-tab');
    if (tab) {
      currentStoreId = tab.getAttribute('data-store-id');
      renderDetailView();
    }
  });

  elItemsList.addEventListener('click', function (e) {
    if (e.target.closest('#btn-empty-add-store')) {
      openStorePicker();
      return;
    }

    var delBtn = e.target.closest('[data-delete-item]');
    if (delBtn) {
      e.stopPropagation();
      var delId = delBtn.getAttribute('data-delete-item');
      var folder = getFolder(currentFolderId);
      var store = getStore(folder, currentStoreId);
      if (store) {
        state.deleted.items[delId] = Date.now();
        store.items = store.items.filter(function (x) { return x.id !== delId; });
        store.updatedAt = Date.now();
        touchFolder(folder);
        saveState(true);
        renderDetailView();
      }
      return;
    }

    var itemCard = e.target.closest('.item-card');
    if (itemCard) {
      var itemId = itemCard.getAttribute('data-item-id');
      var f = getFolder(currentFolderId);
      var st = getStore(f, currentStoreId);
      if (!st) return;
      var now = Date.now();
      for (var i = 0; i < st.items.length; i++) {
        if (st.items[i].id === itemId) {
          st.items[i].checked = !st.items[i].checked;
          st.items[i].updatedAt = now;
          vibrate(st.items[i].checked ? 18 : 10);
          break;
        }
      }
      st.updatedAt = now;
      touchFolder(f);
      saveState(true);
      renderDetailView();
    }
  });

  elAddItemForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var text = elInputItemName.value.trim();
    if (!text) return;
    var folder = getFolder(currentFolderId);
    var store = getStore(folder, currentStoreId);
    if (!store) return;

    var now = Date.now();
    store.items.unshift({
      id: uid('i'),
      name: text,
      checked: false,
      updatedAt: now
    });
    store.updatedAt = now;
    touchFolder(folder);
    elInputItemName.value = '';
    saveState(true);
    renderDetailView();
    elItemsList.scrollTop = 0;
    elInputItemName.focus();
  });

  document.getElementById('btn-delete-store').addEventListener('click', function () {
    var folder = getFolder(currentFolderId);
    var store = getStore(folder, currentStoreId);
    if (!folder || !store) return;
    openConfirm(
      'Usunąć sklep?',
      'Usuniesz zakładkę „' + store.name + '” i wszystkie przypisane do niej produkty.',
      function () {
        state.deleted.stores[store.id] = Date.now();
        folder.stores = folder.stores.filter(function (s) { return s.id !== store.id; });
        touchFolder(folder);
        currentStoreId = folder.stores.length > 0 ? folder.stores[0].id : null;
        saveState(true);
        renderDetailView();
        showToast('Usunięto sklep');
      }
    );
  });

  // Wybór sklepu
  document.getElementById('input-store-search').addEventListener('input', function (e) {
    renderStoreGrid(e.target.value);
  });

  document.getElementById('store-grid').addEventListener('click', function (e) {
    var tile = e.target.closest('[data-pick-store]');
    if (!tile) return;
    var key = tile.getAttribute('data-pick-store');
    if (key === 'custom') {
      document.getElementById('custom-store-box').style.display = 'block';
      document.getElementById('input-custom-store-name').focus();
      return;
    }
    addStoreToFolder(key);
  });

  document.getElementById('btn-confirm-custom-store').addEventListener('click', function () {
    var val = document.getElementById('input-custom-store-name').value.trim();
    if (!val) {
      showToast('Wpisz nazwę sklepu');
      return;
    }
    addStoreToFolder('custom', val);
  });

  document.getElementById('input-custom-store-name').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      document.getElementById('btn-confirm-custom-store').click();
    }
  });

  // Zdarzenia: Udostępnianie
  document.getElementById('toggle-share-code').addEventListener('change', refreshSharePreview);

  document.getElementById('btn-share-copy').addEventListener('click', function () {
    var txt = document.getElementById('share-preview-text').value;
    copyTextToClipboard(txt, 'Skopiowano listę! Wyślij ją drugiej osobie');
  });

  document.getElementById('btn-share-native').addEventListener('click', function () {
    var folder = getFolder(shareTargetFolderId);
    var txt = document.getElementById('share-preview-text').value;
    if (navigator.share) {
      navigator.share({
        title: 'SZOPING: ' + (folder ? folder.name : 'Lista zakupów'),
        text: txt
      }).catch(function () {});
    } else {
      copyTextToClipboard(txt, 'Skopiowano! Wklej na Messenger / WhatsApp / SMS');
    }
  });

  document.getElementById('btn-share-push-github').addEventListener('click', function () {
    var folder = getFolder(shareTargetFolderId);
    if (folder) touchFolder(folder);
    syncWithGithub({
      message: 'SZOPING: ' + (folder ? folder.name : 'sync'),
      successToast: 'Wysłano na GitHub! Druga osoba może kliknąć Synchronizuj'
    }).then(function (ok) {
      if (ok) closeModal('modal-share');
    });
  });

  // Zdarzenia: Import / Odbieranie
  document.getElementById('btn-import-paste').addEventListener('click', function () {
    if (navigator.clipboard && navigator.clipboard.readText) {
      navigator.clipboard.readText().then(function (txt) {
        if (txt) {
          document.getElementById('input-import-payload').value = txt;
          showToast('Wklejono ze schowka');
        } else {
          showToast('Schowek jest pusty');
        }
      }).catch(function () {
        document.getElementById('input-import-payload').focus();
        showToast('Przytrzymaj pole tekstowe i kliknij Wklej');
      });
    } else {
      document.getElementById('input-import-payload').focus();
      showToast('Przytrzymaj pole tekstowe i kliknij Wklej');
    }
  });

  document.getElementById('btn-import-confirm').addEventListener('click', function () {
    var raw = document.getElementById('input-import-payload').value.trim();
    if (!raw) {
      showToast('Wklej otrzymaną wiadomość lub kod');
      return;
    }

    // Sprawdź czy użytkownik wkleił kod parowania GitHub
    if (raw.indexOf('[SZOPING-GH:') !== -1) {
      applyPairCode(raw);
      closeModal('modal-import');
      return;
    }

    var imported = decodeFolderFromText(raw);
    if (!imported) {
      showToast('Nie znaleziono poprawnego kodu [SZOPING:...] w tekście');
      return;
    }

    var existing = getFolder(imported.id);
    if (existing) {
      pendingImportedFolder = imported;
      document.getElementById('import-conflict-text').textContent =
        'Masz już folder „' + existing.name + '”. Chcesz scalić zmiany czy zapisać jako osobny dzień?';
      document.getElementById('import-conflict-box').style.display = 'block';
      document.getElementById('import-default-actions').style.display = 'none';
      return;
    }

    finalizeImportFolder(imported, 'new');
  });

  document.getElementById('btn-import-merge').addEventListener('click', function () {
    if (pendingImportedFolder) finalizeImportFolder(pendingImportedFolder, 'merge');
  });

  document.getElementById('btn-import-as-copy').addEventListener('click', function () {
    if (pendingImportedFolder) finalizeImportFolder(pendingImportedFolder, 'copy');
  });

  // Zdarzenia: GitHub konfiguracja i parowanie
  document.getElementById('btn-toggle-token').addEventListener('click', function () {
    var inp = document.getElementById('input-gh-token');
    inp.type = inp.type === 'password' ? 'text' : 'password';
  });

  document.getElementById('form-github-config').addEventListener('submit', function (e) {
    e.preventDefault();
    var owner = document.getElementById('input-gh-owner').value.trim();
    var repo = document.getElementById('input-gh-repo').value.trim();
    var token = document.getElementById('input-gh-token').value.trim();
    var label = document.getElementById('input-gh-userlabel').value.trim();
    var autoSync = document.getElementById('toggle-gh-autosync').checked;

    if (!owner || !repo || !token) {
      showToast('Uzupełnij użytkownika, repozytorium i token');
      return;
    }

    ghConfig.owner = owner;
    ghConfig.repo = repo;
    ghConfig.token = token;
    ghConfig.userLabel = label;
    ghConfig.autoSync = autoSync;
    saveGithubConfig();

    syncWithGithub({ successToast: 'Połączono i zsynchronizowano z GitHub!' });
  });

  document.getElementById('btn-gh-sync-now').addEventListener('click', function () {
    syncWithGithub({});
  });

  document.getElementById('btn-gh-disconnect').addEventListener('click', function () {
    ghConfig.owner = '';
    ghConfig.repo = '';
    ghConfig.token = '';
    ghConfig.lastSyncAt = 0;
    hasUnsyncedChanges = false;
    lastSyncError = '';
    saveGithubConfig();
    closeModal('modal-github');
    showToast('Odłączono GitHub (lokalne listy zostały)');
  });

  document.getElementById('btn-gh-copy-pair').addEventListener('click', function () {
    var owner = document.getElementById('input-gh-owner').value.trim() || ghConfig.owner;
    var repo = document.getElementById('input-gh-repo').value.trim() || ghConfig.repo;
    var token = document.getElementById('input-gh-token').value.trim() || ghConfig.token;
    if (!owner || !repo || !token) {
      showToast('Najpierw wpisz dane GitHub powyżej');
      return;
    }
    var pairPayload = { o: owner, r: repo, t: token };
    var code = '[SZOPING-GH:' + utf8ToBase64(JSON.stringify(pairPayload)) + ']';
    copyTextToClipboard(code, 'Skopiowano kod parowania! Wyślij prywatnie 2. osobie');
  });

  document.getElementById('btn-gh-paste-pair').addEventListener('click', function () {
    var box = document.getElementById('gh-paste-pair-box');
    box.style.display = box.style.display === 'none' ? 'block' : 'none';
    if (box.style.display === 'block') {
      document.getElementById('input-gh-pair-code').focus();
    }
  });

  function applyPairCode(raw) {
    var m = String(raw).match(/\[SZOPING-GH:([A-Za-z0-9+/=\s_-]+)\]/);
    if (!m) {
      showToast('Niepoprawny kod parowania GitHub');
      return false;
    }
    try {
      var obj = JSON.parse(base64ToUtf8(m[1]));
      if (!obj.o || !obj.r || !obj.t) throw new Error('bad');
      ghConfig.owner = obj.o;
      ghConfig.repo = obj.r;
      ghConfig.token = obj.t;
      ghConfig.autoSync = true;
      saveGithubConfig();
      document.getElementById('input-gh-owner').value = ghConfig.owner;
      document.getElementById('input-gh-repo').value = ghConfig.repo;
      document.getElementById('input-gh-token').value = ghConfig.token;
      document.getElementById('gh-paste-pair-box').style.display = 'none';
      syncWithGithub({ successToast: 'Sparowano telefon i pobrano listy!' });
      return true;
    } catch (e) {
      showToast('Nie udało się odczytać kodu parowania');
      return false;
    }
  }

  document.getElementById('btn-gh-apply-pair').addEventListener('click', function () {
    var raw = document.getElementById('input-gh-pair-code').value.trim();
    applyPairCode(raw);
  });

  // Opcje listy
  document.getElementById('btn-folder-options').addEventListener('click', function () {
    document.getElementById('toggle-sort-checked').checked = !!state.settings.sortCheckedToBottom;
    openModal('modal-options');
  });

  document.getElementById('toggle-sort-checked').addEventListener('change', function (e) {
    state.settings.sortCheckedToBottom = !!e.target.checked;
    saveState(false);
    renderDetailView();
  });

  document.getElementById('opt-share-current-folder').addEventListener('click', function () {
    closeModal('modal-options');
    if (currentFolderId) openShareModal(currentFolderId);
  });

  document.getElementById('opt-uncheck-store').addEventListener('click', function () {
    var folder = getFolder(currentFolderId);
    var store = getStore(folder, currentStoreId);
    if (!store) return;
    var now = Date.now();
    for (var i = 0; i < store.items.length; i++) {
      store.items[i].checked = false;
      store.items[i].updatedAt = now;
    }
    store.updatedAt = now;
    touchFolder(folder);
    saveState(true);
    closeModal('modal-options');
    renderDetailView();
    showToast('Odznaczono wszystkie produkty');
  });

  document.getElementById('opt-clear-checked-store').addEventListener('click', function () {
    var folder = getFolder(currentFolderId);
    var store = getStore(folder, currentStoreId);
    if (!store) return;
    var now = Date.now();
    var removed = 0;
    store.items = store.items.filter(function (it) {
      if (it.checked) {
        state.deleted.items[it.id] = now;
        removed++;
        return false;
      }
      return true;
    });
    if (removed > 0) {
      store.updatedAt = now;
      touchFolder(folder);
      saveState(true);
    }
    closeModal('modal-options');
    renderDetailView();
    showToast(removed > 0 ? ('Usunięto ' + removed + ' zaznaczonych') : 'Brak zaznaczonych produktów');
  });

  document.getElementById('opt-edit-current-folder').addEventListener('click', function () {
    closeModal('modal-options');
    if (currentFolderId) openEditFolderModal(currentFolderId);
  });

  // Potwierdzenie usunięcia
  document.getElementById('btn-confirm-yes').addEventListener('click', function () {
    var cb = confirmCallback;
    confirmCallback = null;
    closeModal('modal-confirm');
    if (typeof cb === 'function') cb();
  });

  // Zamykanie modali
  document.addEventListener('click', function (e) {
    var closeBtn = e.target.closest('[data-close-modal]');
    if (closeBtn) {
      closeModal(closeBtn.getAttribute('data-close-modal'));
      return;
    }
    if (e.target.classList && e.target.classList.contains('modal-backdrop')) {
      e.target.classList.remove('open');
    }
  });

  // Przycisk Wstecz w Androidzie
  window.addEventListener('popstate', function () {
    var openModals = document.querySelectorAll('.modal-backdrop.open');
    if (openModals.length > 0) {
      closeAllModals();
      return;
    }
    if (elViewDetail.classList.contains('active')) {
      openFoldersView();
    }
  });

  /* ==================== START ==================== */
  loadGithubConfig();
  loadState();
  applyTheme();
  updateSyncUI();
  renderFoldersView();

  // Auto-sync przy uruchomieniu jeśli GitHub jest połączony
  if (isGithubConfigured() && ghConfig.autoSync) {
    setTimeout(function () {
      syncWithGithub({ silent: true });
    }, 600);
  }
})();
