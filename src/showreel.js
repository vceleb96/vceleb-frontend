const clips = [
  ["2d-cartoon", "2D Cartoon", "Animation"],
  ["animated-pixie", "Animated Pixie", "Animation"],
  ["drama", "Drama", "AI film"],
  ["ghost", "Temple Ghost", "AI film"],
  ["ghost-2", "Ghost Story", "AI film"],
  ["hf-20261120-184841-d43fc4b4-4530-4078-8034-d9b23ac40fe7", "AI Film Study 01", "AI film"],
  ["hf-20261120-185952-bc6f74f0-8d73-471c-9a9b-621d717f43d7", "AI Film Study 02", "AI film"],
  ["hf-20261121-202618-970d9033-3bc5-4af8-a9ea-ca55a6912cd1", "AI Film Study 03", "AI film"],
  ["hf-20261129-122922-a8ed7988-e450-4983-be5d-fa3516a9861a-1", "AI Film Study 04", "AI film"],
  ["hf-20261129-130620-cf512291-6496-415e-b4fd-768530e4bf9e", "AI Film Study 05", "AI film"],
  ["horror", "Horror", "AI film"],
  ["jumanji", "Jumanji", "AI film"],
  ["noir", "Noir", "AI film"],
  ["ramayan", "Ramayan", "AI film"],
  ["sci-fi", "Sci-fi", "AI film"],
  ["single-shot-bee", "Single Shot — Bee", "Motion"],
  ["single-shot-market", "Single Shot — Market", "Motion"],
  ["slow-motion-fight", "Slow Motion Fight", "Motion"],
  ["suspense", "Suspense", "AI film"],
  ["tvc-clothing", "TVC — Clothing", "Commercial"],
  ["tvc-ethnic", "TVC — Ethnic Wear", "Commercial"],
  ["tvc-shoes", "TVC — Shoes", "Commercial"],
  ["tvc-sports", "TVC — Sports", "Commercial"],
  ["upscaled-4k", "Upscaled 4K", "Motion"],
  ["ep-1", "Ep 1", "Animation"],
];

const youtubeVideosBySlug = {
  '2d-cartoon': 'ZKnsqt8Ve-E',
  'animated-pixie': 'cn_ytgHQ4g8',
  drama: 'h3dmcv4Pdik',
  horror: 'GIlBycSQDtU',
  noir: 'm56pBRUbc-Y',
  'tvc-sports': 'v1MV5vIPWKk',
  'tvc-shoes': 'BIjLZQihVA0',
  'tvc-ethnic': 'onJv-_7Z41M',
};
const driveVideosBySlug = {
  "ep-1": "1EJ57Yh_NVn9ocoYagstEpzqVlTOm-bUi",
};
export const SHOWREEL = clips.map(([slug, title, type], index) => ({
  id: String(index + 1).padStart(2, "0"),
  slug,
  title,
  type,
  year: slug.startsWith("hf-") ? "2026" : "2025–26",
  video: `./showreel/videos/${slug}.mp4`,
  poster: driveVideosBySlug[slug]
    ? `https://drive.google.com/thumbnail?id=${driveVideosBySlug[slug]}&sz=w1280`
    : `./showreel/posters/${slug}.jpg`,
  youtubeId: youtubeVideosBySlug[slug] || null,
  driveId: driveVideosBySlug[slug] || null,
  note: "An AI-made moving image from the Vceleb showreel.",
}));

export const SHOWREEL_FILTERS = ["Everything", "AI film", "Commercial", "Animation", "Motion"];
export const SHOWREEL_CATEGORIES = ["Commercial", "AI film", "Animation", "Motion"];
