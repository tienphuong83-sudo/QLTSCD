/* =====================================================================
   Bộ đọc file Excel chạy offline trong trình duyệt (không cần thư viện ngoài)
   - .xls  (Excel 97-2003, BIFF8; hỗ trợ cả BIFF5)
   - .xlsx (Excel 2007+)
   - .xls dạng HTML (file xuất từ chính phần mềm này) và .csv
   Kết quả: [{ name, hidden, rows: [[giá trị ô,...], ...] }]
   ===================================================================== */
(function (global) {
  'use strict';
  const END = 0xFFFFFFFA;

  /* ---------- Compound File Binary (vỏ chứa của file .xls) ---------- */
  function readCFB(buf) {
    const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
    const u32 = o => dv.getUint32(o, true), u16 = o => dv.getUint16(o, true);
    const ss = 1 << u16(0x1E), mss = 1 << u16(0x20);
    const nFat = u32(0x2C), dirStart = u32(0x30), cutoff = u32(0x38), miniFatStart = u32(0x3C);
    const difatStart = u32(0x44), nDifat = u32(0x48);
    const secOff = s => (s + 1) * ss;
    const fatSecs = [];
    for (let i = 0; i < 109 && fatSecs.length < nFat; i++) { const s = u32(0x4C + i * 4); if (s < END) fatSecs.push(s); }
    let d = difatStart;
    for (let k = 0; k < nDifat && d < END; k++) {
      const o = secOff(d);
      for (let i = 0; i < ss / 4 - 1 && fatSecs.length < nFat; i++) { const s = u32(o + i * 4); if (s < END) fatSecs.push(s); }
      d = u32(o + ss - 4);
    }
    const per = ss / 4, fat = new Uint32Array(fatSecs.length * per);
    fatSecs.forEach((s, i) => { const o = secOff(s); for (let j = 0; j < per && o + j * 4 + 4 <= buf.length; j++) fat[i * per + j] = u32(o + j * 4); });
    const chain = (start, table) => { const out = []; let s = start, g = 0; while (s < END && s < table.length && g++ < 5e6) { out.push(s); s = table[s]; } return out; };
    const readChain = start => {
      const secs = chain(start, fat), out = new Uint8Array(secs.length * ss);
      secs.forEach((s, i) => { const o = secOff(s); out.set(buf.subarray(o, Math.min(o + ss, buf.length)), i * ss); });
      return out;
    };
    const dir = readChain(dirStart), ddv = new DataView(dir.buffer);
    const entries = [];
    for (let o = 0; o + 128 <= dir.length; o += 128) {
      const nl = ddv.getUint16(o + 0x40, true); let name = '';
      for (let i = 0; i < nl / 2 - 1; i++) name += String.fromCharCode(ddv.getUint16(o + i * 2, true));
      entries.push({ name, type: dir[o + 0x42], start: ddv.getUint32(o + 0x74, true), size: ddv.getUint32(o + 0x78, true) });
    }
    let mini = null, miniFat = null;
    return function getStream(name) {
      const e = entries.find(x => x.type === 2 && x.name.toLowerCase() === name.toLowerCase());
      if (!e) return null;
      if (e.size < cutoff) {
        if (!mini) {
          mini = readChain(entries[0].start);
          const mf = readChain(miniFatStart), mdv = new DataView(mf.buffer);
          miniFat = new Uint32Array(mf.length / 4); for (let i = 0; i < miniFat.length; i++) miniFat[i] = mdv.getUint32(i * 4, true);
        }
        const secs = chain(e.start, miniFat), out = new Uint8Array(secs.length * mss);
        secs.forEach((s, i) => out.set(mini.subarray(s * mss, s * mss + mss), i * mss));
        return out.subarray(0, e.size);
      }
      return readChain(e.start).subarray(0, e.size);
    };
  }

  /* ---------- Bảng chuỗi dùng chung (SST) có thể bị chia qua các bản ghi CONTINUE ---------- */
  function parseSST(segs, out) {
    let si = 0, p = 8;
    const s0 = segs[0], uniq = (s0[4] | (s0[5] << 8) | (s0[6] << 16) | (s0[7] << 24)) >>> 0;
    const need = () => { while (si < segs.length && p >= segs[si].length) { si++; p = 0; } };
    const u8 = () => { need(); return si < segs.length ? segs[si][p++] : 0; };
    const u16 = () => u8() | (u8() << 8);
    const u32 = () => (u16() | (u16() << 16)) >>> 0;
    const skip = n => { while (n > 0) { need(); if (si >= segs.length) return; const k = Math.min(n, segs[si].length - p); p += k; n -= k; } };
    for (let k = 0; k < uniq; k++) {
      need(); if (si >= segs.length) break;
      const cch = u16(); let fl = u8(), rt = 0, ext = 0;
      if (fl & 8) rt = u16(); if (fl & 4) ext = u32();
      const parts = []; let left = cch;
      while (left > 0) {
        if (p >= segs[si].length) { si++; p = 0; if (si >= segs.length) break; fl = segs[si][p++]; }
        const a = segs[si], hi = fl & 1, avail = a.length - p, n = Math.min(left, hi ? avail >> 1 : avail);
        if (n === 0) { si++; p = 0; if (si >= segs.length) break; fl = segs[si][p++]; continue; }
        let s = '';
        if (hi) for (let i = 0; i < n; i++) s += String.fromCharCode(a[p + i * 2] | (a[p + i * 2 + 1] << 8));
        else for (let i = 0; i < n; i++) s += String.fromCharCode(a[p + i]);
        parts.push(s); p += hi ? n * 2 : n; left -= n;
      }
      out.push(parts.join(''));
      skip(rt * 4 + ext);
    }
  }

  /* ---------- Đọc các bản ghi BIFF ---------- */
  function readXLS(buf) {
    const get = readCFB(buf);
    const wb = get('Workbook') || get('Book');
    if (!wb) throw new Error('Không tìm thấy dữ liệu bảng tính trong file .xls');
    const dv = new DataView(wb.buffer, wb.byteOffset, wb.byteLength);
    let biff = 8, dec = new TextDecoder('windows-1252');
    const sheets = [], sst = [], byPos = {};
    let cur = null, depth = 0, pending = null;
    const latin1 = (o, n) => { let s = ''; for (let i = 0; i < n; i++) s += String.fromCharCode(wb[o + i]); return s; };
    const utf16 = (o, n) => { let s = ''; for (let i = 0; i < n; i++) s += String.fromCharCode(dv.getUint16(o + i * 2, true)); return s; };
    const xlStr = (o, lenBytes) => {
      const cch = lenBytes === 2 ? dv.getUint16(o, true) : wb[o]; o += lenBytes;
      if (biff < 8) return dec.decode(wb.subarray(o, o + cch));
      const fl = wb[o]; o++;
      if (fl & 8) o += 2; if (fl & 4) o += 4;
      return fl & 1 ? utf16(o, cch) : latin1(o, cch);
    };
    const setCell = (r, c, v) => { if (cur && depth === 1) (cur.rows[r] || (cur.rows[r] = []))[c] = v; };
    const tmp = new DataView(new ArrayBuffer(8));
    const rk = v => {
      let n;
      if (v & 2) n = v >> 2;
      else { tmp.setInt32(4, v & ~3, true); tmp.setInt32(0, 0, true); n = tmp.getFloat64(0, true); }
      return v & 1 ? n / 100 : n;
    };
    let o = 0;
    while (o + 4 <= wb.length) {
      const type = dv.getUint16(o, true), len = dv.getUint16(o + 2, true), d = o + 4;
      if (d + len > wb.length) break;
      switch (type) {
        case 0x0809: case 0x0409: case 0x0209: case 0x0009: {
          depth++;
          if (depth === 1) {
            const ver = dv.getUint16(d, true), dt = dv.getUint16(d + 2, true);
            if (type !== 0x0809 || ver === 0x0500) biff = 5;
            cur = dt === 0x10 ? (byPos[o] || null) : null;
          }
          break;
        }
        case 0x000A: depth--; if (depth <= 0) { depth = 0; cur = null; } break;
        case 0x0042: {
          const cp = dv.getUint16(d, true);
          const m = { 1258: 'windows-1258', 1252: 'windows-1252', 1250: 'windows-1250', 1251: 'windows-1251', 1200: 'utf-16le' };
          try { if (m[cp]) dec = new TextDecoder(m[cp]); } catch (e) { /* giữ mặc định */ }
          break;
        }
        case 0x0085: {
          const pos = dv.getUint32(d, true), vis = wb[d + 4], kind = wb[d + 5];
          const name = xlStr(d + 6, 1);
          if (kind === 0) { const s = { name, hidden: vis !== 0, rows: [] }; sheets.push(s); byPos[pos] = s; }
          break;
        }
        case 0x00FC: {
          const segs = [wb.subarray(d, d + len)]; let n = d + len;
          while (n + 4 <= wb.length && dv.getUint16(n, true) === 0x003C) { const l = dv.getUint16(n + 2, true); segs.push(wb.subarray(n + 4, n + 4 + l)); n += 4 + l; }
          parseSST(segs, sst);
          break;
        }
        case 0x00FD: setCell(dv.getUint16(d, true), dv.getUint16(d + 2, true), sst[dv.getUint32(d + 6, true)] ?? ''); break;
        case 0x0203: setCell(dv.getUint16(d, true), dv.getUint16(d + 2, true), dv.getFloat64(d + 6, true)); break;
        case 0x027E: setCell(dv.getUint16(d, true), dv.getUint16(d + 2, true), rk(dv.getInt32(d + 6, true))); break;
        case 0x00BD: {
          const r = dv.getUint16(d, true), c0 = dv.getUint16(d + 2, true), n = (len - 6) / 6;
          for (let i = 0; i < n; i++) setCell(r, c0 + i, rk(dv.getInt32(d + 4 + i * 6 + 2, true)));
          break;
        }
        case 0x0204: case 0x00D6: setCell(dv.getUint16(d, true), dv.getUint16(d + 2, true), xlStr(d + 6, 2)); break;
        case 0x0006: {
          const r = dv.getUint16(d, true), c = dv.getUint16(d + 2, true);
          if (dv.getUint16(d + 12, true) === 0xFFFF) {
            if (wb[d + 6] === 0) pending = [r, c];
            else if (wb[d + 6] === 1) setCell(r, c, wb[d + 8] ? 'TRUE' : 'FALSE');
          } else setCell(r, c, dv.getFloat64(d + 6, true));
          break;
        }
        case 0x0207: if (pending) setCell(pending[0], pending[1], xlStr(d, 2)); pending = null; break;
      }
      o = d + len;
    }
    return sheets.map(s => ({ name: s.name, hidden: s.hidden, rows: Array.from(s.rows, r => r ? Array.from(r, v => v ?? '') : []) }));
  }

  /* ---------- .xlsx (zip + XML) ---------- */
  async function unzip(buf) {
    const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
    let e = buf.length - 22; while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new Error('File .xlsx bị hỏng');
    const n = dv.getUint16(e + 10, true); let o = dv.getUint32(e + 16, true); const files = {};
    for (let i = 0; i < n; i++) {
      const method = dv.getUint16(o + 10, true), csize = dv.getUint32(o + 20, true), nl = dv.getUint16(o + 28, true),
        el = dv.getUint16(o + 30, true), cl = dv.getUint16(o + 32, true), lo = dv.getUint32(o + 42, true);
      files[new TextDecoder().decode(buf.subarray(o + 46, o + 46 + nl))] = { method, csize, lo };
      o += 46 + nl + el + cl;
    }
    return async name => {
      const f = files[name]; if (!f) return null;
      const ln = dv.getUint16(f.lo + 26, true), le = dv.getUint16(f.lo + 28, true), st = f.lo + 30 + ln + le;
      const data = buf.subarray(st, st + f.csize);
      if (f.method === 0) return new TextDecoder().decode(data);
      const ds = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      return await new Response(ds).text();
    };
  }
  async function readXLSX(buf) {
    const get = await unzip(buf), P = s => new DOMParser().parseFromString(s, 'application/xml');
    const wbx = P(await get('xl/workbook.xml'));
    const rels = P((await get('xl/_rels/workbook.xml.rels')) || '<r/>'), relMap = {};
    for (const r of rels.getElementsByTagName('Relationship')) relMap[r.getAttribute('Id')] = r.getAttribute('Target');
    const ssx = await get('xl/sharedStrings.xml');
    const ss = ssx ? [...P(ssx).getElementsByTagName('si')].map(si => [...si.getElementsByTagName('t')].map(t => t.textContent).join('')) : [];
    const out = [];
    for (const sh of wbx.getElementsByTagName('sheet')) {
      const rid = sh.getAttribute('r:id') || sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
      let t = relMap[rid] || ''; t = t.startsWith('/') ? t.slice(1) : 'xl/' + t;
      const x = await get(t); if (!x) continue;
      const rows = [];
      for (const c of P(x).getElementsByTagName('c')) {
        const m = (c.getAttribute('r') || '').match(/^([A-Z]+)(\d+)$/); if (!m) continue;
        let col = 0; for (const ch of m[1]) col = col * 26 + ch.charCodeAt(0) - 64;
        const r = +m[2] - 1, tp = c.getAttribute('t'), v = c.getElementsByTagName('v')[0];
        let val = '';
        if (tp === 's') val = ss[+(v && v.textContent)] ?? '';
        else if (tp === 'inlineStr') val = [...c.getElementsByTagName('t')].map(t => t.textContent).join('');
        else if (tp === 'str' || tp === 'e') val = v ? v.textContent : '';
        else if (tp === 'b') val = v && v.textContent === '1' ? 'TRUE' : 'FALSE';
        else if (v) val = +v.textContent;
        (rows[r] || (rows[r] = []))[col - 1] = val;
      }
      const state = sh.getAttribute('state');
      out.push({ name: sh.getAttribute('name'), hidden: !!state && state !== 'visible', rows: Array.from(rows, r => r ? Array.from(r, v => v ?? '') : []) });
    }
    return out;
  }

  /* ---------- .xls dạng HTML ---------- */
  function readHTMLTables(text) {
    const doc = new DOMParser().parseFromString(text, 'text/html'), rows = [];
    doc.querySelectorAll('tr').forEach(tr => {
      const r = [];
      tr.querySelectorAll('td,th').forEach(td => { r.push(td.textContent.trim()); const cs = +td.getAttribute('colspan') || 1; for (let i = 1; i < cs; i++) r.push(''); });
      rows.push(r);
    });
    return [{ name: 'Sheet1', hidden: false, rows }];
  }

  async function readWorkbook(file) {
    const buf = new Uint8Array(await file.arrayBuffer());
    if (buf[0] === 0xD0 && buf[1] === 0xCF && buf[2] === 0x11 && buf[3] === 0xE0) return readXLS(buf);
    if (buf[0] === 0x50 && buf[1] === 0x4B) return await readXLSX(buf);
    const text = new TextDecoder('utf-8').decode(buf);
    if (/^\s*(﻿)?\s*</.test(text)) return readHTMLTables(text);
    return [{ name: file.name.replace(/\.[^.]+$/, ''), hidden: false, rows: global.parseCSV(text) }];
  }

  global.readWorkbook = readWorkbook;
})(window);
