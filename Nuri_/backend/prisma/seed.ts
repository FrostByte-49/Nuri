import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding NURI reels & editorial content (non-destructive)...');

  // 1. Creator (Upsert By Handle)
  const loveSoo = await prisma.creator.upsert({
    where: { handle: '@lovesooofficial' },
    update: {},
    create: {
      name: 'LOVE SOO',
      handle: '@lovesooofficial',
      bioEn: 'Korean home cooking, street food favorites, K-beauty, and Seoul lifestyle from LOVE SOO to your kitchen.',
      bioKo: '러브수의 한식 홈쿡, 길거리 음식, K-뷰티, 그리고 서울 라이프스타일.',
      avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&h=200&fit=crop',
      links: {
        youtube: 'https://www.youtube.com/@lovesoostrong',
        instagram: 'https://www.instagram.com/lovesoooffical/',
        tiktok: 'https://www.tiktok.com/@lovesooofficial',
      },
    },
  });

  // 2. Videos (Skincare Reels + LOVE SOO YouTube Shorts)
  const videosData = [
    {
      titleEn: 'Glass Skin Morning Prep',
      titleKo: '아침 물광 스킨케어 루틴',
      captionEn: 'Layer lightweight snail mucin on damp skin for an effortless Seoul glass-skin glow.',
      captionKo: '세안 후 촉촉한 피부에 스네일 에센스를 레이어링해 매끈한 물광 피부를 연출해보세요.',
      videoSource: 'self_hosted',
      videoUrl: 'https://res.cloudinary.com/dhn92qb61/video/upload/v1796448421/1_ip4x6u.mp4',
      posterUrl: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&h=1000&fit=crop',
      originalUrl: null,
      category: 'skincare',
      durationSec: 30,
      featured: true,
    },
    {
      titleEn: 'Snail Mucin Hydration Layering',
      titleKo: '속건조 잡는 스네일 에센스 레이어링',
      captionEn: 'Two thin layers lock in moisture without feeling heavy under makeup.',
      captionKo: '메이크업 전 얇게 두 번 두드려 흡수시키면 하루 종일 촉촉함이 유지돼요.',
      videoSource: 'self_hosted',
      videoUrl: 'https://res.cloudinary.com/dhn92qb61/video/upload/v1796448418/2_vcamvh.mp4',
      posterUrl: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&h=1000&fit=crop',
      originalUrl: null,
      category: 'skincare',
      durationSec: 30,
      featured: true,
    },
    {
      titleEn: 'Zero-Cast Daily SPF Routine',
      titleKo: '백탁 없는 데일리 K-뷰티 선케어',
      captionEn: 'Rice extract and probiotics keep your skin calm and glowing under UV protection.',
      captionKo: '쌀 추출물과 프로바이오틱스가 자외선 차단과 보습을 동시에 챙겨줍니다.',
      videoSource: 'self_hosted',
      videoUrl: 'https://res.cloudinary.com/dhn92qb61/video/upload/v1796448425/3_psg8pt.mp4',
      posterUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&h=1000&fit=crop',
      originalUrl: null,
      category: 'skincare',
      durationSec: 30,
      featured: true,
    },
    {
      titleEn: 'Night Barrier Repair Ritual',
      titleKo: '밤사이 피부 장벽 케어 루틴',
      captionEn: 'Seal in hydration before sleep for bouncy, calm skin by morning.',
      captionKo: '자기 전 수분 장벽을 채워 아침까지 탱글한 피부를 경험해보세요.',
      videoSource: 'self_hosted',
      videoUrl: 'https://res.cloudinary.com/dhn92qb61/video/upload/v1796448435/4_aqc9pv.mp4',
      posterUrl: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=600&h=1000&fit=crop',
      originalUrl: null,
      category: 'skincare',
      durationSec: 30,
      featured: false,
    },
    {
      titleEn: '15-Min Street Tteokbokki at Home',
      titleKo: '집에서 15분 만에 만드는 길거리 떡볶이',
      captionEn: 'Watch how the gochujang glaze turns glossy in just 10 minutes.',
      captionKo: '10분 만에 윤기 좌르르 흐르는 떡볶이 양념 비법!',
      videoSource: 'youtube_embed',
      videoUrl: 'https://www.youtube.com/shorts/dPgQRML_vaw',
      posterUrl: 'https://images.unsplash.com/photo-1635363638580-c2809d049eee?w=600&h=1000&fit=crop',
      originalUrl: 'https://www.youtube.com/shorts/dPgQRML_vaw',
      category: 'street_food',
      durationSec: 45,
      featured: true,
    },
    {
      titleEn: 'Rainy Day Kimchi Jjigae',
      titleKo: '비 오는 날 생각나는 김치찌개',
      captionEn: 'The secret is sautéing aged kimchi in toasted sesame oil before adding broth.',
      captionKo: '육수를 붓기 전 묵은지를 참기름에 달달 볶아주는 게 핵심이에요.',
      videoSource: 'youtube_embed',
      videoUrl: 'https://www.youtube.com/shorts/Wh2XDk8jXKM',
      posterUrl: 'https://images.unsplash.com/photo-1583224964978-2257b960c3d3?w=600&h=1000&fit=crop',
      originalUrl: 'https://www.youtube.com/shorts/Wh2XDk8jXKM',
      category: 'comfort_food',
      durationSec: 40,
      featured: true,
    },
    {
      titleEn: 'Glossy Party Japchae in One Pan',
      titleKo: '원팬으로 끝내는 초간단 잡채',
      captionEn: 'Springy sweet potato glass noodles with zero sogginess.',
      captionKo: '불지 않고 탱글탱글한 황금비율 잡채 레시피!',
      videoSource: 'youtube_embed',
      videoUrl: 'https://www.youtube.com/shorts/EGhdUf_ZUi8',
      posterUrl: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=600&h=1000&fit=crop',
      originalUrl: 'https://www.youtube.com/shorts/EGhdUf_ZUi8',
      category: 'comfort_food',
      durationSec: 38,
      featured: true,
    },
    {
      titleEn: 'Late Night Convenience Store Combo',
      titleKo: '야식 꿀조합: 매콤 떡볶이 + 바나나우유',
      captionEn: 'Cool down the spice with Korea’s iconic banana milk and honey butter almonds.',
      captionKo: '매운맛을 중화시켜주는 바나나맛 우유와 허니버터 아몬드 조합!',
      videoSource: 'youtube_embed',
      videoUrl: 'https://www.youtube.com/shorts/GNXYmvXRFwA',
      posterUrl: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=600&h=1000&fit=crop',
      originalUrl: 'https://www.youtube.com/shorts/GNXYmvXRFwA',
      category: 'snacks',
      durationSec: 30,
      featured: false,
    },
    {
      titleEn: 'Seoul Night Market Bites',
      titleKo: '서울 야시장 인기 간식 모음',
      captionEn: 'Recreate Seoul’s bustling night market flavors right in your kitchen.',
      captionKo: '서울 야시장의 활기찬 길거리 음식 맛을 집에서 그대로 즐겨보세요.',
      videoSource: 'youtube_embed',
      videoUrl: 'https://www.youtube.com/shorts/_M0ZzOZOs80',
      posterUrl: 'https://images.unsplash.com/photo-1635363638580-c2809d049eee?w=600&h=1000&fit=crop',
      originalUrl: 'https://www.youtube.com/shorts/_M0ZzOZOs80',
      category: 'street_food',
      durationSec: 35,
      featured: false,
    },
    {
      titleEn: 'Cozy Home-Cooked Korean Bowl',
      titleKo: '따뜻한 한식 한 그릇 레시피',
      captionEn: 'Simple pantry staples turned into a comforting Korean meal.',
      captionKo: '간단한 한식 재료로 완성하는 든든한 집밥 한 끼.',
      videoSource: 'youtube_embed',
      videoUrl: 'https://www.youtube.com/shorts/elIQpnYY6yA',
      posterUrl: 'https://images.unsplash.com/photo-1583224964978-2257b960c3d3?w=600&h=1000&fit=crop',
      originalUrl: 'https://www.youtube.com/shorts/elIQpnYY6yA',
      category: 'comfort_food',
      durationSec: 32,
      featured: false,
    },
    {
      titleEn: 'Sweet & Savory Korean Snack Haul',
      titleKo: '달콤 짭짤 한국 간식 하울',
      captionEn: 'LOVE SOO’s top Korean snack picks for movie nights and study sessions.',
      captionKo: '영화 볼 때나 간식 타임에 딱 좋은 러브수의 최애 한국 스낵 픽!',
      videoSource: 'youtube_embed',
      videoUrl: 'https://www.youtube.com/shorts/snxHaq73dFk',
      posterUrl: 'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=600&h=1000&fit=crop',
      originalUrl: 'https://www.youtube.com/shorts/snxHaq73dFk',
      category: 'snacks',
      durationSec: 28,
      featured: false,
    },
  ];

  for (const v of videosData) {
    const existing = await prisma.video.findFirst({ where: { videoUrl: v.videoUrl } });
    if (!existing) {
      await prisma.video.create({
        data: {
          ...v,
          creatorId: loveSoo.id,
        },
      });
    }
  }

  // 3. Magazine Posts (Upsert By Slug)
  const postsData = [
    {
      slug: 'seongsu-popups-winter-2026',
      titleEn: 'Inside Seongsu-dong: 5 Must-Visit Cafes & K-Beauty Pop-ups',
      titleKo: '성수동 핫플 투어: 꼭 가봐야 할 카페 & K-뷰티 팝업 5선',
      summaryEn: 'From artisanal salt bread bakeries to flagship skincare labs, explore Seoul’s trendiest neighborhood.',
      summaryKo: '소금빵 맛집부터 플래그십 스킨케어 랩까지, 지금 가장 뜨거운 성수동을 만나보세요.',
      contentEn: 'Seongsu-dong continues to blend industrial heritage with Seoul’s newest food, fashion, and K-beauty pop-ups.',
      contentKo: '성수동은 서울의 최신 푸드, 패션, K-뷰티 팝업이 모이는 중심지입니다.',
      category: 'culture',
      imageUrl: 'https://images.unsplash.com/photo-1538485399081-7191377e8241?w=800&h=500&fit=crop',
    },
    {
      slug: 'kpop-idols-favorite-late-night-snacks',
      titleEn: 'What K-Pop Idols Eat After Concerts: Late-Night Tteokbokki & Ramen',
      titleKo: 'K-팝 아이돌의 콘서트 후 야식 픽: 떡볶이 & 라면 꿀조합',
      summaryEn: 'A look at the comfort foods trending across idol vlogs and backstage livestreams.',
      summaryKo: '아이돌 브이로그와 백스테이지 라이브에서 화제가 된 야식 메뉴를 모았습니다.',
      contentEn: 'Spicy street-style tteokbokki paired with banana milk remains the #1 backstage comfort combo.',
      contentKo: '매콤한 길거리 떡볶이와 바나나맛 우유 조합은 여전히 최고의 인기 야식입니다.',
      category: 'kpop',
      imageUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&h=500&fit=crop',
    },
  ];

  for (const post of postsData) {
    await prisma.magazinePost.upsert({
      where: { slug: post.slug },
      update: {},
      create: post,
    });
  }

  console.log('NURI non-destructive seed complete!');
}

main()
  .catch((e) => {
    console.error(e);
    throw e;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
