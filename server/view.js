// Foydalanuvchiga qaytariladigan holat: har bir rol faqat oʻziga ruxsat etilgan maʼlumotni koʻradi.
'use strict';

function view(S, uid) {
  const me = uid ? S.users.find(u => u.id === uid) : null;
  const role = me ? me.role : 'guest';
  const isA = role === 'admin';
  const leads = role === 'sardor' ? me.leads : null;
  const pub = u => ({ id: u.id, name: u.name, fac: u.fac, year: u.year, pts: u.pts, avatar: u.avatar || null, role: u.role, status: u.status, leads: u.leads, clubs: {}, history: [], favs: [], favEv: [], interests: [], email: '' });
  const out = {
    v: 5, session: me ? me.id : null,
    settings: S.settings, rules: S.rules, rooms: S.rooms, clubs: S.clubs, bookings: S.bookings,
    users: S.users.map(u => (u.id === uid || isA) ? { ...u } : pub(u)),
    members: isA ? S.members : leads ? { [leads]: S.members[leads] || [] } : {},
    events: S.events.map(e => {
      if (e.status !== 'approved' && !isA && e.club !== leads) return null;
      const full = isA || e.club === leads;
      const mask = a => a.map(x => (x === uid ? x : '_'));
      return { ...e, regs: full ? e.regs : e.regs.filter(x => x === uid), att: full ? e.att : mask(e.att), wait: full ? e.wait : mask(e.wait), comments: e.comments.filter(c => c.status === 'ok' || isA) };
    }).filter(Boolean),
    apps: S.apps.filter(a => isA || a.uid === uid || a.club === leads),
    expenses: S.expenses.filter(x => isA || x.club === leads),
    proposals: S.proposals.filter(p => isA || p.uid === uid),
    reports: S.reports.filter(r => isA || r.club === leads),
    feed: S.feed.filter(f => f.status === 'ok' || isA || f.club === leads),
    notifs: S.notifs.filter(n => n.to === uid).slice(0, 200),
    logs: isA ? S.logs.slice(0, 150) : [],
    tickets: (S.tickets || []).filter(t => isA || (uid && t.uid === uid))
  };
  return out;
}
module.exports = { view };
