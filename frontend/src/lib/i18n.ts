export type Language = 'tr' | 'en';

const translations = {
  nav: {
    home: {
      tr: 'Ana Sayfa',
      en: 'Home'
    },
    play: {
      tr: 'Oyna',
      en: 'Play'
    },
    leaderboard: {
      tr: 'Sıralama',
      en: 'Leaderboard'
    },
    profile: {
      tr: 'Profil',
      en: 'Profile'
    },
    quickJoin: {
      tr: 'Hızlı Katıl',
      en: 'Quick Join'
    },
    login: {
      tr: 'Giriş',
      en: 'Login'
    },
    register: {
      tr: 'Kayıt Ol',
      en: 'Register'
    },
    logout: {
      tr: 'Çıkış',
      en: 'Logout'
    }
  },
  home: {
    hero: {
      title: {
        tr: 'PriceGuess - Gerçek Fiyatı Tahmin Et',
        en: 'PriceGuess - Guess the Real Price'
      },
      playNow: {
        tr: 'Hemen Oyna',
        en: 'Play Now'
      },
      createRoom: {
        tr: 'Oda Oluştur',
        en: 'Create Room'
      },
      joinRoom: {
        tr: 'Odaya Katıl',
        en: 'Join Room'
      },
      subtitle: {
        tr: 'Arkadaşlarınla rekabet et, fiyat tahmin yeteneklerini göster ve ödüller kazan!',
        en: 'Compete with friends, show off your price guessing skills and win rewards!'
      }
    },
    statistics: {
      title: {
        tr: 'İstatistikler',
        en: 'Statistics'
      },
      playersOnline: {
        tr: 'Çevrimiçi Oyuncu',
        en: 'Players Online'
      },
      activeRooms: {
        tr: 'Aktif Oda',
        en: 'Active Rooms'
      },
      gamesPlayed: {
        tr: 'Oynanan Oyun',
        en: 'Games Played'
      }
    },
    categories: {
      title: {
        tr: 'Popüler Kategoriler',
        en: 'Trending Categories'
      }
    },
    winners: {
      title: {
        tr: 'Son Kazananlar',
        en: 'Recent Winners'
      }
    }
  },
  common: {
    loading: {
      tr: 'Yükleniyor...',
      en: 'Loading...'
    },
    error: {
      tr: 'Hata',
      en: 'Error'
    },
    success: {
      tr: 'Başarılı',
      en: 'Success'
    },
    cancel: {
      tr: 'İptal',
      en: 'Cancel'
    },
    save: {
      tr: 'Kaydet',
      en: 'Save'
    },
    delete: {
      tr: 'Sil',
      en: 'Delete'
    },
    edit: {
      tr: 'Düzenle',
      en: 'Edit'
    },
    search: {
      tr: 'Ara',
      en: 'Search'
    },
    filter: {
      tr: 'Filtrele',
      en: 'Filter'
    },
    sort: {
      tr: 'Sırala',
      en: 'Sort'
    },
    refresh: {
      tr: 'Yenile',
      en: 'Refresh'
    },
    more: {
      tr: 'Daha Fazla',
      en: 'More'
    },
    less: {
      tr: 'Daha Az',
      en: 'Less'
    },
    show: {
      tr: 'Göster',
      en: 'Show'
    },
    hide: {
      tr: 'Gizle',
      en: 'Hide'
    },
    open: {
      tr: 'Aç',
      en: 'Open'
    },
    close: {
      tr: 'Kapat',
      en: 'Close'
    },
    back: {
      tr: 'Geri',
      en: 'Back'
    },
    next: {
      tr: 'İleri',
      en: 'Next'
    },
    previous: {
      tr: 'Önceki',
      en: 'Previous'
    },
    submit: {
      tr: 'Gönder',
      en: 'Submit'
    },
    reset: {
      tr: 'Sıfırla',
      en: 'Reset'
    },
    clear: {
      tr: 'Temizle',
      en: 'Clear'
    },
    select: {
      tr: 'Seç',
      en: 'Select'
    },
    deselect: {
      tr: 'Seçimi Kaldır',
      en: 'Deselect'
    },
    all: {
      tr: 'Tümü',
      en: 'All'
    },
    none: {
      tr: 'Hiçbiri',
      en: 'None'
    },
    yes: {
      tr: 'Evet',
      en: 'Yes'
    },
    no: {
      tr: 'Hayır',
      en: 'No'
    },
    maybe: {
      tr: 'Belki',
      en: 'Maybe'
    },
    true: {
      tr: 'Doğru',
      en: 'True'
    },
    false: {
      tr: 'Yanlış',
      en: 'False'
    },
    enabled: {
      tr: 'Etkin',
      en: 'Enabled'
    },
    disabled: {
      tr: 'Devre Dışı',
      en: 'Disabled'
    },
    active: {
      tr: 'Aktif',
      en: 'Active'
    },
    inactive: {
      tr: 'İnaktif',
      en: 'Inactive'
    },
    online: {
      tr: 'Çevrimiçi',
      en: 'Online'
    },
    offline: {
      tr: 'Çevrimdışı',
      en: 'Offline'
    },
    public: {
      tr: 'Herkese Açık',
      en: 'Public'
    },
    private: {
      tr: 'Özel',
      en: 'Private'
    },
    required: {
      tr: 'Gerekli',
      en: 'Required'
    },
    optional: {
      tr: 'İsteğe Bağlı',
      en: 'Optional'
    }
  }
} as const;

// Translation helper function
export function t(key: string, lang: Language = 'en'): string {
  const keys = key.split('.');
  let value: any = translations;
  
  for (const k of keys) {
    value = value[k];
    if (value === undefined) {
      console.warn(`Translation key not found: ${key}`);
      return key;
    }
  }
  
  return value[lang] || value['en'] || key;
}

// Hook for using translations
export function useTranslation(lang: Language = 'en') {
  return {
    t: (key: string) => t(key, lang),
    lang
  };
}
