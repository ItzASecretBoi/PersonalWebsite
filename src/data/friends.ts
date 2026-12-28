/**
 * 友情链接数据配置（结构与 Mizuki 同款，便于互相迁移）。
 * 用于管理友情链接页面的数据：src/pages/friends.astro → organisms/FriendSection。
 *
 * 添加友链：在 friendsData 中追加一项即可，页面 / 筛选标签自动生成。
 * tags 会聚合为页面顶部的筛选 chip（OR 命中：选中多个标签时命中任一即显示）。
 */
export interface FriendItem {
	id: number;
	title: string;
	imgurl: string;
	desc: string;
	siteurl: string;
	tags: string[];
	/**
	 * Optional Bluesky handle (e.g. "name.bsky.social"). When set, the avatar is
	 * looked up at build time so it stays current; `imgurl` is the fallback.
	 */
	bluesky?: string;
}

// 友情链接数据
export const friendsData: FriendItem[] = [
	{
		id: 1,
		title: "MsidTheTired",
		imgurl: "https://yt3.googleusercontent.com/ytc/AIdro_mEQDAlit6RCNqtyJTAiE7qTucHKxKyErcIvxBzOJPnto8=s160-c-k-c0x00ffffff-no-rj",
		desc: "A talented animator I met on reddit of all things!",
		siteurl: "https://www.youtube.com/@MsidTheTired",
		tags: ["Animation", "Art"],
	},

	{
		id: 2,
		title: "NoggEggs",
		imgurl: "https://cdn.bsky.app/img/avatar/plain/did:plc:pc344kezbm2wvqgg2ehjkg5s/bafkreidsu35gy2tkecyy6nnn4cbrmtiqqew2gayh6j3j7pnwsg2njsttfm",
		desc: "A game developer/artist I met at college, very cool dude check em out!",
		siteurl: "https://bsky.app/profile/noggeggs.bsky.social",
		tags: ["Animation", "Art", "GameDev", "Programmer"],
		bluesky: "noggeggs.bsky.social",
	},

	

];

// 获取所有友情链接数据（稳定顺序，测试可复现）
export function getFriendsList(): FriendItem[] {
	return friendsData;
}

// Bluesky's public AppView: profile lookups need no account or API key.
const BLUESKY_PROFILE_API =
	"https://public.api.bsky.app/xrpc/app.bsky.actor.getProfile";

// Look up a Bluesky user's current avatar URL. Returns null on any failure
// (network down, handle renamed, no avatar) so the caller can fall back.
async function fetchBlueskyAvatar(handle: string): Promise<string | null> {
	try {
		const res = await fetch(
			`${BLUESKY_PROFILE_API}?actor=${encodeURIComponent(handle)}`,
			{ signal: AbortSignal.timeout(5000) },
		);
		if (!res.ok) return null;
		const profile = (await res.json()) as { avatar?: string };
		return profile.avatar ?? null;
	} catch {
		return null;
	}
}

// Like getFriendsList, but swaps in live avatars for friends with a `bluesky`
// handle. Runs once per build (in friends.astro's frontmatter), so a new
// profile picture shows up on the next deploy.
export async function getFriendsListWithLiveAvatars(): Promise<FriendItem[]> {
	return Promise.all(
		friendsData.map(async (friend) => {
			if (!friend.bluesky) return friend;
			const avatar = await fetchBlueskyAvatar(friend.bluesky);
			if (!avatar) {
				console.warn(
					`[friends] Couldn't fetch Bluesky avatar for ${friend.bluesky}; using imgurl.`,
				);
				return friend;
			}
			return { ...friend, imgurl: avatar };
		}),
	);
}

// 获取随机排序的友情链接数据（避免固定排序，按需使用）
export function getShuffledFriendsList(): FriendItem[] {
	const shuffled = [...friendsData];
	for (let i = shuffled.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
	}
	return shuffled;
}
