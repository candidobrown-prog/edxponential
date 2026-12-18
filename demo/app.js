/* EdXrAI demo: the principal journey on a fictional school with synthetic data.
   Living School -> Room 207 -> evidence -> principal decision -> Command Center -> implementation -> fresh evidence.
   Rule the demo enforces: approving an action never changes a status; only new evidence, reviewed by a person, does.
   No network calls, no storage, no real data. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var LABEL = { below: 'Below', approach: 'Approaching', meet: 'Meeting', exceed: 'Exceeding', nodata: 'Not enough evidence' };

  function fresh() {
    return {
      view3d: false, decision: null, action: null, request: null, declineReason: '', reassessed: false, reviewed: false,
      rooms: [
        { id: '101', label: 'Room 101', sub: 'Kindergarten', s: 'meet' }, { id: '102', label: 'Room 102', sub: 'Kindergarten', s: 'exceed' },
        { id: '103', label: 'Room 103', sub: 'Grade 1', s: 'approach' }, { id: '104', label: 'Room 104', sub: 'Grade 1', s: 'meet' },
        { id: '105', label: 'Room 105', sub: 'Grade 2', s: 'meet' }, { id: '106', label: 'Room 106', sub: 'Grade 2', s: 'meet' },
        { id: 'hall1', label: 'Main corridor', hall: true, span: 6 },
        { id: '201', label: 'Room 201', sub: 'Grade 3', s: 'exceed' }, { id: '203', label: 'Room 203', sub: 'Grade 4', s: 'meet' },
        { id: '205', label: 'Room 205', sub: 'Grade 5', s: 'meet' }, { id: '207', label: 'Room 207', sub: 'Grade 6 Math', s: 'below', flag: true },
        { id: '209', label: 'Room 209', sub: 'Grade 7 ELA', s: 'approach' }, { id: '211', label: 'Room 211', sub: 'Grade 8 Science', s: 'nodata' },
        { id: 'lib', label: 'Library', sub: 'Media center', s: 'meet', span: 2 }, { id: 'caf', label: 'Cafeteria', sub: 'Arrival and lunch', s: 'approach', span: 2 },
        { id: 'gym', label: 'Gym', sub: 'Dismissal', s: 'meet' }, { id: 'off', label: 'Main office', sub: 'Front desk', s: 'meet' },
      ],
    };
  }
  var S = fresh();
  var room = function (id) { return S.rooms.filter(function (r) { return r.id === id; })[0]; };
  var view = $('#view');

  /* ---------- views ---------- */
  var V = {};
  V.school = function () {
    var r207 = room('207');
    return '<div class="vhead"><div><h1>The Living School</h1><p>Cedar Hollow K-8, every room\'s health at a glance. Rooms are colored by the evidence on file this cycle. A color is a reason to look, never a verdict on a teacher.</p><span class="concept">Conceptual illustration. Not a production screenshot.</span></div>' +
      '<div class="toggle" role="group" aria-label="View"><button type="button" data-3d="0" aria-pressed="' + !S.view3d + '">2D blueprint</button><button type="button" data-3d="1" aria-pressed="' + S.view3d + '">3D living school</button></div></div>' +
      '<div class="grid2"><div class="stage" data-stage><div class="plan' + (S.view3d ? ' is-3d' : '') + '"><div class="floor">' +
      S.rooms.map(function (r) {
        if (r.hall) return '<div class="room hall" style="grid-column:span ' + r.span + '">' + esc(r.label) + '</div>';
        return '<button type="button" class="room ' + r.s + (r.flag && r.s === 'below' ? ' flag' : '') + '" data-room="' + r.id + '"' + (r.span ? ' style="grid-column:span ' + r.span + '"' : '') +
          ' aria-label="' + esc(r.label + ', ' + r.sub + ', ' + LABEL[r.s]) + '">' + esc(r.label) + '<small>' + esc(r.sub) + ' · ' + LABEL[r.s] + '</small></button>';
      }).join('') + '</div></div><div class="scanline" aria-hidden="true"></div>' +
      '<p class="stage-cap">Fictional floor. Real schools are shown as codes and neutral zones, never real floor plans.</p></div>' +
      '<div class="panel"><h2>Worth a look this week</h2><ul class="signal-list">' +
      '<li class="' + r207.s + '"><b>Room 207, Grade 6 Math</b>Questions are asked often, but how many students understood is rarely checked. Exit tickets on file for 4 of the last 12 lessons. <a href="#room">Open Room 207 →</a></li>' +
      '<li class="approach"><b>Cafeteria, arrival</b>Students reach first period late on 3 of 5 days. Arrival routine is the likely place to start.</li>' +
      '<li class="nodata"><b>Room 211, Grade 8 Science</b>Only one observation this cycle. EdXrAI will not guess; it asks for evidence.</li>' +
      '</ul><div class="next"><a class="btn" href="#room" data-pulse>Open Room 207</a><button class="btn ghost" style="color:var(--ink)" type="button" data-scan>Run the X-ray scan</button></div></div></div>';
  };

  V.room = function () {
    var r = room('207');
    return '<div class="vhead"><div><h1>Room 207 <span style="color:var(--slate)">· Grade 6 Math</span></h1><p>Teacher shown as code T-6M2. Status <strong>' + LABEL[r.s] + '</strong>. Everything below is synthetic.</p></div><a class="btn" href="#decide">Go to the decision →</a></div>' +
      '<div class="grid2"><div class="panel"><h2>The evidence</h2><table class="ev"><thead><tr><th scope="col">Source</th><th scope="col">What it shows</th><th scope="col">Type</th></tr></thead><tbody>' +
      '<tr><td>3 walkthroughs, Weeks 10 to 13</td><td>About 9 questions asked per lesson; whole-class check on 2 of 9.<div class="bar" style="margin-top:6px"><i style="width:22%;background:var(--below)"></i></div></td><td><span class="chip fact">Observed</span></td></tr>' +
      '<tr><td>Exit tickets</td><td>Collected on 4 of the last 12 lessons; no record of next-day regrouping.</td><td><span class="chip fact">Observed</span></td></tr>' +
      '<tr><td>Unit check, ratios and rates</td><td>48% meeting the standard. Grade 6 average across rooms: 63%.<div class="bar" style="margin-top:6px"><i style="width:48%;background:var(--approach)"></i></div></td><td><span class="chip fact">Assessment</span></td></tr>' +
      '<tr><td>Student voice, 24 responses</td><td>41% agree with "I know whether I understood today\'s lesson."</td><td><span class="chip fact">Survey</span></td></tr>' +
      '<tr><td>Coaching log</td><td>No entries since Week 9.</td><td><span class="chip gap">Missing data</span></td></tr>' +
      '<tr><td>Recent observation</td><td>None in the last 10 school days.</td><td><span class="chip gap">Missing data</span></td></tr>' +
      '</tbody></table><div class="callout warn"><strong>What EdXrAI is unsure of.</strong> The coaching log may be empty because coaching was not recorded, not because it did not happen. Small samples: 3 walkthroughs and 24 survey responses.</div></div>' +
      '<div class="panel"><h2>Possible root causes</h2><p class="small muted">Hypotheses about practice and support, not findings about a person. A leader checks them against the evidence.</p>' +
      '<div class="hyp-card"><span class="chip hyp">Hypothesis 1</span><p style="margin-top:8px"><strong>Exit-ticket evidence is not being used to adjust the next lesson.</strong></p><p class="conf">Moderate confidence. Supported by exit-ticket and walkthrough records.</p></div>' +
      '<div class="hyp-card"><span class="chip hyp">Hypothesis 2</span><p style="margin-top:8px"><strong>Coaching on checking for understanding stopped after Week 9.</strong></p><p class="conf">Low to moderate confidence. Could be a recording gap; ask the coach.</p></div>' +
      '<div class="hyp-card"><span class="chip hyp">Hypothesis 3</span><p style="margin-top:8px"><strong>Pacing pressure from the new math curriculum is crowding out checks.</strong></p><p class="conf">Low confidence. No direct evidence yet.</p></div>' +
      '<div class="callout"><strong>Suggested support:</strong> Teacher Development at the <strong>Crew</strong> level, the Grade 6 to 8 math team with its coach, because Room 209 shows an early version of the same pattern.</div></div></div>';
  };

  V.decide = function () {
    var d = S.decision;
    var choice = function (k, t, sub) { return '<button type="button" data-decide="' + k + '" aria-pressed="' + (d === k) + '">' + t + '<small>' + sub + '</small></button>'; };
    var body = '';
    if (d === 'accept' || d === 'revise') body = actionForm();
    else if (d === 'decline') body = '<div class="field" style="margin-top:16px"><label for="dec-r">Why are you declining? This is kept with the record.</label><textarea id="dec-r" data-decline>' + esc(S.declineReason) + '</textarea></div><div class="saved" data-decline-saved hidden>Declined and recorded. Room 207 keeps its status; the evidence stays open for review.</div><div class="next"><button class="btn" type="button" data-save-decline>Record the decision</button></div>';
    else if (d === 'more') body = '<div class="saved">Request sent to the instructional coach (C-2): one observation focused on whole-class checks, plus the coaching notes from Weeks 9 to 13. Due Week 15, Friday. EdXrAI reopens this decision when the evidence arrives.</div>';
    return '<div class="vhead"><div><h1>The principal decides</h1><p>EdXrAI recommends. People decide. Accept the recommendation, revise it, decline it, or ask for more evidence before deciding.</p></div></div>' +
      '<div class="panel"><h2>Recommendation for Room 207</h2><p>Start a four-week Crew coaching cycle with the Grade 6 to 8 math team on whole-class checks for understanding and same-day use of exit tickets.</p>' +
      '<div class="choices">' + choice('accept', 'Accept', 'Approve as written') + choice('revise', 'Revise', 'Approve with changes') + choice('decline', 'Decline', 'Record why') + choice('more', 'Ask for more', 'Request evidence first') + '</div>' + body + '</div>';
  };
  function actionForm() {
    var a = S.action || { owner: 'Instructional coach (C-2)', what: 'Four-week coaching cycle on whole-class checks for understanding and next-day regrouping from exit tickets', start: 'Week 15', reassess: 'Week 19', level: 'crew', fidelity: 'Two observations: a whole-class check on at least 3 key questions per lesson, and exit tickets used to regroup the next day.' };
    var lv = function (k, n, sub) { return '<label><span><input type="radio" name="level" value="' + k + '"' + (a.level === k ? ' checked' : '') + '> ' + n + '</span><small>' + sub + '</small></label>'; };
    return '<form class="action" data-action-form novalidate><h3 style="margin-top:8px">The action record</h3>' +
      '<div class="row2"><div class="field"><label for="a-owner">Owner</label><input id="a-owner" name="owner" value="' + esc(a.owner) + '" required></div>' +
      '<div class="field"><label for="a-start">Starts</label><input id="a-start" name="start" value="' + esc(a.start) + '" required></div></div>' +
      '<div class="field"><label for="a-what">Action</label><textarea id="a-what" name="what" required>' + esc(a.what) + '</textarea></div>' +
      '<fieldset class="field" style="border:0;padding:0;margin:0"><legend>Level of support</legend><div class="levels">' + lv('core', 'Core', 'One-to-one') + lv('crew', 'Crew', 'The team') + lv('cohort', 'Cohort', 'Across campuses') + lv('community', 'Community', 'Whole school') + '</div></fieldset>' +
      '<div class="field"><label for="a-fid">Fidelity check</label><textarea id="a-fid" name="fidelity" required>' + esc(a.fidelity) + '</textarea></div>' +
      '<div class="field"><label for="a-re">Reassessment</label><input id="a-re" name="reassess" value="' + esc(a.reassess) + '" required></div>' +
      (S.action ? '<div class="saved"><strong>Approved and recorded.</strong> Room 207 is still <strong>' + LABEL[room('207').s] + '</strong>. Approval never changes a status; only fresh evidence does. <a href="#implement">Track implementation →</a></div>' : '') +
      '<div class="next"><button class="btn" type="submit">' + (S.action ? 'Update the record' : 'Approve and create the action') + '</button></div></form>';
  }

  V.command = function () {
    var doms = [['Leadership', 'meet', 74], ['Culture and Climate', 'approach', 58], ['Instruction', S.reassessed ? 'approach' : 'below', S.reassessed ? 57 : 49], ['Student Achievement', 'approach', 55], ['Talent', 'approach', 61], ['Enrollment', 'meet', 77], ['Operations', 'meet', 72], ['Finance', 'meet', 70], ['Facilities', 'exceed', 86], ['Family Trust', 'meet', 69], ['Special Education', 'nodata', null], ['Strategic Planning', 'approach', 60]];
    var scored = doms.filter(function (d) { return d[2] !== null; });
    var avg = Math.round(scored.reduce(function (t, d) { return t + d[2]; }, 0) / scored.length);
    return '<div class="vhead"><div><h1>School Health Command Center</h1><p>Twelve domains of school health, the few priorities that explain the most, and the right level of support. Synthetic data.</p></div></div>' +
      '<div class="panel"><div class="score-row"><div class="big"><div><b>' + avg + '</b><span>Approaching</span></div></div><div><h2 style="margin-bottom:6px">Cedar Hollow is approaching healthy.</h2><p class="muted">Overall score is the mean of the 11 domains with enough evidence, out of 100. Special Education is not scored this cycle: not enough evidence, and EdXrAI will not guess.</p></div></div>' +
      '<div class="domains">' + doms.map(function (d) { return '<div class="dom ' + d[1] + '"><b>' + d[0] + '</b><span class="val">' + (d[2] === null ? '·' : d[2]) + '</span><small>' + LABEL[d[1]] + '</small></div>'; }).join('') + '</div></div>' +
      '<div class="grid2" style="margin-top:18px"><div class="panel"><h2>Priorities this cycle</h2><ol class="prio">' +
      '<li><div><strong>Checking for understanding in Grades 6 to 8 math.</strong><br><span class="small muted">Teacher Development · Crew · Owner C-2 · ' + (S.action ? 'Action approved' : 'Awaiting decision') + '</span></div></li>' +
      '<li><div><strong>Arrival routine and first-period start.</strong><br><span class="small muted">School Health · Community · Owner AP-1 · Proposed</span></div></li>' +
      '<li><div><strong>Coaching coverage and records.</strong><br><span class="small muted">Leader Development · Core · Owner Principal · Proposed</span></div></li></ol></div>' +
      '<div class="panel"><h2>Recommended level of care</h2><p><strong>School Health and Teacher Development</strong>, not Intensive Care. The pattern is concentrated in a few rooms and routines, not schoolwide.</p><div class="callout">BetterEd supplies the method and the coaching. EdXrAI shows where to look and whether it worked.</div></div></div>';
  };

  V.implement = function () {
    if (!S.action) return gate('Approve an action first', 'Implementation tracks approved actions. Go to the decision and approve or revise the Room 207 recommendation.', '#decide', 'Go to the decision');
    var a = S.action;
    return '<div class="vhead"><div><h1>Implementation</h1><p>Owners, dates, support and fidelity, week by week. If an action never happens, the record shows it.</p></div></div>' +
      '<div class="grid2"><div class="panel"><h2>Room 207 action</h2><p><strong>' + esc(a.what) + '</strong></p><p class="small muted" style="margin-top:6px">Owner ' + esc(a.owner) + ' · Starts ' + esc(a.start) + ' · ' + esc(a.level.charAt(0).toUpperCase() + a.level.slice(1)) + ' level · Reassess ' + esc(a.reassess) + '</p>' +
      '<ol class="timeline" style="margin-top:18px">' +
      '<li class="ok"><b>Week 15 · Cycle launched with the Grade 6 to 8 math team</b><small>Co-planning session held; exit-ticket routine agreed.</small></li>' +
      '<li class="partial"><b>Week 16 · Fidelity check 1</b><small>Whole-class checks on 2 of 3 key questions. Exit tickets collected; regrouping not yet visible.</small></li>' +
      '<li class="ok"><b>Week 17 · Modeling and co-teaching</b><small>Coach modeled next-day regrouping in Room 207.</small></li>' +
      '<li class="' + (S.reassessed ? 'ok' : 'next') + '"><b>Week 18 · Fidelity check 2</b><small>' + (S.reassessed ? 'Whole-class checks on 3 of 3 key questions; regrouping seen on both days.' : 'Scheduled.') + '</small></li>' +
      '</ol></div><div class="panel"><h2>Fidelity so far</h2><p>Standard: ' + esc(a.fidelity) + '</p><div class="callout">Implementation is recorded separately from outcomes. A completed cycle is not proof that anything changed for students.</div><div class="next"><a class="btn" href="#outcome">Review fresh evidence →</a></div></div></div>';
  };

  V.outcome = function () {
    if (!S.action) return gate('Nothing to reassess yet', 'Fresh evidence is reviewed against an approved action. Approve the Room 207 action first.', '#decide', 'Go to the decision');
    var before = '<div class="box below">Below<br><small>Week 13</small></div>';
    var after = S.reassessed ? '<div class="box approach">Approaching<br><small>Week 19</small></div>' : '<div class="box" style="background:var(--mist);color:var(--slate)">Awaiting evidence</div>';
    return '<div class="vhead"><div><h1>Fresh evidence</h1><p>Only new evidence, reviewed by a person, changes a room\'s status. Synthetic Week 19 reassessment.</p></div></div>' +
      '<div class="grid2"><div class="panel"><h2>Week 19 reassessment, Room 207</h2><table class="ev"><thead><tr><th scope="col">Measure</th><th scope="col">Week 13</th><th scope="col">Week 19</th></tr></thead><tbody>' +
      '<tr><td>Whole-class checks per lesson</td><td>2 of 9</td><td>7 of 9</td></tr><tr><td>Exit tickets collected</td><td>4 of 12 lessons</td><td>11 of 12 lessons</td></tr>' +
      '<tr><td>Unit check, meeting standard</td><td>48%</td><td>61%</td></tr><tr><td>"I know whether I understood"</td><td>41%</td><td>63%</td></tr></tbody></table>' +
      '<div class="callout warn"><strong>Read with care.</strong> Different units, a small class and a short window. Other explanations are possible, such as an easier unit. This is evidence of change in practice, not proof of cause.</div>' +
      (S.reassessed ? '' : '<label class="field" style="display:flex;gap:10px;align-items:start;margin-top:14px;font-weight:600"><input type="checkbox" data-reviewed style="width:auto;margin-top:5px"' + (S.reviewed ? ' checked' : '') + '> I reviewed the source evidence with the coach and teacher.</label><div class="next"><button class="btn" type="button" data-apply' + (S.reviewed ? '' : ' disabled') + '>Update Room 207\'s status</button></div>') +
      '</div><div class="panel"><h2>Room 207 status</h2><div class="compare">' + before + '<span class="arrow" aria-hidden="true">→</span>' + after + '</div>' +
      (S.reassessed ? '<div class="saved">Status updated to Approaching after the principal reviewed the evidence. The Instruction domain moved from 49 to 57. <a href="#school">See the Living School →</a></div>' : '<p class="small muted" style="margin-top:12px">Status changes only after a person reviews the evidence.</p>') +
      '<div class="callout">Next: keep the cycle going to reach Meeting, and watch Room 209, which shows an early version of the same pattern.</div></div></div>';
  };

  V.truth = function () {
    var row = function (a, p, b) { return '<tr><td>' + a + '</td><td>' + p + ' ' + b + '</td></tr>'; };
    return '<div class="vhead"><div><h1>What is real today</h1><p>EdXrAI is in development. This demo shows the intended principal journey on a fictional school with synthetic data.</p></div></div>' +
      '<div class="panel"><table class="truth" style="margin-top:0"><thead><tr><th scope="col">Part</th><th scope="col">Status</th></tr></thead><tbody>' +
      row('This clickable journey', '<span class="pill demo">Demo</span>', 'Synthetic data, runs entirely in the browser, stores nothing.') +
      row('Living School, 2D and 3D', '<span class="pill concept">Concept</span>', 'Not yet acceptance-tested with a real school.') +
      row('Evidence, hypotheses and the principal decision', '<span class="pill concept">Concept</span>', 'Workflow to be tested in founding-school pilots.') +
      row('Command Center and implementation tracking', '<span class="pill concept">Concept</span>', 'Same.') +
      row('Connection to school data systems', '<span class="pill planned">Planned</span>', 'Only after a signed agreement, privacy review and security checks.') +
      row('SOC 2 and other certifications', '<span class="pill planned">Not held</span>', 'Not claimed.') +
      '</tbody></table><ul class="ticks" style="margin-top:20px"><li>Real schools appear as codes and neutral zones; no floor plans, cameras or exact locations are needed.</li><li>No real student data until the school\'s agreements and privacy review are complete.</li><li>A red room is a reason to look, never a verdict on a teacher.</li></ul>' +
      '<div class="next"><a class="btn" href="mailto:info@betteredsolutions.org?subject=EdXrAI%20founding-school%20pilot">Talk to BetterEd about a pilot</a><a class="btn ghost" style="color:var(--ink)" href="/">Back to edxrai.com</a></div></div>';
  };
  function gate(t, p, href, label) { return '<div class="panel" style="max-width:640px"><h2>' + t + '</h2><p>' + p + '</p><div class="next"><a class="btn" href="' + href + '">' + label + '</a></div></div>'; }

  /* ---------- router ---------- */
  var ORDER = ['school', 'room', 'decide', 'command', 'implement', 'outcome', 'truth'];
  function render() {
    var k = (location.hash || '#school').slice(1); if (!V[k]) k = 'school';
    view.innerHTML = V[k]();
    $$('[data-nav]').forEach(function (a) {
      var on = a.getAttribute('data-nav') === k; a.setAttribute('aria-current', on ? 'page' : 'false');
      a.classList.toggle('done', ORDER.indexOf(a.getAttribute('data-nav')) < ORDER.indexOf(k));
    });
    document.title = { school: 'Living School', room: 'Room 207', decide: 'Principal decision', command: 'Command Center', implement: 'Implementation', outcome: 'Fresh evidence', truth: 'What is real today' }[k] + ' | EdXrAI Demo';
    bind(k);
  }
  function bind(k) {
    $$('[data-3d]').forEach(function (b) { b.addEventListener('click', function () { S.view3d = b.getAttribute('data-3d') === '1'; var p = $('.plan'); p.classList.toggle('is-3d', S.view3d); $$('[data-3d]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); }); });
    $$('[data-room]').forEach(function (b) { b.addEventListener('click', function () { if (b.getAttribute('data-room') === '207') location.hash = 'room'; else { var r = room(b.getAttribute('data-room')); flash(r.label + ': ' + LABEL[r.s] + '. Open Room 207 for the full journey.'); } }); });
    var sc = $('[data-scan]'); if (sc) sc.addEventListener('click', function () { var st = $('[data-stage]'); st.classList.remove('scanning'); void st.offsetWidth; st.classList.add('scanning'); });
    $$('[data-decide]').forEach(function (b) { b.addEventListener('click', function () { S.decision = b.getAttribute('data-decide'); render(); }); });
    var f = $('[data-action-form]'); if (f) f.addEventListener('submit', function (e) {
      e.preventDefault(); var fd = new FormData(f), ok = true;
      ['owner', 'start', 'what', 'fidelity', 'reassess'].forEach(function (n) { var el = f.elements[n]; if (!el.value.trim()) { ok = false; el.setAttribute('aria-invalid', 'true'); } else el.removeAttribute('aria-invalid'); });
      if (!ok) return flash('Every field is part of the record. Please fill them all.');
      S.action = { owner: fd.get('owner'), start: fd.get('start'), what: fd.get('what'), fidelity: fd.get('fidelity'), reassess: fd.get('reassess'), level: fd.get('level') || 'crew' };
      render(); var s = $('.saved'); if (s) s.scrollIntoView({ block: 'center' });
    });
    var sd = $('[data-save-decline]'); if (sd) sd.addEventListener('click', function () { S.declineReason = $('[data-decline]').value; $('[data-decline-saved]').hidden = false; });
    var rv = $('[data-reviewed]'); if (rv) rv.addEventListener('change', function () { S.reviewed = rv.checked; $('[data-apply]').disabled = !rv.checked; });
    var ap = $('[data-apply]'); if (ap) ap.addEventListener('click', function () { if (!S.reviewed) return; S.reassessed = true; room('207').s = 'approach'; room('207').flag = false; render(); });
  }
  function flash(msg) { var d = document.createElement('div'); d.className = 'callout'; d.setAttribute('role', 'status'); d.textContent = msg; view.insertBefore(d, view.firstChild.nextSibling); setTimeout(function () { d.remove(); }, 3500); }
  window.addEventListener('hashchange', function () { render(); view.focus({ preventScroll: true }); window.scrollTo(0, 0); tourSync(); });
  $('[data-reset]').addEventListener('click', function () { S = fresh(); location.hash = 'school'; render(); });

  /* ---------- guided tour ---------- */
  var T = [
    ['school', 'The Living School', 'The whole building on one screen. Each room is colored by the evidence on file. Room 207 is flagged: a reason to look, not a verdict. Try the 3D view and the scan.'],
    ['room', 'Room 207 and its evidence', 'Facts, missing data and what EdXrAI is unsure of, kept apart. Root causes are labeled as hypotheses, with confidence, never as findings about a person.'],
    ['decide', 'The principal decides', 'Accept, revise, decline or ask for more. Approving creates an action record with an owner, dates, a level of support and a fidelity check. Try Accept, then approve.'],
    ['command', 'School Health Command Center', 'Twelve domains, the priorities that explain the most, and the level of care: here, School Health and Teacher Development, not Intensive Care.'],
    ['implement', 'Implementation', 'Week by week: did the support actually happen, and was it done well? Implementation is tracked separately from outcomes.'],
    ['outcome', 'Fresh evidence', 'Only new evidence, reviewed by a person, moves Room 207 from Below to Approaching. Approval alone never changes a color.'],
    ['truth', 'What is real today', 'EdXrAI is in development. This is the journey founding-school pilots will test, stated plainly.'],
  ];
  var ti = -1, box = $('[data-tour-box]');
  function tourShow(i) {
    ti = Math.max(0, Math.min(T.length - 1, i)); box.hidden = false;
    $('[data-tour-step]').textContent = 'Step ' + (ti + 1) + ' of ' + T.length; $('[data-tour-title]').textContent = T[ti][1]; $('[data-tour-text]').textContent = T[ti][2];
    $('[data-tour-prev]').disabled = ti === 0; $('[data-tour-next]').textContent = ti === T.length - 1 ? 'Finish' : 'Next';
    if (location.hash.slice(1) !== T[ti][0]) location.hash = T[ti][0];
  }
  function tourSync() { if (box.hidden) return; var k = location.hash.slice(1); var i = T.map(function (t) { return t[0]; }).indexOf(k); if (i > -1 && i !== ti) tourShow(i); }
  $('[data-tour]').addEventListener('click', function () { tourShow(0); });
  $('[data-tour-next]').addEventListener('click', function () { if (ti === T.length - 1) { box.hidden = true; return; } if (T[ti][0] === 'decide' && !S.action) { S.decision = 'accept'; render(); var fm = $('[data-action-form]'); if (fm) fm.requestSubmit(); } if (T[ti][0] === 'outcome' && !S.reassessed && S.action) { S.reviewed = true; S.reassessed = true; room('207').s = 'approach'; room('207').flag = false; render(); return; } tourShow(ti + 1); });
  $('[data-tour-prev]').addEventListener('click', function () { tourShow(ti - 1); });
  $('[data-tour-close]').addEventListener('click', function () { box.hidden = true; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) box.hidden = true; });

  render();
})();
