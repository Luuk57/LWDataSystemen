// Firebase configuratie voor project: lwsysteen
window.LW_FIREBASE_CONFIG = {
  apiKey: "AIzaSyAMKGa3eAuRdYUZT3HBsfINif22XERpc0E",
  authDomain: "lwsysteen.firebaseapp.com",
  databaseURL: "https://lwsysteen-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "lwsysteen",
  storageBucket: "lwsysteen.firebasestorage.app",
  messagingSenderId: "46144099117",
  appId: "1:46144099117:web:88169376eed7c47530b9a4"
};

(function initFirebaseHelper() {
  let db = null;

  function ensureInit() {
    if (db) return db;
    if (window.firebase && window.LW_FIREBASE_CONFIG) {
      if (!firebase.apps.length) {
        firebase.initializeApp(window.LW_FIREBASE_CONFIG);
      }
      db = firebase.database();
    }
    return db;
  }

  function getLocalFallback(path) {
    try {
      const raw = localStorage.getItem('lw_fb_' + path);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function setLocalFallback(path, val) {
    try {
      localStorage.setItem('lw_fb_' + path, JSON.stringify(val));
    } catch (e) {}
  }

  window.LWDB = {
    isConnected: function() {
      return !!ensureInit();
    },
    set: function(path, data) {
      setLocalFallback(path, data);
      const database = ensureInit();
      if (!database) return Promise.resolve({ offline: true });
      return database.ref(path).set(data).catch(() => ({ offline: true }));
    },
    push: function(path, data) {
      const list = getLocalFallback(path) || [];
      const id = 'id_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
      const itemWithId = Object.assign({ _id: id }, data);
      list.unshift(itemWithId);
      setLocalFallback(path, list);

      const database = ensureInit();
      if (!database) return Promise.resolve({ key: id, offline: true });
      const newRef = database.ref(path).push();
      return newRef.set(data)
        .then(() => ({ key: newRef.key }))
        .catch(() => ({ key: id, offline: true }));
    },
    getOnce: function(path) {
      const database = ensureInit();
      if (!database) return Promise.resolve(getLocalFallback(path));
      return database.ref(path).once('value')
        .then((snap) => {
          const val = snap.val();
          if (val !== null) setLocalFallback(path, val);
          return val !== null ? val : getLocalFallback(path);
        })
        .catch(() => getLocalFallback(path));
    }
  };
})();
