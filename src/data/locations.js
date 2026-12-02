export const COUNTRIES = [
  {
    code: 'IN',
    name: 'India',
    states: [
      {
        name: 'Tamil Nadu',
        districts: ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem', 'Erode']
      },
      {
        name: 'Karnataka',
        districts: ['Bengaluru Urban', 'Mysuru', 'Mangaluru', 'Hubballi-Dharwad']
      },
      {
        name: 'Maharashtra',
        districts: ['Mumbai Suburban', 'Pune', 'Nagpur', 'Thane', 'Nashik']
      },
      {
        name: 'Telangana',
        districts: ['Hyderabad', 'Rangareddy', 'Warangal', 'Medchal-Malkajgiri']
      },
      {
        name: 'Delhi',
        districts: ['South Delhi', 'Central Delhi', 'New Delhi', 'West Delhi']
      },
      {
        name: 'Kerala',
        districts: ['Ernakulam', 'Thiruvananthapuram', 'Kozhikode', 'Thrissur']
      }
    ]
  },
  {
    code: 'US',
    name: 'United States',
    states: [
      {
        name: 'California',
        districts: ['Los Angeles County', 'San Diego County', 'Santa Clara County', 'Orange County']
      },
      {
        name: 'Texas',
        districts: ['Travis County', 'Dallas County', 'Harris County', 'Bexar County']
      },
      {
        name: 'New York',
        districts: ['New York County', 'Kings County', 'Queens County', 'Nassau County']
      },
      {
        name: 'Florida',
        districts: ['Miami-Dade County', 'Orange County', 'Hillsborough County']
      }
    ]
  },
  {
    code: 'GB',
    name: 'United Kingdom',
    states: [
      {
        name: 'Greater London',
        districts: ['Westminster', 'Camden', 'Hackney', 'Kensington and Chelsea']
      },
      {
        name: 'Greater Manchester',
        districts: ['Manchester', 'Salford', 'Trafford']
      },
      {
        name: 'West Midlands',
        districts: ['Birmingham', 'Coventry', 'Solihull']
      }
    ]
  },
  {
    code: 'AE',
    name: 'United Arab Emirates',
    states: [
      {
        name: 'Dubai',
        districts: ['Downtown Dubai', 'Business Bay', 'Deira', 'Jumeirah']
      },
      {
        name: 'Abu Dhabi',
        districts: ['Al Maryah Island', 'Khalifa City', 'Al Ain']
      }
    ]
  },
  {
    code: 'CA',
    name: 'Canada',
    states: [
      {
        name: 'Ontario',
        districts: ['Toronto', 'Peel', 'York', 'Ottawa']
      },
      {
        name: 'British Columbia',
        districts: ['Metro Vancouver', 'Capital Regional District']
      }
    ]
  },
  {
    code: 'AU',
    name: 'Australia',
    states: [
      {
        name: 'New South Wales',
        districts: ['City of Sydney', 'Parramatta', 'North Sydney']
      },
      {
        name: 'Victoria',
        districts: ['Melbourne', 'Yarra', 'Port Phillip']
      }
    ]
  },
  {
    code: 'SG',
    name: 'Singapore',
    states: [
      {
        name: 'Central Region',
        districts: ['Orchard', 'Tanjong Pagar', 'Bugis', 'Novena']
      },
      {
        name: 'East Region',
        districts: ['Tampines', 'Bedok', 'Pasir Ris']
      }
    ]
  }
];


// ---------------------------------------------------------------------------
// Business categories — based on Google Places API (New) supported place types.
// `id` is sent as includedType, `queryTerm` is used in the text query.
// ---------------------------------------------------------------------------
const cat = (id, label, queryTerm = label.toLowerCase()) => ({ id, label, queryTerm });

export const CATEGORY_GROUPS = [
  {
    label: 'Health & Medical',
    items: [
      cat('dentist', 'Dental Clinics', 'dental clinic'),
      cat('doctor', 'Doctors & Clinics', 'doctor clinic'),
      cat('hospital', 'Hospitals'),
      cat('medical_lab', 'Medical Labs & Diagnostics', 'diagnostic lab'),
      cat('pharmacy', 'Pharmacies & Medical Stores', 'pharmacy'),
      cat('physiotherapist', 'Physiotherapy Clinics', 'physiotherapy clinic'),
      cat('chiropractor', 'Chiropractors'),
      cat('dental_clinic', 'Dental Hospitals', 'dental hospital'),
      cat('skin_care_clinic', 'Skin & Dermatology Clinics', 'skin care clinic'),
      cat('veterinary_care', 'Veterinary Clinics', 'veterinary clinic'),
      cat('wellness_center', 'Wellness Centers', 'wellness center'),
      cat('yoga_studio', 'Yoga Studios', 'yoga studio'),
      cat('massage', 'Massage Centers', 'massage center'),
      cat('sauna', 'Saunas')
    ]
  },
  {
    label: 'Beauty & Personal Care',
    items: [
      cat('beauty_salon', 'Beauty Salons & Parlours', 'beauty salon'),
      cat('hair_salon', 'Hair Salons', 'hair salon'),
      cat('barber_shop', 'Barber Shops', 'barber shop'),
      cat('nail_salon', 'Nail Salons', 'nail salon'),
      cat('spa', 'Spas', 'spa'),
      cat('tanning_studio', 'Tanning Studios', 'tanning studio'),
      cat('makeup_artist', 'Makeup Artists', 'makeup artist'),
      cat('hair_care', 'Hair Care', 'hair care')
    ]
  },
  {
    label: 'Food & Drink',
    items: [
      cat('restaurant', 'Restaurants'),
      cat('cafe', 'Cafes'),
      cat('coffee_shop', 'Coffee Shops', 'coffee shop'),
      cat('bakery', 'Bakeries'),
      cat('bar', 'Bars & Pubs', 'bar'),
      cat('fast_food_restaurant', 'Fast Food Restaurants', 'fast food restaurant'),
      cat('pizza_restaurant', 'Pizza Restaurants', 'pizza restaurant'),
      cat('indian_restaurant', 'Indian Restaurants', 'indian restaurant'),
      cat('chinese_restaurant', 'Chinese Restaurants', 'chinese restaurant'),
      cat('vegetarian_restaurant', 'Vegetarian Restaurants', 'vegetarian restaurant'),
      cat('ice_cream_shop', 'Ice Cream Shops', 'ice cream shop'),
      cat('juice_shop', 'Juice Shops', 'juice shop'),
      cat('dessert_shop', 'Dessert & Sweet Shops', 'sweet shop'),
      cat('meal_takeaway', 'Takeaway Restaurants', 'takeaway'),
      cat('meal_delivery', 'Food Delivery', 'food delivery'),
      cat('catering_service', 'Catering Services', 'catering service'),
      cat('food_court', 'Food Courts', 'food court')
    ]
  },
  {
    label: 'Shopping & Retail',
    items: [
      cat('clothing_store', 'Clothing & Boutiques', 'clothing store'),
      cat('shoe_store', 'Shoe Stores', 'shoe store'),
      cat('jewelry_store', 'Jewellery Stores', 'jewelry store'),
      cat('electronics_store', 'Electronics Stores', 'electronics store'),
      cat('cell_phone_store', 'Mobile Phone Shops', 'mobile phone shop'),
      cat('furniture_store', 'Furniture Stores', 'furniture store'),
      cat('home_goods_store', 'Home Goods Stores', 'home goods store'),
      cat('hardware_store', 'Hardware Stores', 'hardware store'),
      cat('home_improvement_store', 'Home Improvement Stores', 'home improvement store'),
      cat('grocery_store', 'Grocery Stores', 'grocery store'),
      cat('supermarket', 'Supermarkets'),
      cat('convenience_store', 'Convenience Stores', 'convenience store'),
      cat('book_store', 'Book Stores', 'book store'),
      cat('gift_shop', 'Gift Shops', 'gift shop'),
      cat('florist', 'Florists'),
      cat('pet_store', 'Pet Stores', 'pet store'),
      cat('sporting_goods_store', 'Sports Goods Stores', 'sporting goods store'),
      cat('bicycle_store', 'Bicycle Stores', 'bicycle store'),
      cat('liquor_store', 'Liquor Stores', 'liquor store'),
      cat('department_store', 'Department Stores', 'department store'),
      cat('discount_store', 'Discount Stores', 'discount store'),
      cat('shopping_mall', 'Shopping Malls', 'shopping mall'),
      cat('market', 'Markets'),
      cat('wholesaler', 'Wholesalers'),
      cat('auto_parts_store', 'Auto Parts Stores', 'auto parts store'),
      cat('store', 'Other Retail Stores', 'store')
    ]
  },
  {
    label: 'Automotive',
    items: [
      cat('car_repair', 'Car Repair & Service', 'car repair'),
      cat('car_dealer', 'Car Dealers', 'car dealer'),
      cat('car_wash', 'Car Wash & Detailing', 'car wash'),
      cat('car_rental', 'Car Rentals', 'car rental'),
      cat('gas_station', 'Petrol Bunks / Gas Stations', 'petrol bunk'),
      cat('electric_vehicle_charging_station', 'EV Charging Stations', 'ev charging station'),
      cat('parking', 'Parking'),
      cat('truck_dealer', 'Truck Dealers', 'truck dealer')
    ]
  },
  {
    label: 'Professional Services',
    items: [
      cat('lawyer', 'Law Firms & Lawyers', 'lawyer'),
      cat('accounting', 'Accountants & Tax Consultants', 'accounting firm'),
      cat('insurance_agency', 'Insurance Agencies', 'insurance agency'),
      cat('real_estate_agency', 'Real Estate Agencies', 'real estate agency'),
      cat('travel_agency', 'Travel Agencies', 'travel agency'),
      cat('consultant', 'Consultants', 'consultant'),
      cat('corporate_office', 'Corporate Offices', 'corporate office'),
      cat('employment_agency', 'Employment Agencies', 'employment agency'),
      cat('marketing_consultant', 'Marketing Agencies', 'marketing agency'),
      cat('courier_service', 'Courier Services', 'courier service'),
      cat('bank', 'Banks'),
      cat('atm', 'ATMs'),
      cat('finance', 'Finance Companies', 'finance company'),
      cat('telecommunications_service_provider', 'Telecom & Internet Providers', 'internet service provider')
    ]
  },
  {
    label: 'Home Services & Trades',
    items: [
      cat('plumber', 'Plumbers'),
      cat('electrician', 'Electricians'),
      cat('painter', 'Painters'),
      cat('roofing_contractor', 'Roofing Contractors', 'roofing contractor'),
      cat('general_contractor', 'Building Contractors', 'building contractor'),
      cat('locksmith', 'Locksmiths'),
      cat('moving_company', 'Packers & Movers', 'packers and movers'),
      cat('laundry', 'Laundry & Dry Cleaning', 'laundry'),
      cat('storage', 'Storage Facilities', 'storage facility'),
      cat('interior_designer', 'Interior Designers', 'interior designer'),
      cat('pest_control_service', 'Pest Control', 'pest control'),
      cat('cleaning_service', 'Cleaning Services', 'cleaning service'),
      cat('tailor', 'Tailors'),
      cat('photographer', 'Photographers'),
      cat('event_planner', 'Event Planners', 'event planner'),
      cat('wedding_venue', 'Wedding Halls & Venues', 'wedding hall'),
      cat('funeral_home', 'Funeral Services', 'funeral home')
    ]
  },
  {
    label: 'Education',
    items: [
      cat('school', 'Schools'),
      cat('primary_school', 'Primary Schools', 'primary school'),
      cat('secondary_school', 'Secondary Schools', 'secondary school'),
      cat('preschool', 'Preschools & Play Schools', 'play school'),
      cat('university', 'Colleges & Universities', 'college'),
      cat('library', 'Libraries'),
      cat('tutoring_service', 'Tuition Centers', 'tuition center'),
      cat('driving_school', 'Driving Schools', 'driving school'),
      cat('dance_school', 'Dance Schools', 'dance school'),
      cat('music_school', 'Music Schools', 'music school'),
      cat('language_school', 'Language Schools', 'language school'),
      cat('child_care_agency', 'Day Care Centers', 'day care')
    ]
  },
  {
    label: 'Fitness & Sports',
    items: [
      cat('gym', 'Gyms & Fitness Centers', 'gym'),
      cat('fitness_center', 'Fitness Studios', 'fitness studio'),
      cat('sports_club', 'Sports Clubs', 'sports club'),
      cat('sports_complex', 'Sports Complexes', 'sports complex'),
      cat('swimming_pool', 'Swimming Pools', 'swimming pool'),
      cat('golf_course', 'Golf Courses', 'golf course'),
      cat('stadium', 'Stadiums'),
      cat('playground', 'Playgrounds')
    ]
  },
  {
    label: 'Travel & Lodging',
    items: [
      cat('hotel', 'Hotels'),
      cat('resort_hotel', 'Resorts', 'resort'),
      cat('lodging', 'Lodges', 'lodge'),
      cat('guest_house', 'Guest Houses', 'guest house'),
      cat('hostel', 'Hostels'),
      cat('bed_and_breakfast', 'Homestays & B&Bs', 'homestay'),
      cat('motel', 'Motels'),
      cat('campground', 'Campgrounds'),
      cat('tourist_attraction', 'Tourist Attractions', 'tourist attraction')
    ]
  },
  {
    label: 'Entertainment & Recreation',
    items: [
      cat('movie_theater', 'Cinemas', 'movie theater'),
      cat('night_club', 'Night Clubs', 'night club'),
      cat('amusement_park', 'Amusement Parks', 'amusement park'),
      cat('bowling_alley', 'Bowling Alleys', 'bowling alley'),
      cat('event_venue', 'Event Venues', 'event venue'),
      cat('banquet_hall', 'Banquet Halls', 'banquet hall'),
      cat('art_gallery', 'Art Galleries', 'art gallery'),
      cat('museum', 'Museums'),
      cat('zoo', 'Zoos'),
      cat('park', 'Parks')
    ]
  },
  {
    label: 'Religious & Community',
    items: [
      cat('hindu_temple', 'Temples', 'temple'),
      cat('church', 'Churches'),
      cat('mosque', 'Mosques'),
      cat('community_center', 'Community Centers', 'community center')
    ]
  },
  {
    label: 'Industrial & Agriculture',
    items: [
      cat('manufacturer', 'Manufacturers'),
      cat('farm', 'Farms'),
      cat('warehouse_store', 'Warehouses', 'warehouse'),
      cat('printing_service', 'Printing Services', 'printing press')
    ]
  }
];

export const BUSINESS_CATEGORIES = [
  ...CATEGORY_GROUPS.flatMap((g) => g.items),
  { id: 'custom', label: 'Custom Category...', queryTerm: '' }
];

export const LEAD_STATUSES = ['New', 'Contacted', 'Interested', 'Follow-up', 'Converted'];

// ---------------------------------------------------------------------------
// Districts of India (all states & union territories)
// ---------------------------------------------------------------------------
const INDIA_DISTRICTS = {
  'Andaman and Nicobar Islands': 'Nicobar, North and Middle Andaman, South Andaman',
  'Andhra Pradesh': 'Alluri Sitharama Raju, Anakapalli, Anantapur, Annamayya, Bapatla, Chittoor, East Godavari, Eluru, Guntur, Kakinada, Konaseema, Krishna, Kurnool, Nandyal, NTR, Palnadu, Parvathipuram Manyam, Prakasam, Sri Potti Sriramulu Nellore, Sri Sathya Sai, Srikakulam, Tirupati, Visakhapatnam, Vizianagaram, West Godavari, YSR Kadapa',
  'Arunachal Pradesh': 'Anjaw, Changlang, Dibang Valley, East Kameng, East Siang, Itanagar Capital Complex, Kamle, Kra Daadi, Kurung Kumey, Leparada, Lohit, Longding, Lower Dibang Valley, Lower Siang, Lower Subansiri, Namsai, Pakke-Kessang, Papum Pare, Shi Yomi, Siang, Tawang, Tirap, Upper Siang, Upper Subansiri, West Kameng, West Siang',
  Assam: 'Bajali, Baksa, Barpeta, Biswanath, Bongaigaon, Cachar, Charaideo, Chirang, Darrang, Dhemaji, Dhubri, Dibrugarh, Dima Hasao, Goalpara, Golaghat, Hailakandi, Hojai, Jorhat, Kamrup, Kamrup Metropolitan, Karbi Anglong, Karimganj, Kokrajhar, Lakhimpur, Majuli, Morigaon, Nagaon, Nalbari, Sivasagar, Sonitpur, South Salmara-Mankachar, Tamulpur, Tinsukia, Udalguri, West Karbi Anglong',
  Bihar: 'Araria, Arwal, Aurangabad, Banka, Begusarai, Bhagalpur, Bhojpur, Buxar, Darbhanga, East Champaran, Gaya, Gopalganj, Jamui, Jehanabad, Kaimur, Katihar, Khagaria, Kishanganj, Lakhisarai, Madhepura, Madhubani, Munger, Muzaffarpur, Nalanda, Nawada, Patna, Purnia, Rohtas, Saharsa, Samastipur, Saran, Sheikhpura, Sheohar, Sitamarhi, Siwan, Supaul, Vaishali, West Champaran',
  Chandigarh: 'Chandigarh',
  Chhattisgarh: 'Balod, Baloda Bazar, Balrampur, Bastar, Bemetara, Bijapur, Bilaspur, Dantewada, Dhamtari, Durg, Gariaband, Gaurela-Pendra-Marwahi, Janjgir-Champa, Jashpur, Kabirdham, Kanker, Khairagarh-Chhuikhadan-Gandai, Kondagaon, Korba, Koriya, Mahasamund, Manendragarh-Chirmiri-Bharatpur, Mohla-Manpur-Ambagarh Chowki, Mungeli, Narayanpur, Raigarh, Raipur, Rajnandgaon, Sakti, Sarangarh-Bilaigarh, Sukma, Surajpur, Surguja',
  'Dadra and Nagar Haveli and Daman and Diu': 'Dadra and Nagar Haveli, Daman, Diu',
  Delhi: 'Central Delhi, East Delhi, New Delhi, North Delhi, North East Delhi, North West Delhi, Shahdara, South Delhi, South East Delhi, South West Delhi, West Delhi',
  Goa: 'North Goa, South Goa',
  Gujarat: 'Ahmedabad, Amreli, Anand, Aravalli, Banaskantha, Bharuch, Bhavnagar, Botad, Chhota Udaipur, Dahod, Dang, Devbhumi Dwarka, Gandhinagar, Gir Somnath, Jamnagar, Junagadh, Kheda, Kutch, Mahisagar, Mehsana, Morbi, Narmada, Navsari, Panchmahal, Patan, Porbandar, Rajkot, Sabarkantha, Surat, Surendranagar, Tapi, Vadodara, Valsad',
  Haryana: 'Ambala, Bhiwani, Charkhi Dadri, Faridabad, Fatehabad, Gurugram, Hisar, Jhajjar, Jind, Kaithal, Karnal, Kurukshetra, Mahendragarh, Nuh, Palwal, Panchkula, Panipat, Rewari, Rohtak, Sirsa, Sonipat, Yamunanagar',
  'Himachal Pradesh': 'Bilaspur, Chamba, Hamirpur, Kangra, Kinnaur, Kullu, Lahaul and Spiti, Mandi, Shimla, Sirmaur, Solan, Una',
  'Jammu and Kashmir': 'Anantnag, Bandipora, Baramulla, Budgam, Doda, Ganderbal, Jammu, Kathua, Kishtwar, Kulgam, Kupwara, Poonch, Pulwama, Rajouri, Ramban, Reasi, Samba, Shopian, Srinagar, Udhampur',
  Jharkhand: 'Bokaro, Chatra, Deoghar, Dhanbad, Dumka, East Singhbhum, Garhwa, Giridih, Godda, Gumla, Hazaribagh, Jamtara, Khunti, Koderma, Latehar, Lohardaga, Pakur, Palamu, Ramgarh, Ranchi, Sahebganj, Seraikela Kharsawan, Simdega, West Singhbhum',
  Karnataka: 'Bagalkot, Ballari, Belagavi, Bengaluru Rural, Bengaluru Urban, Bidar, Chamarajanagar, Chikkaballapur, Chikkamagaluru, Chitradurga, Dakshina Kannada, Davanagere, Dharwad, Gadag, Hassan, Haveri, Kalaburagi, Kodagu, Kolar, Koppal, Mandya, Mysuru, Raichur, Ramanagara, Shivamogga, Tumakuru, Udupi, Uttara Kannada, Vijayanagara, Vijayapura, Yadgir',
  Kerala: 'Alappuzha, Ernakulam, Idukki, Kannur, Kasaragod, Kollam, Kottayam, Kozhikode, Malappuram, Palakkad, Pathanamthitta, Thiruvananthapuram, Thrissur, Wayanad',
  Ladakh: 'Kargil, Leh',
  Lakshadweep: 'Lakshadweep',
  'Madhya Pradesh': 'Agar Malwa, Alirajpur, Anuppur, Ashoknagar, Balaghat, Barwani, Betul, Bhind, Bhopal, Burhanpur, Chhatarpur, Chhindwara, Damoh, Datia, Dewas, Dhar, Dindori, Guna, Gwalior, Harda, Indore, Jabalpur, Jhabua, Katni, Khandwa, Khargone, Maihar, Mandla, Mandsaur, Mauganj, Morena, Narmadapuram, Narsinghpur, Neemuch, Niwari, Pandhurna, Panna, Raisen, Rajgarh, Ratlam, Rewa, Sagar, Satna, Sehore, Seoni, Shahdol, Shajapur, Sheopur, Shivpuri, Sidhi, Singrauli, Tikamgarh, Ujjain, Umaria, Vidisha',
  Maharashtra: 'Ahmednagar, Akola, Amravati, Beed, Bhandara, Buldhana, Chandrapur, Chhatrapati Sambhajinagar, Dharashiv, Dhule, Gadchiroli, Gondia, Hingoli, Jalgaon, Jalna, Kolhapur, Latur, Mumbai City, Mumbai Suburban, Nagpur, Nanded, Nandurbar, Nashik, Palghar, Parbhani, Pune, Raigad, Ratnagiri, Sangli, Satara, Sindhudurg, Solapur, Thane, Wardha, Washim, Yavatmal',
  Manipur: 'Bishnupur, Chandel, Churachandpur, Imphal East, Imphal West, Jiribam, Kakching, Kamjong, Kangpokpi, Noney, Pherzawl, Senapati, Tamenglong, Tengnoupal, Thoubal, Ukhrul',
  Meghalaya: 'East Garo Hills, East Jaintia Hills, East Khasi Hills, Eastern West Khasi Hills, North Garo Hills, Ri Bhoi, South Garo Hills, South West Garo Hills, South West Khasi Hills, West Garo Hills, West Jaintia Hills, West Khasi Hills',
  Mizoram: 'Aizawl, Champhai, Hnahthial, Khawzawl, Kolasib, Lawngtlai, Lunglei, Mamit, Saiha, Saitual, Serchhip',
  Nagaland: 'Chumoukedima, Dimapur, Kiphire, Kohima, Longleng, Mokokchung, Mon, Niuland, Noklak, Peren, Phek, Shamator, Tseminyu, Tuensang, Wokha, Zunheboto',
  Odisha: 'Angul, Balangir, Balasore, Bargarh, Bhadrak, Boudh, Cuttack, Deogarh, Dhenkanal, Gajapati, Ganjam, Jagatsinghpur, Jajpur, Jharsuguda, Kalahandi, Kandhamal, Kendrapara, Kendujhar, Khordha, Koraput, Malkangiri, Mayurbhanj, Nabarangpur, Nayagarh, Nuapada, Puri, Rayagada, Sambalpur, Subarnapur, Sundargarh',
  Puducherry: 'Karaikal, Mahe, Puducherry, Yanam',
  Punjab: 'Amritsar, Barnala, Bathinda, Faridkot, Fatehgarh Sahib, Fazilka, Ferozepur, Gurdaspur, Hoshiarpur, Jalandhar, Kapurthala, Ludhiana, Malerkotla, Mansa, Moga, Pathankot, Patiala, Rupnagar, Sahibzada Ajit Singh Nagar, Sangrur, Shaheed Bhagat Singh Nagar, Sri Muktsar Sahib, Tarn Taran',
  Rajasthan: 'Ajmer, Alwar, Banswara, Baran, Barmer, Bharatpur, Bhilwara, Bikaner, Bundi, Chittorgarh, Churu, Dausa, Dholpur, Dungarpur, Hanumangarh, Jaipur, Jaisalmer, Jalore, Jhalawar, Jhunjhunu, Jodhpur, Karauli, Kota, Nagaur, Pali, Pratapgarh, Rajsamand, Sawai Madhopur, Sikar, Sirohi, Sri Ganganagar, Tonk, Udaipur',
  Sikkim: 'Gangtok, Gyalshing, Mangan, Namchi, Pakyong, Soreng',
  'Tamil Nadu': 'Ariyalur, Chengalpattu, Chennai, Coimbatore, Cuddalore, Dharmapuri, Dindigul, Erode, Kallakurichi, Kancheepuram, Kanniyakumari, Karur, Krishnagiri, Madurai, Mayiladuthurai, Nagapattinam, Namakkal, Nilgiris, Perambalur, Pudukkottai, Ramanathapuram, Ranipet, Salem, Sivaganga, Tenkasi, Thanjavur, Theni, Thoothukudi, Tiruchirappalli, Tirunelveli, Tirupathur, Tiruppur, Tiruvallur, Tiruvannamalai, Tiruvarur, Vellore, Viluppuram, Virudhunagar',
  Telangana: 'Adilabad, Bhadradri Kothagudem, Hanumakonda, Hyderabad, Jagtial, Jangaon, Jayashankar Bhupalpally, Jogulamba Gadwal, Kamareddy, Karimnagar, Khammam, Kumuram Bheem Asifabad, Mahabubabad, Mahabubnagar, Mancherial, Medak, Medchal-Malkajgiri, Mulugu, Nagarkurnool, Nalgonda, Narayanpet, Nirmal, Nizamabad, Peddapalli, Rajanna Sircilla, Rangareddy, Sangareddy, Siddipet, Suryapet, Vikarabad, Wanaparthy, Warangal, Yadadri Bhuvanagiri',
  Tripura: 'Dhalai, Gomati, Khowai, North Tripura, Sepahijala, South Tripura, Unakoti, West Tripura',
  'Uttar Pradesh': 'Agra, Aligarh, Ambedkar Nagar, Amethi, Amroha, Auraiya, Ayodhya, Azamgarh, Baghpat, Bahraich, Ballia, Balrampur, Banda, Barabanki, Bareilly, Basti, Bhadohi, Bijnor, Budaun, Bulandshahr, Chandauli, Chitrakoot, Deoria, Etah, Etawah, Farrukhabad, Fatehpur, Firozabad, Gautam Buddha Nagar, Ghaziabad, Ghazipur, Gonda, Gorakhpur, Hamirpur, Hapur, Hardoi, Hathras, Jalaun, Jaunpur, Jhansi, Kannauj, Kanpur Dehat, Kanpur Nagar, Kasganj, Kaushambi, Kheri, Kushinagar, Lalitpur, Lucknow, Maharajganj, Mahoba, Mainpuri, Mathura, Mau, Meerut, Mirzapur, Moradabad, Muzaffarnagar, Pilibhit, Pratapgarh, Prayagraj, Raebareli, Rampur, Saharanpur, Sambhal, Sant Kabir Nagar, Shahjahanpur, Shamli, Shravasti, Siddharthnagar, Sitapur, Sonbhadra, Sultanpur, Unnao, Varanasi',
  Uttarakhand: 'Almora, Bageshwar, Chamoli, Champawat, Dehradun, Haridwar, Nainital, Pauri Garhwal, Pithoragarh, Rudraprayag, Tehri Garhwal, Udham Singh Nagar, Uttarkashi',
  'West Bengal': 'Alipurduar, Bankura, Birbhum, Cooch Behar, Dakshin Dinajpur, Darjeeling, Hooghly, Howrah, Jalpaiguri, Jhargram, Kalimpong, Kolkata, Malda, Murshidabad, Nadia, North 24 Parganas, Paschim Bardhaman, Paschim Medinipur, Purba Bardhaman, Purba Medinipur, Purulia, South 24 Parganas, Uttar Dinajpur'
};

// Returns district suggestions for a country/state. Full coverage for India;
// curated suggestions for other countries (users can still type any district).
export function getDistricts(countryName, stateName) {
  if (!stateName) return [];
  if (countryName === 'India' && INDIA_DISTRICTS[stateName]) {
    return INDIA_DISTRICTS[stateName].split(', ');
  }
  const country = COUNTRIES.find((c) => c.name === countryName);
  return country?.states?.find((s) => s.name === stateName)?.districts || [];
}
