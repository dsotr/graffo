<script lang="ts">
	import { onMount } from 'svelte';
	import { Eye, Lightbulb, RefreshCw, Shuffle } from '@lucide/svelte';
	import type { Form3DType } from '$lib/types';

	interface Props {
		form: Form3DType;
		initialYaw?: number;
		initialPitch?: number;
		showShadingDefault?: boolean;
		compact?: boolean;
	}

	let {
		form,
		initialYaw = 0.65,
		initialPitch = 0.35,
		showShadingDefault = true,
		compact = false
	}: Props = $props();

	let canvasEl = $state<HTMLCanvasElement | null>(null);
	let yaw = $state(0.65);
	let pitch = $state(0.35);
	let lightAngle = $state(0.75);
	let xray = $state(true);
	let shaded = $state(true);
	let dragging = $state(false);
	let lastX = 0;
	let lastY = 0;

	$effect(() => {
		yaw = initialYaw;
		pitch = initialPitch;
		shaded = showShadingDefault;
	});

	type Vec3 = [number, number, number];
	interface Face {
		indices: number[];
		tint?: string;
	}
	interface Mesh {
		vertices: Vec3[];
		faces: Face[];
		guideLines?: [Vec3, Vec3][];
	}

	function createBoxMesh(
		sx: number,
		sy: number,
		sz: number,
		ox = 0,
		oy = 0,
		oz = 0
	): { vertices: Vec3[]; faces: Face[] } {
		const hx = sx / 2;
		const hy = sy / 2;
		const hz = sz / 2;
		const vertices: Vec3[] = [
			[ox - hx, oy - hy, oz - hz],
			[ox + hx, oy - hy, oz - hz],
			[ox + hx, oy + hy, oz - hz],
			[ox - hx, oy + hy, oz - hz],
			[ox - hx, oy - hy, oz + hz],
			[ox + hx, oy - hy, oz + hz],
			[ox + hx, oy + hy, oz + hz],
			[ox - hx, oy + hy, oz + hz]
		];
		const faces: Face[] = [
			{ indices: [0, 3, 2, 1] },
			{ indices: [4, 5, 6, 7] },
			{ indices: [0, 1, 5, 4] },
			{ indices: [2, 3, 7, 6] },
			{ indices: [0, 4, 7, 3] },
			{ indices: [1, 2, 6, 5] }
		];
		return { vertices, faces };
	}

	function createCylinderMesh(
		rTop: number,
		rBot: number,
		height: number,
		segments = 16,
		bendX = 0
	): Mesh {
		const vertices: Vec3[] = [];
		const faces: Face[] = [];
		const rings = 5;
		for (let r = 0; r <= rings; r++) {
			const t = r / rings;
			const y = -height / 2 + t * height;
			const radius = rBot + (rTop - rBot) * t;
			const shiftX = Math.sin(t * Math.PI * 0.75) * bendX;
			for (let s = 0; s < segments; s++) {
				const a = (s / segments) * Math.PI * 2;
				vertices.push([Math.cos(a) * radius + shiftX, y, Math.sin(a) * radius]);
			}
		}
		for (let r = 0; r < rings; r++) {
			for (let s = 0; s < segments; s++) {
				const next = (s + 1) % segments;
				const a = r * segments + s;
				const b = r * segments + next;
				const c = (r + 1) * segments + next;
				const d = (r + 1) * segments + s;
				faces.push({ indices: [a, b, c, d] });
			}
		}
		// Caps
		const botCap = Array.from({ length: segments }, (_, s) => segments - 1 - s);
		const topCap = Array.from({ length: segments }, (_, s) => rings * segments + s);
		if (rBot > 0.05) faces.push({ indices: botCap });
		if (rTop > 0.05) faces.push({ indices: topCap });

		const guideLines: [Vec3, Vec3][] = [
			[
				[0, -height * 0.65, 0],
				[bendX * 0.85, height * 0.65, 0]
			]
		];
		return { vertices, faces, guideLines };
	}

	function createSphereMesh(radius = 1.15, latSteps = 8, lonSteps = 14): Mesh {
		const vertices: Vec3[] = [];
		const faces: Face[] = [];
		for (let i = 0; i <= latSteps; i++) {
			const phi = (i / latSteps) * Math.PI;
			for (let j = 0; j < lonSteps; j++) {
				const theta = (j / lonSteps) * Math.PI * 2;
				vertices.push([
					radius * Math.sin(phi) * Math.cos(theta),
					radius * Math.cos(phi),
					radius * Math.sin(phi) * Math.sin(theta)
				]);
			}
		}
		for (let i = 0; i < latSteps; i++) {
			for (let j = 0; j < lonSteps; j++) {
				const next = (j + 1) % lonSteps;
				faces.push({
					indices: [
						i * lonSteps + j,
						(i + 1) * lonSteps + j,
						(i + 1) * lonSteps + next,
						i * lonSteps + next
					]
				});
			}
		}
		return { vertices, faces };
	}

	function mergeMeshes(parts: { vertices: Vec3[]; faces: Face[] }[]): Mesh {
		const vertices: Vec3[] = [];
		const faces: Face[] = [];
		for (const p of parts) {
			const offset = vertices.length;
			vertices.push(...p.vertices);
			for (const f of p.faces) {
				faces.push({ indices: f.indices.map((idx) => idx + offset), tint: f.tint });
			}
		}
		return { vertices, faces };
	}

	function buildMesh(kind: Form3DType): Mesh {
		switch (kind) {
			case 'plane-stack':
				return mergeMeshes([
					createBoxMesh(1.9, 0.06, 1.3, -0.1, -0.65, 0),
					createBoxMesh(1.4, 0.06, 1.1, 0.25, 0.1, 0.1),
					createBoxMesh(1.6, 0.06, 1.0, -0.15, 0.78, -0.1)
				]);
			case 'cylinder':
				return createCylinderMesh(0.85, 0.85, 1.9, 16, 0);
			case 'taper-tube':
				return createCylinderMesh(0.32, 0.92, 2.0, 14, 0.65);
			case 'carved-block':
				return mergeMeshes([
					createBoxMesh(1.8, 0.85, 1.3, 0, -0.45, 0),
					createBoxMesh(0.95, 0.9, 1.3, -0.42, 0.42, 0)
				]);
			case 'organic-bean':
				return mergeMeshes([
					{
						...createSphereMesh(0.76, 7, 12),
						vertices: createSphereMesh(0.76, 7, 12).vertices.map(([x, y, z]) => [
							x * 0.95 - 0.18,
							y * 0.9 + 0.48,
							z * 0.82
						])
					},
					{
						...createSphereMesh(0.82, 7, 12),
						vertices: createSphereMesh(0.82, 7, 12).vertices.map(([x, y, z]) => [
							x * 1.02 + 0.16,
							y * 0.88 - 0.46,
							z * 0.88
						])
					}
				]);
			case 'mug':
				return mergeMeshes([
					createCylinderMesh(0.78, 0.72, 1.65, 16, 0),
					createBoxMesh(0.52, 0.18, 0.24, 0.95, 0.42, 0),
					createBoxMesh(0.52, 0.18, 0.24, 0.95, -0.42, 0),
					createBoxMesh(0.18, 1.02, 0.24, 1.18, 0, 0)
				]);
			case 'sphere-lit':
				return createSphereMesh(1.18, 10, 16);
			case 'head-mannequin': {
				const cranium = createSphereMesh(0.86, 8, 14);
				const jaw = createBoxMesh(0.92, 0.82, 0.78, 0, -0.68, 0.16);
				const nose = createBoxMesh(0.18, 0.36, 0.24, 0, -0.18, 0.88);
				return mergeMeshes([
					{
						...cranium,
						vertices: cranium.vertices.map(([x, y, z]) => [x * 0.86, y * 0.96 + 0.24, z * 0.98])
					},
					jaw,
					nose
				]);
			}
			default:
				return createBoxMesh(1.55, 1.35, 1.55);
		}
	}

	function rotatePoint([x, y, z]: Vec3, aYaw: number, aPitch: number): Vec3 {
		// Y rotation
		const cosY = Math.cos(aYaw);
		const sinY = Math.sin(aYaw);
		const x1 = x * cosY - z * sinY;
		const z1 = x * sinY + z * cosY;
		// X rotation
		const cosX = Math.cos(aPitch);
		const sinX = Math.sin(aPitch);
		const y2 = y * cosX - z1 * sinX;
		const z2 = y * sinX + z1 * cosX;
		return [x1, y2, z2];
	}

	function renderScene() {
		const canvas = canvasEl;
		if (!canvas) return;
		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		const dpr = Math.min(2, window.devicePixelRatio || 1);
		const w = canvas.clientWidth || 360;
		const h = canvas.clientHeight || 220;
		if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
			canvas.width = w * dpr;
			canvas.height = h * dpr;
		}

		ctx.save();
		ctx.scale(dpr, dpr);

		// Warm sketchbook paper canvas
		ctx.fillStyle = '#FAF6F0';
		ctx.fillRect(0, 0, w, h);

		// Dynamic horizon line reflecting camera pitch
		const horizonY = h * 0.5 - Math.sin(pitch) * h * 0.42;
		ctx.strokeStyle = 'rgba(43, 89, 195, 0.35)';
		ctx.setLineDash([6, 5]);
		ctx.lineWidth = 1.25;
		ctx.beginPath();
		ctx.moveTo(12, horizonY);
		ctx.lineTo(w - 12, horizonY);
		ctx.stroke();
		ctx.setLineDash([]);

		ctx.fillStyle = 'rgba(43, 89, 195, 0.55)';
		ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
		ctx.fillText('Horizon', 16, Math.max(16, Math.min(h - 10, horizonY - 6)));

		const mesh = buildMesh(form);
		const cameraDist = 4.9;
		const focal = Math.min(w, h) * 1.45;

		const rotated = mesh.vertices.map((v) => rotatePoint(v, yaw, pitch));
		const projected = rotated.map(([x, y, z]) => {
			const depth = cameraDist - z;
			const scale = focal / Math.max(1.2, depth);
			return {
				sx: w / 2 + x * scale,
				sy: h / 2 - y * scale,
				z
			};
		});

		const lx = Math.cos(lightAngle);
		const ly = 0.65;
		const lz = Math.sin(lightAngle);
		const lMag = Math.hypot(lx, ly, lz);
		const lightDir: Vec3 = [lx / lMag, ly / lMag, lz / lMag];

		// Soft cast shadow ellipse on ground plane
		if (shaded) {
			ctx.fillStyle = 'rgba(35, 33, 30, 0.12)';
			ctx.beginPath();
			ctx.ellipse(
				w / 2 - lightDir[0] * 34,
				h * 0.82,
				Math.min(w * 0.22, 68),
				12,
				0,
				0,
				Math.PI * 2
			);
			ctx.fill();
		}

		// Compute face normals & painter sort
		const drawFaces = mesh.faces.map((face) => {
			const pts = face.indices.map((i) => rotated[i]);
			const a = pts[0];
			const b = pts[1];
			const c = pts[2];
			const ux = b[0] - a[0];
			const uy = b[1] - a[1];
			const uz = b[2] - a[2];
			const vx = c[0] - a[0];
			const vy = c[1] - a[1];
			const vz = c[2] - a[2];
			const nx = uy * vz - uz * vy;
			const ny = uz * vx - ux * vz;
			const nz = ux * vy - uy * vx;
			const nLen = Math.hypot(nx, ny, nz) || 1;
			const normal: Vec3 = [nx / nLen, ny / nLen, nz / nLen];
			const avgZ = pts.reduce((acc, p) => acc + p[2], 0) / pts.length;
			return { face, normal, avgZ };
		});

		drawFaces.sort((a, b) => a.avgZ - b.avgZ);

		// X-ray back construction wireframe in col-erase cobalt blue
		if (xray) {
			ctx.strokeStyle = 'rgba(43, 89, 195, 0.34)';
			ctx.lineWidth = 1.1;
			for (const item of drawFaces) {
				if (item.normal[2] >= 0) continue;
				const pts = item.face.indices.map((i) => projected[i]);
				ctx.beginPath();
				ctx.moveTo(pts[0].sx, pts[0].sy);
				for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].sx, pts[i].sy);
				ctx.closePath();
				ctx.stroke();
			}
		}

		// Front faces with warm paper shading + graphite outlines
		for (const item of drawFaces) {
			if (item.normal[2] < -0.05) continue;
			const pts = item.face.indices.map((i) => projected[i]);
			const dot =
				item.normal[0] * lightDir[0] +
				item.normal[1] * lightDir[1] +
				item.normal[2] * lightDir[2];

			ctx.beginPath();
			ctx.moveTo(pts[0].sx, pts[0].sy);
			for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].sx, pts[i].sy);
			ctx.closePath();

			if (shaded) {
				// 5-value graphite/warm-paper palette
				const v = Math.max(0, Math.min(1, (dot + 0.65) / 1.65));
				const lum = Math.round(74 + v * 176);
				const warmR = Math.min(255, lum + 6);
				const warmG = Math.min(255, lum + 2);
				const warmB = Math.max(0, lum - 7);
				ctx.fillStyle = `rgba(${warmR}, ${warmG}, ${warmB}, ${xray ? 0.84 : 0.96})`;
				ctx.fill();
			} else {
				ctx.fillStyle = xray ? 'rgba(255, 253, 249, 0.72)' : '#FFFDF9';
				ctx.fill();
			}

			ctx.strokeStyle = '#23211E';
			ctx.lineWidth = form === 'sphere-lit' || form === 'organic-bean' ? 0.65 : 1.55;
			ctx.stroke();
		}

		// Center spine / minor axis guide if present
		if (mesh.guideLines && xray) {
			ctx.strokeStyle = '#E05A47';
			ctx.lineWidth = 1.8;
			ctx.setLineDash([4, 3]);
			for (const [p1, p2] of mesh.guideLines) {
				const r1 = rotatePoint(p1, yaw, pitch);
				const r2 = rotatePoint(p2, yaw, pitch);
				const s1 = focal / Math.max(1.2, cameraDist - r1[2]);
				const s2 = focal / Math.max(1.2, cameraDist - r2[2]);
				ctx.beginPath();
				ctx.moveTo(w / 2 + r1[0] * s1, h / 2 - r1[1] * s1);
				ctx.lineTo(w / 2 + r2[0] * s2, h / 2 - r2[1] * s2);
				ctx.stroke();
			}
			ctx.setLineDash([]);
		}

		// Light source indicator sun
		if (shaded) {
			const sunX = w - 34;
			const sunY = 30;
			ctx.fillStyle = '#D99B26';
			ctx.beginPath();
			ctx.arc(sunX, sunY, 6, 0, Math.PI * 2);
			ctx.fill();
			ctx.strokeStyle = '#D99B26';
			ctx.lineWidth = 2;
			ctx.beginPath();
			ctx.moveTo(sunX, sunY);
			ctx.lineTo(sunX - lightDir[0] * 18, sunY + 10);
			ctx.stroke();
		}

		ctx.restore();
	}

	$effect(() => {
		// Re-render whenever interactive parameters change
		void form;
		void yaw;
		void pitch;
		void lightAngle;
		void xray;
		void shaded;
		renderScene();
	});

	onMount(() => {
		renderScene();
		const onResize = () => renderScene();
		window.addEventListener('resize', onResize);
		return () => window.removeEventListener('resize', onResize);
	});

	function onPointerDown(e: PointerEvent) {
		dragging = true;
		lastX = e.clientX;
		lastY = e.clientY;
		(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
	}

	function onPointerMove(e: PointerEvent) {
		if (!dragging) return;
		const dx = e.clientX - lastX;
		const dy = e.clientY - lastY;
		lastX = e.clientX;
		lastY = e.clientY;
		yaw += dx * 0.012;
		pitch = Math.max(-1.15, Math.min(1.15, pitch + dy * 0.012));
	}

	function onPointerUp() {
		dragging = false;
	}

	function randomizeAngle() {
		yaw = (Math.random() - 0.5) * Math.PI * 1.8;
		pitch = (Math.random() - 0.5) * 1.3;
		lightAngle = Math.random() * Math.PI * 2;
	}

	function resetAngle() {
		yaw = initialYaw;
		pitch = initialPitch;
		lightAngle = 0.75;
	}
</script>

<div class="overflow-hidden rounded-2xl border border-[#DFD6C7] bg-[#FAF6F0]">
	<div class="relative select-none">
		<canvas
			bind:this={canvasEl}
			onpointerdown={onPointerDown}
			onpointermove={onPointerMove}
			onpointerup={onPointerUp}
			onpointercancel={onPointerUp}
			class="block w-full touch-none {compact ? 'h-48' : 'h-60 sm:h-64'} {dragging
				? 'cursor-grabbing'
				: 'cursor-grab'}"
			aria-label="Interactive 3D drawing reference model — drag to rotate"
		></canvas>
		<span
			class="pointer-events-none absolute bottom-2.5 right-3 rounded-md bg-[#23211E]/70 px-2 py-1 text-xs font-medium text-[#FFFDF9]"
		>
			Drag to rotate
		</span>
	</div>

	<div class="flex flex-wrap items-center justify-between gap-2 border-t border-[#DFD6C7] bg-[#FFFDF9] px-3 py-2.5">
		<div class="flex flex-wrap items-center gap-1.5">
			<button
				type="button"
				onclick={randomizeAngle}
				class="inline-flex items-center gap-1.5 rounded-lg border border-[#BACBF0] bg-[#EAF0FB] px-2.5 py-1.5 text-xs font-bold text-[#1F4499] hover:bg-[#DCE7FA]"
			>
				<Shuffle class="h-3.5 w-3.5" />
				New Angle
			</button>
			<button
				type="button"
				onclick={() => (xray = !xray)}
				class="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-bold {xray
					? 'border-[#23211E] bg-[#23211E] text-[#FFFDF9]'
					: 'border-[#DFD6C7] bg-[#FAF6F0] text-[#4E4942]'}"
			>
				<Eye class="h-3.5 w-3.5" />
				X-Ray
			</button>
			<button
				type="button"
				onclick={() => (shaded = !shaded)}
				class="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-bold {shaded
					? 'border-[#B07A14] bg-[#FDF5E3] text-[#8A5D08]'
					: 'border-[#DFD6C7] bg-[#FAF6F0] text-[#4E4942]'}"
			>
				<Lightbulb class="h-3.5 w-3.5" />
				Light
			</button>
			<button
				type="button"
				onclick={resetAngle}
				class="rounded-lg border border-[#DFD6C7] bg-[#FAF6F0] p-1.5 text-[#655F56] hover:bg-[#F1EBE0]"
				title="Reset angle"
				aria-label="Reset 3D angle"
			>
				<RefreshCw class="h-3.5 w-3.5" />
			</button>
		</div>

		{#if shaded}
			<label class="flex items-center gap-2 text-[11px] font-bold text-[#655F56]">
				<span>Light</span>
				<input
					type="range"
					min="0"
					max="6.28"
					step="0.05"
					bind:value={lightAngle}
					class="w-20 accent-[#D99B26]"
				/>
			</label>
		{/if}
	</div>
</div>
