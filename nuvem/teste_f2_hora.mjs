// Roda o teste_f2.mjs com o relógio de mentira parado na madrugada (00:30 de Brasília).
// Motivo (03/12): alguns cenários (S21, S30, "Bom dia") usam a hora de verdade; de manhã e à tarde eles falham sem ter erro na nuvem.
// Uso: node --no-warnings nuvem/teste_f2_hora.mjs
const RD = Date; const h = RD.now() / 3600000 % 24; const off = (((3.5 - h) % 24) + 24) % 24 * 3600000;
class FD extends RD { constructor(...a) { if (a.length) super(...a); else super(RD.now() + off); } static now() { return RD.now() + off; } }
globalThis.Date = FD;
await import('./teste_f2.mjs');
