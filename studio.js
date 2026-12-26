(() => {
    // Orthographic, shaded box meshes in a shared 380 x 380 viewport.
    function drawStudioModel(ctx, index, angle) {
        const boxes = [];
        const box = (...args) => boxes.push(args);
        const dark = '#292638', white = '#fff2dc';
        if (index === 0) {
            // Suspension bridge, towers and stepped cables.
            box(0, 32, 0, 308, 19, 75, dark);
            for (const z of [-33, 33]) {
                box(0, 25, z, 312, 12, 10, '#ff7249');
                for (const x of [-88, 88]) {
                    box(x, -8, z, 19, 206, 16, '#ff7042');
                    box(x, 93, z, 36, 27, 30, '#b73724');
                    box(x, -111, z, 21, 9, 19, white);
                }
                for (let x = -144; x <= 144; x += 12) {
                    const y = Math.abs(x) < 88 ? -20 - .01*x*x : (Math.abs(x)-88)*1.6-96;
                    box(x, y, z, 13, 9, 8, '#ffad54');
                    if (x % 24 === 0) box(x, (y+20)/2, z, 4, 20-y, 4, white);
                }
            }
            for (const x of [-88,88]) {
                for (const y of [-90,-44]) box(x,y,0,16,14,60,'#ff7042');
            }
        } else if (index === 1) {
            // Tutorly message bubble.
            box(0,-12,0,266,163,54,'#a98bff');
            box(-66,83,0,53,32,52,'#a98bff');
            box(-78,109,0,29,20,52,'#a98bff');
            for (const x of [-70,0,70]) box(x,-12,32,32,32,12,white);
        } else if (index === 2) {
            box(0,123,0,216,36,216,'#182859');
            for (const s of [-1,1]) {
                box(s*74,-20,0,12,250,15,'#c0c9dc');
                box(s*61,-17,0,8,236,10,'#4a61ac');
                box(s*42,-8,40,8,72,70,dark);
                for (const z of [-70,70]) box(s*80,140,z,26,24,32,dark);
            }
            box(0,-144,0,156,10,15,'#c0c9dc');
            box(0,6,30,123,18,70,'#2742b9');
            for (const y of [22,63]) box(0,y,91,92,14,14,'#f22348');
        } else {
            // Extruded pixel monogram.
            const rows = ['0011100','0110110','1100011','1100011','1111111','1100011','1100011'];
            rows.forEach((row,y) => [...row].forEach((cell,x) => {
                if (cell === '1') box((x-3)*36,(y-3)*36,0,36,36,68,y<4?'#ff98be':'#ff578d');
            }));
        }
        const faces = [];
        const sin = Math.sin(angle), cos = Math.cos(angle);
        function project(x,y,z) {
            const depth = z*cos - x*sin;
            return [190 + x*cos + z*sin, 190 + y*.956 + depth*.293, depth*.956 - y*.293];
        }
        for (const [x,y,z,w,h,d,color] of boxes) {
            const points = Array.from({length:8},(_,i) => project(
                x + (i&1 ? w : -w)/2, y + (i&2 ? h : -h)/2, z + (i&4 ? d : -d)/2));
            const sides = [[0,1,5,4],cos>=0?[4,5,7,6]:[0,1,3,2],sin>=0?[0,2,6,4]:[1,3,7,5]];
            sides.forEach((indices, side) => {
                const corners = indices.map(i=>points[i]);
                faces.push({corners, color, side, depth: corners.reduce((sum,p)=>sum+p[2],0)});
            });
        }
        ctx.clearRect(0,0,380,380);
        for (const {corners,color,side} of faces.sort((a,b)=>a.depth-b.depth)) {
            ctx.beginPath();
            corners.forEach(([x,y])=>ctx.lineTo(x,y));
            ctx.closePath();
            ctx.fillStyle = ctx.strokeStyle = color;
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = ['#ffffff40','#00000008','#15052055'][side];
            ctx.fill();
        }
    }
    
    const select = css => document.querySelector(css);
    const tapes = [
        ['STEMBridge', 'Mentor matching', 'Seven factors, one recommendation. Change a student’s schedule to see the ranking shift.', '#stembridge', '#ff7755', 'M12 50L50 12L88 50L50 88Z M12 30L50 68L88 30 M12 70L50 32L88 70'],
        ['Tutorly AI', 'Study assistant', 'Ask a question, read the explanation and follow up with another question.', '#tutorly', '#b29aff', 'M14 18H86V68H48L24 86V68H14Z M30 36H70 M30 50H54'],
        ['Robotics', 'FRC Team 5895', 'Jörmungandr, Peddie Robotics’ 2025 REEFSCAPE robot. Drag the model to inspect the elevator, intake and rollers.', '#robot', '#70ccff', 'M9 74H91V90H9Z M23 74V10H77V74 M31 74V18H69V74 M33 33H67L59 52H41Z M37 60H63 M31 66H69 M78 41L91 74'],
        ['Tennis', 'Off the court', 'I’ve played tennis since 2021. It’s where I spend time away from my keyboard.', '#about', '#deff58', 'M50 9A41 41 0 1 1 49.99 9 M22 20Q58 50 22 80 M78 20Q42 50 78 80'],
        ['About me', 'New Jersey', 'I’m Aaryan, a Peddie student building software for other students.', '#about', '#ff91bb', 'M15 83L50 13L85 83 M26 63H74 M50 13V83']
    ];
    const pages = ['stembridge','tutorly','robotics','tennis','about'];
    const pageLink = i => '#tape-' + pages[i];
    select('.work:last-child').id = 'tutorly';
    select('.robotics').id = 'robot';
    select('.explore').href = '#world';
    select('.explore').firstChild.textContent = 'Explore my world ';
    const section = document.createElement('section');
    section.id = 'archive';
    section.setAttribute('aria-label', 'Interactive portfolio archive');
    section.innerHTML = `
        <div class="container">
            <div class="archive-head">
                <h2>Personal <em>archive</em></h2>
                <div class="views"><button aria-pressed="false">Shelf</button><button aria-pressed="true">Orbit</button></div>
            </div>
            <div class="stage orbit" tabindex="0" role="group" aria-label="Drag or use the arrow keys to browse">
                <canvas width="380" height="380" aria-hidden="true"></canvas>
                ${tapes.map(([name, category,,,color,path], i) => `
                <a draggable="false" href="${pageLink(i)}" class="tape" style="--tint:${color}" aria-label="Open ${name}">
                    <span class="tape-top">AP / 0${i + 1} <b>VHS</b></span>
                    <strong>${name}</strong>
                    <svg viewBox="0 0 100 100" aria-hidden="true"><path d="${path}"/></svg>
                    <small>${category}</small>
                </a>`).join('')}
            </div>
            <div class="transport">
                <button aria-label="Previous tape">←</button>
                <span>Drag to browse · Tap to open</span>
                <button aria-label="Next tape">→</button>
            </div>
            <div class="caption" aria-live="polite">
                <h3></h3><p></p><a></a>
            </div>
        </div>`;
    select('#header').after(section);
    new IntersectionObserver(([entry]) => {
        document.body.classList.toggle('in-archive', entry.isIntersecting);
    }, { rootMargin: '-15% 0px -10%' }).observe(section);
    const stage = select('.stage');
    const cards = [...stage.querySelectorAll('.tape')];
    const views = [...section.querySelectorAll('.views button')];
    const canvas = stage.querySelector('canvas');
    const ctx = canvas.getContext('2d');
    const size = canvas.width;
    const image = ctx.createImageData(size, size);
    const pixels = image.data;
    const normals = [];
    // Orthographic sphere. Store the visible hemisphere and felt lighting once.
    function prepareBall() {
    for (let i = 0; i < size * size; i++) {
        const x = (i % size + .5) / size * 2 - 1;
        const y = (Math.floor(i / size) + .5) / size * 2 - 1;
        const z2 = 1 - x*x - y*y;
        if (z2 <= 0) continue;
        const z = Math.sqrt(z2);
        const light = .31 + .76 * Math.max(0, -.43*x - .65*y + .62*z) + .18*(1-z);
        normals.push([i*4, x*.866 + y*.5, y*.866 - x*.5, z, light, Math.random()*40-20]);
    }
    }
    function renderBall(angle) {
        if (!normals.length) prepareBall();
        const sin = Math.sin(angle), cos = Math.cos(angle);
        for (const [i,x,y,z,light,grain] of normals) {
            const u = x*cos + z*sin, v = z*cos - x*sin;
            const d = Math.abs(y - .72*(u*u - v*v));
            const seam = d < .055;
            const shade = light * (d > .045 && d < .08 ? .72 : 1);
            pixels[i] = (seam ? 253 : 205)*shade + grain;
            pixels[i+1] = (seam ? 248 : 242)*shade + grain;
            pixels[i+2] = (seam ? 224 : 32)*shade + grain;
            pixels[i+3] = 255;
        }
        ctx.putImageData(image, 0, 0);
    }

    let position = 0, target = 0, orbit = true, frame = 0, drag = null;
    const total = cards.length;
    const wrap = value => (value % total + total) % total;
    const delta = value => wrap(value + total/2) - total/2;
    function label() {
        const index = wrap(Math.round(target));
        const [name,,description] = tapes[index];
        select('.caption h3').textContent = name;
        select('.caption p').textContent = description;
        const anchor = select('.caption a');
        anchor.href = pageLink(index);
        anchor.textContent = 'Open ' + name + ' ↗';
        cards.forEach((card, i) => card.setAttribute('aria-current', i === index));
    }

    let detailIndex = -1;
    let spin = 0;
    let drawMesh;
    if (window.Studio3D && window.createStudioMeshes) {
        try {
            drawMesh = createStudioMeshes(Studio3D, canvas);
        } catch (error) {
            console.warn('Using canvas models because WebGL is unavailable.', error);
        }
    }
    let spread = 0, isolate = -1, expansion;
    function model(index, angle) {
        if (drawMesh) {
            drawMesh(index, angle, spread, isolate);
            return;
        }
        canvas.classList.toggle('ball', index === 3);
        if (index === 3) renderBall(.74 + angle);
        else drawStudioModel(ctx, index, angle - .45);
    }
    const detail = document.createElement('main');
    detail.className = 'tape-page';
    detail.hidden = true;
    document.body.append(detail);
    function selectSafeHash() {
        return document.getElementById(location.hash.slice(1));
    }
    const originalTitle = document.title;
    let restore;
    function route() {
        cancelAnimationFrame(expansion);
        spread = 0; isolate = -1;
        cancelAnimationFrame(glide);
        const next = pages.indexOf(location.hash.replace(/^#tape-/, ''));
        if (restore) restore();
        restore = null;
        spin = 0;
        if (next < 0) {
            if (detailIndex < 0) return;
            canvas.removeAttribute('tabindex');
            canvas.setAttribute('aria-hidden','true');
            canvas.removeAttribute('aria-label');
            document.title = originalTitle;
            stage.prepend(canvas);
            detail.hidden = true;
            document.body.classList.remove('reading-tape');
            detailIndex = -1;
            layout();
            const destination = selectSafeHash();
            if (destination && destination !== section) {
                destination.scrollIntoView({behavior:'instant'});
                return;
            }
            section.scrollIntoView({behavior:'instant'});
            cards[wrap(Math.round(target))].focus({preventScroll:true});
            return;
        }
        detailIndex = next;
        position = target = next;
        label();
        const [name,category,description,link,color] = tapes[next];
        document.body.classList.add('reading-tape');
        detail.hidden = false;
        detail.style.setProperty('--accent',color);
        detail.innerHTML = `
            <div class="container">
                <div class="page-nav"><a href="#archive">← Archive</a><span>AP / 0${next+1}</span>
                <a href="${pageLink((next+1)%total)}">Next →</a></div>
                <div class="page-hero">
                    <div><small>${category}</small><h1 tabindex="-1">${name}</h1><p>${description}</p></div>
                    <div class="model-view"><span>Drag to rotate</span></div>
                </div>
                <div class="page-body"></div>
            </div>`;
        const view = detail.querySelector('.model-view');
        document.title = name + ' | Aaryan Patel';
        canvas.removeAttribute('aria-hidden');
        canvas.tabIndex = 0;
        canvas.setAttribute('aria-label', name + ' 3D model. Use left and right arrows to rotate.');
        view.prepend(canvas);
        const body = detail.querySelector('.page-body');
        const content = select(next === 3 ? '#experience' : link);
        const marker = document.createComment('archive source');
        content.before(marker);
        body.append(content);
        if (next === 2) {
            body.insertAdjacentHTML('afterbegin','<p class="robot-credit">Illustrative 3D reconstruction · <a href="https://frc5895.peddie.org/project/jormungandr/">Team 5895’s original design ↗</a></p>');
        }
        const match = content.querySelector('#start-match');
        const original = match?.onclick;
        if (match) {
            match.href = pageLink(0);
            match.onclick = null;
        }
        restore = () => {
            marker.replaceWith(content);
            if (match) {
                match.href = '#stembridge';
                match.onclick = original;
            }
        };
        if (next === 3) {
            body.insertAdjacentHTML('afterbegin','<h2>My hobbies</h2>');
        }
        if (next === 2) {
            installExploder(detail, !!drawMesh, (amount,part,animate) => {
                cancelAnimationFrame(expansion);
                const initial = spread;
                const start = performance.now();
                isolate = part;
                function update(time) {
                    const t = animate ? Math.min(1, (time-start)/620) : 1;
                    spread = initial + (amount-initial)*t*t*(3-2*t);
                    model(2,spin);
                    if (t<1) expansion = requestAnimationFrame(update);
                }
                update(start);
            });
        }
        model(next,0);
        window.scrollTo({top:0,behavior:'instant'});
        detail.querySelector('h1').focus({preventScroll:true});
    }
    canvas.onkeydown = event => {
        cancelAnimationFrame(glide);
        if (detailIndex < 0 || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
        event.preventDefault();
        spin += event.key === 'ArrowLeft' ? -.3 : .3;
        model(detailIndex,spin);
    };
    let lastX, lastTime, velocity = 0, glide;
    function coast(time) {
        const elapsed = Math.min(40, time - lastTime);
        lastTime = time;
        if (detailIndex < 0 || Math.abs(velocity)<.00008) return;
        spin += velocity*elapsed;
        velocity *= Math.exp(-elapsed / 235);
        model(detailIndex, spin);
        glide = requestAnimationFrame(coast);
    }
    canvas.onpointerup = () => {
        if (performance.now() - lastTime < 100) glide = requestAnimationFrame(coast);
    };
    canvas.onpointerdown = event => {
        if (detailIndex < 0) return;
        cancelAnimationFrame(glide);
        velocity = 0;
        lastTime = performance.now();
        lastX = event.clientX;
        canvas.setPointerCapture(event.pointerId);
    };
    canvas.onpointermove = event => {
        if (detailIndex < 0 || !canvas.hasPointerCapture(event.pointerId)) return;
        const now = performance.now();
        const change = (event.clientX - lastX)*Math.PI/canvas.clientWidth;
        velocity = Math.max(-.007,Math.min(.007, change/Math.max(8, now-lastTime)));
        lastTime = now;
        spin += change;
        lastX = event.clientX;
        model(detailIndex, spin);
    };
    window.addEventListener('hashchange',route);
    function layout() {
        if (detailIndex >= 0) return;
        const width = stage.clientWidth;
        const compact = width < 620;
        cards.forEach((card, i) => {
            const offset = delta(i - position);
            const theta = offset * 2*Math.PI/total;
            const depth = Math.cos(theta);
            const x = orbit ? Math.sin(theta)*width*(compact ? .37 : .405) : offset*width*(compact ? .43 : .19);
            const y = orbit ? depth*stage.clientHeight*.32 : offset*offset*13;
            const scale = orbit ? .79 + .21*depth : 1 - Math.abs(offset)*.09;
            const tilt = orbit ? -Math.sin(theta)*27 : -offset*17;
            card.style.transform = 'translate(-50%,-50%) translate('+x+'px,'+y+'px) perspective(800px) rotateY('+tilt+'deg) rotateZ('+(orbit ? -tilt*.26 : offset*5)+'deg) scale('+scale+')';
            card.style.zIndex = Math.round(10 + 8*depth);
            card.style.opacity = orbit ? .81 + .19*depth : Math.min(1, (2.5-Math.abs(offset))*2);
        });
        model(wrap(Math.round(position)), (position-Math.round(position))*1.6);
    }
    function animate() {
        frame = 0;
        position += (target-position)*(drag ? 1 : .18);
        if (Math.abs(target-position) < .002) position = target;
        layout();
        if (position !== target) request();
    }
    function request() { if (!frame) frame = requestAnimationFrame(animate); }
    function move(step) {
        target = Math.round(target) + step;
        label();
        request();
    }
    const arrows = section.querySelectorAll('.transport button');
    arrows[0].onclick = () => move(-1);
    arrows[1].onclick = () => move(1);
    views.forEach((button,i) => button.onclick = () => {
        orbit = !!i;
        stage.classList.toggle('orbit', orbit);
        views.forEach(item => item.setAttribute('aria-pressed', item === button));
        layout();
    });

    stage.onkeydown = event => {
        if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
        event.preventDefault();
        move(event.key === 'ArrowRight' ? 1 : -1);
    };
    stage.onpointerdown = event => {
        if (event.button !== 0) return;
        drag = { x: event.clientX, start: position, id: event.pointerId, moved: false };
    };
    stage.onpointermove = event => {
        if (!drag || drag.id !== event.pointerId) return;
        const dx = event.clientX - drag.x;
        if (!drag.moved && Math.abs(dx)<5) return;
        stage.setPointerCapture(event.pointerId);
        drag.moved = true;
        const old = Math.round(target);
        target = drag.start - dx / Math.min(stage.clientWidth*.3,220);
        if (old !== Math.round(target)) label();
        request();
    };
    function release(event) {
        if (!drag || event.pointerId !== drag.id) return;
        if (!drag.moved) { drag = null; return; }
        drag = null;
        move(0);
    }
    window.addEventListener('pointerup',release);
    window.addEventListener('pointercancel',release);
    new ResizeObserver(layout).observe(stage);
    label();
    installWorld(drawMesh);
    route();
})();


// Listening shelf. Only artwork loads here. Track links open on Spotify.
(() => {
    const tracks = [
        ['Borderline', 'Tame Impala', '5hM5arv9KDbCHS0k9uqwjr', '58267bd34420a00d5cf83a49', '#ef774e'],
        ['The Less I Know The Better', 'Tame Impala', '6K4t31amVTZDgR3sKmwUJJ', '9e1cfc756886ac782e363d79', '#b18fe8'],
        ['LOVE IS A DRUG', 'Don Toliver', '2ZZMbEXXq9hPReD2alSNxD', '9a1a952b7616b7681c3ec3b5', '#8599b5'],
        ['Body', 'Don Toliver', '0FlcmZ13DGRmscCroro9GO', '25c28f3c9fbdbab1a88dd619', '#fcab44'],
        ['24HRS', 'Lil Tecca', '3kIWgW0rAMIxUSkqwwYb7h', 'e55a3924103c132fd3fdc480', '#aeada6'],
        ['500lbs', 'Lil Tecca', '6rjuKpPydT2SxN15TZpV7r', 'c4e6adea69105e6b6e214b96', '#9bbaca']
    ];
    const artwork = track => 'https://image-cdn-ak.spotifycdn.com/image/ab67616d00001e02' + track[3];
    const number = i => String(i + 1).padStart(2,'0');
    const section = document.createElement('section');
    section.id = 'music';
    section.setAttribute('aria-labelledby','music-title');
    section.innerHTML = `
        <div class="container">
            <div class="archive-head">
                <h2 id="music-title">On <em>repeat</em></h2>
                <span class="music-count">06 tracks &nbsp; / &nbsp; 03 artists</span>
            </div>
            <div class="music-panel">
                <div class="record-stage">
                    <div class="record-art">
                        <div class="vinyl" aria-hidden="true"></div>
                        <div class="sleeve"></div>
                    </div>
                    <div class="record-nav">
                        <button aria-label="Previous track">←</button>
                        <div aria-live="polite" aria-atomic="true"><strong></strong><span></span></div>
                        <button aria-label="Next track">→</button>
                    </div>
                </div>
                <div class="track-picker">
                    <div class="track-list" role="group" aria-label="Choose a track">
                        ${tracks.map(([title,artist],i)=>`
                            <button type="button" data-track="${i}">
                                <small>${number(i)}</small>
                                <img loading="lazy" alt="" src="${artwork(tracks[i])}">
                                <span><b>${title}</b><span>${artist}</span></span>
                                <i aria-hidden="true">✓</i>
                            </button>`).join('')}
                    </div>
                    <a class="spotify-link" target="_blank" rel="noopener noreferrer">Open in Spotify <span aria-hidden="true">↗</span></a>
                </div>
            </div>
        </div>`;
    document.querySelector('#contact').before(section);
    document.querySelector('#sidemenu li:nth-last-child(2)').insertAdjacentHTML('beforebegin','<li><a href="#music">Music</a></li>');
    const get = selector => section.querySelector(selector);
    const rows = [...section.querySelectorAll('[data-track]')];

    const sleeve = get('.sleeve');
    const link = get('.spotify-link');
    let active = 0;
    function choose(index, direction = Math.sign(index-active)) {
        active = (index + tracks.length) % tracks.length;
        const track = tracks[active];
        const [title, artist, id, ,color] = track;
        section.style.setProperty('--record-color',color);
        rows.forEach((row,i)=>row.setAttribute('aria-pressed', i === active));
        get('.record-nav strong').textContent = title;
        get('.record-nav span').textContent = artist;
        link.href = 'https://open.spotify.com/track/' + id;
        link.setAttribute('aria-label','Open '+title+' by '+artist+' in Spotify (new tab)');
        const cover = new Image();
        cover.alt = '';
        cover.onerror = () => cover.remove();
        cover.src = artwork(track);
        sleeve.replaceChildren(cover);
        sleeve.dataset.label = title;
        if (!direction) return;
        sleeve.getAnimations().forEach(animation=>animation.cancel());
        sleeve.animate([
            {transform:'translateX('+direction*18+'%) rotate('+direction*6+'deg)', opacity:.35},
            {transform:'none', opacity:1}
        ],{duration:440,easing:'cubic-bezier(.16,1,.3,1)'});
        get('.vinyl').animate([{translate:'-22% 0',rotate:'-70deg'},{translate:'0 0',rotate:'0deg'}],
            {duration:580,easing:'cubic-bezier(.2,.75,.25,1)'});
    }
    rows.forEach((row,i)=>{
        row.onclick = () => choose(i);
        const thumb = row.querySelector('img');
        thumb.onerror = () => thumb.style.visibility = 'hidden';
        if (thumb.complete && !thumb.naturalWidth) thumb.onerror();
    });
    get('.record-nav button:first-child').onclick = () => choose(active-1,-1);
    get('.record-nav button:last-child').onclick = () => choose(active+1,1);
    section.onkeydown = event => {
        const step = {ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[event.key];
        if (!step) return;
        event.preventDefault();
        choose(active+step,step);
        if (event.target.closest('[data-track]')) rows[active].focus({preventScroll:true});
    };
    const art = get('.record-art');
    let start;
    art.onpointerdown = event => {
        if (!event.isPrimary || event.button !== 0) return;
        start = event.clientX;
        art.setPointerCapture(event.pointerId);
    };
    art.onpointerup = event => {
        if (start == null || !event.isPrimary) return;
        const dx = event.clientX-start;
        start = null;
        if (Math.abs(dx)>32) choose(active-Math.sign(dx),-Math.sign(dx));
    };
    art.onpointercancel = () => start = null;
    choose(0);
    new IntersectionObserver(([entry])=>{
        document.body.classList.toggle('in-music',entry.isIntersecting);
    }, {rootMargin:'-12% 0px -8%'}).observe(section);
    if (location.hash === '#music') section.scrollIntoView({behavior:'instant'});
})();
