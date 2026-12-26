// Every address the app opens is made here. It only opens links, it never reads the sites.

// Turns what he pasted into a safe web address, or '' if there is none.
// Handles shared text such as "Look at this https://www.iaai.com/...".
export function cleanLink(text) {
  const s = (text || '').trim();
  const found = s.match(/https?:\/\/\S+/i)?.[0] ?? (/^[\w-]+(\.[\w-]+)+([/?#]\S*)?$/.test(s) ? 'https://' + s : '');
  try {
    return found ? new URL(found).href : '';
  } catch {
    return '';
  }
}

// Reads text shared or pasted from IAAI: the link, and the name if it starts with a year.
export function readShared(text) {
  const words = (text || '').replace(/https?:\/\/\S+/gi, ' ').split(/[|\n]/).map((s) => s.replace(/\s+/g, ' ').trim());
  const name = words.map((s) => s.match(/\b(19|20)\d\d [\p{L}\d].*/u)?.[0]).find(Boolean) ?? '';
  return { link: cleanLink(text), name: name.slice(0, 80) };
}

// Two links to the same IAAI car, even if one has extra bits at the end.
export const sameCar = (a, b) => {
  const key = (link) => cleanLink(link).toLowerCase().replace(/[?#].*$/, '').replace(/\/$/, '').replace('://www.', '://');
  return !!key(a) && key(a) === key(b);
};

// IAAI's own menu uses this kind of link. It can only turn on one filter.
export const iaaiSearch = (group, value) => `https://www.iaai.com/Search?queryFilterValue=${encodeURIComponent(value)}&queryFilterGroup=${group}`;

// _sop=15 is eBay's "price + shipping: lowest first".
export const ebayLink = (carName, partName) =>
  'https://www.ebay.com/sch/i.html?' + new URLSearchParams({ _nkw: `${carName} ${partName}`.trim(), _sop: '15' });

const digitsOf = (phone) => String(phone ?? '')
  .replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x660)
  .replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 0x6f0)
  .replace(/[^\d+]/g, '');

export function callLink(phone) {
  const n = digitsOf(phone);
  return /\d{3}/.test(n) ? 'tel:' + n : '';
}

// WhatsApp needs the country code. A US number (10 digits) and an Iraqi mobile (07...)
// are clear. Anything else gives '' so we never message a wrong number.
export function whatsappLink(phone) {
  let n = digitsOf(phone);
  if (/^(\+|00)/.test(n)) n = n.replace(/^(\+|00)/, '');
  else if (/^[2-9]\d{9}$/.test(n)) n = '1' + n;
  else if (/^07\d{9}$/.test(n)) n = '964' + n.slice(1);
  else if (!/^1[2-9]\d{9}$/.test(n)) return '';
  return /^[1-9]\d{7,14}$/.test(n) ? 'https://wa.me/' + n : '';
}
