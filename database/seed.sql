-- ============================================================================
-- UniBite: Seed Data (Default Admin, Suppliers, Categories, Menu Items,
-- and Explicitly Tagged Sample Evaluation Data for MAE Benchmarking)
-- ============================================================================

USE `unibite_db`;

-- ----------------------------------------------------------------------------
-- 1. Default Admin & Sample Student Accounts
--    Default Admin:   admin@unibite.edu / Admin@1234
--    Sample Students: alex.perera@student.unibite.edu / Student@1234
--                     maya.silva@student.unibite.edu  / Student@1234
--                     liam.fernando@student.unibite.edu / Student@1234
-- ----------------------------------------------------------------------------
INSERT INTO `users` (`id`, `full_name`, `email`, `password_hash`, `role`, `student_id`, `phone`, `department`, `is_active`) VALUES
(1, 'UniBite Administrator', 'admin@unibite.edu', '$2y$10$bj6ajqayJLZ0cQSv3LTrIOXC8pBcUSuLqdiHC6tJmAqg6eRdW2zoe', 'admin', NULL, '+1-555-0100', 'Campus Dining Operations', 1),
(2, 'Alex Perera', 'alex.perera@student.unibite.edu', '$2y$10$hsE2Thjf7CBE1Z9C76/8fOtgzn4RkaI.1huVcdYKQAPamX8WaC9Fi', 'student', 'UNI-2026-001', '+1-555-0141', 'Computer Science', 1),
(3, 'Maya Silva', 'maya.silva@student.unibite.edu', '$2y$10$hsE2Thjf7CBE1Z9C76/8fOtgzn4RkaI.1huVcdYKQAPamX8WaC9Fi', 'student', 'UNI-2026-002', '+1-555-0142', 'Software Engineering', 1),
(4, 'Liam Fernando', 'liam.fernando@student.unibite.edu', '$2y$10$hsE2Thjf7CBE1Z9C76/8fOtgzn4RkaI.1huVcdYKQAPamX8WaC9Fi', 'student', 'UNI-2026-003', '+1-555-0143', 'Business Analytics', 1);

-- ----------------------------------------------------------------------------
-- 2. Canteen Suppliers (Admin-Managed Only)
-- ----------------------------------------------------------------------------
INSERT INTO `suppliers` (`id`, `name`, `contact_person`, `phone`, `email`, `address`, `notes`, `status`) VALUES
(1, 'GreenHarvest Fresh Produce', 'Nadia Patel', '+1-555-0201', 'orders@greenharvest.local', '142 Valley Market Rd, North Campus', 'Daily morning delivery of organic greens, bowls, and salad produce.', 'active'),
(2, 'Campus Hearth Bakery', 'Daniel Brooks', '+1-555-0202', 'bakery@campushearth.local', '88 Artisan Lane, University Town', 'Fresh brioche buns, sourdough, pastries, and wraps baked at 5 AM.', 'active'),
(3, 'SpiceRoute Kitchen Supply', 'Rohan Wijesekera', '+1-555-0203', 'supply@spiceroute.local', '310 Culinary Park, East District', 'Rice bowls, curry spice blends, noodles, and grilled poultry cuts.', 'active'),
(4, 'Roast & Press Beverage Co.', 'Elena Morales', '+1-555-0204', 'hello@roastandpress.local', '54 Roastery Ave, Downtown', 'Specialty cold brew coffee, matcha, and cold-pressed fruit juices.', 'active');

-- ----------------------------------------------------------------------------
-- 3. Food Categories
-- ----------------------------------------------------------------------------
INSERT INTO `food_categories` (`id`, `name`, `slug`, `description`, `display_order`) VALUES
(1, 'Signature Bowls', 'signature-bowls', 'Hearty, balanced campus bowls packed with fresh grains, proteins, and house sauces.', 1),
(2, 'Burgers & Wraps', 'burgers-wraps', 'Hot off the grill burgers, toasted wraps, and crispy sandwiches.', 2),
(3, 'Pasta & Noodles', 'pasta-noodles', 'Comforting wok-tossed noodles and creamy artisan pastas.', 3),
(4, 'Healthy Salads', 'healthy-salads', 'Crisp farm-to-campus salads made fresh to order.', 4),
(5, 'Quick Bites', 'quick-bites', 'Fast, shareable snacks and pastries for between lectures.', 5),
(6, 'Drinks & Coffee', 'drinks-coffee', 'Iced lattes, cold-pressed smoothies, and refreshing teas.', 6);

-- ----------------------------------------------------------------------------
-- 4. Food Items (12 Curated Campus Menu Items)
-- ----------------------------------------------------------------------------
INSERT INTO `food_items`
(`id`, `category_id`, `supplier_id`, `name`, `description`, `price`, `image_url`, `prep_time_minutes`, `stock_quantity`, `low_stock_threshold`, `is_available`, `is_popular`, `is_todays_special`, `is_deleted`)
VALUES
(1, 1, 3, 'Grilled Herb Chicken Rice Bowl', 'Char-grilled rosemary chicken breast over steamed jasmine rice with roasted sweet potato, avocado slices, pickled red onion, and citrus herb drizzle.', 8.50, '/uploads/food/chicken-rice-bowl.jpg', 7, 45, 10, 1, 1, 1, 0),
(2, 1, 3, 'Spiced Teriyaki Tofu Power Bowl', 'Crispy glazed organic tofu served with edamame, sesame broccoli, shredded carrots, and brown rice topped with toasted sesame seeds.', 7.75, '/uploads/food/teriyaki-tofu-bowl.jpg', 6, 32, 8, 1, 1, 0, 0),
(3, 2, 2, 'Smoky Campus Smash Burger', 'Double seared beef patty on toasted brioche with aged cheddar, caramelized onions, crisp lettuce, pickles, and signature smoky UniBite sauce.', 9.25, '/uploads/food/smash-burger.jpg', 8, 38, 10, 1, 1, 1, 0),
(4, 2, 2, 'Crispy Peri-Peri Chicken Wrap', 'Spiced crispy chicken strips wrapped in warm whole-wheat flatbread with crunchy slaw, tomato, and creamy garlic yogurt dressing.', 7.50, '/uploads/food/peri-peri-wrap.jpg', 5, 40, 10, 1, 1, 0, 0),
(5, 3, 3, 'Creamy Pesto Penne Pasta', 'Al dente penne tossed in basil-walnut pesto cream sauce with sun-dried tomatoes, baby spinach, and shaved parmesan.', 8.20, '/uploads/food/pesto-penne.jpg', 7, 28, 8, 1, 0, 1, 0),
(6, 3, 3, 'Wok-Fired Chili Garlic Noodles', 'Stir-fried egg noodles with bell peppers, bok choy, spring onions, and savory chili-garlic soy glaze.', 7.40, '/uploads/food/chili-noodles.jpg', 6, 35, 10, 1, 1, 0, 0),
(7, 4, 1, 'Mediterranean Harvest Quinoa Salad', 'Tri-color quinoa, cherry tomatoes, cucumber, kalamata olives, crumbled feta, roasted chickpeas, and lemon oregano vinaigrette.', 7.90, '/uploads/food/quinoa-salad.jpg', 4, 25, 8, 1, 0, 0, 0),
(8, 4, 1, 'Avocado Crunch Caesar Salad', 'Baby romaine, creamy avocado, sourdough herb croutons, shaved parmesan, and light roasted garlic Caesar dressing.', 7.25, '/uploads/food/caesar-salad.jpg', 4, 8, 10, 1, 0, 0, 0),
(9, 5, 2, 'Truffle Parmesan Seasoned Fries', 'Golden crisp skin-on potato fries tossed with rosemary sea salt, grated parmesan, and roasted garlic aioli dip.', 4.50, '/uploads/food/parmesan-fries.jpg', 4, 60, 12, 1, 1, 0, 0),
(10, 5, 2, 'Warm Spin & Feta Puff Pastry', 'Flaky golden butter pastry filled with seasoned baby spinach, Greek feta, and toasted pine nuts.', 4.25, '/uploads/food/spinach-pastry.jpg', 3, 22, 8, 1, 0, 0, 0),
(11, 6, 4, 'Iced Caramel Oat Latte', 'Double-shot campus roast espresso poured over creamy oat milk, ice, and house-made salted caramel syrup.', 4.80, '/uploads/food/iced-caramel-latte.jpg', 3, 55, 10, 1, 1, 1, 0),
(12, 6, 4, 'Mango Passion Fruit Cooler', 'Freshly blended Alphonso mango and tangy passion fruit shaken with chilled mint and sparkling citrus.', 4.40, '/uploads/food/mango-cooler.jpg', 2, 42, 10, 1, 0, 0, 0);

-- ----------------------------------------------------------------------------
-- 5. Sample Evaluation Orders (CLEARLY FLAGGED is_sample_data = 1)
--    Used strictly to demonstrate historical analytics & MAE waiting-time
--    accuracy evaluation. Never presented as live/real customer orders.
-- ----------------------------------------------------------------------------
INSERT INTO `orders`
(`id`, `order_number`, `user_id`, `total_amount`, `status`, `notes`, `is_sample_data`, `placed_at`, `confirmed_at`, `preparing_started_at`, `ready_at`, `completed_at`)
VALUES
(1, 'UB-SAMPLE-001', 2, 13.30, 'Completed', 'Sample MAE evaluation order #1', 1,
 DATE_SUB(NOW(), INTERVAL 3 DAY) - INTERVAL 40 MINUTE,
 DATE_SUB(NOW(), INTERVAL 3 DAY) - INTERVAL 39 MINUTE,
 DATE_SUB(NOW(), INTERVAL 3 DAY) - INTERVAL 38 MINUTE,
 DATE_SUB(NOW(), INTERVAL 3 DAY) - INTERVAL 30 MINUTE,
 DATE_SUB(NOW(), INTERVAL 3 DAY) - INTERVAL 28 MINUTE),

(2, 'UB-SAMPLE-002', 3, 13.75, 'Completed', 'Sample MAE evaluation order #2', 1,
 DATE_SUB(NOW(), INTERVAL 3 DAY) - INTERVAL 35 MINUTE,
 DATE_SUB(NOW(), INTERVAL 3 DAY) - INTERVAL 34 MINUTE,
 DATE_SUB(NOW(), INTERVAL 3 DAY) - INTERVAL 29 MINUTE,
 DATE_SUB(NOW(), INTERVAL 3 DAY) - INTERVAL 20 MINUTE,
 DATE_SUB(NOW(), INTERVAL 3 DAY) - INTERVAL 18 MINUTE),

(3, 'UB-SAMPLE-003', 4, 8.20, 'Completed', 'Sample MAE evaluation order #3', 1,
 DATE_SUB(NOW(), INTERVAL 2 DAY) - INTERVAL 50 MINUTE,
 DATE_SUB(NOW(), INTERVAL 2 DAY) - INTERVAL 49 MINUTE,
 DATE_SUB(NOW(), INTERVAL 2 DAY) - INTERVAL 48 MINUTE,
 DATE_SUB(NOW(), INTERVAL 2 DAY) - INTERVAL 41 MINUTE,
 DATE_SUB(NOW(), INTERVAL 2 DAY) - INTERVAL 39 MINUTE),

(4, 'UB-SAMPLE-004', 2, 11.90, 'Completed', 'Sample MAE evaluation order #4', 1,
 DATE_SUB(NOW(), INTERVAL 2 DAY) - INTERVAL 46 MINUTE,
 DATE_SUB(NOW(), INTERVAL 2 DAY) - INTERVAL 45 MINUTE,
 DATE_SUB(NOW(), INTERVAL 2 DAY) - INTERVAL 40 MINUTE,
 DATE_SUB(NOW(), INTERVAL 2 DAY) - INTERVAL 34 MINUTE,
 DATE_SUB(NOW(), INTERVAL 2 DAY) - INTERVAL 32 MINUTE),

(5, 'UB-SAMPLE-005', 3, 16.00, 'Completed', 'Sample MAE evaluation order #5', 1,
 DATE_SUB(NOW(), INTERVAL 1 DAY) - INTERVAL 60 MINUTE,
 DATE_SUB(NOW(), INTERVAL 1 DAY) - INTERVAL 59 MINUTE,
 DATE_SUB(NOW(), INTERVAL 1 DAY) - INTERVAL 57 MINUTE,
 DATE_SUB(NOW(), INTERVAL 1 DAY) - INTERVAL 46 MINUTE,
 DATE_SUB(NOW(), INTERVAL 1 DAY) - INTERVAL 44 MINUTE),

(6, 'UB-SAMPLE-006', 4, 7.50, 'Completed', 'Sample MAE evaluation order #6', 1,
 DATE_SUB(NOW(), INTERVAL 1 DAY) - INTERVAL 55 MINUTE,
 DATE_SUB(NOW(), INTERVAL 1 DAY) - INTERVAL 54 MINUTE,
 DATE_SUB(NOW(), INTERVAL 1 DAY) - INTERVAL 45 MINUTE,
 DATE_SUB(NOW(), INTERVAL 1 DAY) - INTERVAL 40 MINUTE,
 DATE_SUB(NOW(), INTERVAL 1 DAY) - INTERVAL 38 MINUTE);

INSERT INTO `order_items` (`order_id`, `food_item_id`, `food_name_snapshot`, `unit_price`, `quantity`, `prep_time_minutes`, `subtotal`) VALUES
(1, 1, 'Grilled Herb Chicken Rice Bowl', 8.50, 1, 7, 8.50),
(1, 11, 'Iced Caramel Oat Latte', 4.80, 1, 3, 4.80),
(2, 3, 'Smoky Campus Smash Burger', 9.25, 1, 8, 9.25),
(2, 9, 'Truffle Parmesan Seasoned Fries', 4.50, 1, 4, 4.50),
(3, 5, 'Creamy Pesto Penne Pasta', 8.20, 1, 7, 8.20),
(4, 4, 'Crispy Peri-Peri Chicken Wrap', 7.50, 1, 5, 7.50),
(4, 12, 'Mango Passion Fruit Cooler', 4.40, 1, 2, 4.40),
(5, 1, 'Grilled Herb Chicken Rice Bowl', 8.50, 1, 7, 8.50),
(5, 4, 'Crispy Peri-Peri Chicken Wrap', 7.50, 1, 5, 7.50),
(6, 4, 'Crispy Peri-Peri Chicken Wrap', 7.50, 1, 5, 7.50);

INSERT INTO `queue`
(`order_id`, `queue_date`, `queue_sequence`, `queue_number`, `queue_position`, `queue_status`, `estimated_prep_minutes`, `estimated_wait_minutes`, `joined_at`, `started_at`, `completed_at`)
VALUES
(1, DATE(DATE_SUB(NOW(), INTERVAL 3 DAY)), 1, 'Q-001', NULL, 'Completed', 8.50, 8.50,
 DATE_SUB(NOW(), INTERVAL 3 DAY) - INTERVAL 40 MINUTE,
 DATE_SUB(NOW(), INTERVAL 3 DAY) - INTERVAL 38 MINUTE,
 DATE_SUB(NOW(), INTERVAL 3 DAY) - INTERVAL 28 MINUTE),
(2, DATE(DATE_SUB(NOW(), INTERVAL 3 DAY)), 2, 'Q-002', NULL, 'Completed', 10.00, 14.00,
 DATE_SUB(NOW(), INTERVAL 3 DAY) - INTERVAL 35 MINUTE,
 DATE_SUB(NOW(), INTERVAL 3 DAY) - INTERVAL 29 MINUTE,
 DATE_SUB(NOW(), INTERVAL 3 DAY) - INTERVAL 18 MINUTE),
(3, DATE(DATE_SUB(NOW(), INTERVAL 2 DAY)), 1, 'Q-001', NULL, 'Completed', 7.00, 7.00,
 DATE_SUB(NOW(), INTERVAL 2 DAY) - INTERVAL 50 MINUTE,
 DATE_SUB(NOW(), INTERVAL 2 DAY) - INTERVAL 48 MINUTE,
 DATE_SUB(NOW(), INTERVAL 2 DAY) - INTERVAL 39 MINUTE),
(4, DATE(DATE_SUB(NOW(), INTERVAL 2 DAY)), 2, 'Q-002', NULL, 'Completed', 6.00, 10.50,
 DATE_SUB(NOW(), INTERVAL 2 DAY) - INTERVAL 46 MINUTE,
 DATE_SUB(NOW(), INTERVAL 2 DAY) - INTERVAL 40 MINUTE,
 DATE_SUB(NOW(), INTERVAL 2 DAY) - INTERVAL 32 MINUTE),
(5, DATE(DATE_SUB(NOW(), INTERVAL 1 DAY)), 1, 'Q-001', NULL, 'Completed', 9.50, 9.50,
 DATE_SUB(NOW(), INTERVAL 1 DAY) - INTERVAL 60 MINUTE,
 DATE_SUB(NOW(), INTERVAL 1 DAY) - INTERVAL 57 MINUTE,
 DATE_SUB(NOW(), INTERVAL 1 DAY) - INTERVAL 44 MINUTE),
(6, DATE(DATE_SUB(NOW(), INTERVAL 1 DAY)), 2, 'Q-002', NULL, 'Completed', 5.00, 13.50,
 DATE_SUB(NOW(), INTERVAL 1 DAY) - INTERVAL 55 MINUTE,
 DATE_SUB(NOW(), INTERVAL 1 DAY) - INTERVAL 45 MINUTE,
 DATE_SUB(NOW(), INTERVAL 1 DAY) - INTERVAL 38 MINUTE);

INSERT INTO `order_timing_records`
(`order_id`, `estimated_prep_time_minutes`, `initial_estimated_wait_minutes`, `current_estimated_wait_minutes`, `prep_started_at`, `ready_at`, `completed_at`, `actual_prep_time_minutes`, `actual_wait_time_minutes`, `absolute_error_minutes`, `is_sample_data`)
VALUES
(1, 8.50, 8.50, 0.00,
 DATE_SUB(NOW(), INTERVAL 3 DAY) - INTERVAL 38 MINUTE,
 DATE_SUB(NOW(), INTERVAL 3 DAY) - INTERVAL 30 MINUTE,
 DATE_SUB(NOW(), INTERVAL 3 DAY) - INTERVAL 28 MINUTE,
 8.00, 10.00, 1.50, 1),
(2, 10.00, 14.00, 0.00,
 DATE_SUB(NOW(), INTERVAL 3 DAY) - INTERVAL 29 MINUTE,
 DATE_SUB(NOW(), INTERVAL 3 DAY) - INTERVAL 20 MINUTE,
 DATE_SUB(NOW(), INTERVAL 3 DAY) - INTERVAL 18 MINUTE,
 9.00, 15.00, 1.00, 1),
(3, 7.00, 7.00, 0.00,
 DATE_SUB(NOW(), INTERVAL 2 DAY) - INTERVAL 48 MINUTE,
 DATE_SUB(NOW(), INTERVAL 2 DAY) - INTERVAL 41 MINUTE,
 DATE_SUB(NOW(), INTERVAL 2 DAY) - INTERVAL 39 MINUTE,
 7.00, 9.00, 2.00, 1),
(4, 6.00, 10.50, 0.00,
 DATE_SUB(NOW(), INTERVAL 2 DAY) - INTERVAL 40 MINUTE,
 DATE_SUB(NOW(), INTERVAL 2 DAY) - INTERVAL 34 MINUTE,
 DATE_SUB(NOW(), INTERVAL 2 DAY) - INTERVAL 32 MINUTE,
 6.00, 12.00, 1.50, 1),
(5, 9.50, 9.50, 0.00,
 DATE_SUB(NOW(), INTERVAL 1 DAY) - INTERVAL 57 MINUTE,
 DATE_SUB(NOW(), INTERVAL 1 DAY) - INTERVAL 46 MINUTE,
 DATE_SUB(NOW(), INTERVAL 1 DAY) - INTERVAL 44 MINUTE,
 11.00, 14.00, 4.50, 1),
(6, 5.00, 13.50, 0.00,
 DATE_SUB(NOW(), INTERVAL 1 DAY) - INTERVAL 45 MINUTE,
 DATE_SUB(NOW(), INTERVAL 1 DAY) - INTERVAL 40 MINUTE,
 DATE_SUB(NOW(), INTERVAL 1 DAY) - INTERVAL 38 MINUTE,
 5.00, 15.00, 1.50, 1);

-- Welcome notifications for sample students
INSERT INTO `notifications` (`user_id`, `order_id`, `type`, `title`, `message`, `is_read`) VALUES
(2, NULL, 'system', 'Welcome to UniBite!', 'Skip the canteen line! Order ahead and track your live FIFO queue position in real time.', 0),
(3, NULL, 'system', 'Welcome to UniBite!', 'Browse Today\'s Specials and see accurate estimated waiting times before you order.', 0);
