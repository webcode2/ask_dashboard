async function seed() {
  const baseUrl = "https://us-central1-askwhatsappbot.cloudfunctions.net/adminApi/admin/quests";
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer test-token'
  };

  const res = await fetch(baseUrl, { headers });
  if (!res.ok) {
    console.error("Failed to fetch quests", await res.text());
    return;
  }
  const data = await res.json();
  const quests = data.quests || [];
  console.log(`Found ${quests.length} existing quests.`);

  for (const q of quests) {
    console.log(`Deleting quest week ${q.weekNumber}...`);
    await fetch(`${baseUrl}/${q.weekNumber}`, { method: 'DELETE', headers });
  }

  const newQuest = {
    weekNumber: 1,
    status: 'published',
    levelTracker: 'LEVEL 1.1',
    weeklyChapterSpan: 'Genesis 1-25',
    weekIntro: 'Welcome to the first week of the Bible Challenge! Dive into the beginnings of everything.',
    introImageUrl: 'https://via.placeholder.com/600x400?text=Week+1+Intro',
    days: {
      monday: {
        readingPortion: 'Genesis 1-5',
        videoLink: 'https://youtube.com/watch?v=dQw4w9WgXcQ',
        mondayEncouragement: 'Start strong! God created the heavens and the earth.'
      },
      tuesday: {
        tuesdaySummary: 'We saw the creation of the world and the fall.',
        reflectionQuote: '"In the beginning God created..." - Genesis 1:1'
      },
      wednesday: {
        readingPortion: 'Genesis 6-10',
        wednesdaySummary: 'Noah and the great flood.',
        videoLink: 'https://youtube.com/watch?v=dQw4w9WgXcQ',
        estimatedTime: '15 mins',
        signOff: 'Blessings!'
      },
      thursday: {
        readingPortion: 'Genesis 11-15',
        thursdaySummary: 'The tower of Babel and the call of Abram.'
      },
      friday: {
        readingPortion: 'Genesis 16-20',
        videoLink: 'https://youtube.com/watch?v=dQw4w9WgXcQ',
        fridayEncouragement: 'Keep going! The weekend is near.',
        weeklySummary: 'This week we covered the origins of humanity and the beginning of God\'s covenant.'
      },
      saturday: {
        quizGreeting: 'Ready for a quick review?',
        quizLinks: 'Take the quiz: https://example.com/quiz1',
        saturdayEncouragement: 'Great job completing the week!'
      },
      sunday: {
        sundaySummary: 'Rest and reflect on God\'s promises.'
      }
    }
  };

  console.log("Seeding new quest Week 1...");
  const postRes = await fetch(`${baseUrl}/1`, {
    method: 'POST',
    headers,
    body: JSON.stringify(newQuest)
  });

  if (postRes.ok) {
    console.log("Successfully seeded database!");
  } else {
    console.error("Failed to seed:", await postRes.text());
  }
}
seed();
