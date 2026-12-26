// Studio-only model viewer. Coordinates are in scene units with Y pointing up.
function createStudioMeshes(T, output) {
    const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(720, 720, false);
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(32, 1, .1, 50);
    camera.position.z = 7.4;
    const room = new T.RoomEnvironment();
    const pmrem = new T.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(room, .035).texture;
    scene.environmentIntensity = .48;
    room.dispose();
    pmrem.dispose();
    function light(color, strength, x, y, z) {
        const lamp = new T.DirectionalLight(color, strength);
        lamp.position.set(x,y,z);
        scene.add(lamp);
    }
    light(0xfff1de, 2.4, -4, 6, 4);
    light(0x92caff, 2, 4, 2, -3);
    light(0xff94bf, 1.4, -3, -1, -4);
    scene.add(new T.HemisphereLight(0xfffaff, 0x64517d, .55));

    const vec = (x,y,z) => new T.Vector3(x,y,z);
    const finish = (color,metalness=.28,roughness=.26,extra={}) =>
        new T.MeshStandardMaterial({color,metalness,roughness,...extra});
    const steel = finish(0xdce5ef,.89,.2);
    const black = finish(0x121426,.38,.32);
    const rubber = finish(0x151321,.04,.68);
    const porcelain = finish(0xfff5ef,.12,.22);
    let root;
    function mesh(geometry, material, x=0, y=0, z=0) {
        const item = new T.Mesh(geometry, material);
        item.position.set(x,y,z);
        root.add(item);
        return item;
    }
    const box = (m,x,y,z,w,h,d,r) => mesh(new T.RoundedBoxGeometry(w,h,d,4,r),m,x,y,z);
    const sphere = (m,x,y,z,r) => mesh(new T.SphereGeometry(r,48,32),m,x,y,z);
    function rod(m,a,b,r) {
        const direction = b.clone().sub(a);
        const item = mesh(new T.CylinderGeometry(r,r,direction.length(),32),m);
        item.position.copy(a).lerp(b,.5);
        item.quaternion.setFromUnitVectors(vec(0,1,0),direction.normalize());
        return item;
    }
    function tube(m,points,r,closed=false) {
        const curve = new T.CatmullRomCurve3(points,closed);
        return mesh(new T.TubeGeometry(curve,160,r,16,closed),m);
    }
    function bevel(shape, m, depth, radius) {
        const geometry = new T.ExtrudeGeometry(shape, {
            depth, curveSegments:32, bevelEnabled:true,
            bevelSegments:12, bevelThickness:radius, bevelSize:radius
        });
        geometry.center();
        return mesh(geometry,m);
    }

    function bridge() {
        const paint = finish(0xf34b24,.38,.25);
        const cable = finish(0xffac53,.57,.22);
        box(black,0,-.32,0,3.55,.16,.88,.05);
        for (let i=-7;i<=7;i++) box(porcelain,i*.23,-.233,0,.125,.012,.026,.004);
        for (const side of [-1,1]) {
            const z = side*.39;
            box(paint,0,-.32,z,3.56,.15,.1,.035);
            for (const x of [-.93,.93]) {
                box(paint,x,.08,z,.175,2.42,.17,.045);
                box(steel,x,-1.14,z,.32,.2,.34,.06);
                box(cable,x,1.28,z,.19,.09,.19,.03);
            }
            const high = x => .24 + .98*(x/.93)**2;
            tube(cable,Array.from({length:31},(_,i)=>{
                const x = (i-15)*.062;
                return vec(x,high(x),z);
            }),.04);
            for (let i=-5;i<=5;i++) {
                const x=i*.156;
                rod(steel,vec(x,-.26,z),vec(x,high(x),z),.014);
            }
            for (const sign of [-1,1]) {
                rod(cable,vec(sign*.93,1.22,z),vec(sign*1.73,-.25,z),.04);
                for (let i=1;i<=4;i++) rod(steel,vec(sign*(.93+i*.16),-.25,z),vec(sign*(.93+i*.16),1.22-i*.294,z),.014);
            }
            for(const y of [.37, .98,-.84]) box(paint,side*.93,y,0,.16,.12,.8,.035);
        }
    }

    function tutor() {
        const shape = new T.Shape();
        shape.moveTo(-.92,-.64);
        shape.bezierCurveTo(-.84,-1,-1.2,-1.35,-.9,-1.24);
        shape.quadraticCurveTo(-.34,-1.07,-.12,-.67);
        shape.lineTo(.62,-.67);
        shape.bezierCurveTo(1.48,-.67,1.5,-.15,1.5,.36);
        shape.bezierCurveTo(1.5,1.12,1.16,1.35,.55,1.35);
        shape.lineTo(-.55,1.35);
        shape.bezierCurveTo(-1.36,1.35,-1.5,1,-1.5,.37);
        shape.quadraticCurveTo(-1.52,-.56,-.92,-.64);
        bevel(shape, new T.MeshPhysicalMaterial({color:0x8252ef,metalness:.3,roughness:.24,clearcoat:1,clearcoatRoughness:.12}),.46,.19);
        for(const side of [-1,1]) for(const x of [-.76,0,.76])
            sphere(porcelain,x,.29,side*.42,.195).scale.z=.68;
    }

    // Jörmungandr, FRC 5895 (2025). Visual reconstruction in inch-scale units.
    // https://frc5895.peddie.org/project/jormungandr/
    function robot() {
        root.scale.setScalar(.063);
        root.position.y = -21 * .063;
        const robotRoot = root;
        const parts = Array.from({length:5},()=>new T.Group());
        robotRoot.add(...parts);
        root = parts[0];
        const navy = finish(0x09143d,.08,.84);
        const blue = finish(0x133abe,.34,.33);
        const red = finish(0xe62239,.08,.48);
        const alloy = finish(0xb1bdd4,.66,.28);
        const belt = finish(0x151622,.1,.7);
        const number = document.createElement('canvas');
        number.width = 1024;
        number.height = 192;
        const ink = number.getContext('2d');
        ink.fillStyle = '#081338';
        ink.fillRect(0,0,1024,192);
        ink.fillStyle = '#ffffff';
        ink.font = '900 168px Arial, sans-serif';
        ink.textAlign = 'center';
        ink.fillText('5895',512,155);
        const map = new T.CanvasTexture(number);
        map.colorSpace = T.SRGBColorSpace;
        const fabric = finish(0xffffff,.02,.85,{map});
        const bar = (mat,x,y,z,w,h,d) => box(mat,x,y,z,w,h,d,.09);

        // Belly pan, swerve modules and four wraparound blue bumpers.
        bar(black,0,4.4,0,28,1,28);
        for(let i=0;i<4;i++) {
            const a = Math.PI*i/2;
            box(navy,15.25*Math.sin(a),4.6,15.25*Math.cos(a),33,5.9,3.3,.68).rotation.y=a;
            bar(fabric,17*Math.sin(a),4.6,17*Math.cos(a),29,5.55,.08).rotation.y=a;
        }
        const smoke = finish(0x7191af,.12,.26,{transparent:true,opacity:.36,depthWrite:false});
        const graphite = finish(0x202233,.42,.33);
        const orange = finish(0xff9324,.35,.25);
        const gray = finish(0x85849a,.15,.6);
        const sides = [-1,1];
        // Profiles are drawn in the longitudinal (z, y) plane.
        function plate(mat,x,outline,holes=[],thickness=.25) {
            function trace(path, points) {
                path.moveTo(...points[0]);
                for (const point of points.slice(1)) path.lineTo(...point);
                path.closePath();
                return path;
            }
            const shape = trace(new T.Shape(),outline);
            for (const hole of holes) shape.holes.push(trace(new T.Path(),hole));
            const part = mesh(new T.ExtrudeGeometry(shape,{
                depth:thickness,bevelSize:.035,bevelThickness:.035,bevelSegments:2
            }),mat,x+thickness/2,0,0);
            part.rotation.y=-Math.PI/2;
        }
        function axle(mat,x,y,z,length,r) {
            rod(mat,vec(x-length/2,y,z),vec(x+length/2,y,z),r);
        }
        // Perforation pattern along the upright faces.
        const strip = document.createElement('canvas');
        strip.width=64;
        strip.height=1536;
        const holes=strip.getContext('2d');
        holes.fillStyle='#cbd4e1';
        holes.fillRect(0,0,64,1536);
        for (let y=15;y<1536;y+=32) {
            for (const x of [13,51]) {
                holes.fillStyle='#374354';
                holes.beginPath();
                holes.arc(x,y,4.5,0,Math.PI*2);
                holes.fill();
            }
        }
        const railMap = new T.CanvasTexture(strip);
        railMap.colorSpace=T.SRGBColorSpace;
        const drilled=finish(0xffffff,.52,.33,{map:railMap});
        // Four MK4n-style pods, two motor housings per corner under smoked guards.
        for(const s of sides) {
            root = parts[0];
            for (const front of sides) {
                const x=10.8*s, z=11*front;
                axle(rubber,x,2,z,1.8,2);
                axle(steel,x,2,z,2,.95);
                bar(alloy,x,4.3,z,6,.22,5.2);
                rod(steel,vec(x,4.42,z),vec(x,5.1,z),2);
                for (const offset of [0,3.2]) {
                    const u=x-offset*s;
                    rod(black,vec(u,5.1,z),vec(u,7.53,z),1.3);
                    rod(alloy,vec(u,7.53,z),vec(u,7.81,z),1.22);
                    rod(black,vec(u,7.81,z),vec(u,7.9,z),.55);
                    bar(orange,u,7.3,z-front*1.3,1.1,.6,.45);
                }
            }
            bar(smoke,0,8.2,10.7*s,27.5,.18,6.2);
            bar(alloy,13*s,5.65,0,1.6,1.6,28);
            bar(alloy,0,5.65,13*s,26,1.6,1.6);

            root = parts[1];
            // Static uprights, telescoping stage and belt runs.
            const x=11.6*s;
            bar(drilled,x,21.685,1,1.7,40.63,2.3);
            bar(steel,9.85*s,22.1,1,1.25,38.75,1.5);
            bar(belt,x,23,2.2,.49,36,.15);
            bar(belt,9*s,23,1.92,.32,36,.18);
            axle(black,x,40.7,1,2.4,.85);
            axle(alloy,x,40.7,1,2.56,.44);
            plate(alloy,x,[[-13,6],[-.2,25],[.5,19],[-10,6]]);
            rod(blue,vec(x,8,-1),vec(x,17,-6.6),.44);
            plate(alloy,x+s*.35,[[-11,8],[-6,23],[-.6,20],[-3,10]],
                [[[-9.7,9.8],[-6.2,20.6],[-4,11]],[[-5.4,21.8],[-1.4,19.7],[-3.6,12.7]]]);

            root = parts[2];
            // Carriage bearing blocks, pivot shaft supports and drive motors.
            plate(alloy,8.5*s,[[0,10],[6,10],[7,17],[1,23],[0,22]],
                [[[1.2,12],[4,12],[1.2,18]]]);
            for(const y of [11,21]) bar(graphite,9.2*s,y,2.2,2.1,1.55,1.6);
            axle(black,4.75*s,11,2,5.1,1.35);
            axle(steel,7.5*s,11,2,.5,1.42);
            axle(black,8.7*s,16,5,.85,2);
            axle(alloy,9.2*s,16,5,.3,1.52);
            axle(orange,9.42*s,16,5,.2,.57);

            root = parts[3];
            // Rear intake, 14-inch opening, with triangular side flanges.
            plate(smoke,7*s,[[-12,35],[-10,39],[1,32],[0,30]],[],.12);
            plate(alloy,7*s,[[-11,8],[-11,34],[-9.9,34],[-9.9,9]]);
            rod(steel,vec(7*s,20,-10),vec(7*s,30,-1),.29);
            rod(blue,vec(7*s,8,-10),vec(10*s,17,-5),.47);
        }
        root = parts[1];
        bar(alloy,0,41.7,1,24,.6,1.65);
        bar(alloy,0,39.9,1,20,.45,.85);
        root = parts[2];
        bar(alloy,0,10,2,18,.45,5);
        axle(steel,0,16,5,19,.6);
        axle(alloy,0,22,2,18,.46);
        root = parts[3];
        bar(blue,0,32.5,-6,14,.16,13).rotation.x=Math.PI/8;
        axle(black,0,35,-12,14.5,.46);

        root = parts[4];
        // Match photo WUHljzR: open black truss, two red outer banks and
        // recessed gray rollers. Locations are estimated from the match view.
        const banks = [[24,17,red],[14.7,18,red],[21,10,gray],[10,6,gray]];
        for(const s of sides) {
            const x=4.5*s;
            plate(graphite,x,[[3,15],[5,9],[7,8.8],[17,13.2],[19.2,14.2],
                [19.1,16],[17,16.8],[16.2,22.1],[18.1,23],[18.2,25],
                [14.5,25.5],[10,23],[4,18]],
                [[[6,17.9],[10.5,21.5],[13,18.4]],[[7.4,11],[14.9,14.4],[10,14.7]],
                 [[11,16],[15.1,16.4],[15.3,20.8]],[[5.3,14],[6.2,11.3],[8.7,14.3]]],.42);
            axle(black,x,16,5,1.4,1.84);
            axle(steel,x+s*.77,16,5,.3,.73);
            for(const [y,z] of banks) {
                axle(belt,x+s*.47,y,z,.8,1.14);
                axle(steel,x+s*.95,y,z,.3,.65);
                axle(black,x+s*1.16,y,z,.15,.28);
            }
            for(const dz of [-1,1])
                rod(belt,vec(x+s*.55,24,17+dz),vec(x+s*.55,14.7,18+dz),.12);
            // Upper black flared guide and blue-lined throat.
            plate(black,6*s,[[0,23],[0,31],[4,35],[11,33],[14,30],[14,24],[8,22]],[],.18);
            rod(black,vec(x,22,10),vec(6*s,23,11),.3);
        }
        bar(blue,0,28.75,.68,12,.2,3.16).rotation.x=.965;
        bar(blue,0,25.4,7.5,12,.26,13).rotation.x=.32;
        bar(black,0,23.45,13.5,12.3,.55,.65);
        for(const [y,z,mat] of banks) {
            axle(steel,0,y,z,10,.37);
            for(let k=-2;k<=2;k++) axle(mat,k*1.58,y,z,1.34,1.07);
        }
        root = parts[0];
        // Chassis electronics, wiring and cross-members.
        bar(black,0,5.7,-5,14,1.6,7);
        bar(alloy,0,6.7,-5,12,.46,5);
        bar(blue,0,7,-5,6,.34,4);
        for (const s of [-1,1]) {
            bar(black,6*s,6,6,3,1.75,8);
            rod(alloy,vec(7*s,7,-8),vec(7*s,7,10),.34);
            for (let k=0;k<3;k++) {
                tube([red,black,blue][k],[vec(s*5,7,3+k),vec(s*(3+k),8.7,6),vec(s*2,8,8+k),vec(8*s,7,11)],.14);
            }
            rod(black,vec(6*s,29,1),vec(6*s,34,-7),.45);
            rod(steel,vec(5*s,34,-6),vec(9*s,24,1),.36);
        }
        root = robotRoot;
    }

    function tennis() {
        const texture = document.createElement('canvas');
        texture.width = 1024;
        texture.height = 512;
        const c = texture.getContext('2d');
        const noise = c.createImageData(1024,512);
        for(let i=0;i<noise.data.length;i+=4){
            const n = Math.random()*106+149;
            noise.data.set([n,n,n,255],i);
        }
        c.putImageData(noise,0,0);
        const bumpMap = new T.CanvasTexture(texture);
        const felt = finish(0xc6eb14,0,.96,{map:bumpMap,bumpMap,bumpScale:.095});
        mesh(new T.SphereGeometry(1.62,128,96),felt);
        const seam = Array.from({length:160},(_,i)=>{
            const a=i*Math.PI/80, lat=.64*Math.cos(2*a);
            return vec(Math.cos(a)*Math.cos(lat),Math.sin(lat),Math.sin(a)*Math.cos(lat)).multiplyScalar(1.58);
        });
        tube(finish(0xfffae3,0,.96),seam,.076,true);
        const fibers = [];
        for(let i=0;i<23000;i++){
            const a=Math.random()*Math.PI*2, y=2*Math.random()-1, r=Math.sqrt(1-y*y);
            const n=vec(r*Math.cos(a),y,r*Math.sin(a));
            fibers.push(...n.clone().multiplyScalar(1.618).toArray(),...n.multiplyScalar(1.629+Math.random()*.018).toArray());
        }
        const geometry=new T.BufferGeometry();
        geometry.setAttribute('position',new T.Float32BufferAttribute(fibers,3));
        root.add(new T.LineSegments(geometry,new T.LineBasicMaterial({color:0xe4ff72,opacity:.19,transparent:true})));
        root.rotation.z=-.62;
    }

    function monogram() {
        const shape = new T.Shape();
        shape.moveTo(-1.44,-1.33);
        shape.lineTo(-.35,1.2);
        shape.quadraticCurveTo(-.29,1.36,-.12,1.36);
        shape.lineTo(.12,1.36);
        shape.quadraticCurveTo(.29,1.36,.35,1.2);
        shape.lineTo(1.44,-1.33);
        shape.lineTo(.76,-1.33);
        shape.lineTo(.53,-.73);
        shape.lineTo(-.53,-.73);
        shape.lineTo(-.76,-1.33);
        shape.closePath();
        const hole = new T.Path();
        hole.moveTo(-.39,-.19);
        hole.lineTo(.39,-.19);
        hole.lineTo(0,.83);
        hole.closePath();
        shape.holes.push(hole);
        bevel(shape,new T.MeshPhysicalMaterial({color:0xff4687,metalness:.75,roughness:.21,clearcoat:.85}),.53,.085);
    }
    const builders = [bridge,tutor,robot,tennis,monogram];
    const cache = [];
    const pivot = new T.Group();
    scene.add(pivot);
    const context = output.getContext('2d');
    function ensureModel(index) {
        if (!cache[index]) {
            root = new T.Group();
            builders[index]();
            cache[index] = root;
            pivot.add(root);
        }
        return cache[index];
    }
    const separation = [[0,-14,0],[0,14,0],[12,2,0],[0,8,-21],[-6,1,17]];
    function draw(index,angle,spread=0,highlight=-1) {
        const current = ensureModel(index);
        if (index===2) {
            current.children.forEach((group,i)=>{
                group.position.set(...separation[i]).multiplyScalar(spread);
                group.visible = highlight < 0 || i===highlight;
            });
            current.scale.setScalar(.063/(1+spread*.63));
            const center = [[0,5,0],[0,23,0],[0,16,3],[0,23,-7],[0,21,9]][highlight];
            if (center) {
                current.scale.setScalar([.065,.072,.14,.092,.116][highlight]);
                current.position.set(...center).multiplyScalar(-current.scale.x);
            } else {
                current.position.set(0,-21*current.scale.x,0);
            }
        }
        cache.forEach((item,i)=>item.visible=i===index);

        pivot.rotation.order = index === 2 ? "XYZ" : "YXZ";
        pivot.rotation.x=[.24,.09,.275,.22,.11][index];
        pivot.rotation.y=angle + [-.46,-.3,-.61,.88,-.38][index];
        if (renderer.domElement.width!==720) renderer.setSize(720,720,false);
        renderer.render(scene,camera);
        if (output.width!==720) output.width=output.height=720;
        context.clearRect(0,0,720,720);
        context.drawImage(renderer.domElement,0,0);
    }
    draw.desk = canvas => buildDesk(T,renderer,scene.environment,ensureModel(2).clone(),canvas);
    return draw;
}

