/**
 * ページが受け取るコンテンツの型。
 * src/content/ のエントリは src/lib/cms.ts でこの形に整形される
 */

export interface CmsMedia {
	/** 表示用の URL（public/ 以下ならルート相対パス） */
	url: string;
	name?: string;
	alternativeText?: string | null;
}

/** コミュニティメンバー（投稿の作者） */
export interface CmsMember {
	id: string;
	username: string;
	name?: string | null;
	avatar?: CmsMedia | null;
	is_staff?: boolean;
	staff_title?: string | null;
	bio?: string | null;
	location?: string | null;
	/** 所在地を公開ページに出すか */
	location_public?: boolean;
	social_links?: { platform?: string; id?: string; url?: string }[];
	createdAt: string;
	updatedAt: string;
}

export interface CmsTag {
	id: string;
	name: string;
	slug: string;
	createdAt: string;
	updatedAt: string;
}

/** 連載（複数の記事をひとまとまりにしたもの） */
export interface CmsSeries {
	id: string;
	title: string;
	slug: string;
	description?: string | null;
	cover_image?: CmsMedia | null;
	status?: string | null;
	createdAt: string;
	updatedAt: string;
}

export interface CmsPost {
	id: string;
	title: string;
	slug?: string | null;
	/** Markdown 本文 */
	content?: string | null;
	author?: CmsMember | null;
	published_date?: string | null;
	category: string;
	tags?: CmsTag[] | null;
	/** 所属する連載。未所属なら null */
	series?: CmsSeries | null;
	/** 連載内での並び順 */
	series_order?: number | null;
	image?: CmsMedia | null;
	is_spoiler?: boolean;
	spoiler_warning?: string | null;
	status: "draft" | "published";
	createdAt: string;
	updatedAt: string;
}

export interface CmsAnnouncement {
	id: string;
	title: string;
	content?: string | null;
	published_date?: string | null;
	createdAt: string;
	updatedAt: string;
}
