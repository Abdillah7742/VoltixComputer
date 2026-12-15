/* VoltixComputer - Product Data (Static)
   Data produk disimpan sebagai JavaScript object statis.
   Pada versi Laravel, data ini dihasilkan dari config/products.php
*/
window.VOLTIX_DATA = {
  "categories": [
    { "id": "laptop", "name": "Laptop", "icon": "laptop", "description": "Laptop gaming dan profesional untuk berbagai kebutuhan komputasi.", "image": "laptop" },
    { "id": "processor", "name": "Processor", "icon": "cpu", "description": "Prosesor Intel dan AMD untuk performa maksimal.", "image": "processor" },
    { "id": "graphics-card", "name": "Graphics Card", "icon": "gpu", "description": "Kartu grafis NVIDIA dan AMD untuk gaming dan rendering.", "image": "gpu" },
    { "id": "motherboard", "name": "Motherboard", "icon": "motherboard", "description": "Motherboard berkualitas untuk semua platform.", "image": "motherboard" },
    { "id": "ram", "name": "RAM", "icon": "ram", "description": "Memori DDR5 dan DDR4 kecepatan tinggi.", "image": "ram" },
    { "id": "storage", "name": "Storage", "icon": "storage", "description": "SSD NVMe dan HDD kapasitas besar.", "image": "storage" },
    { "id": "power-supply", "name": "Power Supply", "icon": "power", "description": "PSU terbaik untuk stabilitas sistem Anda.", "image": "power" },
    { "id": "accessories", "name": "PC Accessories", "icon": "accessories", "description": "Mouse, keyboard, headset, dan aksesori gaming.", "image": "accessories" },
    { "id": "monitor", "name": "Monitor", "icon": "monitor", "description": "Monitor gaming dan profesional resolusi tinggi.", "image": "monitor" },
    { "id": "networking", "name": "Networking", "icon": "network", "description": "Router, switch, dan perangkat jaringan.", "image": "network" }
  ],
  "products": [
    { "id": "p001", "name": "ASUS ROG Strix G16", "category": "laptop", "categoryName": "Laptop", "price": 28999000, "discountPrice": 26599000, "badge": "Best Seller", "status": "in-stock", "description": "Laptop gaming premium dengan Intel Core i9-13980HX dan NVIDIA GeForce RTX 4070. Layar 16 inci QHD+ 240Hz untuk pengalaman gaming tanpa kompromi.", "specs": { "Processor": "Intel Core i9-13980HX", "Graphics": "NVIDIA RTX 4070 8GB", "RAM": "32GB DDR5", "Storage": "1TB NVMe SSD", "Display": "16\" QHD+ 240Hz", "Battery": "90Wh" }, "images": ["laptop-rog-strix"] },
    { "id": "p002", "name": "Lenovo Legion 5", "category": "laptop", "categoryName": "Laptop", "price": 18999000, "discountPrice": 17499000, "badge": "Best Seller", "status": "in-stock", "description": "Laptop gaming dengan AMD Ryzen 7 7735HS dan NVIDIA RTX 4060. Desain elegan dengan cooling system canggih.", "specs": { "Processor": "AMD Ryzen 7 7735HS", "Graphics": "NVIDIA RTX 4060 8GB", "RAM": "16GB DDR5", "Storage": "512GB NVMe SSD", "Display": "15.6\" FHD 165Hz", "Battery": "80Wh" }, "images": ["laptop-legion"] },
    { "id": "p003", "name": "Acer Nitro V15", "category": "laptop", "categoryName": "Laptop", "price": 12999000, "discountPrice": null, "badge": "New Arrival", "status": "in-stock", "description": "Laptop gaming terjangkau dengan Intel Core i5-13420H dan NVIDIA RTX 4050. Cocok untuk pemula dan gaming kasual.", "specs": { "Processor": "Intel Core i5-13420H", "Graphics": "NVIDIA RTX 4050 6GB", "RAM": "8GB DDR5", "Storage": "512GB NVMe SSD", "Display": "15.6\" FHD 144Hz", "Battery": "57Wh" }, "images": ["laptop-nitro"] },
    { "id": "p004", "name": "ASUS Vivobook 14", "category": "laptop", "categoryName": "Laptop", "price": 8999000, "discountPrice": 8499000, "badge": null, "status": "in-stock", "description": "Laptop tipis dan ringan untuk produktivitas sehari-hari. Intel Core i5 dengan layar 14 inci OLED.", "specs": { "Processor": "Intel Core i5-1335U", "Graphics": "Intel Iris Xe", "RAM": "16GB DDR4", "Storage": "512GB NVMe SSD", "Display": "14\" OLED FHD", "Battery": "50Wh" }, "images": ["laptop-vivobook"] },
    { "id": "p005", "name": "Intel Core i5-13400F", "category": "processor", "categoryName": "Processor", "price": 3299000, "discountPrice": 2999000, "badge": "Best Seller", "status": "in-stock", "description": "Prosesor Intel Core i5 generasi ke-13 dengan 10 core dan 16 thread. Performa luar biasa untuk gaming dan produktivitas.", "specs": { "Cores": "10 (6P + 4E)", "Threads": "16", "Base Clock": "2.5 GHz", "Boost Clock": "4.6 GHz", "Cache": "20MB L3", "Socket": "LGA 1700" }, "images": ["cpu-intel-i5"] },
    { "id": "p006", "name": "Intel Core i7-13700K", "category": "processor", "categoryName": "Processor", "price": 6499000, "discountPrice": null, "badge": null, "status": "in-stock", "description": "Prosesor Intel Core i7 unlock untuk overclocking. 16 core dan 24 thread untuk performa kelas atas.", "specs": { "Cores": "16 (8P + 8E)", "Threads": "24", "Base Clock": "3.4 GHz", "Boost Clock": "5.4 GHz", "Cache": "30MB L3", "Socket": "LGA 1700" }, "images": ["cpu-intel-i7"] },
    { "id": "p007", "name": "AMD Ryzen 5 7600", "category": "processor", "categoryName": "Processor", "price": 3499000, "discountPrice": 3199000, "badge": "New Arrival", "status": "in-stock", "description": "Prosesor AMD Ryzen 5 generasi Zen 4 dengan arsitektur 5nm. Efisien dan bertenaga untuk gaming modern.", "specs": { "Cores": "6", "Threads": "12", "Base Clock": "3.8 GHz", "Boost Clock": "5.1 GHz", "Cache": "32MB L3", "Socket": "AM5" }, "images": ["cpu-ryzen-5"] },
    { "id": "p008", "name": "AMD Ryzen 7 7800X3D", "category": "processor", "categoryName": "Processor", "price": 6999000, "discountPrice": 6499000, "badge": "Best Seller", "status": "in-stock", "description": "Prosesor gaming terbaik dengan teknologi 3D V-Cache. Performa gaming tak tertandingi di kelasnya.", "specs": { "Cores": "8", "Threads": "16", "Base Clock": "4.2 GHz", "Boost Clock": "5.0 GHz", "Cache": "96MB L3", "Socket": "AM5" }, "images": ["cpu-ryzen-7"] },
    { "id": "p009", "name": "NVIDIA GeForce RTX 4060", "category": "graphics-card", "categoryName": "Graphics Card", "price": 5999000, "discountPrice": 5499000, "badge": "Best Seller", "status": "in-stock", "description": "Kartu grafis RTX 4060 dengan 8GB GDDR6. Mendukung DLSS 3 dan ray tracing untuk gaming 1080p ultra.", "specs": { "GPU": "RTX 4060", "Memory": "8GB GDDR6", "CUDA Cores": "3072", "Boost Clock": "2460 MHz", "TDP": "115W", "Interface": "PCIe 4.0" }, "images": ["gpu-rtx4060"] },
    { "id": "p010", "name": "NVIDIA GeForce RTX 4070", "category": "graphics-card", "categoryName": "Graphics Card", "price": 9499000, "discountPrice": null, "badge": "New Arrival", "status": "in-stock", "description": "Kartu grafis RTX 4070 dengan 12GB GDDR6X. Gaming 1440p ultra dengan ray tracing tanpa kompromi.", "specs": { "GPU": "RTX 4070", "Memory": "12GB GDDR6X", "CUDA Cores": "5888", "Boost Clock": "2475 MHz", "TDP": "200W", "Interface": "PCIe 4.0" }, "images": ["gpu-rtx4070"] },
    { "id": "p011", "name": "AMD Radeon RX 7600", "category": "graphics-card", "categoryName": "Graphics Card", "price": 4999000, "discountPrice": 4699000, "badge": null, "status": "in-stock", "description": "Kartu grafis AMD RX 7600 dengan 8GB GDDR6. Pilihan tepat untuk gaming 1080p dengan harga terjangkau.", "specs": { "GPU": "RX 7600", "Memory": "8GB GDDR6", "Stream Processors": "2048", "Boost Clock": "2655 MHz", "TDP": "165W", "Interface": "PCIe 4.0" }, "images": ["gpu-rx7600"] },
    { "id": "p012", "name": "AMD Radeon RX 7800 XT", "category": "graphics-card", "categoryName": "Graphics Card", "price": 8999000, "discountPrice": 8499000, "badge": "Best Seller", "status": "in-stock", "description": "Kartu grafis AMD RX 7800 XT dengan 16GB GDDR6. Performa 1440p ultra untuk gaming dan kreator.", "specs": { "GPU": "RX 7800 XT", "Memory": "16GB GDDR6", "Stream Processors": "3840", "Boost Clock": "2430 MHz", "TDP": "263W", "Interface": "PCIe 4.0" }, "images": ["gpu-rx7800"] },
    { "id": "p013", "name": "ASUS TUF Gaming B650", "category": "motherboard", "categoryName": "Motherboard", "price": 3499000, "discountPrice": 3199000, "badge": null, "status": "in-stock", "description": "Motherboard ATX untuk socket AM5 dengan VRM power untuk prosesor AMD Ryzen 7000 series.", "specs": { "Socket": "AM5", "Chipset": "AMD B650", "Form Factor": "ATX", "Memory": "4x DDR5 DIMM", "PCIe": "PCIe 5.0", "LAN": "2.5GbE" }, "images": ["mobo-asus-tuf"] },
    { "id": "p014", "name": "MSI MAG B760 Tomahawk", "category": "motherboard", "categoryName": "Motherboard", "price": 3299000, "discountPrice": null, "badge": "New Arrival", "status": "in-stock", "description": "Motherboard ATX untuk Intel LGA 1700 dengan VRM 12+1+1 phases dan Wi-Fi 6E.", "specs": { "Socket": "LGA 1700", "Chipset": "Intel B760", "Form Factor": "ATX", "Memory": "4x DDR5 DIMM", "PCIe": "PCIe 5.0", "LAN": "2.5GbE + Wi-Fi 6E" }, "images": ["mobo-msi-mag"] },
    { "id": "p015", "name": "Gigabyte B550 AORUS Elite", "category": "motherboard", "categoryName": "Motherboard", "price": 2799000, "discountPrice": 2499000, "badge": null, "status": "in-stock", "description": "Motherboard ATX AM4 dengan PCIe 4.0 dan koneksi berlimpah untuk AMD Ryzen 5000 series.", "specs": { "Socket": "AM4", "Chipset": "AMD B550", "Form Factor": "ATX", "Memory": "4x DDR4 DIMM", "PCIe": "PCIe 4.0", "LAN": "2.5GbE" }, "images": ["mobo-gigabyte-aorus"] },
    { "id": "p016", "name": "Corsair Vengeance DDR5 32GB", "category": "ram", "categoryName": "RAM", "price": 1999000, "discountPrice": 1799000, "badge": "Best Seller", "status": "in-stock", "description": "Memori DDR5 32GB (2x16GB) dengan kecepatan 5600MHz. Performa tinggi untuk gaming dan kreator.", "specs": { "Capacity": "32GB (2x16GB)", "Type": "DDR5", "Speed": "5600 MHz", "Latency": "CL36", "Voltage": "1.25V", "RGB": "No" }, "images": ["ram-corsair"] },
    { "id": "p017", "name": "Kingston Fury Beast DDR5 16GB", "category": "ram", "categoryName": "RAM", "price": 999000, "discountPrice": null, "badge": null, "status": "in-stock", "description": "Memori DDR5 16GB (2x8GB) dengan kecepatan 5200MHz. Pilihan terjangkau untuk performa DDR5.", "specs": { "Capacity": "16GB (2x8GB)", "Type": "DDR5", "Speed": "5200 MHz", "Latency": "CL40", "Voltage": "1.1V", "RGB": "No" }, "images": ["ram-kingston-fury"] },
    { "id": "p018", "name": "Samsung 990 PRO 2TB NVMe", "category": "storage", "categoryName": "Storage", "price": 3499000, "discountPrice": 3199000, "badge": "Best Seller", "status": "in-stock", "description": "SSD NVMe PCIe 4.0 kapasitas 2TB dengan kecepatan baca hingga 7450 MB/s. Premium untuk gaming dan kreator.", "specs": { "Capacity": "2TB", "Interface": "PCIe 4.0 NVMe", "Read Speed": "7450 MB/s", "Write Speed": "6900 MB/s", "Form Factor": "M.2 2280", "Warranty": "5 Tahun" }, "images": ["ssd-samsung-990"] },
    { "id": "p019", "name": "WD Black SN850X 1TB NVMe", "category": "storage", "categoryName": "Storage", "price": 1799000, "discountPrice": 1599000, "badge": "New Arrival", "status": "in-stock", "description": "SSD NVMe gaming premium dengan kecepatan baca hingga 7300 MB/s. Optimasi untuk loading game tercepat.", "specs": { "Capacity": "1TB", "Interface": "PCIe 4.0 NVMe", "Read Speed": "7300 MB/s", "Write Speed": "6300 MB/s", "Form Factor": "M.2 2280", "Warranty": "5 Tahun" }, "images": ["ssd-wd-sn850x"] },
    { "id": "p020", "name": "Kingston NV2 500GB NVMe", "category": "storage", "categoryName": "Storage", "price": 599000, "discountPrice": null, "badge": null, "status": "in-stock", "description": "SSD NVMe terjangkau dengan kapasitas 500GB. Cocok untuk storage tambahan dan boot drive.", "specs": { "Capacity": "500GB", "Interface": "PCIe 4.0 NVMe", "Read Speed": "3500 MB/s", "Write Speed": "2100 MB/s", "Form Factor": "M.2 2280", "Warranty": "3 Tahun" }, "images": ["ssd-kingston-nv2"] },
    { "id": "p021", "name": "Logitech G502 X Plus Wireless", "category": "accessories", "categoryName": "Accessories", "price": 2199000, "discountPrice": 1899000, "badge": "Best Seller", "status": "in-stock", "description": "Mouse gaming wireless dengan sensor HERO 25K dan LIGHTSPEED. Ringan, presisi, dan tahan lama.", "specs": { "Sensor": "HERO 25K", "DPI": "25600", "Weight": "106g", "Battery": "130 Jam", "Connection": "LIGHTSPEED Wireless", "RGB": "Yes" }, "images": ["mouse-g502"] },
    { "id": "p022", "name": "Keychron Q1 Pro Mechanical Keyboard", "category": "accessories", "categoryName": "Accessories", "price": 2499000, "discountPrice": null, "badge": "New Arrival", "status": "in-stock", "description": "Keyboard mechanical wireless dengan switch hot-swappable dan body aluminum. QMK/VIA programmable.", "specs": { "Layout": "75%", "Switch": "Hot-swappable", "Connection": "Bluetooth + 2.4GHz + USB", "Body": "Aluminum", "RGB": "South-facing", "Battery": "4000mAh" }, "images": ["keyboard-keychron"] },
    { "id": "p023", "name": "HyperX Cloud III Gaming Headset", "category": "accessories", "categoryName": "Accessories", "price": 1399000, "discountPrice": 1199000, "badge": null, "status": "in-stock", "description": "Headset gaming dengan driver 53mm dan DTS Spatial Audio. Nyaman digunakan berjam-jam.", "specs": { "Driver": "53mm", "Audio": "DTS Spatial", "Microphone": "Noise-canceling", "Connection": "3.5mm + USB", "RGB": "Yes", "Weight": "335g" }, "images": ["headset-hyperx"] },
    { "id": "p024", "name": "LG UltraGear 27GP850 27\" 2K 165Hz", "category": "monitor", "categoryName": "Monitor", "price": 4999000, "discountPrice": 4599000, "badge": "Best Seller", "status": "in-stock", "description": "Monitor gaming 27 inci QHD dengan panel Nano IPS 165Hz. G-Sync dan FreeSync Premium untuk gaming mulus.", "specs": { "Size": "27\"", "Resolution": "2560x1440", "Panel": "Nano IPS", "Refresh Rate": "165Hz", "Response Time": "1ms", "Sync": "G-Sync + FreeSync" }, "images": ["monitor-lg-ultragear"] },
    { "id": "p025", "name": "Corsair RM850e 850W 80+ Gold", "category": "power-supply", "categoryName": "Power Supply", "price": 1899000, "discountPrice": 1699000, "badge": "Best Seller", "status": "in-stock", "description": "Power supply 850W dengan sertifikasi 80+ Gold. Modular dan fully ATX 3.0 dengan kabel 12VHPWR.", "specs": { "Wattage": "850W", "Efficiency": "80+ Gold", "Modular": "Fully Modular", "Fan": "120mm Hydraulic", "Warranty": "7 Tahun", "Connector": "ATX 3.0 12VHPWR" }, "images": ["psu-corsair-rm850e"] },
    { "id": "p026", "name": "ASUS RT-AX82U WiFi 6 Router", "category": "networking", "categoryName": "Networking", "price": 2799000, "discountPrice": 2499000, "badge": "New Arrival", "status": "in-stock", "description": "Router WiFi 6 gaming dengan kecepatan hingga 5400Mbps. Optimasi untuk gaming online dengan latency rendah.", "specs": { "Standard": "WiFi 6 (802.11ax)", "Speed": "5400 Mbps", "Bands": "Dual-band", "Ports": "4x Gigabit LAN", "Antenna": "4x External", "Feature": "Mobile Game Mode" }, "images": ["router-asus-rtax82u"] }
  ]
};

/* Helper functions */
window.RC = {
  data: window.VOLTIX_DATA,
  formatRupiah: function(n) {
    return 'Rp ' + n.toLocaleString('id-ID');
  },
  getProductById: function(id) {
    return this.data.products.find(function(p) { return p.id === id; });
  },
  getProductsByCategory: function(catId) {
    return this.data.products.filter(function(p) { return p.category === catId; });
  },
  getCategoryById: function(id) {
    return this.data.categories.find(function(c) { return c.id === id; });
  },
  getCurrentPrice: function(p) {
    return p.discountPrice || p.price;
  },
  getDiscountPercent: function(p) {
    if (!p.discountPrice) return 0;
    return Math.round((1 - p.discountPrice / p.price) * 100);
  },
  imageUrl: function(key) {
    var base = window.VOLTIX_BASE || '';
    var map = window.VOLTIX_PHOTOS || {};
    if (map[key]) {
      return map[key].indexOf('http') === 0 ? map[key] : base + map[key];
    }
    return base + 'images/products/' + key + '.svg';
  },
  categoryImageUrl: function(id) {
    var base = window.VOLTIX_BASE || '';
    var map = window.VOLTIX_CAT_PHOTOS || {};
    if (map[id]) {
      return map[id].indexOf('http') === 0 ? map[id] : base + map[id];
    }
    return base + 'images/cat-' + id + '.svg';
  }
};
