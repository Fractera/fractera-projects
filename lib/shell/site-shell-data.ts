import "server-only"
import { getAppConfig } from "@/config/app-config"
import { resolveSocialLinks, socialHref } from "@/config/app-config.defaults"
import { featureOn } from "@/config/platform-config"
import { getAvailableLanguages, DEFAULT_LANGUAGE } from "@/config/translations/translations.config"
import { LANGUAGE_REGIONS } from "@/config/translations/language-metadata"
import { isUploadedIcon } from "@/lib/socials/catalogue"
import { topMenuUi } from "@/components/menu/top/top-menu.i18n"
import { footerLabels, widthLabels } from "@/components/menu/footer/footer-menu.i18n"
import type { ShellData } from "@/components/shell/shell-types"

// The header of this public project page, as on design.fractera.ai (Roma, 2026-12-17): the brand and links to the landing's own
// sections — no node element menus and no sign-in.
function sectionLinks(lang: string): ShellData["top"] {
  const names = lang === "ru" ? ["Как это работает", "Сравнение", "Вопросы"] : ["How it works", "Comparison", "Questions"]
  return ["hub", "compare", "faq"].map((id, order) => ({ slug: id, label: names[order], order, childrenAsDropdown: false, roles: "", children: [], href: `/${lang}#${id}` }))
}

// The footer of this public project page, as on design.fractera.ai (Roma, 2026-12-17): the four legal pages of fractera.ai, not the
// site's own menu. The shared settings stay as they are.
function legalLinks(lang: string): ShellData["footer"] {
  const l = lang === "ru" ? "ru" : "en"
  const names = l === "ru" ? ["Конфиденциальность", "Условия", "Cookies", "Доступность"] : ["Privacy", "Terms", "Cookies", "Accessibility"]
  return ["privacy", "terms", "cookies", "accessibility"].map((slug, order) => ({ slug, label: names[order], order, childrenAsDropdown: false, roles: "", children: [], href: `https://fractera.ai/${l}/${slug}` }))
}

// ДАННЫЕ ОБОЛОЧКИ ПРОЕКТА ИЗ НАСТРОЕК САЙТА (шаг 285-3).
//
// 🔒 ОДНА ФУНКЦИЯ ДЛЯ ДВУХ ПОТРЕБИТЕЛЕЙ: шапка и подвал самого сайта рисуют из неё, и она же отдаётся всем
// службам статической дверью `/api/shell/<язык>`. Две сборки одних и тех же данных разошлись бы в первый же
// день правки — ровно это и дало «калейдоскоп» до 285.
//
// 🔒 АДРЕСА — ОТНОСИТЕЛЬНЫЕ САЙТУ (`/m2m`, `/ru/architect`): служба, рисующая оболочку у себя, делает их
// абсолютными на адрес сайта (`absolutize` в её клиенте двери).
export function siteShellData(lang: string): ShellData {
  const cfg = getAppConfig()
  const ui = footerLabels(lang)
  const width = widthLabels(lang)
  const languages = getAvailableLanguages()

  const socials = featureOn("socials")
    ? resolveSocialLinks(cfg.seo).map((link) => {
        const uploaded = isUploadedIcon(link.icon)
        // Ключ значка: загруженная картинка → её адрес; иначе явно выбранный ключ → историческое имя из `id`.
        return { href: socialHref(link), label: link.name, icon: uploaded ? (link.icon as string) : (link.icon || link.id) }
      })
    : []

  return {
    lang,
    brand: cfg.short_name ?? "",
    logo: cfg.logo || null,
    home: `/${lang}`,
    menuOn: true,
    top: sectionLinks(lang),
    footer: legalLinks(lang),
    account: null,
    toggles: { theme: featureOn("themeToggle"), width: featureOn("widthToggle"), language: featureOn("languageSwitcher") },
    words: {
      menu: topMenuUi(lang).menu,
      footerPages: "", // the legal links stand without a heading, as on design.fractera.ai
      rights: ui.rights,
      system: ui.system,
      light: ui.light,
      dark: ui.dark,
      social: ui.social,
      wide: width.wide,
      normal: width.normal,
    },
    socials,
    address: cfg.geo?.address || null,
    languages: languages.map((l) => ({
      code: l.code,
      nativeName: l.nativeName,
      englishName: l.englishName,
      flag: l.flag,
      regions: [...l.regions],
      ...(l.regionFlags ? { regionFlags: { ...(l.regionFlags as Record<string, string>) } } : {}),
    })),
    regions: [...LANGUAGE_REGIONS],
    defaultLang: DEFAULT_LANGUAGE,
  }
}
