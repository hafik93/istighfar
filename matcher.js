/* Turns a speech transcript into a number of Istighfar. Lenient on
   pronunciation, but ordinary talk must not count. */
(function (root) {
  function normalize(s) {
    return String(s).toLowerCase()
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '') // harakat
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ﷲ/g, 'الله')
      .replace(/[^a-z\u0621-\u064A]+/g, ' ')
      .trim();
  }
  // Close pronunciations count too, with or without "Allah".
  const ARABIC = /(^| )و?ا?[سشص]تي?[غخقك]ف(ي)?ر( ?(ال?له|الا|لا))?(?![\u0621-\u064A])/g;
  const LATIN = /\b(a?(s|sh))?ta ?(gh|g|kh|k)[aeiou]{0,2}[fp][aeiou]{0,2}r+( ?[aeiou]? ?l{1,2}[aeiou]{1,2}h?)?\b/g;
  function countIstighfar(text) {
    const t = normalize(text);
    return (t.match(ARABIC) || []).length + (t.match(LATIN) || []).length;
  }
  root.countIstighfar = countIstighfar;
  if (typeof module !== 'undefined') module.exports = { countIstighfar, normalize };
})(typeof window !== 'undefined' ? window : globalThis);
