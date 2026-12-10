const HTML_TAG_REGEX = /<\/?[a-z][a-z0-9]*(?:\s[^>]*)?>/i;
const KNOWN_HTML_TAG_REGEX = /<\/?(?:p|br|strong|b|em|i|u|s|h[1-6]|ul|ol|li|blockquote|a|img|div|span|hr)\b[^>]*>/i;
const ESCAPED_HTML_TAG_REGEX = /&lt;\/?(?:p|br|strong|b|em|i|u|s|h[1-6]|ul|ol|li|blockquote|a|img|div|span|hr)\b[^&]*&gt;/i;

/**
 * Verifica se uma string contém marcação HTML (ex.: saída do RichTextEditor).
 */
export const hasHtmlTags = (input?: string | null): boolean => {
  if (!input) return false;
  return HTML_TAG_REGEX.test(input);
};

/**
 * Verifica se o texto plano contém tags HTML conhecidas (ex.: código HTML copiado/colado).
 */
export const hasKnownHtmlTags = (input?: string | null): boolean => {
  if (!input) return false;
  return KNOWN_HTML_TAG_REGEX.test(input);
};

/**
 * Se o conteúdo tiver tags HTML escapadas (&lt;p&gt;, &lt;strong&gt;, etc.) fora de blocos de código,
 * decodifica para HTML real para que seja renderizado corretamente em vez de exibir código na tela.
 */
export const decodeEscapedHtmlIfPresent = (input?: string | null): string => {
  if (!input) return '';
  if (/<(pre|code)\b/i.test(input)) return input;
  if (!ESCAPED_HTML_TAG_REGEX.test(input)) return input;

  return input
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&amp;/gi, '&');
};

/**
 * Remove tags HTML e decodifica entidades HTML para exibição em texto simples
 * (ex.: resumos em cards, listagens e meta tags SEO).
 */
export const stripHtml = (input?: string | null): string => {
  if (!input) return '';

  let current = input;

  // Executa até 2 passes para limpar inclusive HTML que tenha sido escapado (&lt;p&gt;...&lt;/p&gt;)
  for (let pass = 0; pass < 2; pass++) {
    const spaced = current
      .replace(/<br\s*\/?>/gi, ' ')
      .replace(/<\/(p|div|h[1-6]|li|tr|blockquote|section|article)>/gi, ' ');

    if (typeof DOMParser !== 'undefined') {
      const doc = new DOMParser().parseFromString(spaced, 'text/html');
      current = doc.body.textContent || '';
    } else {
      current = spaced
        .replace(/<[^>]*>/g, '')
        .replace(/&nbsp;/gi, ' ')
        .replace(/&amp;/gi, '&')
        .replace(/&lt;/gi, '<')
        .replace(/&gt;/gi, '>')
        .replace(/&quot;/gi, '"')
        .replace(/&#39;/gi, "'");
    }

    if (!hasHtmlTags(current)) {
      break;
    }
  }

  return current.replace(/\s+/g, ' ').trim();
};
