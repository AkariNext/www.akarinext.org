import { defineCollection, reference } from "astro:content";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";

/**
 * コンテンツはこのリポジトリの src/content/ に置く。
 * ファイル名（拡張子なし）がそのまま id と URL のスラッグになる。
 * 画像は public/media/ に置き、ルート相対パス（/media/...）で参照する。
 */

const members = defineCollection({
	loader: glob({ pattern: "*.json", base: "./src/content/members" }),
	schema: z.object({
		name: z.string().optional(),
		avatar: z.string().optional(),
		is_staff: z.boolean().default(false),
		staff_title: z.string().optional(),
		bio: z.string().optional(),
		location: z.string().optional(),
		location_public: z.boolean().default(false),
		social_links: z
			.array(
				z.object({
					platform: z.string().optional(),
					id: z.string().optional(),
					url: z.string().optional(),
				}),
			)
			.default([]),
	}),
});

const series = defineCollection({
	loader: glob({ pattern: "*.json", base: "./src/content/series" }),
	schema: z.object({
		title: z.string(),
		description: z.string().optional(),
		cover_image: z.string().optional(),
		status: z.string().optional(),
	}),
});

const tags = defineCollection({
	loader: file("./src/content/tags.json"),
	schema: z.object({ name: z.string() }),
});

const posts = defineCollection({
	loader: glob({ pattern: "**/*.md", base: "./src/content/posts" }),
	schema: z.object({
		title: z.string(),
		author: reference("members").optional(),
		published_date: z.string(),
		category: z.string().default("misc"),
		tags: z.array(reference("tags")).default([]),
		series: reference("series").optional(),
		series_order: z.number().optional(),
		image: z.string().optional(),
		is_spoiler: z.boolean().default(false),
		spoiler_warning: z.string().optional(),
		draft: z.boolean().default(false),
		updated_date: z.string().optional(),
	}),
});

const announcements = defineCollection({
	loader: glob({ pattern: "**/*.md", base: "./src/content/announcements" }),
	schema: z.object({
		title: z.string(),
		published_date: z.string(),
		draft: z.boolean().default(false),
	}),
});

export const collections = {
	members,
	series,
	tags,
	posts,
	announcements,
};
