
INSERT INTO articles (
  slug, title, body, summary, category, author_name,
  status, is_featured, published_at
) VALUES

-- Article 1: Politics
(
  'sahiwal-economic-development-2026',
  'New Economic Corridor and Development Projects Begin in Sahiwal',
  'Sahiwal: The government has formally launched a new development package for Sahiwal. Commissioner Sahiwal stated these projects will take the city''s economy to new heights. Local investors also showed great interest. Special blocks will be created in agriculture, energy, and industry sectors.',
  'New development projects journey begins in Sahiwal.',
  'politics', 'Nexus Daily', 'published', true,
  NOW() - INTERVAL '2 hours'
),

-- Article 2: Sports  
(
  'sahiwal-cricket-stadium-renovation-2026',
  'Sahiwal Cricket Stadium Renovation on International Standards',
  'Sahiwal: The Sahiwal Cricket Board has completed the renovation of Zafar Ali Stadium on international standards. According to the administration, major cricket matches can now be hosted here. A modern training academy for local youth has also been established to provide opportunities for new talent.',
  'Sahiwal stadium renovation complete, joy among players.',
  'sports', 'Nexus Daily Sports', 'published', false,
  NOW() - INTERVAL '4 hours'
),

-- Article 3: Business
(
  'sahiwal-grain-market-record-trade-2026',
  'Sahiwal Grain Market Hits Record Trade — Business Activity Surges',
  'Sahiwal: Sahiwal Grain Market witnessed historic trade today where commodity arrivals broke all previous records. Traders say better yields and government policies have restored market vitality. Significant increases were seen especially in wheat and maize trade.',
  'Trade records set in Sahiwal Grain Market.',
  'business', 'Nexus Daily Business', 'published', false,
  NOW() - INTERVAL '6 hours'
),

(
  'sahiwal-dairy-exports-to-europe-2026',
  'Sahiwal Dairy Products Now Entering European Markets',
  'Sahiwal: Sahiwal''s famous dairy products have made their mark in the international market. Products prepared from local farms are now being exported to EU countries. This step will significantly increase local farmers'' income and earn foreign exchange.',
  'Sahiwal dairy products now become an international brand.',
  'world', 'Nexus Daily International', 'published', false,
  NOW() - INTERVAL '8 hours'
),

(
  'sahiwal-teaching-hospital-new-cardiac-center-2026',
  'Modern Cardiac Center Inaugurated at Sahiwal Teaching Hospital',
  'Sahiwal: A state-of-the-art Cardiac Center has been inaugurated at Sahiwal Teaching Hospital. Now local patients won''t have to travel to major cities for heart treatment. Hospital administration states all modern equipment and expert doctors will be available 24/7.',
  'Modern cardiac center established in Sahiwal.',
  'health', 'Nexus Daily Health', 'published', false,
  NOW() - INTERVAL '10 hours'
),

(
  'sahiwal-smart-agriculture-ai-app-2026',
  'Modern AI App Introduced for Sahiwal Farmers',
  'Sahiwal: A Sahiwal-based startup has developed a modern AI app for farmers. This app provides immediate information about crop disease diagnosis and water requirements. Commissioner Sahiwal termed this technology the first step toward an agricultural revolution.',
  'Successful trial of new agricultural technology in Sahiwal.',
  'technology', 'Nexus Daily Tech', 'published', false,
  NOW() - INTERVAL '12 hours'
);
