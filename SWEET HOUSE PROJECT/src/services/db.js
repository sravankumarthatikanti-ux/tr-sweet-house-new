import { isFirebaseEnabled, db } from './firebase';
import { 
  collection, doc, getDoc, getDocs, setDoc, addDoc, 
  updateDoc, deleteDoc, query, where, writeBatch 
} from 'firebase/firestore';

// ==========================================
// INITIAL 12 SWEETS CATALOG SEED DATA
// ==========================================
export const INITIAL_SWEETS = [
  {
    id: "sweet-motichoor-laddu",
    name: "Motichoor Laddu",
    category: "Laddu",
    description: "Traditional melt-in-the-mouth laddus made from fine gram flour pearls, fried in pure ghee and soaked in saffron sugar syrup.",
    ingredients: ["Gram Flour (Besan)", "Pure Ghee", "Sugar", "Saffron", "Cardamom", "Pistachios"],
    image: "https://agrasweetsbanjara.com/cdn/shop/files/Motichur-Laddu-agrasweets-banjara_medium.jpg?v=1731671743",
    variants: [
      { weight: "250g", price: 180, stock: 50 },
      { weight: "500g", price: 340, stock: 40 },
      { weight: "1kg", price: 650, stock: 25 },
      { weight: "2kg", price: 1250, stock: 10 }
    ],
    featured: true,
    bestSeller: true,
    festivalSpecial: false,
    rating: 4.9,
    reviewCount: 24
  },
  {
    id: "sweet-besan-laddu",
    name: "Besan Laddu",
    category: "Laddu",
    description: "Aromatic, slow-roasted gram flour balls sweetened with sugar and flavored with green cardamom and crunchy cashews.",
    ingredients: ["Gram Flour (Besan)", "Pure Ghee", "Sugar", "Cardamom", "Cashews", "Almonds"],
    image: "https://sangamsweets.in/cdn/shop/files/BesanLadduNew.webp?v=1745229887",
    variants: [
      { weight: "250g", price: 160, stock: 45 },
      { weight: "500g", price: 300, stock: 35 },
      { weight: "1kg", price: 580, stock: 20 },
      { weight: "2kg", price: 1100, stock: 8 }
    ],
    featured: false,
    bestSeller: true,
    festivalSpecial: false,
    rating: 4.7,
    reviewCount: 18
  },
  {
    id: "sweet-kaju-katli",
    name: "Kaju Katli",
    category: "Kaju Sweets",
    description: "Iconic diamond-shaped premium cashew fudge made with ground cashews and sugar, finished with edible silver leaf.",
    ingredients: ["Premium Cashews", "Sugar", "Water", "Edible Silver Leaf (Vark)"],
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSpEWvBkFuinWd7LKP2_P0l2Y5xrDcqltWdokODT7Ky3CQl1SbzV9V0hwM&s=10",
    variants: [
      { weight: "250g", price: 275, stock: 60 },
      { weight: "500g", price: 520, stock: 50 },
      { weight: "1kg", price: 1000, stock: 30 },
      { weight: "2kg", price: 1950, stock: 15 }
    ],
    featured: true,
    bestSeller: true,
    festivalSpecial: false,
    rating: 4.9,
    reviewCount: 42
  },
  {
    id: "sweet-jalebi",
    name: "Jalebi",
    category: "Festival Specials",
    description: "Crispy, spiral-shaped traditional Indian sweet made from fermented batter, deep-fried in ghee and soaked in saffron-infused syrup.",
    ingredients: ["All-Purpose Flour (Maida)", "Yogurt", "Pure Ghee", "Sugar", "Saffron", "Rose Water"],
    image: "https://static.toiimg.com/thumb/53099699.cms?imgsize=182393&width=800&height=800",
    variants: [
      { weight: "250g", price: 120, stock: 40 },
      { weight: "500g", price: 220, stock: 30 },
      { weight: "1kg", price: 400, stock: 15 },
      { weight: "2kg", price: 750, stock: 5 }
    ],
    featured: true,
    bestSeller: false,
    festivalSpecial: true,
    rating: 4.8,
    reviewCount: 31
  },
  {
    id: "sweet-rasgulla",
    name: "Rasgulla",
    category: "Bengali Sweets",
    description: "Spongy, lightweight, and juicy cottage cheese (chhena) dumplings cooked and soaked in a light, delicate sugar syrup.",
    ingredients: ["Cottage Cheese (Chhena)", "Sugar", "Water", "Cardamom"],
    image: "https://image.makewebeasy.net/makeweb/m_1200x600/vq7Oemz1i/DefaultData/Rasgulla.jpg?v=202405291424",
    variants: [
      { weight: "250g", price: 140, stock: 45 },
      { weight: "500g", price: 260, stock: 35 },
      { weight: "1kg", price: 500, stock: 20 },
      { weight: "2kg", price: 950, stock: 8 }
    ],
    featured: false,
    bestSeller: false,
    festivalSpecial: false,
    rating: 4.6,
    reviewCount: 15
  },
  {
    id: "sweet-rasmalai",
    name: "Rasmalai",
    category: "Bengali Sweets",
    description: "Soft, spongy cottage cheese patties soaked in a rich, creamy, saffron-flavored sweetened milk, garnished with pistachios and almonds.",
    ingredients: ["Cottage Cheese (Chhena)", "Milk", "Sugar", "Saffron", "Cardamom", "Pistachios", "Almonds"],
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRSowOvOCuhANJzi47hM4UXvqZXhc0cGdxu4hh37M9IxjZdO-CrDQ8VDZQ&s=10",
    variants: [
      { weight: "250g", price: 200, stock: 35 },
      { weight: "500g", price: 380, stock: 25 },
      { weight: "1kg", price: 720, stock: 15 },
      { weight: "2kg", price: 1400, stock: 5 }
    ],
    featured: true,
    bestSeller: true,
    festivalSpecial: false,
    rating: 4.9,
    reviewCount: 29
  },
  {
    id: "sweet-doodh-peda",
    name: "Doodh Peda",
    category: "Milk Sweets",
    description: "Fudgy, rich sweet made by condensing milk solids with sugar, flavored with cardamom and decorated with saffron strands.",
    ingredients: ["Milk Solids (Khoya)", "Sugar", "Ghee", "Cardamom", "Saffron"],
    image: "https://shreevaishnavisweets.com/cdn/shop/files/Shree-Vaishnavi-Sweets-and-Snacks-doodh-peda.jpg?v=1732619794",
    variants: [
      { weight: "250g", price: 170, stock: 40 },
      { weight: "500g", price: 320, stock: 30 },
      { weight: "1kg", price: 600, stock: 20 },
      { weight: "2kg", price: 1150, stock: 10 }
    ],
    featured: false,
    bestSeller: false,
    festivalSpecial: false,
    rating: 4.7,
    reviewCount: 12
  },
  {
    id: "sweet-paala-kova",
    name: "Paala Kova",
    category: "Milk Sweets",
    description: "Traditional South Indian milk dessert prepared by slow-reducing pure whole milk and sugar until it reaches a thick, caramelized, fudgy consistency.",
    ingredients: ["Pure Whole Milk", "Sugar", "Pure Ghee"],
    image: "https://m.media-amazon.com/images/I/51HGWHg98BL._AC_UF894,1000_QL80_.jpg",
    variants: [
      { weight: "250g", price: 180, stock: 30 },
      { weight: "500g", price: 340, stock: 25 },
      { weight: "1kg", price: 650, stock: 15 },
      { weight: "2kg", price: 1250, stock: 5 }
    ],
    featured: false,
    bestSeller: false,
    festivalSpecial: false,
    rating: 4.8,
    reviewCount: 9
  },
  {
    id: "sweet-badam-halwa",
    name: "Badam Halwa",
    category: "Halwa",
    description: "Opulent and decadent pudding made with blanched, rich almond paste, slow-cooked in generous amounts of pure ghee and saffron milk.",
    ingredients: ["Almonds (Badam)", "Pure Ghee", "Sugar", "Milk", "Saffron", "Cardamom"],
    image: "https://www.indianhealthyrecipes.com/wp-content/uploads/2020/02/badam-halwa-recipe-500x500.jpg",
    variants: [
      { weight: "250g", price: 300, stock: 25 },
      { weight: "500g", price: 580, stock: 20 },
      { weight: "1kg", price: 1100, stock: 12 },
      { weight: "2kg", price: 2100, stock: 4 }
    ],
    featured: true,
    bestSeller: false,
    festivalSpecial: true,
    rating: 4.9,
    reviewCount: 22
  },
  {
    id: "sweet-gajar-ka-halwa",
    name: "Gajar Ka Halwa",
    category: "Halwa",
    description: "Beloved traditional winter dessert made of freshly grated red carrots, simmered in full-cream milk, ghee, and sugar, loaded with dry fruits.",
    ingredients: ["Grated Carrots", "Full-Cream Milk", "Sugar", "Pure Ghee", "Cashews", "Raisins", "Cardamom"],
    image: "https://www.cubesnjuliennes.com/wp-content/uploads/2019/11/Gajar-Ka-Halwa-2.jpg",
    variants: [
      { weight: "250g", price: 200, stock: 45 },
      { weight: "500g", price: 380, stock: 35 },
      { weight: "1kg", price: 720, stock: 20 },
      { weight: "2kg", price: 1400, stock: 8 }
    ],
    featured: false,
    bestSeller: false,
    festivalSpecial: true,
    rating: 4.8,
    reviewCount: 28
  },
  {
    id: "sweet-mysore-pak",
    name: "Mysore Pak",
    category: "Festival Specials",
    description: "Rich, aromatic, and porous golden sweet from Mysore, made of roasted gram flour, loaded with hot, sizzling pure ghee, and sugar.",
    ingredients: ["Gram Flour (Besan)", "Pure Ghee", "Sugar", "Water"],
    image: "https://m.media-amazon.com/images/I/71LRb1uOU7L.jpg",
    variants: [
      { weight: "250g", price: 190, stock: 40 },
      { weight: "500g", price: 360, stock: 30 },
      { weight: "1kg", price: 700, stock: 20 },
      { weight: "2kg", price: 1350, stock: 10 }
    ],
    featured: true,
    bestSeller: true,
    festivalSpecial: true,
    rating: 4.9,
    reviewCount: 35
  },
  {
    id: "sweet-boondi-laddu",
    name: "Boondi Laddu",
    category: "Laddu",
    description: "Traditional delicious sweet balls made from sweet boondi (fried gram flour droplets) joined together with cardamom-flavored sugar syrup.",
    ingredients: ["Gram Flour (Besan)", "Pure Ghee", "Sugar", "Cardamom", "Cashews", "Raisins"],
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT4R81_bhzmI82m723LCLLzYV5Vy1p_DhUfv5C2EpVFaKKQDOU_6qcwwMk&s=10",
    variants: [
      { weight: "250g", price: 150, stock: 60 },
      { weight: "500g", price: 280, stock: 50 },
      { weight: "1kg", price: 540, stock: 30 }
    ],
    featured: false,
    bestSeller: false,
    festivalSpecial: true,
    rating: 4.8,
    reviewCount: 18
  },
  {
    id: "sweet-rava-laddu",
    name: "Rava Laddu",
    category: "Laddu",
    description: "Fragrant and delicious sweet balls made from roasted semolina (rava), sugar, coconut, and ghee, flavored with cardamom.",
    ingredients: ["Semolina (Rava)", "Sugar", "Pure Ghee", "Grated Coconut", "Cashews", "Raisins", "Cardamom"],
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQY-9-x5wN9TOrmMouc4wfH8yVimVHQsKmGbZhEDXA7HDckCoUi7K-JT6Ea&s=10",
    variants: [
      { weight: "250g", price: 140, stock: 50 },
      { weight: "500g", price: 260, stock: 40 },
      { weight: "1kg", price: 500, stock: 25 }
    ],
    featured: false,
    bestSeller: false,
    festivalSpecial: true,
    rating: 4.7,
    reviewCount: 12
  },
  {
    id: "sweet-dry-fruit-laddu",
    name: "Dry Fruit Laddu",
    category: "Laddu",
    description: "Nutritious, sugar-free sweet balls prepared with premium dry fruits, dates, and nuts, offering a natural and healthy energy boost.",
    ingredients: ["Dates", "Almonds", "Cashews", "Pistachios", "Walnuts", "Raisins", "Pure Ghee"],
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQsnR0nU6GPerevFEKti-52WWvDPEtqLFd4df27t8iFSAg46sVdHoJjNME&s=10",
    variants: [
      { weight: "250g", price: 240, stock: 80 },
      { weight: "500g", price: 460, stock: 60 },
      { weight: "1kg", price: 880, stock: 40 }
    ],
    featured: true,
    bestSeller: true,
    festivalSpecial: false,
    rating: 4.9,
    reviewCount: 26
  },
  {
    id: "sweet-coconut-laddu",
    name: "Coconut Laddu",
    category: "Laddu",
    description: "Soft, juicy, and aromatic sweet balls made of fresh grated coconut, milk solids, and cardamom, dusted with desiccated coconut.",
    ingredients: ["Grated Coconut", "Condensed Milk", "Milk Solids (Khoya)", "Cardamom", "Ghee"],
    image: "https://cdn2.foodviva.com/static-content/food-images/desserts-sweets-recipes/coconut-ladoo/coconut-ladoo.jpg",
    variants: [
      { weight: "250g", price: 130, stock: 70 },
      { weight: "500g", price: 240, stock: 50 },
      { weight: "1kg", price: 450, stock: 30 }
    ],
    featured: false,
    bestSeller: false,
    festivalSpecial: true,
    rating: 4.8,
    reviewCount: 22
  },
  {
    id: "sweet-peanut-laddu",
    name: "Peanut Laddu",
    category: "Laddu",
    description: "Crunchy and sweet high-protein balls made with roasted peanuts and sweet jaggery syrup, a perfect traditional treat.",
    ingredients: ["Roasted Peanuts", "Jaggery", "Pure Ghee", "Cardamom"],
    image: "https://southindianstore.com/wp-content/uploads/2020/11/Peanut-laddu.jpg",
    variants: [
      { weight: "250g", price: 120, stock: 90 },
      { weight: "500g", price: 220, stock: 75 },
      { weight: "1kg", price: 400, stock: 45 }
    ],
    featured: false,
    bestSeller: true,
    festivalSpecial: false,
    rating: 4.6,
    reviewCount: 15
  },
  {
    id: "sweet-kaju-pista-roll",
    name: "Kaju Pista Roll",
    category: "Kaju Sweets",
    description: "Premium cylindrical rolls made from rich cashew paste wrapped around a fragrant, emerald pistachios filling, decorated with edible silver leaf.",
    ingredients: ["Cashews", "Pistachios", "Sugar", "Pure Ghee", "Cardamom", "Edible Silver Leaf"],
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRFLp9KkiuMqgvzo_sb1VocBAduQrAjMvYRxhkWoP8Gm0MA3rh2XPExaoI&s=10",
    variants: [
      { weight: "250g", price: 280, stock: 50 },
      { weight: "500g", price: 540, stock: 40 },
      { weight: "1kg", price: 1050, stock: 20 }
    ],
    featured: false,
    bestSeller: true,
    festivalSpecial: false,
    rating: 4.9,
    reviewCount: 32
  },
  {
    id: "sweet-kaju-anjeer-roll",
    name: "Kaju Anjeer Roll",
    category: "Kaju Sweets",
    description: "Delicious and rich sweet rolls made with a nutty premium cashew casing filled with soft, sweet dried fig (anjeer) paste and crunchy almonds.",
    ingredients: ["Cashews", "Premium Dried Figs (Anjeer)", "Sugar", "Almonds", "Pure Ghee"],
    image: "https://kandoisweets.com/cdn/shop/files/anjeerroll.jpg?v=1720246356",
    variants: [
      { weight: "250g", price: 290, stock: 45 },
      { weight: "500g", price: 560, stock: 35 },
      { weight: "1kg", price: 1100, stock: 15 }
    ],
    featured: true,
    bestSeller: false,
    festivalSpecial: true,
    rating: 4.8,
    reviewCount: 21
  },
  {
    id: "sweet-kaju-anjeer-sandwich",
    name: "Kaju Anjeer Sandwich",
    category: "Kaju Sweets",
    description: "Premium sandwich sweet featuring a rich dried fig (anjeer) and nut layer sandwiched between two layers of melt-in-the-mouth cashew fudge.",
    ingredients: ["Cashews", "Premium Dried Figs (Anjeer)", "Sugar", "Pistachios", "Almonds", "Pure Ghee"],
    image: "https://m.media-amazon.com/images/I/717XkQzM+WL._AC_UF894,1000_QL80_.jpg",
    variants: [
      { weight: "250g", price: 300, stock: 40 },
      { weight: "500g", price: 580, stock: 30 },
      { weight: "1kg", price: 1150, stock: 12 }
    ],
    featured: false,
    bestSeller: false,
    festivalSpecial: false,
    rating: 4.8,
    reviewCount: 17
  },
  {
    id: "sweet-kaju-dry-fruit-bite",
    name: "Kaju Dry Fruit Bite",
    category: "Kaju Sweets",
    description: "Delectable bite-sized square sweets made from ground cashews, loaded with a crunchy assortment of premium pistachios, almonds, and walnuts.",
    ingredients: ["Cashews", "Almonds", "Pistachios", "Walnuts", "Sugar", "Pure Ghee"],
    image: "https://thesweetblend.com/cdn/shop/products/make-your-own-bites-box-10-pieces-bites-10-pieces-choice-of-flavour-526493.jpg?v=1656923765&width=1445",
    variants: [
      { weight: "250g", price: 270, stock: 55 },
      { weight: "500g", price: 520, stock: 40 },
      { weight: "1kg", price: 1000, stock: 25 }
    ],
    featured: false,
    bestSeller: true,
    festivalSpecial: false,
    rating: 4.7,
    reviewCount: 19
  },
  {
    id: "sweet-kaju-paan",
    name: "Kaju Paan",
    category: "Kaju Sweets",
    description: "Elegant betel leaf (paan) shaped cashew sweets, stuffed with a refreshing filling of gulkand (rose petal preserve), fennel seeds, and nuts.",
    ingredients: ["Cashews", "Sugar", "Gulkand (Rose Preserve)", "Fennel Seeds (Saunf)", "Almonds", "Pistachios", "Edible Silver Leaf"],
    image: "https://www.mintsrecipes.com/wp-content/uploads/Kaju-pan-s1-1.jpg",
    variants: [
      { weight: "250g", price: 290, stock: 35 },
      { weight: "500g", price: 560, stock: 25 },
      { weight: "1kg", price: 1100, stock: 10 }
    ],
    featured: true,
    bestSeller: true,
    festivalSpecial: true,
    rating: 4.9,
    reviewCount: 28
  },
  {
    id: "sweet-kaju-apple",
    name: "Kaju Apple",
    category: "Kaju Sweets",
    description: "Beautiful and miniature apple-shaped sweets crafted from premium cashew fudge, colored naturally with saffron and beetroot, with a clove stem.",
    ingredients: ["Cashews", "Sugar", "Pure Ghee", "Saffron", "Natural Food Coloring (Beetroot)", "Cloves"],
    image: "https://www.shreemithai.com/cdn/shop/products/kaju-apple-791544.jpg?v=1707819881&width=1200",
    variants: [
      { weight: "250g", price: 280, stock: 40 },
      { weight: "500g", price: 540, stock: 30 },
      { weight: "1kg", price: 1050, stock: 15 }
    ],
    featured: false,
    bestSeller: false,
    festivalSpecial: true,
    rating: 4.8,
    reviewCount: 14
  },
  {
    id: "sweet-kalakand",
    name: "Kalakand",
    category: "Milk Sweets",
    description: "Granular, soft, and moist milk cake sweetened with sugar and flavored with green cardamom, offering a delicious, melting texture.",
    ingredients: ["Milk", "Sugar", "Cardamom", "Pistachios"],
    image: "https://cdn.uengage.io/uploads/28289/image-EDUDYR-1737898409.jpg",
    variants: [
      { weight: "250g", price: 160, stock: 50 },
      { weight: "500g", price: 300, stock: 40 },
      { weight: "1kg", price: 580, stock: 20 }
    ],
    featured: false,
    bestSeller: true,
    festivalSpecial: true,
    rating: 4.8,
    reviewCount: 24
  },
  {
    id: "sweet-milk-cake",
    name: "Milk Cake",
    category: "Milk Sweets",
    description: "Traditional caramelized grain-textured milk fudge prepared by slow-reducing milk and sugar, roasted to a deep brown core.",
    ingredients: ["Milk", "Sugar", "Pure Ghee", "Cardamom"],
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRbyuKVzUeeq6VI8vRDKmmGa3nbcaYR0HcuuFH0xsxBe5qwvnMiRFL90tg&s=10",
    variants: [
      { weight: "250g", price: 170, stock: 45 },
      { weight: "500g", price: 320, stock: 35 },
      { weight: "1kg", price: 620, stock: 18 }
    ],
    featured: true,
    bestSeller: true,
    festivalSpecial: false,
    rating: 4.9,
    reviewCount: 35
  },
  {
    id: "sweet-ajmeer-kalakand",
    name: "Ajmeer Kalakand",
    category: "Milk Sweets",
    description: "Rich, deeply caramelized, and granular brown milk dessert, slow-cooked in ghee following the traditional recipe from Ajmer.",
    ingredients: ["Milk Solids", "Sugar", "Pure Ghee", "Cardamom", "Almonds"],
    image: "https://pothgaal.com/cdn/shop/files/Ajmer_Kalakand_1.jpg?v=1747370001&width=1200",
    variants: [
      { weight: "250g", price: 180, stock: 40 },
      { weight: "500g", price: 340, stock: 30 },
      { weight: "1kg", price: 650, stock: 15 }
    ],
    featured: false,
    bestSeller: false,
    festivalSpecial: true,
    rating: 4.8,
    reviewCount: 19
  },
  {
    id: "sweet-milk-mysore-pak",
    name: "Milk Mysore Pak",
    category: "Milk Sweets",
    description: "Melt-in-the-mouth, soft, and rich golden sweet prepared by combining milk solids, gram flour, and generous amounts of pure hot ghee.",
    ingredients: ["Milk Solids", "Gram Flour", "Pure Ghee", "Sugar"],
    image: "https://i0.wp.com/ahahomefoods.com/wp-content/uploads/2023/02/Milk-Mysore-Pak.png?fit=600%2C600&ssl=1",
    variants: [
      { weight: "250g", price: 180, stock: 50 },
      { weight: "500g", price: 340, stock: 40 },
      { weight: "1kg", price: 650, stock: 25 }
    ],
    featured: false,
    bestSeller: true,
    festivalSpecial: false,
    rating: 4.7,
    reviewCount: 16
  },
  {
    id: "sweet-junnu",
    name: "Junnu",
    category: "Milk Sweets",
    description: "Delectable traditional steam-cooked milk pudding made from colostrum milk, sweetened with organic jaggery and spiced with black pepper and cardamom.",
    ingredients: ["Colostrum Milk", "Organic Jaggery", "Black Pepper", "Cardamom"],
    image: "https://www.indianhealthyrecipes.com/wp-content/uploads/2014/12/junnu-recipe.jpg",
    variants: [
      { weight: "250g", price: 120, stock: 35 },
      { weight: "500g", price: 220, stock: 25 },
      { weight: "1kg", price: 400, stock: 10 }
    ],
    featured: true,
    bestSeller: false,
    festivalSpecial: false,
    rating: 4.9,
    reviewCount: 27
  },
  {
    id: "sweet-basundi",
    name: "Basundi",
    category: "Milk Sweets",
    description: "Rich, sweet, thickened milk dessert flavored with nutmeg and cardamom, loaded with blanched almonds, pistachios, and saffron.",
    ingredients: ["Whole Milk", "Sugar", "Saffron", "Cardamom", "Almonds", "Pistachios", "Nutmeg"],
    image: "https://static.toiimg.com/thumb/59353707.cms?imgsize=438943&width=800&height=800",
    variants: [
      { weight: "250g", price: 130, stock: 60 },
      { weight: "500g", price: 240, stock: 45 },
      { weight: "1kg", price: 450, stock: 25 }
    ],
    featured: false,
    bestSeller: false,
    festivalSpecial: true,
    rating: 4.6,
    reviewCount: 12
  },
  {
    id: "sweet-bobbotlu",
    name: "Bobbotlu",
    category: "Festival Specials",
    description: "Traditional sweet flatbread from Andhra Pradesh, stuffed with a sweet lentil and jaggery filling, roasted in pure ghee.",
    ingredients: ["All-Purpose Flour (Maida)", "Chana Dal", "Jaggery", "Pure Ghee", "Cardamom"],
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRCkTKf09dYxe8ReDbNpgDQgRYdQ3btZ2xjEYcH3baYm4vjpaWJoTsAohHN&s=10",
    variants: [
      { weight: "250g", price: 140, stock: 45 },
      { weight: "500g", price: 260, stock: 35 },
      { weight: "1kg", price: 500, stock: 20 }
    ],
    featured: false,
    bestSeller: true,
    festivalSpecial: true,
    rating: 4.8,
    reviewCount: 22
  },
  {
    id: "sweet-putha-rekulu",
    name: "Atreyapuram Putharekulu",
    category: "Festival Specials",
    description: "Iconic paper-thin rice starch rolls from Atreyapuram, layered with pure ghee, sugar/jaggery dust, and minced cashews.",
    ingredients: ["Rice Starch Sheets", "Pure Ghee", "Sugar Dust", "Jaggery Dust", "Cashews", "Almonds"],
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQH0XEV39bbPfMhdmhq04JlkodiOP1qdoYc8JYsyAHnHA9HvPuLtMkil9w&s=10",
    variants: [
      { weight: "250g", price: 180, stock: 40 },
      { weight: "500g", price: 340, stock: 30 },
      { weight: "1kg", price: 650, stock: 15 }
    ],
    featured: true,
    bestSeller: true,
    festivalSpecial: true,
    rating: 4.9,
    reviewCount: 45
  },
  {
    id: "sweet-badusha",
    name: "Badusha",
    category: "Festival Specials",
    description: "Traditional flaky, layered sweet doughnut made of flour, deep-fried in ghee, and glazed with sugar syrup, flavored with cardamom.",
    ingredients: ["All-Purpose Flour (Maida)", "Pure Ghee", "Sugar", "Yogurt", "Cardamom"],
    image: "https://i0.wp.com/ahahomefoods.com/wp-content/uploads/2023/02/badusha.jpg?fit=600%2C600&ssl=1",
    variants: [
      { weight: "250g", price: 140, stock: 50 },
      { weight: "500g", price: 260, stock: 40 },
      { weight: "1kg", price: 500, stock: 25 }
    ],
    featured: false,
    bestSeller: false,
    festivalSpecial: true,
    rating: 4.7,
    reviewCount: 15
  },
  {
    id: "sweet-ariselu",
    name: "Ariselu",
    category: "Festival Specials",
    description: "Traditional sweet from Andhra Pradesh, prepared during Sankranti, made of rice flour and melted jaggery, deep-fried and pressed, topped with sesame seeds.",
    ingredients: ["Rice Flour", "Jaggery", "Pure Ghee", "Sesame Seeds"],
    image: "https://static.toiimg.com/photo/66458173.cms",
    variants: [
      { weight: "250g", price: 150, stock: 60 },
      { weight: "500g", price: 280, stock: 50 },
      { weight: "1kg", price: 540, stock: 30 }
    ],
    featured: true,
    bestSeller: true,
    festivalSpecial: true,
    rating: 4.8,
    reviewCount: 28
  },
  {
    id: "sweet-sunnundalu",
    name: "Minapa Sunnundalu",
    category: "Festival Specials",
    description: "Highly nutritious and traditional Urad Dal laddu from Andhra Pradesh, made of roasted black gram flour, sugar, and generous amounts of pure ghee.",
    ingredients: ["Urad Dal (Black Gram)", "Pure Ghee", "Sugar", "Cardamom"],
    image: "https://i0.wp.com/ahahomefoods.com/wp-content/uploads/2023/02/Minapa-Sunundalu-Sugar-Telangana-Style.jpg?fit=600%2C600&ssl=1",
    variants: [
      { weight: "250g", price: 160, stock: 50 },
      { weight: "500g", price: 300, stock: 40 },
      { weight: "1kg", price: 580, stock: 20 }
    ],
    featured: false,
    bestSeller: false,
    festivalSpecial: true,
    rating: 4.9,
    reviewCount: 24
  },
  {
    id: "sweet-kajjikayalu",
    name: "Kajjikayalu",
    category: "Festival Specials",
    description: "Crispy, crescent-shaped deep-fried pastry shells stuffed with a sweet mixture of semolina, dry grated coconut, sugar, and cardamom.",
    ingredients: ["All-Purpose Flour (Maida)", "Semolina (Rava)", "Grated Coconut", "Sugar", "Cardamom", "Pure Ghee"],
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTZLNuWBRzI9A1tn6JOJs1G-9Rz1NOfbW9n17eu03Y7u_3TJRw49L9tMOA&s=10",
    variants: [
      { weight: "250g", price: 140, stock: 60 },
      { weight: "500g", price: 260, stock: 45 },
      { weight: "1kg", price: 500, stock: 25 }
    ],
    featured: false,
    bestSeller: false,
    festivalSpecial: true,
    rating: 4.7,
    reviewCount: 13
  },
  {
    id: "sweet-madatha-kaja",
    name: "Madatha Kaja",
    category: "Festival Specials",
    description: "Classic layered and flaky ribbon sweet from Andhra Pradesh, deep-fried and soaked in cardamom sugar syrup, crispy on the outside and juicy inside.",
    ingredients: ["All-Purpose Flour (Maida)", "Pure Ghee", "Sugar", "Cardamom"],
    image: "https://m.media-amazon.com/images/I/61m5aMu643L._AC_UF894,1000_QL80_.jpg",
    variants: [
      { weight: "250g", price: 130, stock: 70 },
      { weight: "500g", price: 240, stock: 50 },
      { weight: "1kg", price: 450, stock: 30 }
    ],
    featured: true,
    bestSeller: true,
    festivalSpecial: true,
    rating: 4.8,
    reviewCount: 31
  },
  {
    id: "sweet-kakinada-gottam-kaja",
    name: "Kakinada Gottam Kaja",
    category: "Festival Specials",
    description: "Traditional cylindrical ribbon sweet from Kakinada, crispy on the outside with a soft, juicy syrup-filled core, made of flour and ghee.",
    ingredients: ["All-Purpose Flour (Maida)", "Pure Ghee", "Sugar", "Cardamom"],
    image: "https://www.godavarivantillu.com/cdn/shop/products/kakinada-gottam-kaja-848_1200x1200.jpg?v=1638885877",
    variants: [
      { weight: "250g", price: 140, stock: 60 },
      { weight: "500g", price: 260, stock: 40 },
      { weight: "1kg", price: 500, stock: 20 }
    ],
    featured: false,
    bestSeller: false,
    festivalSpecial: true,
    rating: 4.8,
    reviewCount: 19
  },
  {
    id: "sweet-gavvalu",
    name: "Bellam Gavvalu",
    category: "Festival Specials",
    description: "Traditional shell-shaped Andhra sweet made of flour, deep-fried and coated in dark, rich cardamom jaggery syrup, crunchy and sweet.",
    ingredients: ["All-Purpose Flour (Maida)", "Semolina", "Jaggery", "Pure Ghee", "Cardamom"],
    image: "https://homecookingshow.in/wp-content/uploads/2026/02/Bellam-Gavvalu-Story.webp",
    variants: [
      { weight: "250g", price: 120, stock: 80 },
      { weight: "500g", price: 220, stock: 60 },
      { weight: "1kg", price: 420, stock: 35 }
    ],
    featured: false,
    bestSeller: true,
    festivalSpecial: true,
    rating: 4.6,
    reviewCount: 15
  },
  {
    id: "sweet-nuvvula-vundalu",
    name: "Nuvvula Vundalu",
    category: "Festival Specials",
    description: "Highly nutritious traditional sesame sweet balls made from roasted sesame seeds and melted dark jaggery, rich in iron.",
    ingredients: ["Sesame Seeds (Nuvvulu)", "Jaggery", "Pure Ghee", "Cardamom"],
    image: "https://sitarafoods.com/wp-content/uploads/2022/07/02-1-7.jpg",
    variants: [
      { weight: "250g", price: 110, stock: 95 },
      { weight: "500g", price: 200, stock: 80 },
      { weight: "1kg", price: 380, stock: 50 }
    ],
    featured: false,
    bestSeller: false,
    festivalSpecial: true,
    rating: 4.7,
    reviewCount: 11
  },
  {
    id: "dry-fruit-almonds",
    name: "Premium California Almonds",
    category: "Dry Fruits",
    description: "Handpicked, crunchy premium California almonds, vacuum-packed to preserve freshness and nutrition.",
    ingredients: ["Premium Almonds"],
    image: "https://cdn.dotpe.in/longtail/store-items/5627489/dUFVdFeL.jpeg",
    variants: [
      { weight: "250g", price: 220, stock: 100 },
      { weight: "500g", price: 420, stock: 80 },
      { weight: "1kg", price: 800, stock: 50 }
    ],
    featured: true,
    bestSeller: false,
    festivalSpecial: true,
    rating: 4.9,
    reviewCount: 35
  },
  {
    id: "dry-fruit-cashews",
    name: "Premium Whole Cashew Nuts",
    category: "Dry Fruits",
    description: "Large, uniform, and sweet whole cashew nuts roasted mildly to bring out their natural rich buttery flavor.",
    ingredients: ["Premium Cashews"],
    image: "https://www.hamiast.com/cdn/shop/files/Premium_Whole_Cashew_Nuts_Kaju_W180_Grade_-_Hamiast-62835.jpg?v=1740486024",
    variants: [
      { weight: "250g", price: 260, stock: 90 },
      { weight: "500g", price: 500, stock: 70 },
      { weight: "1kg", price: 950, stock: 40 }
    ],
    featured: true,
    bestSeller: true,
    festivalSpecial: false,
    rating: 4.8,
    reviewCount: 42
  },
  {
    id: "dry-fruit-pistachios",
    name: "Premium Roasted & Salted Pistachios",
    category: "Dry Fruits",
    description: "Crispy, lightly salted, and roasted Iranian pistachios in shell. A perfect healthy and delicious snack.",
    ingredients: ["Premium Pistachios", "Salt"],
    image: "https://weaveskart.com/wp-content/uploads/2023/05/Premium-Roasted-_-Salted-Pistachios-10.jpg",
    variants: [
      { weight: "250g", price: 280, stock: 85 },
      { weight: "500g", price: 540, stock: 60 },
      { weight: "1kg", price: 1050, stock: 30 }
    ],
    featured: true,
    bestSeller: false,
    festivalSpecial: true,
    rating: 4.9,
    reviewCount: 28
  },
  {
    id: "dry-fruit-raisins",
    name: "Premium Golden Raisins",
    category: "Dry Fruits",
    description: "Sweet, plump golden raisins sourced from premium vineyards, dried naturally to retain their juicy sweetness.",
    ingredients: ["Premium Golden Raisins"],
    image: "https://cpimg.tistatic.com/12639330/b/5/organic-premium-golden-raisins.jpg",
    variants: [
      { weight: "120g", price: 120, stock: 120 },
      { weight: "500g", price: 220, stock: 90 },
      { weight: "1kg", price: 400, stock: 65 }
    ],
    featured: true,
    bestSeller: true,
    festivalSpecial: false,
    rating: 4.7,
    reviewCount: 19
  }
];

const SEED_VERSION = "v11_admin_settings";

// ==========================================
// DEFAULT SETTINGS SEED DATA
// ==========================================
const DEFAULT_SETTINGS = {
  shopName: "TR Sweet House",
  phoneNumber: "+91 98765 43210",
  whatsAppNumber: "+91 98765 43210",
  address: "123, Royal Palace Road, Mysore, Karnataka - 570001",
  openingHours: "9:00 AM - 10:00 PM (Daily)",
  deliveryCharges: 50,
  freeDeliveryThreshold: 500,
  homepageBanners: [
    "https://static.vecteezy.com/system/resources/thumbnails/071/461/052/small/assorted-indian-sweets-platter-gulab-jamun-barfi-rasgulla-and-more-free-photo.jpg",
    "https://img.magnific.com/free-vector/flat-horizontal-banner-template-hindu-diwali-festival-celebration_23-2150818002.jpg?semt=ais_hybrid&w=740&q=80",
    "https://img.freepik.com/premium-photo/indian-family-eating-sweets-while-celebrating-festival-occasion-dressed-traditional_762785-41089.jpg?w=360"
  ],
  socialLinks: {
    facebook: "https://facebook.com/trsweethouse",
    instagram: "https://instagram.com/trsweethouse",
    twitter: "https://twitter.com/trsweethouse"
  },
  googleMapsLocation: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3898.118949168536!2d76.65287661537233!3d12.30516329130198!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3baf703cf9555555%3A0x6b45a2784534f3b8!2sMysore%20Palace!5e0!3m2!1sen!2sin!4v1689254000000!5m2!1sen!2sin",
  aboutSection: "Crafting royal Indian sweetness and traditional heritage desserts since 1924. Prepared with 100% pure cow ghee, premium nuts, and centuries-old recipes.",
  festivalDiscountEnabled: false,
  festivalDiscountPercent: 10,
  festivalDiscountText: "Festival Special: 10% discount on all orders!",
  offers: "Free shipping on orders above ₹500!"
};

const DEFAULT_COUPONS = [
  { id: "WELCOME100", discountType: "fixed", discountValue: 100, minOrderAmount: 599, isActive: true, expiryDate: "2027-12-31" },
  { id: "FESTIVAL20", discountType: "percentage", discountValue: 20, minOrderAmount: 999, isActive: true, expiryDate: "2027-12-31" },
  { id: "SWEET10", discountType: "percentage", discountValue: 10, minOrderAmount: 299, isActive: true, expiryDate: "2027-12-31" }
];

// ==========================================
// LOCAL STORAGE HELPER LAYER (FALLBACK)
// ==========================================
const localStore = {
  get: (key, fallback) => {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : fallback;
  },
  set: (key, val) => {
    localStorage.setItem(key, JSON.stringify(val));
  }
};

// ==========================================
// AUTO DATA SEEDING IMPLEMENTATION
// ==========================================
export const seedDatabase = async () => {
  if (isFirebaseEnabled) {
    try {
      // Check Firestore Seed Version
      const metaDocRef = doc(db, "settings", "seed_metadata");
      const metaDocSnap = await getDoc(metaDocRef);
      const currentVersion = metaDocSnap.exists() ? metaDocSnap.data().version : null;

      if (currentVersion !== SEED_VERSION) {
        console.log(`Seeding Firestore with ${SEED_VERSION} (replacing outdated: ${currentVersion})...`);
        
        // Wipe old products if they exist
        const productsQuery = await getDocs(collection(db, "products"));
        const batch = writeBatch(db);
        productsQuery.docs.forEach((d) => {
          batch.delete(d.ref);
        });
        await batch.commit();

        // Seed new 12 products
        for (const sweet of INITIAL_SWEETS) {
          await setDoc(doc(db, "products", sweet.id), sweet);
        }

        // Seed settings
        await setDoc(doc(db, "settings", "shop_config"), DEFAULT_SETTINGS);
        
        // Seed default coupons
        for (const coupon of DEFAULT_COUPONS) {
          await setDoc(doc(db, "coupons", coupon.id), coupon);
        }

        // Write seed metadata
        await setDoc(metaDocRef, { version: SEED_VERSION, seededAt: new Date().toISOString() });
        console.log("Firestore seeding completed.");
      }
    } catch (err) {
      console.error("Firestore seeding error:", err);
    }
  } else {
    // LocalStorage Seeding
    const currentLocalVersion = localStorage.getItem("trsh_seed_version");
    if (currentLocalVersion !== SEED_VERSION) {
      console.log(`Seeding LocalStorage with ${SEED_VERSION} (replacing outdated: ${currentLocalVersion})...`);
      
      localStore.set("trsh_products", INITIAL_SWEETS);
      localStore.set("trsh_settings", DEFAULT_SETTINGS);
      localStore.set("trsh_coupons", DEFAULT_COUPONS);
      localStore.set("trsh_orders", []);
      localStore.set("trsh_bulk_orders", []);
      localStore.set("trsh_reviews", []);
      
      // Setup mock default admin user
      const localUsers = localStore.get("trsh_users", []);
      const adminExists = localUsers.find(u => u.email === "admin@trsweethouse.com");
      if (!adminExists) {
        localUsers.push({
          uid: "admin-uid-12345",
          email: "admin@trsweethouse.com",
          displayName: "TRSH Admin",
          role: "admin",
          phoneNumber: "+91 99999 99999",
          address: "TR Sweet House Main Office",
          referralCode: "TRSHADMIN",
          createdAt: new Date().toISOString()
        });
        localStore.set("trsh_users", localUsers);
      }

      localStorage.setItem("trsh_seed_version", SEED_VERSION);
      console.log("LocalStorage seeding completed.");
    }
  }
};

// ==========================================
// UNIFIED DATABASE SERVICE INTERFACE
// ==========================================
export const dbService = {
  // --- PRODUCTS CRUD ---
  getProducts: async () => {
    if (isFirebaseEnabled) {
      const q = await getDocs(collection(db, "products"));
      return q.docs.map(d => ({ id: d.id, ...d.data() }));
    } else {
      return localStore.get("trsh_products", INITIAL_SWEETS);
    }
  },

  getProductById: async (id) => {
    if (isFirebaseEnabled) {
      const snap = await getDoc(doc(db, "products", id));
      return snap.exists() ? { id: snap.id, ...snap.data() } : null;
    } else {
      const list = localStore.get("trsh_products", INITIAL_SWEETS);
      return list.find(p => p.id === id) || null;
    }
  },

  saveProduct: async (product) => {
    if (isFirebaseEnabled) {
      const docRef = doc(db, "products", product.id || doc(collection(db, "products")).id);
      const cleanProduct = { ...product, id: docRef.id };
      await setDoc(docRef, cleanProduct);
      return cleanProduct;
    } else {
      const list = localStore.get("trsh_products", INITIAL_SWEETS);
      let updatedProduct = { ...product };
      if (!updatedProduct.id) {
        updatedProduct.id = "sweet-custom-" + Math.random().toString(36).substr(2, 9);
      }
      const idx = list.findIndex(p => p.id === updatedProduct.id);
      if (idx !== -1) {
        list[idx] = updatedProduct;
      } else {
        list.push(updatedProduct);
      }
      localStore.set("trsh_products", list);
      return updatedProduct;
    }
  },

  deleteProduct: async (id) => {
    if (isFirebaseEnabled) {
      await deleteDoc(doc(db, "products", id));
    } else {
      const list = localStore.get("trsh_products", INITIAL_SWEETS);
      const filtered = list.filter(p => p.id !== id);
      localStore.set("trsh_products", filtered);
    }
    return true;
  },

  // --- SETTINGS & CONFIGS ---
  getSettings: async () => {
    if (isFirebaseEnabled) {
      const snap = await getDoc(doc(db, "settings", "shop_config"));
      return snap.exists() ? snap.data() : DEFAULT_SETTINGS;
    } else {
      return localStore.get("trsh_settings", DEFAULT_SETTINGS);
    }
  },

  saveSettings: async (newSettings) => {
    if (isFirebaseEnabled) {
      await setDoc(doc(db, "settings", "shop_config"), newSettings);
    } else {
      localStore.set("trsh_settings", newSettings);
    }
    return newSettings;
  },

  // --- USER PROFILE & RBAC ---
  getUserProfile: async (uid) => {
    if (isFirebaseEnabled) {
      const snap = await getDoc(doc(db, "users", uid));
      return snap.exists() ? snap.data() : null;
    } else {
      const list = localStore.get("trsh_users", []);
      return list.find(u => u.uid === uid) || null;
    }
  },

  getUserByEmail: async (email) => {
    if (isFirebaseEnabled) {
      const usersRef = collection(db, "users");
      const q = query(usersRef, where("email", "==", email));
      const snaps = await getDocs(q);
      return snaps.docs.length ? { uid: snaps.docs[0].id, ...snaps.docs[0].data() } : null;
    } else {
      const list = localStore.get("trsh_users", []);
      return list.find(u => u.email === email) || null;
    }
  },

  saveUserProfile: async (uid, profileData) => {
    if (isFirebaseEnabled) {
      const docRef = doc(db, "users", uid);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        await updateDoc(docRef, profileData);
      } else {
        await setDoc(docRef, { uid, ...profileData, createdAt: new Date().toISOString() });
      }
      const updatedSnap = await getDoc(docRef);
      return updatedSnap.data();
    } else {
      const list = localStore.get("trsh_users", []);
      const idx = list.findIndex(u => u.uid === uid);
      const updated = { uid, ...list[idx], ...profileData };
      if (idx !== -1) {
        list[idx] = updated;
      } else {
        updated.createdAt = new Date().toISOString();
        list.push(updated);
      }
      localStore.set("trsh_users", list);
      return updated;
    }
  },

  getUsers: async () => {
    if (isFirebaseEnabled) {
      const q = await getDocs(collection(db, "users"));
      return q.docs.map(d => ({ uid: d.id, ...d.data() }));
    } else {
      return localStore.get("trsh_users", []);
    }
  },

  // --- CART / SAVED-FOR-LATER ---
  getWishlist: async (userId) => {
    if (isFirebaseEnabled) {
      const snap = await getDoc(doc(db, "wishlist", userId));
      return snap.exists() ? snap.data().productIds || [] : [];
    } else {
      const wishlists = localStore.get("trsh_wishlists", {});
      return wishlists[userId] || [];
    }
  },

  toggleWishlist: async (userId, productId) => {
    if (isFirebaseEnabled) {
      const docRef = doc(db, "wishlist", userId);
      const snap = await getDoc(docRef);
      let list = snap.exists() ? snap.data().productIds || [] : [];
      if (list.includes(productId)) {
        list = list.filter(id => id !== productId);
      } else {
        list.push(productId);
      }
      await setDoc(docRef, { productIds: list });
      return list;
    } else {
      const wishlists = localStore.get("trsh_wishlists", {});
      let list = wishlists[userId] || [];
      if (list.includes(productId)) {
        list = list.filter(id => id !== productId);
      } else {
        list.push(productId);
      }
      wishlists[userId] = list;
      localStore.set("trsh_wishlists", wishlists);
      return list;
    }
  },

  // --- COUPONS ---
  getCoupons: async () => {
    if (isFirebaseEnabled) {
      const snap = await getDocs(collection(db, "coupons"));
      return snap.docs.map(d => d.data());
    } else {
      return localStore.get("trsh_coupons", DEFAULT_COUPONS);
    }
  },

  saveCoupon: async (coupon) => {
    if (isFirebaseEnabled) {
      await setDoc(doc(db, "coupons", coupon.id.toUpperCase()), { ...coupon, id: coupon.id.toUpperCase() });
      return coupon;
    } else {
      const list = localStore.get("trsh_coupons", DEFAULT_COUPONS);
      const idx = list.findIndex(c => c.id.toUpperCase() === coupon.id.toUpperCase());
      const cleanCoupon = { ...coupon, id: coupon.id.toUpperCase() };
      if (idx !== -1) {
        list[idx] = cleanCoupon;
      } else {
        list.push(cleanCoupon);
      }
      localStore.set("trsh_coupons", list);
      return cleanCoupon;
    }
  },

  deleteCoupon: async (id) => {
    if (isFirebaseEnabled) {
      await deleteDoc(doc(db, "coupons", id.toUpperCase()));
    } else {
      const list = localStore.get("trsh_coupons", DEFAULT_COUPONS);
      const filtered = list.filter(c => c.id.toUpperCase() !== id.toUpperCase());
      localStore.set("trsh_coupons", filtered);
    }
    return true;
  },

  // --- ORDERS & TRANSACTION MANAGEMENT ---
  createOrder: async (orderData) => {
    // Generates short, premium human-readable order ID: TRSH-XXXXXX
    const orderId = "TRSH-" + Math.floor(100000 + Math.random() * 900000).toString();
    const cleanOrder = {
      ...orderData,
      id: orderId,
      status: "Order Placed",
      createdAt: new Date().toISOString(),
    };

    if (isFirebaseEnabled) {
      await setDoc(doc(db, "orders", orderId), cleanOrder);
      
      // Deduct stock for variants in Firestore (Simplified transactional update)
      for (const item of cleanOrder.items) {
        try {
          const productRef = doc(db, "products", item.productId);
          const pSnap = await getDoc(productRef);
          if (pSnap.exists()) {
            const pData = pSnap.data();
            const updatedVariants = pData.variants.map((v) => {
              if (v.weight === item.weight) {
                return { ...v, stock: Math.max(0, v.stock - item.quantity) };
              }
              return v;
            });
            await updateDoc(productRef, { variants: updatedVariants });
          }
        } catch (e) {
          console.error(`Failed to deduct stock for ${item.name}:`, e);
        }
      }
    } else {
      // LocalStorage Order
      const orders = localStore.get("trsh_orders", []);
      orders.push(cleanOrder);
      localStore.set("trsh_orders", orders);

      // Deduct local stock
      const products = localStore.get("trsh_products", INITIAL_SWEETS);
      for (const item of cleanOrder.items) {
        const pIdx = products.findIndex(p => p.id === item.productId);
        if (pIdx !== -1) {
          products[pIdx].variants = products[pIdx].variants.map((v) => {
            if (v.weight === item.weight) {
              return { ...v, stock: Math.max(0, v.stock - item.quantity) };
            }
            return v;
          });
        }
      }
      localStore.set("trsh_products", products);

      // Distribute Loyalty Points
      if (cleanOrder.userId) {
        const earnedPoints = Math.floor(cleanOrder.totalAmount / 10); // 1 point per 10 Rs
        const pointsData = localStore.get("trsh_loyalty_points", {});
        const currentPoints = pointsData[cleanOrder.userId] || { pointsBalance: 0, history: [] };
        
        let newBalance = currentPoints.pointsBalance + earnedPoints;
        const history = [...currentPoints.history];
        
        history.push({
          date: new Date().toISOString(),
          points: earnedPoints,
          type: "earned",
          orderId: orderId
        });

        if (cleanOrder.pointsRedeemed && cleanOrder.pointsRedeemed > 0) {
          newBalance = Math.max(0, newBalance - cleanOrder.pointsRedeemed);
          history.push({
            date: new Date().toISOString(),
            points: cleanOrder.pointsRedeemed,
            type: "redeemed",
            orderId: orderId
          });
        }

        pointsData[cleanOrder.userId] = { pointsBalance: newBalance, history };
        localStore.set("trsh_loyalty_points", pointsData);
      }
    }

    return cleanOrder;
  },

  getOrders: async () => {
    if (isFirebaseEnabled) {
      const snap = await getDocs(collection(db, "orders"));
      return snap.docs.map(d => d.data());
    } else {
      return localStore.get("trsh_orders", []);
    }
  },

  getOrdersByUserId: async (userId) => {
    if (isFirebaseEnabled) {
      const q = await getDocs(query(collection(db, "orders"), where("userId", "==", userId)));
      return q.docs.map(d => d.data());
    } else {
      const orders = localStore.get("trsh_orders", []);
      return orders.filter(o => o.userId === userId);
    }
  },

  getOrderById: async (orderId) => {
    if (isFirebaseEnabled) {
      const snap = await getDoc(doc(db, "orders", orderId));
      return snap.exists() ? snap.data() : null;
    } else {
      const orders = localStore.get("trsh_orders", []);
      return orders.find(o => o.id === orderId) || null;
    }
  },

  updateOrderStatus: async (orderId, status) => {
    if (isFirebaseEnabled) {
      await updateDoc(doc(db, "orders", orderId), { status });
    } else {
      const orders = localStore.get("trsh_orders", []);
      const idx = orders.findIndex(o => o.id === orderId);
      if (idx !== -1) {
        orders[idx].status = status;
        localStore.set("trsh_orders", orders);
      }
    }
    return status;
  },

  cancelOrder: async (orderId) => {
    // Restored/returned stock logic on cancellation
    let order = null;
    if (isFirebaseEnabled) {
      const snap = await getDoc(doc(db, "orders", orderId));
      if (snap.exists()) {
        order = snap.data();
        if (order.status === "Order Placed" || order.status === "Accepted") {
          await updateDoc(doc(db, "orders", orderId), { status: "Cancelled" });
          
          // Re-add stock
          for (const item of order.items) {
            try {
              const productRef = doc(db, "products", item.productId);
              const pSnap = await getDoc(productRef);
              if (pSnap.exists()) {
                const pData = pSnap.data();
                const updatedVariants = pData.variants.map((v) => {
                  if (v.weight === item.weight) {
                    return { ...v, stock: v.stock + item.quantity };
                  }
                  return v;
                });
                await updateDoc(productRef, { variants: updatedVariants });
              }
            } catch (e) {
              console.error(e);
            }
          }
          return true;
        }
      }
    } else {
      const orders = localStore.get("trsh_orders", []);
      const idx = orders.findIndex(o => o.id === orderId);
      if (idx !== -1) {
        order = orders[idx];
        if (order.status === "Order Placed" || order.status === "Accepted") {
          orders[idx].status = "Cancelled";
          localStore.set("trsh_orders", orders);

          // Re-add stock locally
          const products = localStore.get("trsh_products", INITIAL_SWEETS);
          for (const item of order.items) {
            const pIdx = products.findIndex(p => p.id === item.productId);
            if (pIdx !== -1) {
              products[pIdx].variants = products[pIdx].variants.map((v) => {
                if (v.weight === item.weight) {
                  return { ...v, stock: v.stock + item.quantity };
                }
                return v;
              });
            }
          }
          localStore.set("trsh_products", products);
          return true;
        }
      }
    }
    return false;
  },

  // --- BULK ORDERS & QUOTATIONS ---
  createBulkOrder: async (bulkOrderData) => {
    const id = "BULK-" + Math.floor(100000 + Math.random() * 900000).toString();
    const newBulkOrder = {
      id,
      ...bulkOrderData,
      status: "Pending",
      quotation: null,
      createdAt: new Date().toISOString()
    };

    if (isFirebaseEnabled) {
      await setDoc(doc(db, "bulkOrders", id), newBulkOrder);
    } else {
      const list = localStore.get("trsh_bulk_orders", []);
      list.push(newBulkOrder);
      localStore.set("trsh_bulk_orders", list);
    }
    return newBulkOrder;
  },

  getBulkOrders: async () => {
    if (isFirebaseEnabled) {
      const snap = await getDocs(collection(db, "bulkOrders"));
      return snap.docs.map(d => d.data());
    } else {
      return localStore.get("trsh_bulk_orders", []);
    }
  },

  getBulkOrdersByUserId: async (userId) => {
    if (isFirebaseEnabled) {
      const q = await getDocs(query(collection(db, "bulkOrders"), where("userId", "==", userId)));
      return q.docs.map(d => d.data());
    } else {
      const bulkOrders = localStore.get("trsh_bulk_orders", []);
      return bulkOrders.filter(o => o.userId === userId);
    }
  },

  updateBulkOrderStatus: async (id, status, quotation = null, adminNotes = null) => {
    if (isFirebaseEnabled) {
      const updateData = { status };
      if (quotation) updateData.quotation = quotation;
      if (adminNotes !== null) updateData.adminNotes = adminNotes;
      await updateDoc(doc(db, "bulkOrders", id), updateData);
    } else {
      const list = localStore.get("trsh_bulk_orders", []);
      const idx = list.findIndex(b => b.id === id);
      if (idx !== -1) {
        list[idx].status = status;
        if (quotation) list[idx].quotation = quotation;
        if (adminNotes !== null) list[idx].adminNotes = adminNotes;
        localStore.set("trsh_bulk_orders", list);
      }
    }
    return true;
  },

  // --- REVIEWS & RATING ENGINE ---
  createReview: async (reviewData) => {
    const id = "REV-" + Math.random().toString(36).substr(2, 9);
    const newReview = {
      id,
      ...reviewData,
      createdAt: new Date().toISOString()
    };

    if (isFirebaseEnabled) {
      await setDoc(doc(db, "reviews", id), newReview);
      
      // Update average rating of product
      const reviewsSnap = await getDocs(query(collection(db, "reviews"), where("productId", "==", reviewData.productId)));
      const reviewsList = reviewsSnap.docs.map(d => d.data());
      const sum = reviewsList.reduce((acc, r) => acc + r.rating, 0);
      const avg = sum / (reviewsList.length || 1);
      
      await updateDoc(doc(db, "products", reviewData.productId), {
        rating: parseFloat(avg.toFixed(1)),
        reviewCount: reviewsList.length
      });
    } else {
      const reviews = localStore.get("trsh_reviews", []);
      reviews.push(newReview);
      localStore.set("trsh_reviews", reviews);

      // Recalculate average locally
      const productReviews = reviews.filter(r => r.productId === reviewData.productId);
      const sum = productReviews.reduce((acc, r) => acc + r.rating, 0);
      const avg = sum / (productReviews.length || 1);

      const products = localStore.get("trsh_products", INITIAL_SWEETS);
      const pIdx = products.findIndex(p => p.id === reviewData.productId);
      if (pIdx !== -1) {
        products[pIdx].rating = parseFloat(avg.toFixed(1));
        products[pIdx].reviewCount = productReviews.length;
        localStore.set("trsh_products", products);
      }
    }
    return newReview;
  },

  getReviewsByProductId: async (productId) => {
    if (isFirebaseEnabled) {
      const q = await getDocs(query(collection(db, "reviews"), where("productId", "==", productId)));
      return q.docs.map(d => d.data());
    } else {
      const reviews = localStore.get("trsh_reviews", []);
      return reviews.filter(r => r.productId === productId);
    }
  },

  // --- LOYALTY POINTS & REFERRALS ---
  getLoyaltyPoints: async (userId) => {
    if (isFirebaseEnabled) {
      const snap = await getDoc(doc(db, "loyaltyPoints", userId));
      return snap.exists() ? snap.data() : { pointsBalance: 0, history: [] };
    } else {
      const pointsData = localStore.get("trsh_loyalty_points", {});
      return pointsData[userId] || { pointsBalance: 0, history: [] };
    }
  },

  addLoyaltyPoints: async (userId, points, type = "earned", orderId = "") => {
    if (isFirebaseEnabled) {
      const docRef = doc(db, "loyaltyPoints", userId);
      const snap = await getDoc(docRef);
      const current = snap.exists() ? snap.data() : { pointsBalance: 0, history: [] };
      const newBalance = Math.max(0, current.pointsBalance + points);
      const history = [...current.history, {
        date: new Date().toISOString(),
        points,
        type,
        orderId
      }];
      await setDoc(docRef, { pointsBalance: newBalance, history });
      return { pointsBalance: newBalance, history };
    } else {
      const pointsData = localStore.get("trsh_loyalty_points", {});
      const current = pointsData[userId] || { pointsBalance: 0, history: [] };
      const newBalance = Math.max(0, current.pointsBalance + points);
      const history = [...current.history, {
        date: new Date().toISOString(),
        points,
        type,
        orderId
      }];
      pointsData[userId] = { pointsBalance: newBalance, history };
      localStore.set("trsh_loyalty_points", pointsData);
      return { pointsBalance: newBalance, history };
    }
  }
};
