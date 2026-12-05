export interface BlogPost {
  slug: string;
  title: string;
  metaDescription: string;
  excerpt: string;
  author: string;
  publishedDate: string; // ISO date
  updatedDate?: string;
  relatedPlatformSlugs: string[];
  published: boolean;
  body: string[]; // paragraphs / simple markdown-ish blocks (## for h2)
}

export const blogPosts: BlogPost[] = [
  {
    slug: "download-facebook-videos",
    title: "How to Download Facebook Videos & Reels (iPhone, Android, PC)",
    metaDescription:
      "Step-by-step guide to downloading public Facebook videos, Reels and fb.watch links in HD on iPhone, Android and PC — free, no app, no login.",
    excerpt:
      "Facebook doesn't give you a download button for most videos. Here's how to save public videos, Reels and fb.watch links in HD on any device.",
    author: "ClipGrab Editorial Team",
    publishedDate: "2026-12-05",
    relatedPlatformSlugs: ["facebook-video-downloader", "instagram-video-downloader"],
    published: true,
    body: [
      "Facebook lets you save a video to a private \"Saved\" list inside the app, but that's a bookmark, not a file. To keep a copy you can watch offline, share in another app or edit, you need the actual MP4. This guide shows the fastest way to get it for public videos.",
      "## Step 1: Copy the Facebook video link",
      "Every Facebook video, Reel and watch page has its own link. How you copy it depends on where you are:",
      "- Facebook app (iPhone or Android): tap Share under the video, then Copy link.",
      "- Reels: tap the three dots or the share arrow on the Reel, then Copy link.",
      "- Desktop browser: click the video's timestamp or open it full screen, then copy the address from the address bar.",
      "Short links such as fb.watch/… and facebook.com/share/… work too. ClipGrab follows them to the real video automatically.",
      "## Step 2: Paste it into ClipGrab",
      "Open the Facebook video downloader, paste the link into the box and press Download. Within a few seconds you'll see the available qualities, usually an HD version and a smaller SD version.",
      "## Step 3: Save the MP4",
      "Pick the quality you want. On a computer the file goes to your Downloads folder. On Android it lands in Downloads and shows up in your Gallery. On iPhone, Safari saves it to the Files app; tap Save to Photos if you want it in your camera roll.",
      "## Why some Facebook videos won't download",
      "Most failures come from one of these:",
      "- The video is shared with Friends only or a private group. Only public videos can be downloaded.",
      "- It's a live broadcast that hasn't finished. Wait until the stream ends and the replay is posted.",
      "- The link points to a post with several videos. Open the specific video first and copy its own link.",
      "## HD vs SD: which should you pick?",
      "HD is the best quality Facebook stores for that upload, often 720p or 1080p. SD is a smaller file that downloads faster on mobile data. If you plan to re-edit or watch on a big screen, choose HD.",
      "## Is downloading Facebook videos allowed?",
      "Saving a public video for personal viewing is common, but the content still belongs to whoever posted it. Ask permission before re-uploading someone else's video, and credit the creator.",
    ],
  },
  {
    slug: "save-tiktok-videos-iphone-android",
    title: "How to Save TikTok Videos Without Watermark on iPhone & Android",
    metaDescription:
      "Save TikTok videos to your camera roll or gallery without the watermark — a simple guide for iPhone and Android that works in your browser, no app needed.",
    excerpt:
      "TikTok's own Save video button adds a watermark and is often disabled. Here's how to save a clean copy to your phone in under a minute.",
    author: "ClipGrab Editorial Team",
    publishedDate: "2026-12-05",
    relatedPlatformSlugs: ["tiktok-video-downloader", "instagram-video-downloader"],
    published: true,
    body: [
      "TikTok's built-in Save video option has two problems: creators can turn it off, and when it does work it stamps the TikTok logo and username over the clip. If you want a clean copy for your own camera roll, a browser-based downloader is the simplest route.",
      "## On iPhone (Safari)",
      "- In TikTok, tap Share on the video, then Copy link.",
      "- Open Safari and go to the TikTok downloader on clipgrabdownloader.com.",
      "- Paste the link (tap the Paste button) and tap Download.",
      "- Choose HD · No watermark. When it finishes, tap Save to Photos, or find the file in the Files app under Downloads.",
      "Tip: if Safari asks whether to download the file, tap Download. You only need to allow it once.",
      "## On Android (Chrome)",
      "- In TikTok, tap Share, then Copy link.",
      "- Open Chrome, go to the TikTok downloader and paste the link.",
      "- Tap Download and pick HD · No watermark.",
      "- The video saves to your Downloads folder and appears in Google Photos or your Gallery app.",
      "## You can paste the whole share message",
      "When you share from TikTok, the copied text sometimes includes words and hashtags around the link. ClipGrab picks the link out of the message automatically, so you don't have to clean it up first.",
      "## Saving just the sound",
      "Every TikTok download also offers Audio only · MP3. That's handy for saving a voice-over or a sound you want to listen to offline.",
      "## Photo slideshows",
      "For TikTok photo posts (slideshows), ClipGrab lists the individual photos so you can save them one by one.",
      "## When it won't work",
      "Private accounts, friends-only videos and deleted videos can't be downloaded. If a video was just posted, wait a minute and try again, because TikTok sometimes takes a moment to finish processing new uploads.",
    ],
  },
  {
    slug: "tiktok-to-mp3",
    title: "TikTok to MP3: How to Download Just the Audio From a TikTok",
    metaDescription:
      "Convert a TikTok video to MP3 in seconds. Paste the link, choose Audio only and save the sound to your phone or computer — free and no app required.",
    excerpt:
      "Want the song or voice-over without the video? Here's how to save a TikTok's audio as an MP3 file.",
    author: "ClipGrab Editorial Team",
    publishedDate: "2026-12-05",
    relatedPlatformSlugs: ["tiktok-video-downloader"],
    published: true,
    body: [
      "Sometimes the part of a TikTok you want is the sound: a voice-over, a podcast clip or a recipe explanation you'd rather listen to than watch. Saving the audio as an MP3 gives you a small file you can play in any music app.",
      "## How to convert a TikTok to MP3",
      "- Copy the TikTok link from the app (Share → Copy link) or from your browser's address bar.",
      "- Paste it into the TikTok downloader and press Download.",
      "- Choose Audio only · MP3 from the list of formats.",
      "- The MP3 saves to your device's Downloads folder.",
      "## Where to find the MP3 on your phone",
      "On iPhone, open the Files app, go to Downloads, and play it from there or share it to another app. On Android, open the Files or My Files app and look in Downloads. Most music players will also pick it up automatically.",
      "## Why the audio sometimes differs from the video",
      "TikTok stores a separate audio track for many videos, usually the original sound. If a creator layered a licensed song over their own voice, the MP3 contains whichever track TikTok provides, which is not always the exact mix you hear in the app.",
      "## A note on music rights",
      "Popular songs used in TikToks are licensed to TikTok, not to you. Saving a sound to listen to privately is one thing; republishing it or using it in your own content may need permission from the rights holder.",
    ],
  },
  {
    slug: "download-pinterest-videos",
    title: "How to Download Pinterest Videos & Images (Any Device)",
    metaDescription:
      "Download Pinterest video pins as MP4 and image pins in full resolution. Works with pin.it short links and regional Pinterest sites on phone and desktop.",
    excerpt:
      "Pinterest has no download button for video pins. Here's how to save them as MP4, plus full-size images, from any Pinterest link.",
    author: "ClipGrab Editorial Team",
    publishedDate: "2026-12-05",
    relatedPlatformSlugs: ["pinterest-video-downloader", "instagram-video-downloader"],
    published: true,
    body: [
      "Pinterest lets you download image pins from the app, but video pins don't have a download option at all. A downloader fills that gap and also gets you the original, full-size image instead of a compressed preview.",
      "## Step 1: Copy the pin link",
      "- In the Pinterest app, open the pin, tap the share icon, then Copy link. You'll usually get a short pin.it link.",
      "- On desktop, open the pin and copy the address from your browser.",
      "Links from regional Pinterest sites such as in.pinterest.com, uk.pinterest.com or pinterest.de work the same way.",
      "## Step 2: Paste and download",
      "Paste the link into the Pinterest video downloader and press Download. For a video pin you'll get an MP4 file; for an image pin, the original-resolution JPG.",
      "## Why some Pinterest videos can't be saved",
      "Pinterest streams some videos as many small segments rather than one file. When a pin is only available that way, ClipGrab tells you instead of handing over a file that won't play. Pins that link out to YouTube or another site are hosted there, so open the source and download it from that platform instead.",
      "## Image quality",
      "Pinterest shows scaled-down previews in the feed. ClipGrab requests the original upload, so the saved image is usually much sharper than a screenshot.",
      "## Giving credit",
      "Many pins are re-shares of someone else's photo or video. If you plan to post it anywhere, find and credit the original creator.",
    ],
  },
  {
    slug: "download-threads-videos",
    title: "How to Download Videos From Threads (Instagram Threads)",
    metaDescription:
      "Save public Threads videos and photos to your phone or PC. Copy the post link, paste it into ClipGrab and download the MP4 — free, no login.",
    excerpt:
      "Threads has no save-video button. Here's how to download videos and photos from public Threads posts.",
    author: "ClipGrab Editorial Team",
    publishedDate: "2026-12-05",
    relatedPlatformSlugs: ["threads-video-downloader", "instagram-video-downloader"],
    published: true,
    body: [
      "Threads, Instagram's text-first app, lets people post short videos and photo carousels, but there's no way to save them from the app itself. If a post is public, you can download its video with a link.",
      "## How to download a Threads video",
      "- Open the post in the Threads app, tap the share icon, then Copy link. On the web, copy the post's address from your browser.",
      "- Paste it into the Threads video downloader.",
      "- Press Download, then save the MP4.",
      "Both threads.net and threads.com links work.",
      "## Photos and carousels",
      "If a post contains a photo instead of a video, ClipGrab offers the image. For carousels with several items, open the specific item and use its link where Threads provides one.",
      "## What can't be downloaded",
      "Posts from private profiles, and posts that have been deleted, can't be retrieved. If a link worked earlier and now doesn't, the creator may have removed the post or made their profile private.",
      "## Is it the same as downloading from Instagram?",
      "Threads and Instagram share accounts, but posts are separate. A video posted on Threads has its own Threads link; use that link rather than the creator's Instagram profile.",
    ],
  },
  {
    slug: "safe-online-video-downloader-checklist",
    title: "How to Choose a Safe Online Video Downloader: 7-Point Checklist",
    metaDescription:
      "Many video downloader sites are full of fake buttons, pop-ups and malware. Use this 7-point checklist to pick a safe, free online video downloader.",
    excerpt:
      "Fake download buttons, forced extensions and pop-up ads are everywhere. Here's what a trustworthy video downloader should, and shouldn't, do.",
    author: "ClipGrab Editorial Team",
    publishedDate: "2026-12-05",
    relatedPlatformSlugs: ["instagram-video-downloader", "tiktok-video-downloader", "facebook-video-downloader"],
    published: true,
    body: [
      "Search for any video downloader and you'll find dozens of near-identical sites. Some are fine; others are built to push ads, browser extensions or worse. Before you paste a link anywhere, run through this checklist.",
      "## 1. One clear Download button",
      "A trustworthy downloader has one obvious input box and one Download button. If the page is covered in big green buttons that are really ads, close the tab.",
      "## 2. It never asks you to install anything",
      "You should never need a browser extension, a .exe or an APK just to save a public video. Online downloaders work entirely in the browser.",
      "## 3. It never asks for your social media password",
      "Public videos don't need a login. Any site asking for your Instagram, TikTok or Facebook password is a phishing risk.",
      "## 4. No pop-ups or redirect chains",
      "Clicking Download should give you the file, not open three new tabs. Redirect chains are a common route to scam pages.",
      "## 5. HTTPS and a real privacy policy",
      "Check for the padlock in the address bar and a privacy policy that explains what happens to the links you submit.",
      "## 6. Honest about what it can't do",
      "No legitimate tool can download from private accounts. Sites that claim they can are either lying or bypassing a platform's security, and both are red flags.",
      "## 7. The file is what it says it is",
      "A downloaded video should be an .mp4 (or .mp3 for audio), never an .exe, .zip or .apk. If the file type looks wrong, delete it without opening it.",
      "## How ClipGrab measures up",
      "ClipGrab is built around these rules: one download box, no sign-up, no extensions, no pop-ups, files streamed directly as MP4/MP3, and public content only. See the privacy policy for exactly what is and isn't stored.",
    ],
  },

  {
    slug: "why-a-video-download-link-fails",
    title: "Why a Video Download Link Might Fail (and How to Fix It)",
    metaDescription:
      "The most common reasons a video link won't download — private accounts, expired short links, and region locks — and what to do about each one.",
    excerpt:
      "Most failed downloads come down to one of four causes. Here's how to tell which one you're hitting and what to try next.",
    author: "ClipGrab Editorial Team",
    publishedDate: "2026-06-02",
    updatedDate: "2026-08-14",
    relatedPlatformSlugs: ["instagram-video-downloader", "tiktok-video-downloader", "youtube-video-downloader"],
    published: true,
    body: [
      "A link that looks completely normal can still fail to download, and the reason is almost always one of a small number of causes rather than something wrong with the URL itself.",
      "## The account or post is private",
      "This is by far the most common cause. Every major platform lets people restrict who can see their content, and that restriction is enforced the same way for a downloader as it is for someone trying to view the post directly. If you can't see the video without logging into an account that follows the poster, it can't be downloaded either.",
      "## The link is a shortened redirect that already expired",
      "Shortened links — vm.tiktok.com, fb.watch, pin.it, and similar — route through the platform's own servers before landing on the real content. Occasionally that redirect stops working before the underlying video does. The fix is usually to open the short link in a browser once, let it redirect to the full URL, and copy that longer link instead.",
      "## The content is geo-restricted or age-restricted",
      "Some videos are only available in certain countries, or require an age-verified account to view. Those restrictions are set by the platform or the uploader and apply regardless of how the video is being accessed.",
      "## You copied a link to the wrong thing",
      "This happens most on platforms with nested content — a comment thread, a carousel with several slides, or a quote-post wrapped around a video. Copying the link to the outer post rather than the specific slide or reply that contains the video is an easy mistake, and it usually looks identical in the address bar.",
      "## What to do if none of these apply",
      "If you've ruled all four out and the download still fails, the most reliable next step is to open the original post again, copy a fresh link directly from the platform's own share button, and try again — link formats occasionally change slightly after app updates.",
    ],
  },
  {
    slug: "video-quality-and-resolution-explained",
    title: "Video Quality and Resolution, Explained Simply",
    metaDescription:
      "What 480p, 720p, and 1080p actually mean, why the same video can offer different qualities on different platforms, and how to pick the right one.",
    excerpt:
      "Resolution numbers get thrown around a lot without much explanation. Here's what they actually mean for file size and how a video looks.",
    author: "ClipGrab Editorial Team",
    publishedDate: "2026-05-18",
    relatedPlatformSlugs: ["youtube-video-downloader", "facebook-video-downloader"],
    published: true,
    body: [
      "Resolution describes how many pixels make up each frame of a video — more pixels means a sharper picture, but also a larger file.",
      "## What the common numbers mean",
      "480p, 720p, and 1080p refer to the vertical pixel count: 480p is 480 pixels tall, 720p is often called \"HD,\" and 1080p is \"Full HD.\" Anything above that — 1440p or 2160p (4K) — is typically only available when the original upload was filmed and exported at that resolution.",
      "## Why the same video can have different quality options",
      "Platforms usually transcode an upload into several versions so that people on a slow connection aren't forced to download the largest file. That's why you'll often see two or three quality choices rather than one fixed option — they're not different videos, just different encodes of the same source.",
      "## Higher resolution isn't always the right choice",
      "If a video is only being viewed on a phone screen, the difference between 720p and 1080p is often hard to notice, while the file size difference is significant. Reaching for the highest available option makes more sense when you plan to view it on a larger screen or edit it further.",
      "## A quick way to decide",
      "For casual viewing or sharing, the middle option (usually 720p) is a reasonable default. For archiving or re-editing, choose the highest resolution the source actually offers — going higher than that just upscales without adding real detail.",
    ],
  },
  {
    slug: "download-tiktok-instagram-without-watermark",
    title: "Download TikTok & Instagram Videos Without a Watermark",
    metaDescription:
      "Why TikTok and Instagram add a watermark to downloaded videos, and how to get a clean copy without it — legitimately, for your own or permitted content.",
    excerpt:
      "The watermark isn't a bug — it's how the platform credits the creator. Here's what actually removes it, and what to keep in mind before you do.",
    author: "ClipGrab Editorial Team",
    publishedDate: "2026-09-01",
    relatedPlatformSlugs: ["tiktok-video-downloader", "instagram-video-downloader"],
    published: true,
    body: [
      "Every TikTok saved through the app's own share button comes with the creator's username and the TikTok logo burned into the video. Instagram does something similar for Reels shared outside the app. That's not an accident — it's the platform's way of crediting whoever made it, wherever the clip ends up.",
      "## Why the watermark is there in the first place",
      "Short-form video spreads fast, often stripped of any context about who made it. The watermark is the platform's built-in attribution — it travels with the file even after it leaves the app, so a clip that goes viral elsewhere still points back to its creator.",
      "## What actually removes it",
      "A watermark-free copy isn't made by editing the video after the fact — cropping or blurring a logo degrades the video and rarely removes it cleanly. Instead, it comes from requesting a different version of the file at the source, before TikTok's own share flow burns the watermark in. That's the difference between the \"Save video\" button in the TikTok app (always watermarked) and a dedicated downloader that requests the clean source file directly.",
      "## Before you do it",
      "A clean copy is easiest to justify for your own uploads, or content you have explicit permission to reuse. For someone else's video, removing the watermark also removes the attribution it was providing — if you're resharing it, crediting the original creator in the caption is a reasonable substitute for the credit the watermark used to carry.",
      "## Where to do it",
      "The TikTok downloader page lists a watermark-free option alongside the standard watermarked one, so you can compare both. The Instagram downloader page covers Reels the same way — the format list shows the original-quality file as published, without adding or removing anything.",
    ],
  },
  {
    slug: "download-instagram-reels-to-camera-roll",
    title: "How to Download an Instagram Reel to Your Camera Roll",
    metaDescription:
      "Instagram's own Share button doesn't save most Reels to your phone. Here's why, and the actual steps to get one into your camera roll instead.",
    excerpt:
      "Instagram's share button copies a link, not a file — here's the actual difference and how to end up with the video on your phone.",
    author: "ClipGrab Editorial Team",
    publishedDate: "2026-09-08",
    relatedPlatformSlugs: ["instagram-video-downloader"],
    published: true,
    body: [
      "Tapping the paper-airplane share icon on a Reel sends a link to someone, or copies one to your clipboard — it doesn't put a video file anywhere on your phone. That's the most common point of confusion: the button that looks like \"save this\" is actually built for sharing, not saving.",
      "## Why Instagram doesn't just add a save-to-device button",
      "Instagram does have a bookmark icon, but it saves the Reel to a collection inside the app, not to your phone's camera roll — you still need to be signed in and using the app to see it again. There's no built-in path from \"I like this video\" to \"this is now a file I own,\" because Instagram's business is keeping people inside the app, not handing out files.",
      "## The actual steps",
      "Copy the Reel's link from its own share menu (the same paper-airplane icon, then \"Copy Link\"), paste it into a downloader, and choose a format from the results. What lands in your camera roll is the same video Instagram serves when you watch it in the app — nothing added, nothing re-encoded down in quality.",
      "## Why a pasted link sometimes doesn't work",
      "The two most common reasons: the account is private (a downloader can only reach what a logged-out visitor could already see), or the link was copied from the wrong place — a comment reply or a carousel's outer post link instead of the Reel itself. Re-copying directly from the Reel's own share button usually resolves it.",
      "## Where to do it",
      "The Instagram downloader page handles this end to end — paste the link, pick a format, and the file saves directly rather than opening in a new tab first.",
    ],
  },
  {
    slug: "public-vs-private-what-you-can-download",
    title: "Public vs. Private: What You Can (and Can't) Download",
    metaDescription:
      "The single factor that decides whether a video link will work in any downloader: whether the content is genuinely public, not the platform or file type.",
    excerpt:
      "One rule explains almost every failed download: if you'd need to log in to see it, no downloader can reach it either.",
    author: "ClipGrab Editorial Team",
    publishedDate: "2026-09-09",
    relatedPlatformSlugs: ["instagram-video-downloader", "facebook-video-downloader", "x-video-downloader"],
    published: true,
    body: [
      "Almost every question about why a downloader \"doesn't work\" for some link actually has the same answer: it's not about the platform, the file type, or the tool — it's about whether the content was ever genuinely public in the first place.",
      "## What \"public\" actually means here",
      "A video is public if anyone can watch it without logging in — no follow request accepted, no account required, nothing. That's the same access level a downloader has: it can only reach what a logged-out visitor sitting at the same URL could already see. It isn't bypassing a login, because there's no login to bypass.",
      "## What this rules out, even with a valid-looking link",
      "A private account's posts, a friends-only story, a followers-only group's video, or anything behind a platform's own age or region gate — all of these can produce a link that looks completely normal, opens fine for you (because you're logged in and have access), and still fails for anyone or anything without that same access.",
      "## Why this isn't a limitation to work around",
      "The distinction exists on purpose. Someone who sets a post to private is making a deliberate choice about who sees it, and that choice doesn't stop mattering just because the content happens to be a video instead of a photo or a caption. The same boundary that protects a private account from a stranger's view protects it from a downloader too.",
      "## The practical version",
      "Before troubleshooting a failed link, it's worth checking the simple thing first: open the link in a private/incognito browser window, logged out. If you can't see the video there, no downloader will be able to either — and if you can, the download should work the same way.",
    ],
  },
  {
    slug: "download-youtube-shorts",
    title: "How to Download a YouTube Short to Your Phone",
    metaDescription:
      "YouTube Shorts don't have their own save button in most regions. Here's how the link actually works and how to get the file onto your device.",
    excerpt:
      "Shorts play like TikToks but save like regular YouTube videos — here's the actual link format and how to use it.",
    author: "ClipGrab Editorial Team",
    publishedDate: "2026-09-10",
    relatedPlatformSlugs: ["youtube-video-downloader"],
    published: true,
    body: [
      "A Short is a regular YouTube video under 60 seconds shown in a vertical feed — nothing about the file itself is different from a normal upload, which means the same downloader that handles a full-length video handles a Short too.",
      "## Where the link actually comes from",
      "Tap the share icon under a Short and choose \"Copy link.\" YouTube gives Shorts their own URL pattern (youtube.com/shorts/...) rather than the usual watch?v= format, but both point to the same underlying video and both work the same way once pasted into a downloader.",
      "## Why the video sometimes looks cropped after downloading",
      "Shorts are usually uploaded in a vertical 9:16 frame to begin with, so what downloads is exactly that vertical video — it isn't being cropped by the download process. If a Short looks unexpectedly narrow, that's how the creator uploaded it, not something the download changed.",
      "## Quality options",
      "Shorts get the same resolution treatment as regular uploads — creators who upload at a higher source resolution give you more quality options to pick from; a Short filmed and uploaded at a lower resolution won't have a higher one to offer no matter which tool is used.",
      "## Where to do it",
      "The YouTube downloader page accepts both the youtube.com/shorts/ format and the regular watch link, so there's no need to convert one into the other first.",
    ],
  },
  {
    slug: "download-video-from-x-twitter",
    title: "How to Save a Video Posted on X (Twitter)",
    metaDescription:
      "X doesn't offer a native way to save a video to your device from the app. Here's why, and the actual steps to get the file instead.",
    excerpt:
      "X's own app will let you watch a video endlessly but never hands you the file — here's what to do instead.",
    author: "ClipGrab Editorial Team",
    publishedDate: "2026-09-10",
    relatedPlatformSlugs: ["x-video-downloader"],
    published: true,
    body: [
      "X's app has no built-in \"save video\" option for posts you don't own — you can bookmark a post to find it again later, but that keeps it inside the app rather than giving you a file on your device.",
      "## Getting the right link",
      "Tap the share icon on the post (not the video itself) and choose \"Copy link to post.\" That gives you the post's URL, which is what a downloader needs — a screenshot or a screen recording of the video playing is not the same thing and loses quality.",
      "## GIFs are actually short videos",
      "Anything X labels as a \"GIF\" in a post is technically a short looping video file, not the older animated-GIF image format — it downloads the same way as any other video on the platform, just usually without sound.",
      "## Why quoted or reposted content can behave differently",
      "A video quote-posted or reposted by someone else still belongs to the original post underneath it. Copying the link from the outer wrapper sometimes points to the wrong post — if a link doesn't resolve, opening the original post directly and copying its link instead usually fixes it.",
      "## Where to do it",
      "The X downloader page works with both x.com and twitter.com links, since they point to the same posts.",
    ],
  },
];

export function getPublishedPosts(): BlogPost[] {
  return blogPosts
    .filter((p) => p.published)
    .sort((a, b) => (a.publishedDate < b.publishedDate ? 1 : -1));
}

export function getPostBySlug(slug: string): BlogPost | undefined {
  return blogPosts.find((p) => p.slug === slug && p.published);
}
