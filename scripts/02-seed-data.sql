-- Insert sample categories
INSERT INTO public.categories (name, slug, description, image_url) VALUES
  ('Electronics', 'electronics', 'Latest gadgets and electronic devices', '/placeholder.svg?height=200&width=300'),
  ('Clothing', 'clothing', 'Fashion and apparel for all occasions', '/placeholder.svg?height=200&width=300'),
  ('Home & Garden', 'home-garden', 'Everything for your home and garden', '/placeholder.svg?height=200&width=300'),
  ('Sports', 'sports', 'Sports equipment and fitness gear', '/placeholder.svg?height=200&width=300');

-- Insert sample products
INSERT INTO public.products (name, slug, description, price, compare_at_price, category_id, image_url, images, inventory_quantity) VALUES
  (
    'Wireless Headphones',
    'wireless-headphones',
    'Premium noise-cancelling wireless headphones with 30-hour battery life',
    199.99,
    249.99,
    (SELECT id FROM public.categories WHERE slug = 'electronics'),
    '/placeholder.svg?height=400&width=400',
    ARRAY['/placeholder.svg?height=400&width=400', '/placeholder.svg?height=400&width=400'],
    50
  ),
  (
    'Smart Watch',
    'smart-watch',
    'Advanced fitness tracking and smart notifications on your wrist',
    299.99,
    399.99,
    (SELECT id FROM public.categories WHERE slug = 'electronics'),
    '/placeholder.svg?height=400&width=400',
    ARRAY['/placeholder.svg?height=400&width=400', '/placeholder.svg?height=400&width=400'],
    25
  ),
  (
    'Cotton T-Shirt',
    'cotton-t-shirt',
    '100% organic cotton t-shirt, comfortable and sustainable',
    29.99,
    39.99,
    (SELECT id FROM public.categories WHERE slug = 'clothing'),
    '/placeholder.svg?height=400&width=400',
    ARRAY['/placeholder.svg?height=400&width=400', '/placeholder.svg?height=400&width=400'],
    100
  ),
  (
    'Running Shoes',
    'running-shoes',
    'Lightweight running shoes with advanced cushioning technology',
    129.99,
    159.99,
    (SELECT id FROM public.categories WHERE slug = 'sports'),
    '/placeholder.svg?height=400&width=400',
    ARRAY['/placeholder.svg?height=400&width=400', '/placeholder.svg?height=400&width=400'],
    75
  );
