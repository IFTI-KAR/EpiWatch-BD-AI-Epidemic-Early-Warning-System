/**
 * All 64 districts of Bangladesh with:
 * - name (English), nameBn (Bangla), division, population, area
 * - geoCentroid [lng, lat]
 */
const DISTRICTS = [
  // Dhaka Division
  { name: 'Dhaka', nameBn: 'ঢাকা', division: 'Dhaka', population: 8906039, area_km2: 1463, geoCentroid: [90.4125, 23.8103] },
  { name: 'Faridpur', nameBn: 'ফরিদপুর', division: 'Dhaka', population: 1891877, area_km2: 2073, geoCentroid: [89.8435, 23.6070] },
  { name: 'Gazipur', nameBn: 'গাজীপুর', division: 'Dhaka', population: 3403912, area_km2: 1741, geoCentroid: [90.4154, 23.9999] },
  { name: 'Gopalganj', nameBn: 'গোপালগঞ্জ', division: 'Dhaka', population: 1172000, area_km2: 1490, geoCentroid: [89.8266, 23.0058] },
  { name: 'Kishoreganj', nameBn: 'কিশোরগঞ্জ', division: 'Dhaka', population: 2695604, area_km2: 2689, geoCentroid: [90.7767, 24.4447] },
  { name: 'Madaripur', nameBn: 'মাদারীপুর', division: 'Dhaka', population: 1166632, area_km2: 1144, geoCentroid: [90.2004, 23.1640] },
  { name: 'Manikganj', nameBn: 'মানিকগঞ্জ', division: 'Dhaka', population: 1393126, area_km2: 1378, geoCentroid: [90.0011, 23.8634] },
  { name: 'Munshiganj', nameBn: 'মুন্সীগঞ্জ', division: 'Dhaka', population: 1420000, area_km2: 954, geoCentroid: [90.5330, 23.5422] },
  { name: 'Narayanganj', nameBn: 'নারায়ণগঞ্জ', division: 'Dhaka', population: 2948217, area_km2: 726, geoCentroid: [90.4996, 23.6238] },
  { name: 'Narsingdi', nameBn: 'নরসিংদী', division: 'Dhaka', population: 2237500, area_km2: 1142, geoCentroid: [90.7153, 23.9324] },
  { name: 'Rajbari', nameBn: 'রাজবাড়ী', division: 'Dhaka', population: 1060000, area_km2: 1118, geoCentroid: [89.6445, 23.7577] },
  { name: 'Shariatpur', nameBn: 'শরীয়তপুর', division: 'Dhaka', population: 1153000, area_km2: 1181, geoCentroid: [90.4368, 23.2423] },
  { name: 'Tangail', nameBn: 'টাঙ্গাইল', division: 'Dhaka', population: 3748000, area_km2: 3414, geoCentroid: [89.9167, 24.2513] },

  // Chittagong Division
  { name: 'Bandarban', nameBn: 'বান্দরবান', division: 'Chittagong', population: 404834, area_km2: 4479, geoCentroid: [92.3574, 22.1953] },
  { name: 'Brahmanbaria', nameBn: 'ব্রাহ্মণবাড়িয়া', division: 'Chittagong', population: 2832000, area_km2: 1929, geoCentroid: [91.1115, 23.9608] },
  { name: 'Chandpur', nameBn: 'চাঁদপুর', division: 'Chittagong', population: 2414825, area_km2: 1704, geoCentroid: [90.7516, 23.2332] },
  { name: 'Chittagong', nameBn: 'চট্টগ্রাম', division: 'Chittagong', population: 7616352, area_km2: 5282, geoCentroid: [91.8317, 22.3569] },
  { name: 'Comilla', nameBn: 'কুমিল্লা', division: 'Chittagong', population: 5387000, area_km2: 3086, geoCentroid: [91.1788, 23.4607] },
  { name: "Cox's Bazar", nameBn: "কক্সবাজার", division: 'Chittagong', population: 2289990, area_km2: 2491, geoCentroid: [92.0087, 21.4272] },
  { name: 'Feni', nameBn: 'ফেনী', division: 'Chittagong', population: 1437371, area_km2: 930, geoCentroid: [91.3960, 23.0233] },
  { name: 'Khagrachari', nameBn: 'খাগড়াছড়ি', division: 'Chittagong', population: 614247, area_km2: 2699, geoCentroid: [92.0826, 23.1321] },
  { name: 'Lakshmipur', nameBn: 'লক্ষ্মীপুর', division: 'Chittagong', population: 1729188, area_km2: 1456, geoCentroid: [90.8442, 22.9430] },
  { name: 'Noakhali', nameBn: 'নোয়াখালী', division: 'Chittagong', population: 3108000, area_km2: 4201, geoCentroid: [91.1072, 22.8696] },
  { name: 'Rangamati', nameBn: 'রাঙ্গামাটি', division: 'Chittagong', population: 576963, area_km2: 6116, geoCentroid: [92.1986, 22.7324] },

  // Rajshahi Division
  { name: 'Bogura', nameBn: 'বগুড়া', division: 'Rajshahi', population: 3506651, area_km2: 2919, geoCentroid: [89.3681, 24.8510] },
  { name: 'Chapai Nawabganj', nameBn: 'চাঁপাইনবাবগঞ্জ', division: 'Rajshahi', population: 1702000, area_km2: 1702, geoCentroid: [88.2748, 24.5986] },
  { name: 'Joypurhat', nameBn: 'জয়পুরহাট', division: 'Rajshahi', population: 908000, area_km2: 965, geoCentroid: [89.0297, 25.0963] },
  { name: 'Naogaon', nameBn: 'নওগাঁ', division: 'Rajshahi', population: 2587631, area_km2: 3436, geoCentroid: [88.9453, 24.8134] },
  { name: 'Natore', nameBn: 'নাটোর', division: 'Rajshahi', population: 1697000, area_km2: 1905, geoCentroid: [89.0000, 24.4200] },
  { name: 'Pabna', nameBn: 'পাবনা', division: 'Rajshahi', population: 2472000, area_km2: 2371, geoCentroid: [89.2372, 24.0064] },
  { name: 'Rajshahi', nameBn: 'রাজশাহী', division: 'Rajshahi', population: 1847000, area_km2: 2407, geoCentroid: [88.6042, 24.3745] },
  { name: 'Sirajganj', nameBn: 'সিরাজগঞ্জ', division: 'Rajshahi', population: 3101000, area_km2: 2497, geoCentroid: [89.7000, 24.4500] },

  // Khulna Division
  { name: 'Bagerhat', nameBn: 'বাগেরহাট', division: 'Khulna', population: 1459000, area_km2: 3959, geoCentroid: [89.7854, 22.6610] },
  { name: 'Chuadanga', nameBn: 'চুয়াডাঙ্গা', division: 'Khulna', population: 1130000, area_km2: 1174, geoCentroid: [88.8416, 23.6401] },
  { name: 'Jessore', nameBn: 'যশোর', division: 'Khulna', population: 2764407, area_km2: 2606, geoCentroid: [89.2182, 23.1664] },
  { name: 'Jhenaidah', nameBn: 'ঝিনাইদহ', division: 'Khulna', population: 1796000, area_km2: 1964, geoCentroid: [89.1762, 23.5449] },
  { name: 'Khulna', nameBn: 'খুলনা', division: 'Khulna', population: 2318527, area_km2: 4394, geoCentroid: [89.5644, 22.8456] },
  { name: 'Kushtia', nameBn: 'কুষ্টিয়া', division: 'Khulna', population: 1951000, area_km2: 1608, geoCentroid: [89.1235, 23.9016] },
  { name: 'Magura', nameBn: 'মাগুরা', division: 'Khulna', population: 916000, area_km2: 1048, geoCentroid: [89.4197, 23.4877] },
  { name: 'Meherpur', nameBn: 'মেহেরপুর', division: 'Khulna', population: 656000, area_km2: 716, geoCentroid: [88.6318, 23.7623] },
  { name: 'Narail', nameBn: 'নড়াইল', division: 'Khulna', population: 722000, area_km2: 990, geoCentroid: [89.5124, 23.1724] },
  { name: 'Satkhira', nameBn: 'সাতক্ষীরা', division: 'Khulna', population: 1986000, area_km2: 3858, geoCentroid: [89.0721, 22.7185] },

  // Barisal Division
  { name: 'Barguna', nameBn: 'বরগুনা', division: 'Barisal', population: 893000, area_km2: 1831, geoCentroid: [90.1100, 22.0951] },
  { name: 'Barisal', nameBn: 'বরিশাল', division: 'Barisal', population: 1721000, area_km2: 2784, geoCentroid: [90.3654, 22.7010] },
  { name: 'Bhola', nameBn: 'ভোলা', division: 'Barisal', population: 1775975, area_km2: 3403, geoCentroid: [90.6490, 22.3608] },
  { name: 'Jhalokati', nameBn: 'ঝালকাঠি', division: 'Barisal', population: 682000, area_km2: 709, geoCentroid: [90.1953, 22.6442] },
  { name: 'Patuakhali', nameBn: 'পটুয়াখালী', division: 'Barisal', population: 1535000, area_km2: 3221, geoCentroid: [90.3296, 22.3596] },
  { name: 'Pirojpur', nameBn: 'পিরোজপুর', division: 'Barisal', population: 1113000, area_km2: 1277, geoCentroid: [89.9760, 22.5793] },

  // Sylhet Division
  { name: 'Habiganj', nameBn: 'হবিগঞ্জ', division: 'Sylhet', population: 2089001, area_km2: 2636, geoCentroid: [91.4158, 24.3745] },
  { name: 'Moulvibazar', nameBn: 'মৌলভীবাজার', division: 'Sylhet', population: 1919000, area_km2: 2799, geoCentroid: [91.7772, 24.4829] },
  { name: 'Sunamganj', nameBn: 'সুনামগঞ্জ', division: 'Sylhet', population: 2468000, area_km2: 3669, geoCentroid: [91.3993, 25.0651] },
  { name: 'Sylhet', nameBn: 'সিলেট', division: 'Sylhet', population: 3434000, area_km2: 3490, geoCentroid: [91.8687, 24.8949] },

  // Rangpur Division
  { name: 'Dinajpur', nameBn: 'দিনাজপুর', division: 'Rangpur', population: 3002000, area_km2: 3437, geoCentroid: [88.6355, 25.6279] },
  { name: 'Gaibandha', nameBn: 'গাইবান্ধা', division: 'Rangpur', population: 2352000, area_km2: 2179, geoCentroid: [89.5458, 25.3290] },
  { name: 'Kurigram', nameBn: 'কুড়িগ্রাম', division: 'Rangpur', population: 2066000, area_km2: 2296, geoCentroid: [89.6360, 25.8054] },
  { name: 'Lalmonirhat', nameBn: 'লালমনিরহাট', division: 'Rangpur', population: 1271756, area_km2: 1243, geoCentroid: [89.4514, 25.9923] },
  { name: 'Nilphamari', nameBn: 'নীলফামারী', division: 'Rangpur', population: 1825000, area_km2: 1542, geoCentroid: [88.8563, 25.9314] },
  { name: 'Panchagarh', nameBn: 'পঞ্চগড়', division: 'Rangpur', population: 998000, area_km2: 1404, geoCentroid: [88.5448, 26.3411] },
  { name: 'Rangpur', nameBn: 'রংপুর', division: 'Rangpur', population: 2855000, area_km2: 2308, geoCentroid: [89.2452, 25.7439] },
  { name: 'Thakurgaon', nameBn: 'ঠাকুরগাঁও', division: 'Rangpur', population: 1367000, area_km2: 1809, geoCentroid: [88.4616, 26.0336] },

  // Mymensingh Division
  { name: 'Jamalpur', nameBn: 'জামালপুর', division: 'Mymensingh', population: 2400000, area_km2: 2031, geoCentroid: [89.9371, 24.8996] },
  { name: 'Mymensingh', nameBn: 'ময়মনসিংহ', division: 'Mymensingh', population: 5083000, area_km2: 4364, geoCentroid: [90.4042, 24.7471] },
  { name: 'Netrokona', nameBn: 'নেত্রকোণা', division: 'Mymensingh', population: 2295000, area_km2: 2810, geoCentroid: [90.7278, 24.8700] },
  { name: 'Sherpur', nameBn: 'শেরপুর', division: 'Mymensingh', population: 1358000, area_km2: 1363, geoCentroid: [90.0147, 25.0207] }
];

module.exports = DISTRICTS;
