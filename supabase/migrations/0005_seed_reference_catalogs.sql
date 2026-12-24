insert into public.allergens (code, label_en, label_ur, is_custom)
values
  ('peanuts', 'Peanuts', 'مونگ پھلی', false),
  ('tree_nuts', 'Tree Nuts', 'خشک میوہ جات', false),
  ('dairy', 'Dairy', 'ڈیری / دودھ', false),
  ('eggs', 'Eggs', 'انڈے', false),
  ('gluten', 'Wheat / Gluten', 'گندم / گلوٹن', false),
  ('soy', 'Soy', 'سویا', false),
  ('sesame', 'Sesame', 'تل', false),
  ('fish', 'Fish', 'مچھلی', false),
  ('shellfish', 'Shellfish', 'شیل فش', false),
  ('other_custom', 'Other (custom)', 'دیگر', true)
on conflict (code) do nothing;

insert into public.dietary_restrictions (code, label_en, label_ur)
values
  ('halal', 'Halal', 'حلال'),
  ('vegetarian', 'Vegetarian', 'سبزی خور'),
  ('vegan', 'Vegan', 'ویگن'),
  ('pescatarian', 'Pescatarian', 'مچھلی اور سبزیاں'),
  ('low_sodium', 'Low Sodium', 'کم نمک'),
  ('gluten_free', 'Gluten-Free', 'گلوٹن فری'),
  ('dairy_free', 'Dairy-Free', 'ڈیری فری'),
  ('mediterranean', 'Mediterranean-style', 'بحیرہ روم طرز')
on conflict (code) do nothing;

insert into public.nutrition_sources (name, source_type, license_note, url)
values
  ('USDA FoodData Central', 'verified_db', 'Reference nutrition source; verify individual data records and attribution before publication.', 'https://fdc.nal.usda.gov/'),
  ('Internal Recipe Estimate', 'internal_recipe', 'Calculated estimate from recipe ingredients; not a laboratory measurement.', null),
  ('AI Generated Estimate', 'ai_estimate', 'Model-generated estimate requiring user review; not a verified nutrition fact.', null)
on conflict do nothing;
