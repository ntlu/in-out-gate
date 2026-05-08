import {defineRouting} from 'next-intl/routing';

export const routing = defineRouting({
  // A list of all locales that are supported
  locales: ['vi', 'en', 'cn'],

  // Used when no locale matches
  defaultLocale: 'vi',
  
  // No locale prefix in the URL
  localePrefix: 'never'
});
