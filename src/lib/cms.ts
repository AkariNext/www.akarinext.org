/**
 * src/content/ のコンテンツを、ページが扱う形（CmsPost / CmsMember など）に整形して返す。
 *
 * - posts / announcements は Markdown。本文は content に生の Markdown として入り、
 *   表示時に richtext.ts の markdownToHtml() で HTML にする
 * - members / series は JSON。ファイル名が id 兼スラッグ
 * - 画像は public/media/ 以下のルート相対パス
 */

import { type CollectionEntry, getCollection } from "astro:content";
import { Code2, Gamepad2, MessageCircle } from "lucide-astro";
import type {
	CmsAnnouncement,
	CmsMedia,
	CmsMember,
	CmsPost,
	CmsSeries,
	CmsTag,
} from "./cms-types";

const toMedia = (path?: string): CmsMedia | null =>
	path ? { url: path, name: path.split("/").pop() } : null;

/** 公開日の新しい順 */
const byDateDesc = (
	a: { published_date?: string | null },
	b: { published_date?: string | null },
) => (b.published_date || "").localeCompare(a.published_date || "");

function shapeSeries(entry: CollectionEntry<"series">): CmsSeries {
	return {
		id: entry.id,
		slug: entry.id,
		title: entry.data.title,
		description: entry.data.description ?? null,
		cover_image: toMedia(entry.data.cover_image),
		status: entry.data.status ?? null,
		createdAt: "",
		updatedAt: "",
	};
}

function shapeMember(entry: CollectionEntry<"members">): CmsMember {
	return {
		id: entry.id,
		username: entry.id,
		name: entry.data.name ?? null,
		avatar: toMedia(entry.data.avatar),
		is_staff: entry.data.is_staff,
		staff_title: entry.data.staff_title ?? null,
		bio: entry.data.bio ?? null,
		location: entry.data.location ?? null,
		location_public: entry.data.location_public,
		social_links: entry.data.social_links,
		createdAt: "",
		updatedAt: "",
	};
}

export async function getMembers(): Promise<CmsMember[]> {
	return (await getCollection("members")).map(shapeMember);
}

export async function getSeriesList(): Promise<CmsSeries[]> {
	return (await getCollection("series")).map(shapeSeries);
}

export async function getTags(): Promise<CmsTag[]> {
	return (await getCollection("tags")).map((e) => ({
		id: e.id,
		slug: e.id,
		name: e.data.name,
		createdAt: "",
		updatedAt: "",
	}));
}

/** 公開済みの記事を新しい順に。下書きは本番ビルドでは出さない */
export async function getPosts(): Promise<CmsPost[]> {
	const [members, series, tags, entries] = await Promise.all([
		getMembers(),
		getSeriesList(),
		getTags(),
		getCollection("posts", (e) => import.meta.env.DEV || !e.data.draft),
	]);
	const memberById = new Map(members.map((m) => [m.id, m]));
	const seriesById = new Map(series.map((s) => [s.id, s]));
	const tagById = new Map(tags.map((t) => [t.id, t]));
	return entries
		.map(
			(entry): CmsPost => ({
				id: entry.id,
				slug: entry.id,
				title: entry.data.title,
				content: entry.body ?? null,
				author: entry.data.author
					? (memberById.get(entry.data.author.id) ?? null)
					: null,
				published_date: entry.data.published_date,
				category: entry.data.category,
				tags: entry.data.tags
					.map((t) => tagById.get(t.id))
					.filter((t): t is CmsTag => Boolean(t)),
				series: entry.data.series
					? (seriesById.get(entry.data.series.id) ?? null)
					: null,
				series_order: entry.data.series_order ?? null,
				image: toMedia(entry.data.image),
				is_spoiler: entry.data.is_spoiler,
				spoiler_warning: entry.data.spoiler_warning ?? null,
				status: entry.data.draft ? "draft" : "published",
				createdAt: entry.data.published_date,
				updatedAt: entry.data.updated_date ?? entry.data.published_date,
			}),
		)
		.sort(byDateDesc);
}

/** 連載内の記事を番号順に。番号未設定の記事は公開日順で後ろに並ぶ */
export function postsInSeries(posts: CmsPost[], seriesId: string): CmsPost[] {
	return posts
		.filter((p) => p.series?.id === seriesId)
		.sort(
			(a, b) =>
				(a.series_order ?? Number.MAX_SAFE_INTEGER) -
					(b.series_order ?? Number.MAX_SAFE_INTEGER) ||
				(a.published_date || "").localeCompare(b.published_date || ""),
		);
}

export async function getAnnouncements(): Promise<CmsAnnouncement[]> {
	const entries = await getCollection(
		"announcements",
		(e) => import.meta.env.DEV || !e.data.draft,
	);
	return entries
		.map((entry) => ({
			id: entry.id,
			title: entry.data.title,
			content: entry.body ?? null,
			published_date: entry.data.published_date,
			createdAt: entry.data.published_date,
			updatedAt: entry.data.published_date,
		}))
		.sort(byDateDesc);
}

/** メディアオブジェクトから表示用 URL を取得 */
export function getMediaUrl(
	media: CmsMedia | { url?: string } | null | undefined,
): string | undefined {
	return media?.url || undefined;
}

/**
 * カテゴリー情報を取得
 */
export const getCategoryInfo = (cat: string) => {
	switch (cat?.toLowerCase()) {
		case "tech":
			return { icon: Code2, color: "#3b82f6", label: "技術・開発" };
		case "game":
			return { icon: Gamepad2, color: "#10b981", label: "ゲーム" };
		default:
			return { icon: MessageCircle, color: "#f59e0b", label: "雑談" };
	}
};

export type {
	CmsAnnouncement,
	CmsMedia,
	CmsMember,
	CmsPost,
	CmsSeries,
	CmsTag,
} from "./cms-types";
