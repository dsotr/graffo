import { browser } from '$app/environment';
import { authStore } from '$lib/stores/auth.svelte';
import {
	deleteRemoteSketch,
	fetchRemoteSketches,
	pushRemoteSketch
} from '$lib/supabase/sync';
import type { DrawingSubmission } from '$lib/types';

const DB_NAME = 'graffo_sketchbook_v1';
const STORE_NAME = 'submissions';
const DB_VERSION = 1;

function openDb(): Promise<IDBDatabase> {
	return new Promise((resolve, reject) => {
		const req = indexedDB.open(DB_NAME, DB_VERSION);
		req.onupgradeneeded = () => {
			const db = req.result;
			if (!db.objectStoreNames.contains(STORE_NAME)) {
				const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
				store.createIndex('createdAt', 'createdAt', { unique: false });
				store.createIndex('unitId', 'unitId', { unique: false });
			}
		};
		req.onsuccess = () => resolve(req.result);
		req.onerror = () => reject(req.error);
	});
}

/**
 * Compresses an uploaded/captured image File to a lightweight WebP/JPEG Data URL
 * suitable for IndexedDB local storage and fast Supabase Storage sync.
 */
export async function compressImageFile(file: File, maxDimension = 1200): Promise<string> {
	const bitmapUrl = URL.createObjectURL(file);
	try {
		const img = await new Promise<HTMLImageElement>((resolve, reject) => {
			const el = new Image();
			el.onload = () => resolve(el);
			el.onerror = reject;
			el.src = bitmapUrl;
		});

		const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
		const w = Math.max(1, Math.round(img.width * scale));
		const h = Math.max(1, Math.round(img.height * scale));

		const canvas = document.createElement('canvas');
		canvas.width = w;
		canvas.height = h;
		const ctx = canvas.getContext('2d');
		if (!ctx) throw new Error('Could not initialize 2D canvas');
		ctx.drawImage(img, 0, 0, w, h);

		const webp = canvas.toDataURL('image/webp', 0.82);
		return webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', 0.84);
	} finally {
		URL.revokeObjectURL(bitmapUrl);
	}
}

class SketchbookStore {
	entries = $state<DrawingSubmission[]>([]);
	loaded = $state(false);

	async load() {
		if (!browser || this.loaded) return;
		try {
			const db = await openDb();
			const rows = await new Promise<DrawingSubmission[]>((resolve, reject) => {
				const tx = db.transaction(STORE_NAME, 'readonly');
				const req = tx.objectStore(STORE_NAME).getAll();
				req.onsuccess = () => resolve(req.result as DrawingSubmission[]);
				req.onerror = () => reject(req.error);
			});
			this.entries = rows.sort(
				(a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
			);
		} catch {
			this.entries = [];
		} finally {
			this.loaded = true;
		}
	}

	async save(entry: DrawingSubmission) {
		this.entries = [entry, ...this.entries.filter((e) => e.id !== entry.id)];
		if (!browser) return;
		try {
			const db = await openDb();
			await new Promise<void>((resolve, reject) => {
				const tx = db.transaction(STORE_NAME, 'readwrite');
				tx.objectStore(STORE_NAME).put(entry);
				tx.oncomplete = () => resolve();
				tx.onerror = () => reject(tx.error);
			});
		} catch {
			// Keep in-memory state if IndexedDB is unavailable
		}
		if (authStore.isAuthorized && authStore.user) {
			void pushRemoteSketch(authStore.user.id, entry);
		}
	}

	async remove(id: string) {
		this.entries = this.entries.filter((e) => e.id !== id);
		if (!browser) return;
		try {
			const db = await openDb();
			await new Promise<void>((resolve, reject) => {
				const tx = db.transaction(STORE_NAME, 'readwrite');
				tx.objectStore(STORE_NAME).delete(id);
				tx.oncomplete = () => resolve();
				tx.onerror = () => reject(tx.error);
			});
		} catch {
			// Ignore
		}
		if (authStore.isAuthorized && authStore.user) {
			void deleteRemoteSketch(authStore.user.id, id);
		}
	}

	async syncWithCloud(userId: string) {
		if (!browser) return;
		await this.load();
		try {
			const remote = await fetchRemoteSketches(userId);
			const byId = new Map<string, DrawingSubmission>();
			for (const entry of [...remote, ...this.entries]) {
				if (!byId.has(entry.id)) byId.set(entry.id, entry);
			}
			const merged = Array.from(byId.values()).sort(
				(a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
			);

			// Save any newly pulled remote entries to IndexedDB
			const localIds = new Set(this.entries.map((e) => e.id));
			const remoteIds = new Set(remote.map((e) => e.id));

			const db = await openDb();
			for (const entry of remote) {
				if (!localIds.has(entry.id)) {
					await new Promise<void>((resolve, reject) => {
						const tx = db.transaction(STORE_NAME, 'readwrite');
						tx.objectStore(STORE_NAME).put(entry);
						tx.oncomplete = () => resolve();
						tx.onerror = () => reject(tx.error);
					});
				}
			}

			// Upload any local-only entries to Supabase
			for (const entry of this.entries) {
				if (!remoteIds.has(entry.id)) {
					void pushRemoteSketch(userId, entry);
				}
			}

			this.entries = merged;
		} catch {
			// Keep local entries intact if cloud sync fails
		}
	}
}

export const sketchbookStore = new SketchbookStore();
