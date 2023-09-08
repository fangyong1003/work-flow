import translations from '@/i18n/zn.js';

export default function translateLocale(template, replacements) {
  replacements = replacements || {};
  // Translate
  template = translations[template] || template;
  // Replace
  return template && template.replace(/{([^}]+)}/g, function (_, key) {
    return replacements[key] || '{' + key + '}';
  });
}