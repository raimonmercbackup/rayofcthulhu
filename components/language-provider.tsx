"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { messages, type Language, type MessageKey } from "@/lib/i18n";
import { translateInterfaceText } from "@/lib/interface-translations";

const LanguageContext = createContext<{
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: MessageKey) => string;
} | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("es");
  const previousLanguage = useRef<Language>("es");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("ray-language");
      if (saved === "es" || saved === "ca" || saved === "en") setLanguageState(saved);
    } catch (error) {
      console.warn("No se pudo leer el idioma guardado.", error);
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    try {
      window.localStorage.setItem("ray-language", next);
    } catch (error) {
      console.warn("No se pudo guardar el idioma.", error);
    }
  }, []);

  const t = useCallback((key: MessageKey) => messages[language][key], [language]);

  useEffect(() => {
    const body = document.body;
    const localizedMessages = new Set(
      Object.values(messages[language]).map((value) => value.replace(/\s+/g, " ").trim()),
    );
    const shouldSkip = (element: Element | null) =>
      !element ||
      Boolean(element.closest('[translate="no"], [contenteditable="true"]')) ||
      ["SCRIPT", "STYLE", "NOSCRIPT"].includes(element.tagName);

    const translateAttributes = (element: Element) => {
      if (shouldSkip(element)) return;
      for (const attribute of ["alt", "aria-description", "aria-label", "placeholder", "title"]) {
        const value = element.getAttribute(attribute);
        if (!value) continue;
        if (localizedMessages.has(value.replace(/\s+/g, " ").trim())) continue;
        const translated = translateInterfaceText(value, language, previousLanguage.current);
        if (translated !== value) element.setAttribute(attribute, translated);
      }
    };

    const translateNode = (node: Node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        if (shouldSkip(node.parentElement)) return;
        const value = node.textContent ?? "";
        if (localizedMessages.has(value.replace(/\s+/g, " ").trim())) return;
        const translated = translateInterfaceText(value, language, previousLanguage.current);
        if (translated !== value) node.textContent = translated;
        return;
      }
      if (node.nodeType !== Node.ELEMENT_NODE) return;
      const element = node as Element;
      if (shouldSkip(element)) return;
      translateAttributes(element);
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      let textNode: Node | null;
      while ((textNode = walker.nextNode())) translateNode(textNode);
      element.querySelectorAll("*").forEach(translateAttributes);
    };

    translateNode(body);
    previousLanguage.current = language;
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        if (record.type === "characterData") translateNode(record.target);
        if (record.type === "attributes" && record.target instanceof Element) {
          translateAttributes(record.target);
        }
        for (const addedNode of record.addedNodes) translateNode(addedNode);
      }
    });
    observer.observe(body, {
      attributes: true,
      attributeFilter: ["alt", "aria-description", "aria-label", "placeholder", "title"],
      characterData: true,
      childList: true,
      subtree: true,
    });
    return () => observer.disconnect();
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("LanguageProvider is required.");
  return context;
}

