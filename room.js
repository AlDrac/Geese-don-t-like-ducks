// Связь между игроками для версии вне Claude. Даёт игре тот же интерфейс, что и «комната» Claude: window.claude.use('room').
// Браузеры соединяются напрямую (WebRTC), каждый с каждым. Бесплатный сервер PeerJS только знакомит их по коду игры.
// «Дверь» – запись на сервере PeerJS с кодом игры. Её держит один из игроков и выдаёт новичкам список остальных.
// Если он ушёл, дверь открывает другой, поэтому игра живёт, пока в ней есть хоть кто-то.
(() => {
  const PREFIX = 'gusi-utok-15-', MAX = 4, BEAT = 2000, QUIET = 12000, FORGET = 60000;   // мс: пульс, после какого молчания игрок считается ушедшим, сколько пытаться вернуть связь
  const fail = code => Object.assign(new Error(code), { code }), now = () => performance.now();
  // свой сервер знакомств можно указать в адресе страницы: ?peer=example.com:443
  const options = () => { const own = new URLSearchParams(location.search).get('peer'); if (!own) return {}; const [host, port] = own.split(':'); return { host, port: +port || 443, path: '/', secure: location.protocol === 'https:' }; };
  const load = () => window.Peer ? Promise.resolve() : new Promise((ok, no) => {
    const urls = ['peerjs.min.js', 'https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js'];
    const next = () => { const u = urls.shift(); if (!u) return no(fail('network')); const s = document.createElement('script'); s.src = u; s.onload = () => window.Peer ? ok() : next(); s.onerror = next; document.head.append(s); }; next();
  });
  const isId = v => typeof v === 'string' && /^[\w-]{1,64}$/.test(v);
  function openPeer(id) {                                                  // запись на сервере PeerJS; без id сервер выдаёт случайный
    return new Promise((ok, no) => {
      const p = id ? new Peer(id, options()) : new Peer(options()), timer = setTimeout(() => { p.destroy(); no(fail('network')); }, 15000); let open = false;
      p.on('open', () => { if (open) return; open = true; clearTimeout(timer); ok(p); });
      p.on('error', e => { if (open) return; clearTimeout(timer); p.destroy(); no(fail(e.type === 'unavailable-id' ? 'taken' : 'network')); });
      p.on('disconnected', () => setTimeout(() => { if (open && !p.destroyed && p.disconnected) try { p.reconnect(); } catch {} }, 1500));   // сервер нужен, чтобы могли войти новые игроки
    });
  }
  function askDoor(peer, code) {                                           // постучать: кто сейчас в игре?
    return new Promise((ok, no) => {
      const c = peer.connect(PREFIX + code, { reliable: true, serialization: 'json' }), stop = () => { clearTimeout(timer); peer.off('error', miss); setTimeout(() => c.close(), 300); };
      const miss = e => { if (e.type === 'peer-unavailable' && String(e.message).includes(PREFIX + code)) { stop(); no(fail('no_game')); } }, timer = setTimeout(() => { stop(); no(fail('no_link')); }, 8000);
      peer.on('error', miss); c.on('data', m => { stop(); m?.full ? no(fail('full')) : ok((Array.isArray(m?.all) ? m.all : []).filter(isId).slice(0, MAX)); });
    });
  }

  async function join(name, { host = false } = {}) {
    const code = name.replace(/\D/g, ''); let door = null, left = false, opening = false, snapshot = null, pending = false;
    if (host) door = await openPeer(PREFIX + code);
    let me; try { me = await openPeer(); } catch (e) { door?.destroy(); throw e; }
    const links = new Map(), listeners = new Set();                        // links: игрок → { conns, presence, seen, near – с кем связан он сам, door }
    const self = { peer: me.id, by: null, isMe: true, sameTab: true, kind: 'viewer', guest: false, presence: {}, updatedAt: Date.now() };
    const live = l => l.conns.find(c => c.open), here = l => l.presence && now() - l.seen < QUIET;
    const changed = () => { snapshot = null; if (pending) return; pending = true; queueMicrotask(() => { pending = false; if (!left) for (const f of listeners) f({ peers: room.peers(), joined: [], left: [], updated: [] }); }); };
    const post = (l, m, must) => { const c = live(l); if (!c || (!must && (c.dataChannel?.bufferedAmount || 0) > 65536)) return; try { c.send(m); } catch {} };   // сеть не успевает – пропускаем снимок, следующий будет свежее
    const knows = id => links.get(id) || links.set(id, { conns: [], presence: null, seen: now(), near: [], door: false }).get(id);
    const beat = l => post(l, { t: 'hb', near: [...links].filter(([, o]) => live(o)).map(([id]) => id), door: !!door }, true);
    const beatAll = () => { for (const l of links.values()) beat(l); };
    function setPresence(id, data) { const l = knows(id), fresh = !here(l); l.seen = now(); l.presence = data; l.view = { peer: id, by: null, isMe: false, sameTab: false, kind: 'viewer', guest: false, presence: data, updatedAt: Date.now() }; snapshot = null; if (fresh) changed(); }
    function wire(c) {
      const id = c.peer; if (!isId(id) || id === me.id) return c.close();
      if (!links.has(id) && links.size >= MAX + 2) return c.close();
      c.on('open', () => { if (left) return c.close(); const l = knows(id); l.conns.push(c); l.seen = now(); post(l, { t: 'p', d: self.presence }, true); beatAll(); });
      c.on('data', m => {
        const l = links.get(id); if (left || !l || !m || typeof m !== 'object') return; l.seen = now();
        if (m.t === 'p' && m.d && typeof m.d === 'object') {
          setPresence(id, m.d);
          // двое не смогли соединиться напрямую – передаём через себя; из нескольких общих знакомых это делает один
          for (const [to, o] of links) if (to !== id && live(o) && here(o) && o.near.length && !o.near.includes(id)) { const common = [me.id, ...[...links].filter(([k, q]) => k !== to && k !== id && q.near.includes(id) && q.near.includes(to)).map(([k]) => k)].sort(); if (common[0] === me.id) post(o, { t: 'r', id, d: m.d }); }
        }
        else if (m.t === 'r' && isId(m.id) && m.id !== me.id && m.d && typeof m.d === 'object') { const o = links.get(m.id); if (!(o && live(o)) && (o || links.size < MAX + 2)) setPresence(m.id, m.d); }
        else if (m.t === 'hb') { l.near = (Array.isArray(m.near) ? m.near : []).filter(isId).slice(0, 8); l.door = !!m.door; }
        else if (m.t === 'bye') { for (const q of l.conns) q.close(); links.delete(id); changed(); }
      });
      const gone = () => { const l = links.get(id); if (!l) return; l.conns = l.conns.filter(q => q !== c); changed(); }; c.on('close', gone); c.on('error', gone);
    }
    const dial = id => { if (id !== me.id) try { wire(me.connect(id, { reliable: true, serialization: 'json' })); } catch {} };
    function guard(p) { p.on('connection', c => c.on('open', () => { const all = [me.id, ...[...links].filter(([, l]) => here(l)).map(([id]) => id)]; c.send(all.length >= MAX && !links.has(c.peer) ? { full: true } : { all }); })); p.on('error', e => { if (e.type === 'unavailable-id' && door === p) { door = null; p.destroy(); } }); }
    me.on('connection', wire); if (door) guard(door);
    if (!host) {
      try {
        let all = null; for (let i = 0; !all; i++) try { all = await askDoor(me, code); } catch (e) { if (e.code !== 'no_link' || i > 1) throw e; }   // в мобильной сети первая попытка иногда срывается
        if (!all.length) throw fail('no_game'); all.forEach(dial); let again = now() + 7000;
        for (const end = now() + 20000; ![...links.values()].some(live);) { if (now() > end) throw fail('no_link'); if (now() > again) { again = 1e15; all.forEach(dial); } await new Promise(r => setTimeout(r, 100)); }
      } catch (e) { left = true; me.destroy(); throw e; }
    }
    const timer = setInterval(async () => {
      beatAll(); let lost = false;
      for (const [id, l] of links) { const quiet = now() - l.seen; if (l.presence && quiet > QUIET) lost = true; if (!live(l) && quiet > FORGET) { links.delete(id); lost = true; } else if (!live(l) && me.id < id) dial(id); }   // связь оборвалась – пробуем ещё раз
      if (lost) changed(); if (door || opening || left) return; const crew = [...links].filter(([, l]) => here(l)); opening = true;
      try {
        if (!crew.length) (await askDoor(me, code)).forEach(dial);         // вернулись из фона, а связи ни с кем нет: ищем своих
        else if (!crew.some(([, l]) => l.door) && crew.every(([id]) => me.id < id)) { const p = await openPeer(PREFIX + code); if (left) p.destroy(); else guard(door = p); }   // державший дверь ушёл – теперь держим мы
      } catch (e) { if (!crew.length && e.code === 'no_game' && !left) try { const p = await openPeer(PREFIX + code); if (left) p.destroy(); else guard(door = p); } catch {} } finally { opening = false; }
    }, BEAT);
    const room = {
      name, connected: () => !left,
      peers: () => snapshot ||= [self, ...[...links.values()].filter(here).map(l => l.view)],
      presence: async patch => { if (left) return; const d = { ...self.presence, ...patch }; for (const k in d) if (d[k] === null) delete d[k]; self.presence = d; self.updatedAt = Date.now(); snapshot = null; for (const l of links.values()) post(l, { t: 'p', d }); },
      onPeers: f => { listeners.add(f); changed(); return () => listeners.delete(f); },
      leave: async () => { if (left) return; left = true; clearInterval(timer); removeEventListener('pagehide', room.leave); for (const l of links.values()) post(l, { t: 'bye' }, true); setTimeout(() => { door?.destroy(); me.destroy(); }, 400); }
    };
    addEventListener('pagehide', room.leave); return room;
  }
  const lobby = { connected: () => true, peers: () => [], presence: async () => {}, onPeers: () => () => {}, join };
  window.claude = { use: async what => { if (what !== 'room' || !window.RTCPeerConnection) return null; await load(); return lobby; } };
})();
