-- BUNLO (बुन लो) Seed Catalog SQL
-- Seeds products, variants, and photography matching the reference aesthetic.
-- All primary and foreign keys use canonical 36-character UUIDs.

-- 1. Alpaca Folk Cardigan
INSERT INTO public.products (
    id, slug, title, subtitle, description, category, base_price_cents, currency,
    is_made_to_order, lead_time_days, is_active, fiber_composition, origin_region,
    artisan_group, care_instructions
) VALUES (
    '0192a6c1-5e82-7000-8000-000000000001',
    'alpaca-folk-cardigan',
    'Alpaca Folk Cardigan',
    'Hand-knitted in Cusco highlands with joyous geometric motifs',
    'Masterfully hand-knitted from 100% royal baby alpaca yarn, this statement cardigan features ancestral geometric folk patterns across the yoke and sleeves. Finished with hand-carved sustainable horn buttons and a relaxed, dropped-shoulder silhouette that drapes with tactile grace.',
    'cardigans',
    34000,
    'USD',
    false,
    2,
    true,
    '100% Royal Baby Alpaca',
    'Cusco Highlands, Peru',
    'Kusi Kawsay Women Knitters Cooperative',
    'Dry clean or gentle hand wash in cold water with pH-neutral wool soap. Dry flat on a towel away from direct heat.'
) ON CONFLICT (id) DO NOTHING;

-- Images
INSERT INTO public.product_images (id, product_id, image_url, alt_text, display_order, is_primary) VALUES
('0192a6c1-5e82-7002-8000-000000000001', '0192a6c1-5e82-7000-8000-000000000001', 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1200&q=85', 'Alpaca Folk Cardigan front view', 1, true),
('0192a6c1-5e82-7002-8000-000000000002', '0192a6c1-5e82-7000-8000-000000000001', 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=1200&q=85', 'Alpaca Folk Cardigan stitch texture', 2, false)
ON CONFLICT (id) DO NOTHING;

-- Variants
INSERT INTO public.product_variants (id, product_id, sku, title, size, color, price_adjustment_cents, inventory_count, is_available) VALUES
('0192a6c1-5e82-7001-8000-000000000001', '0192a6c1-5e82-7000-8000-000000000001', 'BUN-CAR-ALP-S', 'Small', 'S', 'Terracotta & Natural Cream', 0, 4, true),
('0192a6c1-5e82-7001-8000-000000000002', '0192a6c1-5e82-7000-8000-000000000001', 'BUN-CAR-ALP-M', 'Medium', 'M', 'Terracotta & Natural Cream', 0, 6, true),
('0192a6c1-5e82-7001-8000-000000000003', '0192a6c1-5e82-7000-8000-000000000001', 'BUN-CAR-ALP-L', 'Large', 'L', 'Terracotta & Natural Cream', 0, 3, true),
('0192a6c1-5e82-7001-8000-000000000004', '0192a6c1-5e82-7000-8000-000000000001', 'BUN-CAR-ALP-XL', 'Extra Large', 'XL', 'Terracotta & Natural Cream', 0, 2, true)
ON CONFLICT (id) DO NOTHING;

-- 2. Chunky Himalayan Cable Pullover
INSERT INTO public.products (
    id, slug, title, subtitle, description, category, base_price_cents, currency,
    is_made_to_order, lead_time_days, is_active, fiber_composition, origin_region,
    artisan_group, care_instructions
) VALUES (
    '0192a6c1-5e82-7000-8000-000000000002',
    'chunky-himalayan-pullover',
    'Chunky Himalayan Cable Pullover',
    'Undyed virgin mountain sheep wool with monumental 8-gauge cables',
    'Knit by hand in the Kullu Valley of Himachal Pradesh using unbleached, undyed highland fleece. Features an imposing honeycomb cable pattern across the chest and heavyweight ribbed hem and cuffs built to withstand deep winter frost.',
    'sweaters',
    28500,
    'USD',
    false,
    2,
    true,
    '100% Pure Virgin Himalayan Sheep Wool',
    'Kullu Valley, Himachal Pradesh',
    'Himalayan Weavers Guild',
    'Spot clean when possible. Hand wash gently in lukewarm water; reshape while damp and dry flat.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.product_images (id, product_id, image_url, alt_text, display_order, is_primary) VALUES
('0192a6c1-5e82-7002-8000-000000000003', '0192a6c1-5e82-7000-8000-000000000002', 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=1200&q=85', 'Chunky Himalayan Cable Pullover', 1, true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.product_variants (id, product_id, sku, title, size, color, price_adjustment_cents, inventory_count, is_available) VALUES
('0192a6c1-5e82-7001-8000-000000000005', '0192a6c1-5e82-7000-8000-000000000002', 'BUN-SWT-HIM-S', 'Small', 'S', 'Natural Oatmeal', 0, 5, true),
('0192a6c1-5e82-7001-8000-000000000006', '0192a6c1-5e82-7000-8000-000000000002', 'BUN-SWT-HIM-M', 'Medium', 'M', 'Natural Oatmeal', 0, 7, true),
('0192a6c1-5e82-7001-8000-000000000007', '0192a6c1-5e82-7000-8000-000000000002', 'BUN-SWT-HIM-L', 'Large', 'L', 'Natural Oatmeal', 0, 4, true)
ON CONFLICT (id) DO NOTHING;

-- 3. Tasseled Andean Heritage Shawl
INSERT INTO public.products (
    id, slug, title, subtitle, description, category, base_price_cents, currency,
    is_made_to_order, lead_time_days, is_active, fiber_composition, origin_region,
    artisan_group, care_instructions
) VALUES (
    '0192a6c1-5e82-7000-8000-000000000003',
    'tasseled-andean-heritage-shawl',
    'Tasseled Andean Heritage Shawl',
    'Generous 210x90cm reversible wrap with hand-knotted fringe',
    'An heirloom wrap of monumental proportions. Woven on a traditional upright backstrap loom, this reversible shawl blends fine merino and baby alpaca in charcoal, terracotta, and soft stone gray. Finished with dense, hand-twisted fringe tassels.',
    'shawls',
    24000,
    'USD',
    false,
    2,
    true,
    '70% Baby Alpaca, 30% Fine Merino Wool',
    'Arequipa, Peru',
    'Chinchero Artisan Collective',
    'Professional eco dry clean recommended.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.product_images (id, product_id, image_url, alt_text, display_order, is_primary) VALUES
('0192a6c1-5e82-7002-8000-000000000004', '0192a6c1-5e82-7000-8000-000000000003', 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=1200&q=85', 'Tasseled Andean Heritage Shawl', 1, true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.product_variants (id, product_id, sku, title, size, color, price_adjustment_cents, inventory_count, is_available) VALUES
('0192a6c1-5e82-7001-8000-000000000008', '0192a6c1-5e82-7000-8000-000000000003', 'BUN-SHW-AND-OS', 'One Size', 'One Size', 'Charcoal & Terracotta', 0, 8, true)
ON CONFLICT (id) DO NOTHING;

-- 4. Colorblock Ribbed Alpaca Muffler
INSERT INTO public.products (
    id, slug, title, subtitle, description, category, base_price_cents, currency,
    is_made_to_order, lead_time_days, is_active, fiber_composition, origin_region,
    artisan_group, care_instructions
) VALUES (
    '0192a6c1-5e82-7000-8000-000000000004',
    'colorblock-ribbed-muffler',
    'Colorblock Ribbed Alpaca Muffler',
    '220cm extra-long brushed scarf in joyful colorways',
    'Spun from cloud-soft brushed alpaca fibers that trap warmth without weight. Featuring expressive colorblock bands of saffron, deep forest, and warm terracotta, this oversized muffler brings radiant warmth to the grayest winter mornings.',
    'mufflers',
    13500,
    'USD',
    false,
    2,
    true,
    '80% Brushed Baby Alpaca, 20% Fine Wool',
    'Sacred Valley, Peru',
    'Awamaki Weaver Alliance',
    'Hand wash cold, dry flat. Steam to refresh fibers.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.product_images (id, product_id, image_url, alt_text, display_order, is_primary) VALUES
('0192a6c1-5e82-7002-8000-000000000005', '0192a6c1-5e82-7000-8000-000000000004', 'https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?auto=format&fit=crop&w=1200&q=85', 'Colorblock Ribbed Alpaca Muffler', 1, true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.product_variants (id, product_id, sku, title, size, color, price_adjustment_cents, inventory_count, is_available) VALUES
('0192a6c1-5e82-7001-8000-000000000009', '0192a6c1-5e82-7000-8000-000000000004', 'BUN-MUF-COL-OS', 'One Size', 'One Size', 'Saffron, Forest & Terracotta', 0, 12, true)
ON CONFLICT (id) DO NOTHING;

-- 5. Nordic Folk Fleece-Lined Mittens
INSERT INTO public.products (
    id, slug, title, subtitle, description, category, base_price_cents, currency,
    is_made_to_order, lead_time_days, is_active, fiber_composition, origin_region,
    artisan_group, care_instructions
) VALUES (
    '0192a6c1-5e82-7000-8000-000000000005',
    'nordic-folk-fleece-mittens',
    'Nordic Folk Fleece-Lined Mittens',
    'Fair Isle stranded knitting with ultra-soft organic cotton fleece interior',
    'Designed for sub-zero alpine conditions. The dense two-ply outer shell blocks wind through traditional stranded colorwork, while an organic brushed cotton fleece lining envelopes hands in cloud-soft insulation. Finished with a snug 2x2 ribbed wrist cuff.',
    'gloves',
    8500,
    'USD',
    false,
    2,
    true,
    'Outer: 100% Highland Wool; Lining: 100% Organic Brushed Cotton',
    'Kashmir Foothills, India',
    'Pahadi Karigar Sangha',
    'Hand wash gently in cool water. Lay flat to dry.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.product_images (id, product_id, image_url, alt_text, display_order, is_primary) VALUES
('0192a6c1-5e82-7002-8000-000000000006', '0192a6c1-5e82-7000-8000-000000000005', 'https://images.unsplash.com/photo-1607344645866-009c320c5ab8?auto=format&fit=crop&w=1200&q=85', 'Nordic Folk Fleece-Lined Mittens', 1, true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.product_variants (id, product_id, sku, title, size, color, price_adjustment_cents, inventory_count, is_available) VALUES
('0192a6c1-5e82-7001-8000-000000000010', '0192a6c1-5e82-7000-8000-000000000005', 'BUN-GLV-NOR-SM', 'Small / Medium', 'S', 'Natural Cream & Terracotta', 0, 9, true),
('0192a6c1-5e82-7001-8000-000000000011', '0192a6c1-5e82-7000-8000-000000000005', 'BUN-GLV-NOR-LXL', 'Large / Extra Large', 'L', 'Natural Cream & Terracotta', 0, 6, true)
ON CONFLICT (id) DO NOTHING;

-- 6. Crochet Strawberry & Blossom Bag Charm
INSERT INTO public.products (
    id, slug, title, subtitle, description, category, base_price_cents, currency,
    is_made_to_order, lead_time_days, is_active, fiber_composition, origin_region,
    artisan_group, care_instructions
) VALUES (
    '0192a6c1-5e82-7000-8000-000000000006',
    'crochet-strawberry-bag-charm',
    'Crochet Strawberry & Blossom Bag Charm',
    'Hand-crocheted heirloom keepsake with solid antique brass clasp',
    'A pocket-sized celebration of artisan joy. Each charm is micro-crocheted by hand using mercerized pima cotton yarn, featuring a ripe red strawberry, tiny white blossom, and deep emerald leaf. Fitted with a heavy solid brass swivel snap hook that clips securely to totes, backpacks, and belt loops.',
    'charms',
    3800,
    'USD',
    false,
    1,
    true,
    '100% Mercerized Pima Cotton, Solid Brass Hardware',
    'Uttarakhand, India',
    'Himalayan Crochet Sisterhood',
    'Spot clean with mild soap and soft damp cloth.'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO public.product_images (id, product_id, image_url, alt_text, display_order, is_primary) VALUES
('0192a6c1-5e82-7002-8000-000000000007', '0192a6c1-5e82-7000-8000-000000000006', 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=1200&q=85', 'Crochet Strawberry & Blossom Bag Charm', 1, true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.product_variants (id, product_id, sku, title, size, color, price_adjustment_cents, inventory_count, is_available) VALUES
('0192a6c1-5e82-7001-8000-000000000012', '0192a6c1-5e82-7000-8000-000000000006', 'BUN-CHM-STR-OS', 'One Size', 'One Size', 'Scarlet & Forest Green', 0, 25, true)
ON CONFLICT (id) DO NOTHING;
