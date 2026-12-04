/** Outbound share links for a page, every parameter URL-encoded. Order as before. */
export function shareLinks(url: string, title: string, description: string): { name: string; href: string }[] {
  const e = encodeURIComponent;
  const quoted = `"${description}"`;
  return [
    { name: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${e(url)}&quote=${e(quoted)}` },
    { name: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${e(url)}` },
    { name: 'Twitter', href: `https://twitter.com/intent/tweet?text=${e(`${quoted} ${url}`)}` },
    { name: 'Tumblr', href: `https://www.tumblr.com/widgets/share/tool/preview?posttype=link&canonicalUrl=${e(url)}&title=${e(title)}&caption=${e(description)}` },
    { name: 'WhatsApp', href: `https://api.whatsapp.com/send?text=${e(`${quoted}\n\n${url}`)}` },
    { name: 'Telegram', href: `https://telegram.me/share/url?url=${e(url)}&text=${e(`\n${quoted}`)}` }
  ];
}
