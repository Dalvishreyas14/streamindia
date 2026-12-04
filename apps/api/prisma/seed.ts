import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function hashPassword(pw: string) { return bcrypt.hash(pw, 12); }

async function main() {
  console.log('Seeding database...');

  const pw = await hashPassword('password123');

  // Languages
  const languages = await Promise.all([
    prisma.language.create({ data: { name: 'English', code: 'en' } }),
    prisma.language.create({ data: { name: 'Hindi', code: 'hi' } }),
    prisma.language.create({ data: { name: 'Marathi', code: 'mr' } }),
    prisma.language.create({ data: { name: 'Tamil', code: 'ta' } }),
    prisma.language.create({ data: { name: 'Telugu', code: 'te' } }),
    prisma.language.create({ data: { name: 'Bengali', code: 'bn' } }),
    prisma.language.create({ data: { name: 'Kannada', code: 'kn' } }),
    prisma.language.create({ data: { name: 'Malayalam', code: 'ml' } }),
    prisma.language.create({ data: { name: 'Gujarati', code: 'gu' } }),
    prisma.language.create({ data: { name: 'Punjabi', code: 'pa' } }),
  ]);

  // Categories
  const categories = await Promise.all([
    prisma.category.create({ data: { name: 'Gaming', slug: 'gaming', emoji: '🎮', sortOrder: 1 } }),
    prisma.category.create({ data: { name: 'Fitness', slug: 'fitness', emoji: '💪', sortOrder: 2 } }),
    prisma.category.create({ data: { name: 'Music', slug: 'music', emoji: '🎵', sortOrder: 3 } }),
    prisma.category.create({ data: { name: 'Education', slug: 'education', emoji: '📚', sortOrder: 4 } }),
    prisma.category.create({ data: { name: 'Cooking', slug: 'cooking', emoji: '🍳', sortOrder: 5 } }),
    prisma.category.create({ data: { name: 'Comedy', slug: 'comedy', emoji: '😂', sortOrder: 6 } }),
    prisma.category.create({ data: { name: 'Business', slug: 'business', emoji: '💼', sortOrder: 7 } }),
    prisma.category.create({ data: { name: 'Technology', slug: 'technology', emoji: '💻', sortOrder: 8 } }),
    prisma.category.create({ data: { name: 'Art', slug: 'art', emoji: '🎨', sortOrder: 9 } }),
    prisma.category.create({ data: { name: 'Entertainment', slug: 'entertainment', emoji: '🎤', sortOrder: 10 } }),
    prisma.category.create({ data: { name: 'Wellness', slug: 'wellness', emoji: '🧘', sortOrder: 11 } }),
    prisma.category.create({ data: { name: 'Shopping', slug: 'shopping', emoji: '🛍️', sortOrder: 12 } }),
  ]);

  // Gifts
  await Promise.all([
    prisma.gift.create({ data: { name: 'Heart', emoji: '❤️', price: 10, sortOrder: 1 } }),
    prisma.gift.create({ data: { name: 'Fire', emoji: '🔥', price: 20, sortOrder: 2 } }),
    prisma.gift.create({ data: { name: 'Star', emoji: '⭐', price: 50, sortOrder: 3 } }),
    prisma.gift.create({ data: { name: 'Diamond', emoji: '💎', price: 100, sortOrder: 4 } }),
    prisma.gift.create({ data: { name: 'Rocket', emoji: '🚀', price: 500, sortOrder: 5 } }),
    prisma.gift.create({ data: { name: 'Crown', emoji: '🏆', price: 1000, sortOrder: 6 } }),
  ]);

  // Admin
  const admin = await prisma.user.create({
    data: { name: 'Admin', username: 'admin', email: 'admin@streamindia.local', passwordHash: pw, role: 'ADMIN', wallet: { create: {} } },
  });

  // Brand
  const brand = await prisma.user.create({
    data: { name: 'TechBrand India', username: 'techbrandindia', email: 'brand@streamindia.local', passwordHash: pw, role: 'BRAND', wallet: { create: {} } },
  });

  // Regular users
  const userData = [
    { name: 'Priya Sharma', username: 'priya_sharma' },
    { name: 'Arjun Patel', username: 'arjun_patel' },
    { name: 'Sneha Reddy', username: 'sneha_reddy' },
    { name: 'Rohit Kumar', username: 'rohit_kumar' },
    { name: 'Anjali Gupta', username: 'anjali_gupta' },
    { name: 'Vikram Singh', username: 'vikram_singh' },
    { name: 'Kavya Nair', username: 'kavya_nair' },
    { name: 'Aditya Joshi', username: 'aditya_joshi' },
    { name: 'Neha Verma', username: 'neha_verma' },
    { name: 'Deepak Rao', username: 'deepak_rao' },
  ];

  const users = [];
  for (const u of userData) {
    const user = await prisma.user.create({
      data: { ...u, email: `${u.username}@streamindia.local`, passwordHash: pw, role: 'USER', wallet: { create: {} } },
    });
    users.push(user);
  }

  // Creators
  const creatorData = [
    { name: 'Gamer Abhishek', username: 'gamerabhishek', cat: 'gaming', followers: 8500, bio: 'Pro gamer | BGMI Champion 🎮' },
    { name: 'Fitness Queen Maya', username: 'fitnessmaya', cat: 'fitness', followers: 6200, bio: 'Personal trainer | Yoga expert 💪' },
    { name: 'Musician Rohan', username: 'musicianrohan', cat: 'music', followers: 9800, bio: 'Guitar player | Singer songwriter 🎵' },
    { name: 'Teacher Pooja', username: 'teachpooja', cat: 'education', followers: 12000, bio: 'Math teacher | Making learning fun 📚' },
    { name: 'Chef Sanjay', username: 'chefsanjay', cat: 'cooking', followers: 7500, bio: 'Indian cuisine specialist 🍳' },
    { name: 'Comedian Raj', username: 'comedianraj', cat: 'comedy', followers: 15000, bio: 'Stand-up comedian | Making you laugh 😂' },
    { name: 'Business Mentor Amit', username: 'businessamit', cat: 'business', followers: 4500, bio: 'Startup founder | Business coach 💼' },
    { name: 'Tech Expert Sneha', username: 'techsneha', cat: 'technology', followers: 8900, bio: 'Full-stack developer | Tech educator 💻' },
    { name: 'Artist Priyanka', username: 'artistpriyanka', cat: 'art', followers: 5600, bio: 'Digital artist | Painting streamer 🎨' },
    { name: 'Entertainer Karan', username: 'entertainerkaran', cat: 'entertainment', followers: 11000, bio: 'All-round entertainer 🎤' },
  ];

  const creators = [];
  for (const c of creatorData) {
    const user = await prisma.user.create({
      data: { name: c.name, username: c.username, email: `${c.username}@streamindia.local`, passwordHash: pw, role: 'CREATOR', wallet: { create: { balance: 5000, totalEarned: 25000 } } },
    });
    const profile = await prisma.creatorProfile.create({
      data: { userId: user.id, totalFollowers: c.followers, isVerified: c.followers > 10000, streamingHours: Math.floor(Math.random() * 200) + 50, avgViewerCount: Math.floor(c.followers * 0.1), totalEarnings: c.followers * 2.5 },
    });
    const cat = categories.find(ct => ct.slug === c.cat);
    if (cat) await prisma.creatorCategory.create({ data: { creatorId: profile.id, categoryId: cat.id } });
    if (languages[0]) await prisma.creatorLanguage.create({ data: { creatorId: profile.id, languageId: languages[0].id } });
    creators.push({ user, profile, bio: c.bio });
  }

  // Demo accounts
  const demoUser = await prisma.user.create({
    data: { name: 'Demo User', username: 'demouser', email: 'demo@streamindia.local', passwordHash: pw, role: 'USER', wallet: { create: { balance: 10000 } } },
  });
  const demoCreator = await prisma.user.create({
    data: { name: 'Demo Creator', username: 'democreator', email: 'creator@streamindia.local', passwordHash: pw, role: 'CREATOR', wallet: { create: { balance: 15000, totalEarned: 50000 } } },
  });
  const demoCreatorProfile = await prisma.creatorProfile.create({
    data: { userId: demoCreator.id, totalFollowers: 5000, isVerified: true, streamingHours: 120, avgViewerCount: 500, totalEarnings: 50000 },
  });

  // Streams
  const streamTitles = [
    'BGMI Tournament Live - Grand Finals!', 'Morning Yoga Session - Day 30 Challenge',
    'Live Guitar Covers - Request Hour!', 'Mathematics Board Prep - Chapter 5',
    'Making Authentic Butter Chicken', 'Comedy Night - Open Mic Special',
    'Startup Q&A - Ask Me Anything', 'React.js Tutorial - Build a Project',
    'Watercolor Painting - Sunset Landscape', 'Karaoke Night - Bollywood Hits',
    'HIIT Workout - 30 Min Burn', 'Physics Lecture - Thermodynamics',
    'Street Food Tour - Mumbai', 'Gaming Marathon - 12 Hour Stream',
    'Business Plan Review - Live Feedback',
  ];

  for (let i = 0; i < streamTitles.length; i++) {
    const c = creators[i % creators.length];
    const cat = categories[i % categories.length];
    const status = i < 5 ? 'LIVE' : i < 10 ? 'ENDED' : 'SCHEDULED';
    await prisma.liveStream.create({
      data: {
        creatorId: c.profile.id,
        categoryId: cat.id,
        title: streamTitles[i],
        description: `Join ${c.user.name} for ${cat.name.toLowerCase()} content!`,
        streamKey: `stream-${Date.now()}-${i}`,
        status: status as any,
        viewerCount: status === 'LIVE' ? Math.floor(Math.random() * 500) + 50 : 0,
        likeCount: Math.floor(Math.random() * 1000),
        startedAt: status !== 'SCHEDULED' ? new Date(Date.now() - Math.random() * 3600000) : null,
      },
    });
  }

  // Products
  const productData = [
    { name: 'Fitness Resistance Bands Set', price: 499, cat: 'fitness' },
    { name: 'Gaming Mouse Pad XL', price: 799, cat: 'gaming' },
    { name: 'Premium Guitar Pick Set', price: 299, cat: 'music' },
    { name: 'Math Formula Notebook', price: 199, cat: 'education' },
    { name: 'Chef\'s Spice Box', price: 899, cat: 'cooking' },
    { name: 'Comedy T-Shirt "LOL"', price: 599, cat: 'comedy' },
    { name: 'Business Canvas Template', price: 349, cat: 'business' },
    { name: 'Mechanical Keyboard', price: 3499, cat: 'technology' },
    { name: 'Watercolor Paint Set', price: 1299, cat: 'art' },
    { name: 'Ring Light with Tripod', price: 1999, cat: 'entertainment' },
    { name: 'Yoga Mat Premium', price: 999, cat: 'fitness' },
    { name: 'Gaming Headset', price: 2499, cat: 'gaming' },
    { name: 'Ukulele for Beginners', price: 1799, cat: 'music' },
    { name: 'Study Planner 2026', price: 249, cat: 'education' },
    { name: 'Non-Stick Cookware Set', price: 2999, cat: 'cooking' },
  ];

  for (const p of productData) {
    const c = creators[Math.floor(Math.random() * creators.length)];
    const cat = categories.find(ct => ct.slug === p.cat);
    await prisma.product.create({
      data: { creatorId: c.profile.id, name: p.name, price: p.price, stock: Math.floor(Math.random() * 50) + 10, categoryId: cat?.id, description: `Premium ${p.name} from ${c.user.name}` },
    });
  }

  // Courses
  const courseData = [
    { title: 'Complete Guitar Course for Beginners', price: 999, cat: 'music', diff: 'BEGINNER' as const },
    { title: 'Advanced Mathematics Mastery', price: 1499, cat: 'education', diff: 'ADVANCED' as const },
    { title: 'Yoga Fundamentals - 30 Day Program', price: 699, cat: 'fitness', diff: 'BEGINNER' as const },
    { title: 'Indian Cooking Masterclass', price: 899, cat: 'cooking', diff: 'INTERMEDIATE' as const },
    { title: 'Stand-Up Comedy Workshop', price: 1299, cat: 'comedy', diff: 'BEGINNER' as const },
    { title: 'React.js Complete Bootcamp', price: 1999, cat: 'technology', diff: 'INTERMEDIATE' as const },
    { title: 'Digital Art from Scratch', price: 799, cat: 'art', diff: 'BEGINNER' as const },
    { title: 'Business Strategy Masterclass', price: 2499, cat: 'business', diff: 'ADVANCED' as const },
    { title: 'BGMI Pro Training', price: 599, cat: 'gaming', diff: 'INTERMEDIATE' as const },
    { title: 'Public Speaking & Communication', price: 899, cat: 'entertainment', diff: 'BEGINNER' as const },
  ];

  for (const c of courseData) {
    const cr = creators[Math.floor(Math.random() * creators.length)];
    const cat = categories.find(ct => ct.slug === c.cat);
    await prisma.course.create({
      data: { creatorId: cr.profile.id, title: c.title, price: c.price, categoryId: cat?.id, difficulty: c.diff, studentCount: Math.floor(Math.random() * 200), rating: (Math.random() * 2 + 3).toFixed(1) as any, isPublished: true },
    });
  }

  // Communities
  const communityData = [
    'Gamer\'s Den India', 'Fitness Warriors', 'Music Lovers Club', 'Study Buddies',
    'Foodie Nation', 'Comedy Central', 'Startup Hub India', 'Tech Talk Community',
    'Art Gallery', 'Entertainment Zone',
  ];

  for (const name of communityData) {
    const c = creators[Math.floor(Math.random() * creators.length)];
    const community = await prisma.community.create({
      data: { creatorId: c.profile.id, name, description: `Welcome to ${name}! Join us for great content.`, memberCount: Math.floor(Math.random() * 500) + 50 },
    });
    await prisma.communityMember.create({ data: { communityId: community.id, userId: c.user.id, role: 'admin' } });
  }

  // Platform config
  const configs = [
    { key: 'giftCommission', value: '20' },
    { key: 'tipCommission', value: '10' },
    { key: 'membershipCommission', value: '15' },
    { key: 'sessionCommission', value: '10' },
    { key: 'courseCommission', value: '15' },
    { key: 'shoppingCommission', value: '10' },
  ];
  for (const c of configs) {
    await prisma.platformConfig.create({ data: c });
  }

  console.log('Database seeded successfully!');
  console.log('Demo accounts:');
  console.log('  User:    demo@streamindia.local / password123');
  console.log('  Creator: creator@streamindia.local / password123');
  console.log('  Brand:   brand@streamindia.local / password123');
  console.log('  Admin:   admin@streamindia.local / password123');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
