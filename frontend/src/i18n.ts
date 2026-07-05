import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      welcome: 'Welcome to LimitYok',
      register: 'Register',
      login: 'Login',
      guestLogin: 'Guest Login',
      email: 'Email',
      password: 'Password',
      // Add more translations here
    },
  },
  tr: {
    translation: {
      welcome: 'LimitYok\'a Hoş Geldiniz',
      register: 'Kayıt Ol',
      login: 'Giriş Yap',
      guestLogin: 'Misafir Girişi',
      email: 'E-posta',
      password: 'Şifre',
      // Add more translations here
    },
  },
};

i18next.use(initReactI18next).init({
  resources,
  lng: 'en', // default language
  interpolation: {
    escapeValue: false,
  },
});

export default i18next;
