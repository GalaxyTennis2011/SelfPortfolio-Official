// A single render of the desk is shared by the zoom and navigation interactions.
function buildDesk(T,renderer,environment,robot,canvas) {
    const scene = new T.Scene();
    scene.environment = environment;
    scene.environmentIntensity = .44;
    const camera = new T.PerspectiveCamera(33,1.85,.1,60);
    camera.position.set(0,10,8);
    camera.lookAt(0,.15,0);
    scene.add(new T.HemisphereLight(0xffeedf,0xb78caf,1));
    const lamp = new T.DirectionalLight(0xffe3c9,2.45);
    lamp.position.set(-5,8,2);
    scene.add(lamp);
    const v = (x,y,z)=>new T.Vector3(x,y,z);
    const mat = (color,metalness=.1,roughness=.4)=>new T.MeshStandardMaterial({color,metalness,roughness});
    const ink=mat(0x131320), chrome=mat(0x99a5bc,.8), pink=mat(0xff416b), white=mat(0xfff2da);
    let parent=scene;
    function put(geometry,material,x,y,z){
        const obj=new T.Mesh(geometry,material);
        obj.position.set(x,y,z);
        parent.add(obj);
        return obj;
    }
    const box=(m,x,y,z,w,h,d,r=.035)=>put(new T.RoundedBoxGeometry(w,h,d,3,r),m,x,y,z);
    function line(m,a,b,r){
        const delta=b.clone().sub(a);
        const obj=put(new T.CylinderGeometry(r,r,delta.length(),14),m,0,0,0);
        obj.position.copy(a).lerp(b,.5);
        obj.quaternion.setFromUnitVectors(v(0,1,0),delta.normalize());
    }
    function graphic(draw,w=512,h=320){
        const sheet=document.createElement('canvas');
        sheet.width=w; sheet.height=h;
        draw(sheet.getContext('2d'),w,h);
        const map=new T.CanvasTexture(sheet);
        map.colorSpace=T.SRGBColorSpace;
        return new T.MeshStandardMaterial({map,roughness:.8});
    }
    const wood=graphic((c,w,h)=>{
        c.fillStyle='#805341'; c.fillRect(0,0,w,h);
        for(let i=0;i<4200;i++){
            c.fillStyle=i%2?'#33171718':'#ffd5a312';
            c.fillRect(Math.random()*w-240,Math.random()*h,Math.random()*800,Math.random()*3);
        }
        for(let i=0;i<h;i+=160){c.fillStyle='#32181855';c.fillRect(0,i,w,2)}
    },2048,1280);
    box(wood,0,-.28,0,24,.5,16);
    box(mat(0x202432),0,0,.04,10.9,.07,5.45,.03);
    const shadow=graphic((c,w,h)=>{
        const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);
        g.addColorStop(0,'#000d');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,w,h);
    },128,128);
    shadow.transparent=true;shadow.depthWrite=false;
    function item(x,z,yaw,w,d){
        parent=scene;
        box(shadow,x+.07,.045,z+.04,w,.006,d,0);
        parent=new T.Group();
        parent.position.set(x,.06,z);
        parent.rotation.y=yaw;
        scene.add(parent);
    }
    // Laptop
    item(0,-.88,0,5.3,3.7);
    box(chrome,0,.085,0,3.65,.17,2.32,.075);
    box(ink,0,.18,-.28,3.35,.05,1.31);
    const keycap = mat(0x393945);
    for(let row=0;row<5;row++)for(let k=0;k<13;k++)
        box(keycap,(k-6)*.244,.216,row*.24-.77,.22,.036,.21,.012);

    box(chrome,0,.176,.72,1.36,.012,.64);
    const display=graphic((c,w,h)=>{
        c.fillStyle='#141324'; c.fillRect(0,0,w,h);
        c.fillStyle='#ff628c'; c.font='bold 28px monospace'; c.fillText('> aaryan.dev',32,60);
        ['const interests = [','  "Java", "robotics",','  "tennis" ','];'].forEach((s,i)=>{
            c.fillStyle=i===0?'#fff2de':'#99e9da';c.fillText(s,32,120+i*40);
        });
        c.fillStyle='#ffb264';c.fillText('▌',35,287);
    });
    box(ink,0,1.25,-1.28,3.68,2.31,.13,.06).rotation.x=-.22;
    box(display,0,1.27,-1.203,3.46,2.1,.012,0).rotation.x=-.22;

    // Miniature of the actual assembly used on the Robotics page.
    item(3.53,-1.19,-.54,4,3.4);
    robot.scale.setScalar(.052);robot.position.set(0,0,0);
    robot.children.forEach(child=>{child.visible=true;child.position.set(0,0,0)});
    parent.add(robot);

    // Tennis racket and ball
    item(-3.69,-.36,-.47,3.6,4.3);
    const ring=put(new T.TorusGeometry(.93,.075,18,90),pink,0,.15,-.65);
    ring.rotation.x=-Math.PI/2;ring.scale.y=1.28;
    for(let i=-7;i<=7;i++){
        const t=i/8, u=Math.sqrt(1-t*t);
        line(white,v(.93*t,.15,-.65-1.19*u),v(.93*t,.15,-.65+1.19*u),.009);
        line(white,v(-.93*u,.16,-.65+1.19*t),v(.93*u,.16,-.65+1.19*t),.009);
    }
    for(const side of [-1,1])line(pink,v(side*.56,.15,.3),v(0,.15,1.29),.065);
    line(white,v(0,.15,1.2),v(0,.15,2.56),.127);
    for(let i=0;i<11;i++)line(ink,v(0,.15,1.24+i*.124),v(0,.15,1.26+i*.124),.13);
    put(new T.SphereGeometry(.26,36,24),mat(0xd9f347),1.31,.26,-.08);

    // AirPods resting beside their charging case.
    item(3.32,1.52,-.24,3.2,2.25);
    const porcelain=mat(0xf7fbff,.04,.18);
    const oval=(m,x,y,z,w,h,d)=>{
        const mesh=put(new T.RoundedBoxGeometry(1,1,1,7,.499),m,x,y,z);
        mesh.scale.set(w,h,d);
        return mesh;
    };
    box(porcelain,-.53,.31,0,1.28,.62,1.12,.29);
    box(chrome,-.53,.31,-.23,1.26,.621,.024,.012);
    oval(mat(0x19bd72),-.53,.62,-.04,.06,.023,.06);
    const pods=parent;
    for(const s of [-1,1]){
        parent=new T.Group();
        pods.add(parent);
        parent.position.set(.8+s*.34,0,s*.14);
        parent.rotation.y=s*.22;
        line(porcelain,v(0,.15,-.26),v(0,.15,.51),.112);
        line(chrome,v(0,.15,.51),v(0,.15,.56),.108);
        oval(porcelain,-s*.065,.25,-.32,.51,.47,.61);
        oval(ink,-s*.13,.472,-.33,.145,.044,.29).rotation.z=s*.29;
        oval(ink,s*.07,.391,-.125,.095,.06,.075);
    }

    // Bound notebook and phone
    item(-1.59,1.5,-.18,3.2,2.4);
    box(white,0,.1,0,1.57,.18,1.96);
    const book=graphic((c,w,h)=>{
        c.fillStyle='#244881'; c.fillRect(0,0,w,h);
        c.fillStyle='#ffc74f'; c.font='bold 56px Georgia';c.fillText('PEDDIE',40,138);
        c.fillRect(40,162,240,5);c.font='28px monospace';c.fillText('A. PATEL',40,440);
    },400,500);
    box(book,0,.206,0,1.62,.034,2);
    line(chrome,v(.98,.1,-.81),v(.98,.1,.82),.055);
    item(.89,1.4,.24,2,2.6);
    box(ink,0,.085,0,.94,.16,1.82,.08);
    const phone=graphic((c,w,h)=>{
        const gradient=c.createLinearGradient(0,0,w,h);
        gradient.addColorStop(0,'#ffad68');gradient.addColorStop(1,'#83236d');
        c.fillStyle=gradient;c.fillRect(0,0,w,h);c.fillStyle='white';
        c.font='bold 50px Arial';c.fillText('05:58',38,114);
        c.fillRect(50,310,144,5);
    },240,480);
    box(phone,0,.174,0,.84,.02,1.69);
    renderer.setSize(1665,900,false);
    renderer.render(scene,camera);
    canvas.width=1665;canvas.height=900;
    canvas.getContext('2d').drawImage(renderer.domElement,0,0);
    renderer.setSize(720,720,false);
}

function installExploder(detail,available,render){
    const parts=[
        ['Drivetrain','Four swerve modules steer independently on a 28-inch square frame. Each module uses two Kraken X60 motors.'],
        ['Elevator','Two belt-driven stages raise the mechanism from its compact starting position. The elevator reaches full extension in 1.10 seconds.'],
        ['Carriage','The carriage slides along the elevator rails and supports the pivot that aims the end effector.'],
        ['Intake','A sloped, 14-inch-wide funnel guides coral from the station toward the rollers using gravity.'],
        ['End effector','The exposed red rollers grip game pieces. The open side plates support the shafts and drive belts.']
    ];
    detail.classList.add('frc-page');
    const panel=document.createElement('div');
    panel.className='exploder';
    panel.innerHTML=`
        <div class="split-control" ${available?'':'hidden'}>
            <button type="button">Explode robot</button>
            <input aria-label="Assembly separation" type="range" min="0" max="100" value="0">
        </div>
        <div class="parts">${parts.map(([name])=>'<button aria-pressed="false">'+name+'</button>').join('')}</div>
        <p aria-live="polite">Select a mechanism to inspect it.</p>`;
    detail.querySelector('.page-hero > div').append(panel);
    const slider=panel.querySelector('input'),split=panel.querySelector('button');
    const buttons=[...panel.querySelectorAll('.parts button')];
    let part=-1;
    function update(animate){
        buttons.forEach((button,i)=>button.setAttribute('aria-pressed',part===i));
        split.textContent=part>=0?'Show all parts':+slider.value?'Reassemble':'Explode robot';
        panel.querySelector('p').textContent=part<0?'Select a mechanism to inspect it.':parts[part][1];
        render(part<0?slider.value/100:0,part,animate);
    }
    slider.oninput=()=>{part=-1;update(false)};
    split.onclick=()=>{
        if(part<0)slider.value=+slider.value?0:100;
        part=-1;
        update(true);
    };
    buttons.forEach((b,i)=>b.onclick=()=>{part=part===i?-1:i;update(false)});
}

function installWorld(drawMesh) {
    const destinations = {
        world:'#world', projects:'#portfolio', robotics:'#tape-robotics', tennis:'#tape-tennis',
        music:'#music', education:'#about', contact:'#contact', about:'#about', skills:'#about',
        archive:'#archive', stembridge:'#tape-stembridge', tutorly:'#tape-tutorly', home:'#header'
    };
    const desk=document.createElement('section');
    desk.id='world';
    desk.className='container';
    const objects=[
        ['Tennis',19,43],['Projects',50,32],['Robotics',78,41],
        ['Education',36,75],['Contact',58,74],['Music',79,76]
    ];
    desk.innerHTML=`
        <div class="archive-head">
            <h2>Explore my <em>world</em></h2>
        </div>
        <p>Choose an object on my desk or type a command.</p>
        <div class="desktop">
            <canvas aria-hidden="true"></canvas>
            ${objects.map(([name,x,y])=>`<a style="--x:${x}%;--y:${y}%" href="${destinations[name.toLowerCase()]}" data-go="${name.toLowerCase()}">${name}</a>`).join('')}
        </div>`;
    document.querySelector('#archive').before(desk);
    const stage=desk.querySelector('.desktop');
    const canvas=stage.querySelector('canvas');
    try {
        if(drawMesh) drawMesh.desk(canvas);
    } catch(error) { console.warn('Desk preview unavailable',error); }
    if (canvas.width!==1665) stage.classList.add('desk-list');
    const terminal=document.createElement('div');
    terminal.className='dev-shell';
    terminal.setAttribute('aria-label','Portfolio terminal');
    terminal.innerHTML=`
        <div role="log"></div>
        <form><label for="shell-command">&gt;_</label>
            <input id="shell-command" aria-label="Portfolio command" placeholder="Try help" enterkeyhint="go" maxlength="80" autocomplete="off" autocapitalize="off" spellcheck="false">
            <button aria-label="Run command">↑</button>
        </form>`;
    document.body.append(terminal);
    const input=terminal.querySelector('input');
    const log=terminal.querySelector('[role=log]');
    function print(text){
        const line=document.createElement('p');
        line.textContent=text;
        log.append(line);
        log.scrollTop=log.scrollHeight;
    }
    function help(){
        print('Go to a section by typing its name:');
        print(Object.keys(destinations).join('  ·  '));
        print('Other commands: whoami  ·  help  ·  clear  ·  exit');
    }
    function dismiss(){
        input.value='';
        log.replaceChildren();
        terminal.querySelector(':focus')?.blur();
    }
    terminal.onkeydown=event=>{
        if(event.key==='Escape')dismiss();
    };
    function fitKeyboard(){
        const view=window.visualViewport;
        const inset=view && document.activeElement===input
            ? Math.max(0,innerHeight-view.height-view.offsetTop) : 0;
        terminal.style.setProperty('--keyboard',inset+'px');
    }
    window.visualViewport?.addEventListener('resize',fitKeyboard);
    window.visualViewport?.addEventListener('scroll',fitKeyboard);
    input.onfocus=fitKeyboard;
    input.onblur=fitKeyboard;
    input.oninput=()=>log.replaceChildren();
    document.addEventListener('keydown',event=>{
        if(event.key!=='`' || event.ctrlKey || event.metaKey || event.altKey || event.target.closest('input,textarea,[contenteditable]'))return;
        event.preventDefault();
        input.focus({preventScroll:true});
    });
    function navigate(name){
        dismiss();
        const hash=destinations[name];
        if(location.hash!==hash)location.hash=hash;
        requestAnimationFrame(()=>{
            if(name==='skills'||name==='education'||name==='about'){
                document.querySelector('[aria-controls="'+(name==='education'?'education':'skills')+'"]').click();
            }
            const section=document.querySelector(hash);
            if(section) {
                section.tabIndex=-1;
                section.focus({preventScroll:true});
                section.scrollIntoView();
            }
        });
    }
    // Match the projected desk objects with generous touch targets.
    const regions = [
        ['tennis',10,24,35,56], ['tennis',9,48,19,73],
        ['projects',36,4,64,53], ['robotics',65,12,84,51],
        ['education',28,54,47,81], ['contact',51,54,63,79], ['music',65,53,88,83]
    ];
    function objectAt(event) {
        const bounds=canvas.getBoundingClientRect();
        const x=(event.clientX-bounds.left)*100/bounds.width;
        const y=(event.clientY-bounds.top)*100/bounds.height;
        const hit=regions.find(([,l,t,r,b])=>x>=l && x<=r && y>=t && y<=b);
        return hit && stage.querySelector('[data-go="'+hit[0]+'"]');
    }
    canvas.onpointermove=event=>{
        const link=objectAt(event);
        canvas.style.cursor=link?'pointer':'default';
        stage.querySelectorAll('a').forEach(a=>a.classList.toggle('lit',a===link));
    };
    canvas.onpointerleave=()=>stage.querySelectorAll('.lit').forEach(a=>a.classList.remove('lit'));
    canvas.onclick=event=>objectAt(event)?.click();
    let zoom;
    stage.querySelectorAll('a').forEach(a=>a.onclick=event=>{
        if(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)return;
        event.preventDefault();
        zoom?.cancel();
        canvas.style.transformOrigin=a.style.getPropertyValue('--x')+' '+a.style.getPropertyValue('--y');
        zoom=canvas.animate([{transform:'scale(1)'},{transform:'scale(1.45)'}],{duration:420,easing:'ease-in-out'});
        zoom.onfinish=()=>{
            navigate(a.dataset.go);
            canvas.animate([{transform:'scale(1.45)'},{transform:'scale(1)'}],{duration:350});
        };
    });
    const history=[];
    let cursor=0;
    input.onkeydown=event=>{
        if(!['ArrowUp','ArrowDown'].includes(event.key))return;
        event.preventDefault();
        cursor=Math.min(history.length,Math.max(0,cursor+(event.key==='ArrowUp'?-1:1)));
        input.value=history[cursor]||'';
    };
    terminal.querySelector('form').onsubmit=event=>{
        event.preventDefault();
        const command=input.value.trim().toLowerCase();
        input.value='';
        if(!command)return;
        cursor=history.push(command);
        input.focus({preventScroll:true});
        log.replaceChildren();
        if(Object.hasOwn(destinations,command))navigate(command);
        else if(command==='whoami')print('Aaryan Patel · Peddie student, Java developer, robotics team member and tennis player in New Jersey.');
        else if(command==='help')help();
        else if(command==='clear')log.replaceChildren();
        else if(command==='exit')dismiss();
        else print('Unknown command. Type help to see the list.');
    };
    if(location.hash==='#world')desk.scrollIntoView({behavior:'instant'});
}

