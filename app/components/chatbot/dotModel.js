import {
    CanvasTexture, DirectionalLight, Group, HemisphereLight, MathUtils, Mesh,
    MeshMatcapMaterial, MeshStandardMaterial, OrthographicCamera, Scene,
    SphereGeometry, SRGBColorSpace, Vector3, WebGLRenderer,
} from "three";

// Round lobes around the silhouette, with a smooth surface for the eyes.
function cloudGeometry() {
    const geometry = new SphereGeometry(1, 120, 64).rotateX(Math.PI / 2);
    const positions = geometry.attributes.position;
    const point = new Vector3();
    for (let i = 0; i < positions.count; i++) {
        point.fromBufferAttribute(positions, i);
        const { x, y, z } = point;
        // Broad crests with a short, rounded dip between adjacent puffs.
        const phase = 6 * Math.atan2(y, x) + 1.45;
        const puff = Math.sqrt(0.53 + 0.5 * Math.cos(phase));
        const radius = 0.91 + 0.175 * (puff - 0.73) * (1 - z * z) ** 2;
        positions.setXYZ(i, x * radius, y * radius, z * 0.83);
    }
    geometry.computeVertexNormals();
    return geometry;
}

// Soft studio lighting for the pearl, independent of the darker hat and eyes.
function pearlTexture() {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext("2d");
    const tint = ctx.createRadialGradient(58, 53, 0, 64, 64, 64);
    tint.addColorStop(0, "#eff1fc");
    tint.addColorStop(0.68, "#e6eaf8");
    tint.addColorStop(0.92, "#dce1f2");
    tint.addColorStop(1, "#c5cde5");
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, 128, 128);
    const shine = ctx.createRadialGradient(30, 26, 0, 30, 26, 32);
    shine.addColorStop(0, "#ffffff");
    shine.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = shine;
    ctx.fillRect(0, 0, 128, 128);
    const texture = new CanvasTexture(canvas);
    texture.colorSpace = SRGBColorSpace;
    return texture;
}

export function createDotModel(canvas) {
    const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
    const launcherSize = 168;
    renderer.setSize(launcherSize, launcherSize, false);
    const scene = new Scene();
    const camera = new OrthographicCamera(-1.24, 1.24, 1.24, -1.24, 0.1, 12);
    camera.position.set(0, 0.08, 5);
    camera.lookAt(0, 0.08, 0);
    const dot = new Group();
    scene.add(dot, new HemisphereLight(0xfffaff, 0x999aca, 1.85));
    const light = (x, y, z, intensity) => {
        const lamp = new DirectionalLight(0xffffff, intensity);
        lamp.position.set(x, y, z);
        scene.add(lamp);
    };
    light(-3, 4, 4, 1.85);
    light(3, 2, -3, 2.1);

    const cloud = cloudGeometry();
    const sphere = new SphereGeometry(1, 32, 24);
    const matcap = pearlTexture();
    const pearl = new MeshMatcapMaterial({ matcap });
    const felt = new MeshStandardMaterial({ color: 0x303540, roughness: 0.76 });
    const ink = new MeshStandardMaterial({ color: 0x151519, roughness: 0.32 });
    dot.add(new Mesh(cloud, pearl));
    const oval = (parent, material, x, y, z, width, height, depth) => {
        const mesh = new Mesh(sphere, material);
        mesh.position.set(x, y, z);
        mesh.scale.set(width, height, depth);
        parent.add(mesh);
        return mesh;
    };
    const beret = new Group();
    dot.add(beret);
    beret.position.set(-0.16, 0.79, 0);
    beret.rotation.z = 0.3;
    oval(beret, ink, 0, -0.08, 0, 0.64, 0.15, 0.63);
    oval(beret, felt, -0.04, 0.04, 0, 0.76, 0.265, 0.73);
    oval(beret, felt, -0.05, 0.32, 0, 0.049, 0.108, 0.049);
    const eyeHeight = 0.145;
    const eyes = [-0.2, 0.2].map(offset => ({
        offset,
        mesh: oval(dot, ink, offset, 0.18, 0.8, 0.094, eyeHeight, 0.078),
    }));

    let frame = 0, previous = 0, blinkStart = -Infinity;
    let turn = null;
    const gaze = new Vector3();
    const target = new Vector3();
    const draw = (now) => {
        frame = 0;
        const dt = Math.min(50, now - previous);
        previous = now;
        gaze.lerp(target, 1 - Math.exp(-dt / 65));
        const blink = MathUtils.clamp((now - blinkStart) / 230, 0, 1);
        eyes.forEach(({ mesh, offset }) => {
            const x = offset + gaze.x;
            const y = 0.18 + gaze.y;
            const surface = 0.83 * Math.sqrt(1 - (x * x + y * y) / 0.91 ** 2);
            mesh.position.set(x, y, surface);
            mesh.scale.y = eyeHeight * (1 - 0.92 * Math.sin(blink * Math.PI) ** 2);
        });
        if (turn) {
            const { animation, direction } = turn;
            const { progress } = animation.effect.getComputedTiming();
            const t = progress ?? 0;
            dot.rotation.y = direction * Math.PI * 2 * MathUtils.smootherstep(t, 0.13, 0.74);
            const settle = MathUtils.clamp((t - 0.69) / 0.31, 0, 1);
            beret.position.y = 0.79 + 0.1 * Math.sin(Math.PI * settle) ** 2;
            beret.rotation.z = 0.3 + 0.12 * Math.sin(2 * Math.PI * settle);
            if (animation.playState === "idle" || animation.playState === "finished") turn = null;
        }
        renderer.render(scene, camera);
        if (turn || blink < 1 || gaze.distanceToSquared(target) > 0.000001) requestDraw();
    };
    // No continuous render loop while the launcher is at rest.
    function requestDraw() {
        if (!frame) frame = requestAnimationFrame(draw);
    }
    requestDraw();
    return {
        canvas,
        setCompact(compact) {
            // Sample the portrait at twice its displayed resolution for smooth eye edges.
            const size = compact ? Math.round(canvas.clientWidth * 2 * Math.min(window.devicePixelRatio, 2)) : launcherSize;
            renderer.setSize(size, size, false);
            requestDraw();
        },
        spin(animation, direction) {
            turn = { animation, direction };
            requestDraw();
        },
        look(x, y) {
            target.set(x * 0.027, -y * 0.027, 0);
            requestDraw();
        },
        blink() {
            blinkStart = performance.now();
            requestDraw();
        },
        dispose() {
            cancelAnimationFrame(frame);
            for (const resource of [cloud, sphere, matcap, pearl, felt, ink, renderer]) resource.dispose();
        },
    };
}
