const systemMotion = matchMedia('(prefers-reduced-motion: reduce)');
const effectsLink = document.querySelector('.effects-link');
const preference = new URLSearchParams(location.search).get('effects');
let forceEffects = preference === 'on';
try {
    if (preference === 'on') localStorage.setItem('portfolio-effects', 'on');
    if (preference === 'system') localStorage.removeItem('portfolio-effects');
    if (!preference) forceEffects = localStorage.getItem('portfolio-effects') === 'on';
} catch { /* The current URL still works when browser storage is unavailable. */ }

const motion = {
    get matches() { return systemMotion.matches && !forceEffects; }
};
document.documentElement.classList.toggle('effects-on', forceEffects);
function updateEffectsLink() {
    effectsLink.hidden = !systemMotion.matches;
    effectsLink.textContent = forceEffects ? 'Use system motion' : 'Enable effects';
    effectsLink.href = forceEffects ? '?effects=system' : '?effects=on';
}
updateEffectsLink();
systemMotion.addEventListener('change', updateEffectsLink);

// A direct effects preview also works when browser styles disable CSS animations.
if (forceEffects) {
    const target = document.querySelector('.roles .auto-type');
    const words = Array.from(document.querySelectorAll('.auto-type'), item => item.textContent);
    let word = 0;
    let deleting = true;
    function tick() {
        const length = target.textContent.length + (deleting ? -1 : 1);
        target.textContent = words[word].slice(0, length);
        if (!length) {
            word = (word + 1) % words.length;
            deleting = false;
        } else if (length === words[word].length) {
            deleting = true;
        }
        setTimeout(tick, length === words[word].length ? 1200 : deleting ? 35 : 72);
    }
    setTimeout(tick, 600);
}

const scriptURL = 'https://script.google.com/macros/s/AKfycbwm_G5kSR5d4FwxOSLl-bzzaAqGA1mIJbwi_yVpv5tqey_-FCm3zHMXLa56pH1Pn2WZ/exec';

const menu = document.querySelector('#sidemenu');
const toggle = document.querySelector('[aria-controls="sidemenu"]');

function setMenu(open) {
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open);
    if (open) menu.querySelector('a').focus();
    else toggle.focus({ preventScroll: true });
}

toggle.onclick = () => setMenu(true);
menu.onclick = event => {
    if (menu.classList.contains('open') && event.target.closest('button, a')) setMenu(false);
};
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('open')) setMenu(false);
});

const tabs = [...document.querySelectorAll('.tab-links')];
tabs.forEach((tab, index) => {
    tab.onclick = () => {
        for (const item of tabs) {
            const selected = item === tab;
            item.classList.toggle('active-link', selected);
            item.setAttribute('aria-pressed', selected);
            document.getElementById(item.getAttribute('aria-controls')).classList.toggle('active-tab', selected);
        }
    };
    tab.onkeydown = event => {
        const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
        if (!step) return;
        event.preventDefault();
        const next = tabs[(index + step + tabs.length) % tabs.length];
        next.focus();
        next.click();
    };
});

if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add('entered');
            observer.unobserve(entry.target);
        }
    });
    document.querySelectorAll('#about, #Services, #portfolio, #contact').forEach(section => observer.observe(section));
}

const form = document.forms['submit-to-google-sheet'];
const statusText = document.querySelector('#msg');
form.onsubmit = async event => {
    event.preventDefault();
    const submit = form.querySelector('button');
    const data = new FormData(form);
    submit.disabled = true;
    statusText.textContent = 'Sending…';
    try {
        const response = await fetch(scriptURL, { method: 'POST', body: data });
        if (!response.ok) throw new Error();
        const result = await response.json();
        if (result.result !== 'success' && result.success !== true) throw new Error();
        if ([...data].every(([key, value]) => form.elements[key].value === value)) form.reset();
        statusText.textContent = 'Message sent successfully.';
    } catch {
        statusText.textContent = 'Delivery could not be confirmed. Your draft is saved here.';
    } finally {
        submit.disabled = false;
    }
};

document.querySelectorAll('.services-list > div, .work').forEach(card => {
    card.addEventListener('pointermove', event => {
        if (motion.matches || event.pointerType !== 'mouse') return;
        const bounds = card.getBoundingClientRect();
        card.style.setProperty('--tilt', ((event.clientX - bounds.left) / bounds.width - .5) * 7 + 'deg');
        card.style.setProperty('--light-x', event.clientX - bounds.left + 'px');
        card.style.setProperty('--light-y', event.clientY - bounds.top + 'px');
    });
});

// The chart spans two seconds. Delay shifts the same steering input in time.
const delay = document.querySelector('#delay');
const responseCurve = document.querySelector('.wave .b');
delay.closest('.delay-control').hidden = false;
delay.oninput = () => {
    const ms = delay.valueAsNumber;
    responseCurve.setAttribute('transform', 'translate(' + ms * 300 / 2000 + ' 0)');
    document.querySelector('.wave output').textContent = ms + ' ms';
    delay.setAttribute('aria-valuetext', ms + ' milliseconds');
};
delay.oninput();

// A low-resolution density field lets nearby drops merge before masking the sharp photo.
function createReveal() {
    const hero = document.querySelector('#header');
    const background = hero.querySelector('.hero-photo');
    const canvas = document.createElement('canvas');
    const field = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const ink = field.getContext('2d', { willReadFrequently: true });
    if (!ctx || !ink) return;
    canvas.className = 'liquid-lens';
    canvas.setAttribute('aria-hidden', 'true');
    hero.prepend(canvas);
    const photo = new Image();
    const drops = [];
    let width, height, radius, frame, last, previous, visible = true, intro = 0;

    let idleTimer;
    function queueSweep() {
        clearTimeout(idleTimer);
        if (!visible || motion.matches) return;
        idleTimer = setTimeout(() => {
            intro = performance.now();
            previous = null;
            schedule();
        }, 4800);
    }

    function schedule() {
        if (visible && !frame && width && !motion.matches) frame = requestAnimationFrame(draw);
    }

    function resize() {
        width = background.clientWidth;
        height = background.clientHeight;
        const ratio = Math.min(devicePixelRatio, 1.5);
        canvas.width = width * ratio;
        canvas.height = height * ratio;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        const resolution = Math.min(.65, 540 / Math.max(width, height));
        field.width = Math.round(width * resolution);
        field.height = Math.round(height * resolution);
        radius = Math.min(width * .23, height * .205);
        drops.length = 0;
        previous = null;
        intro = performance.now();
        schedule();
    }

    function paint(x, y, time) {
        const dx = previous ? x - previous.x : 0;
        const dy = previous ? y - previous.y : 0;
        const distance = Math.hypot(dx, dy);
        const count = Math.min(20, Math.max(1, Math.ceil(distance / (radius * .28))));
        for (let i = 0; i < count; i++) {
            const spin = Math.sin(time / 95 + i * .7);
            drops.push({
                x: x - dx * i / count, y: y - dy * i / count, time,
                vx: dx * .4 - spin * radius * .28, vy: dy * .4 + Math.cos(time / 145) * radius * .3,
                size: radius * (.92 + spin * .15)
            });
        }
        previous = { x, y };
        if (drops.length > 95) drops.splice(0, drops.length - 95);
        schedule();
    }

    function draw(time) {
        frame = 0;
        ctx.clearRect(0, 0, width, height);
        if (motion.matches) return;
        const age = time - intro;
        if (age >= 0 && age < 1300) {
            const t = age / 1300;
            paint(width * (.26 + .56 * t), height * (.45 - .16 * Math.sin(t * Math.PI)), time);
            previous = null;
        }
        while (drops.length && time - drops[0].time > 1250) drops.shift();
        if (!drops.length) { queueSweep(); return; }
        ink.setTransform(field.width / width, 0, 0, field.height / height, 0, 0);
        ink.clearRect(0, 0, width, height);
        ink.globalCompositeOperation = 'lighter';
        for (const drop of drops) {
            const t = Math.max(0, (time - drop.time) / 1250);
            const x = drop.x + drop.vx * t;
            const y = drop.y + drop.vy * t + radius * .38 * t * t;
            const r = drop.size * (1 - .85 * t);
            const brush = ink.createRadialGradient(x, y, 0, x, y, r);
            brush.addColorStop(0, '#fff');
            brush.addColorStop(1, 'transparent');
            ink.globalAlpha = (1 - t) ** 2;
            ink.fillStyle = brush;
            ink.fillRect(x - r, y - r, 2 * r, 2 * r);
        }
        const pixels = ink.getImageData(0, 0, field.width, field.height);
        for (let i = 3; i < pixels.data.length; i += 4) {
            pixels.data[i] = (pixels.data[i] - 65) * 12;
        }
        ink.putImageData(pixels, 0, 0);
        ctx.drawImage(field, 0, 0, width, height);
        ctx.globalCompositeOperation = 'source-in';
        const scale = Math.max(width / photo.width, height / photo.height);
        const w = photo.width * scale, h = photo.height * scale;
        ctx.drawImage(photo, (width - w) / 2, (height - h) * .4, w, h);
        ctx.globalCompositeOperation = 'source-over';
        schedule();
    }

    function follow(event) {
        if (!width || motion.matches) return;
        const box = background.getBoundingClientRect();
        const x = event.clientX - box.left;
        const y = event.clientY - box.top;
        if (x < 0 || x > width || y < 0 || y > height) {
            previous = null;
            return;
        }
        clearTimeout(idleTimer);
        intro = -Infinity;
        const now = performance.now();
        if (now - last > 120) previous = null;
        last = now;
        paint(x, y, now);
    }
    hero.addEventListener('pointermove', follow, { passive: true });
    hero.addEventListener('pointerdown', follow, { passive: true });
    hero.addEventListener('pointerleave', () => previous = null);
    systemMotion.addEventListener('change', () => { if (photo.naturalWidth) resize(); });
    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (!visible) clearTimeout(idleTimer);
        if (visible) schedule();
    }).observe(hero);
    photo.onload = () => {
        resize();
        new ResizeObserver(resize).observe(background);
    };
    photo.src = 'IMG_0877.jpeg';
}
createReveal();

// STEMBridge sample match: totals and ranking are computed from the component scores below.
(() => {
    const toggle = document.querySelector('.demo-toggle');
    const work = document.querySelector('#stembridge');
    const panel = document.querySelector('#match-demo');
    if (!toggle || !panel) return;

    const ALL_TIMES = ['Tue', 'Thu', 'Sat'];
    const TIME_LABEL = { Tue: 'Tue 4 PM', Thu: 'Thu 5 PM', Sat: 'Sat 10 AM' };
    const SUBJECT_MAX = 30, SCHEDULE_MAX = 20, OTHER_MAX = 50, POINTS_PER_SHARED_TIME = 10;
    const mentors = [
        { id: 'maya', name: 'Maya', note: 'Math major, 2 years tutoring algebra', subject: 30, times: ['Tue', 'Thu'], other: 36 },
        { id: 'leo', name: 'Leo', note: 'Physics major, 1 year tutoring algebra', subject: 26, times: ['Thu', 'Sat'], other: 36 }
    ];

    const score = (mentor, studentTimes) => {
        const shared = mentor.times.filter(time => studentTimes.includes(time));
        const schedule = Math.min(SCHEDULE_MAX, shared.length * POINTS_PER_SHARED_TIME);
        return { shared, schedule, total: mentor.subject + schedule + mentor.other };
    };
    const rank = list => [...list].sort((a, b) => b.s.total - a.s.total || b.mentor.subject - a.mentor.subject);
    const names = times => times.map(time => TIME_LABEL[time]).join(', ') || 'none';

    const list = panel.querySelector('.mentors');
    const timesText = panel.querySelector('#demo-times');
    const result = panel.querySelector('#demo-result');
    const live = panel.querySelector('#demo-live');
    const whatIf = panel.querySelector('.demo-whatif');
    const replay = panel.querySelector('.demo-replay');

    let step = 0, pick = null, studentTimes = [...ALL_TIMES], timers = [];

    const cards = mentors.map(mentor => {
        const li = document.createElement('li');
        li.className = 'mentor';
        li.innerHTML = `
            <div class="mentor-head"><h5>${mentor.name}</h5><span class="rank" hidden></span></div>
            <p class="mentor-note">${mentor.note}</p>
            <dl class="facts">
                <div><dt>Subject fit</dt><dd data-f="subject"></dd></div>
                <div><dt>Available</dt><dd data-f="times"></dd></div>
                <div><dt>Shared with student</dt><dd data-f="shared"></dd></div>
                <div class="rev" hidden><dt>Schedule</dt><dd data-f="schedule"></dd></div>
                <div class="rev" hidden><dt>Other five factors</dt><dd data-f="other"></dd></div>
                <div class="rev total" hidden><dt>Total</dt><dd data-f="total"></dd></div>
            </dl>
            <div class="mentor-pick"><button type="button" class="demo-pick" aria-pressed="false">Recommend ${mentor.name}</button><span class="tag" hidden>Your prediction</span></div>`;
        const field = name => li.querySelector(`[data-f="${name}"]`);
        const card = {
            mentor, li, s: null,
            rank: li.querySelector('.rank'),
            pick: li.querySelector('.demo-pick'),
            tag: li.querySelector('.tag'),
            revealed: li.querySelectorAll('.rev'),
            subject: field('subject'), times: field('times'), shared: field('shared'),
            schedule: field('schedule'), other: field('other'), total: field('total')
        };
        card.pick.onclick = () => choose(mentor.id);
        return card;
    });
    list.append(...cards.map(card => card.li));

    const baseline = Object.fromEntries(mentors.map(mentor => [mentor.id, score(mentor, ALL_TIMES)]));

    function paint() {
        timesText.textContent = names(studentTimes);
        for (const card of cards) {
            const { mentor } = card;
            const s = card.s = score(mentor, studentTimes);
            const was = baseline[mentor.id];
            card.subject.textContent = `${mentor.subject}/${SUBJECT_MAX}`;
            card.times.textContent = names(mentor.times);
            card.shared.textContent = `${s.shared.length} of ${studentTimes.length}: ${names(s.shared)}`;
            card.schedule.textContent = `${s.schedule}/${SCHEDULE_MAX}`;
            card.other.textContent = `${mentor.other}/${OTHER_MAX}`;
            card.total.textContent = s.total;
            const changed = s.total !== was.total;
            for (const [cell, before] of [[card.schedule, was.schedule], [card.total, was.total]]) {
                cell.classList.toggle('changed', changed);
                if (changed) {
                    cell.append(Object.assign(document.createElement('span'), { className: 'was', textContent: `was ${before}` }));
                    void cell.offsetWidth;
                }
            }
            card.revealed.forEach(row => row.hidden = step < 1);
            card.pick.setAttribute('aria-pressed', pick === mentor.id);
            card.pick.setAttribute('aria-disabled', step >= 1);
            card.tag.hidden = pick !== mentor.id;
        }
    }

    function labelRanks() {
        rank(cards).forEach((card, i) => {
            card.rank.hidden = step < 1;
            card.rank.textContent = `Rank ${i + 1}`;
            card.li.classList.toggle('leader', step >= 1 && i === 0);
        });
    }

    // Reorder the list; FLIP-animate each card from its old position to its new one.
    function reorder(animate) {
        const before = new Map(cards.map(card => [card, card.li.getBoundingClientRect()]));
        const order = step >= 1 ? rank(cards) : cards;
        // Moving a focused node in the DOM would drop keyboard focus, so only touch the DOM when the order changes.
        if (order.some((card, i) => card.li !== list.children[i])) list.append(...order.map(card => card.li));
        labelRanks();
        if (!animate) return;
        for (const card of cards) {
            const a = before.get(card), b = card.li.getBoundingClientRect();
            const dx = a.left - b.left, dy = a.top - b.top;
            if (!dx && !dy) continue;
            card.li.classList.add('moving');
            card.li.animate(
                [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }],
                { duration: 450, easing: 'cubic-bezier(.2, .7, .2, 1)' }
            ).onfinish = () => card.li.classList.remove('moving');
        }
    }

    function show(...paragraphs) {
        result.replaceChildren(...paragraphs.map(text => Object.assign(document.createElement('p'), { textContent: text })));
        result.hidden = false;
    }

    const say = text => { live.textContent = ''; setTimeout(() => live.textContent = text, 50); };
    const standing = () => rank(cards).map((card, i) => `${['first', 'second'][i]}: ${card.mentor.name} with ${card.s.total}`).join('; ');

    function choose(id) {
        if (step >= 1) return;
        step = 1;
        pick = id;
        paint();
        reorder(false);
        const [first, second] = rank(cards);
        const pickedName = mentors.find(mentor => mentor.id === id).name;
        const lead = `${first.mentor.name} ranks first, ${first.s.total} to ${second.s.total}. ` +
            `${first.mentor.name} leads on subject fit (${first.mentor.subject}/${SUBJECT_MAX} vs ${second.mentor.subject}/${SUBJECT_MAX}). ` +
            `Both share ${first.s.shared.length} of the student's times (schedule ${first.s.schedule}/${SCHEDULE_MAX} each) and score ${first.mentor.other}/${OTHER_MAX} on the other five factors.`;
        show(`You predicted ${pickedName}. This is a prediction, not a graded answer.`, lead);
        whatIf.hidden = false;
        replay.hidden = false;
        say(`You predicted ${pickedName}. Ranking, ${standing()}. ${lead} A button, What if the student drops Tuesdays, is now available.`);
    }

    function dropTuesdays() {
        if (step !== 1) return;
        step = 2;
        studentTimes = studentTimes.filter(time => time !== 'Tue');
        paint();
        replay.focus();
        whatIf.hidden = true;
        const maya = cards.find(card => card.mentor.id === 'maya');
        const explanation = "Maya is still the stronger subject match. Leo moves ahead because he can meet at both of the student's remaining times.";
        show(`Without Tuesdays, Maya shares one time with the student (${names(maya.s.shared)}). Her schedule score drops from ${baseline.maya.schedule} to ${maya.s.schedule} and her total from ${baseline.maya.total} to ${maya.s.total}. Leo's availability is unchanged, so his total stays ${cards[1].s.total}.`, explanation);
        say(`Schedule changed. Ranking updated, ${standing()}. ${explanation}`);
        if (motion.matches) reorder(false);
        else timers.push(setTimeout(() => reorder(true), 500));
    }

    function reset() {
        timers.forEach(clearTimeout);
        timers = [];
        cards.forEach(card => card.li.getAnimations().forEach(animation => animation.cancel()));
        step = 0;
        pick = null;
        studentTimes = [...ALL_TIMES];
        paint();
        reorder(false);
        result.hidden = true;
        whatIf.hidden = true;
        replay.hidden = true;
        cards[0].pick.focus();
        say('Sample match reset. Choose a mentor to recommend.');
    }

    paint();
    labelRanks();
    whatIf.onclick = dropTuesdays;
    replay.onclick = reset;
    toggle.hidden = false;
    document.querySelector('#start-match').onclick = event => {
        event.preventDefault();
        toggle.setAttribute('aria-expanded', 'true');
        panel.hidden = false;
        work.classList.add('open');
        cards[0].pick.focus({ preventScroll: true });
        panel.scrollIntoView({ block: 'start' });
    };
    toggle.onclick = () => {
        const open = toggle.getAttribute('aria-expanded') !== 'true';
        const apply = () => {
            toggle.setAttribute('aria-expanded', open);
            panel.hidden = !open;
            work.classList.toggle('open', open);
        };
        // Morph the card to its new size when the browser supports view transitions.
        // The transition waits for a rendered frame, so apply directly if it hasn't started soon.
        if (document.startViewTransition && !motion.matches) {
            const latest = toggle.getAttribute('aria-expanded');
            document.startViewTransition(apply);
            setTimeout(() => { if (toggle.getAttribute('aria-expanded') === latest) apply(); }, 250);
        } else apply();
    };
})();

// Keep the section indicator in sync with scrolling.
(() => {
    const dock = document.querySelector('#dock');
    const controls = document.querySelectorAll('#delay, .demo-toggle, .demo-pick, .demo-actions, form button, .tab-titles');
    const links = [...dock.querySelectorAll('a')];
    const pill = dock.querySelector('.dock-pill');
    const sections = links.map(link => document.querySelector(link.getAttribute('hash') || link.getAttribute('href')));
    let current = -1, frame = 0;

    function place() {
        const link = links[Math.max(current, 0)];
        pill.style.setProperty('--x', link.offsetLeft + 'px');
        pill.style.setProperty('--w', link.offsetWidth + 'px');
    }

    function update() {
        frame = 0;
        const y = scrollY;
        dock.classList.toggle('show', y > innerHeight * .5);
        // Leave controls accessible while they pass under the floating navigation.
        const bottom = innerHeight;
        const top = bottom - dock.offsetHeight - 28;
        const left = (innerWidth - dock.offsetWidth) / 2;
        const covered = [...controls].some(control => {
            const box = control.getBoundingClientRect();
            return box.width && box.bottom > top && box.top < bottom &&
                box.right > left && box.left < innerWidth - left;
        });
        dock.classList.toggle('yielding', covered && !dock.matches(':focus-within'));
        let now = 0;
        sections.forEach((section, i) => { if (section.getBoundingClientRect().top <= innerHeight * .4) now = i; });
        if (y + innerHeight >= document.documentElement.scrollHeight - 2) now = sections.length - 1;
        if (now !== current) {
            current = now;
            links.forEach((link, i) => i === now ? link.setAttribute('aria-current', 'location') : link.removeAttribute('aria-current'));
            place();
        }

    }
    const request = () => { if (!frame) frame = requestAnimationFrame(update); };
    addEventListener('scroll', request, { passive: true });
    addEventListener('resize', () => { place(); request(); });
    new ResizeObserver(request).observe(document.body);
    dock.addEventListener('focusout', request);
    document.fonts?.ready.then(() => { place(); });
    dock.addEventListener('pointermove', event => {
        if (motion.matches) return;
        const bounds = dock.getBoundingClientRect();
        dock.style.setProperty('--sx', event.clientX - bounds.left + 'px');
    });
    update();
})();
