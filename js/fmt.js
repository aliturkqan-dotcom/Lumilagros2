/* Dərslik yazılışı: \f{a}{b} kəsr, \r{x} kök. fmt() -> HTML, plain() -> düz mətn */
const E = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
function grp(s, i) { let d = 0, j = i; for (; j < s.length; j++) { if (s[j] === "{") d++; else if (s[j] === "}") { d--; if (!d) break; } } return [s.slice(i + 1, j), j + 1]; }
export function fmt(s) {
  s = String(s); let out = "", i = 0;
  while (i < s.length) {
    if (s.startsWith("\\f{", i)) { let a, b; [a, i] = grp(s, i + 2); [b, i] = grp(s, i); out += `<span class="fr"><span class="nu">${fmt(a)}</span><span class="de">${fmt(b)}</span></span>`; }
    else if (s.startsWith("\\r{", i)) { let a; [a, i] = grp(s, i + 2); out += `<span class="rd">√<span class="rb">${fmt(a)}</span></span>`; }
    else out += E(s[i++]);
  }
  return out;
}
export function plain(s) {
  s = String(s); let out = "", i = 0;
  while (i < s.length) {
    if (s.startsWith("\\f{", i)) { let a, b; [a, i] = grp(s, i + 2); [b, i] = grp(s, i); const w = x => /^[\d,]+$|^\w$/.test(x) ? x : "(" + x + ")"; out += w(plain(a)) + "/" + w(plain(b)); }
    else if (s.startsWith("\\r{", i)) { let a; [a, i] = grp(s, i + 2); const p = plain(a); out += "√" + (/^[\d,]+$|^\w$/.test(p) ? p : "(" + p + ")"); }
    else out += s[i++];
  }
  return out;
}
