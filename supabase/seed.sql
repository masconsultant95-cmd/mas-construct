-- MAS CONSTRUCT HUB EXTENDED SEED SCRIPT
-- Populates all tables with multiple sample records for testing.

BEGIN;

-- 1. TAXONOMIES (CATEGORIES)
INSERT INTO public.project_categories (slug, name, description, image) VALUES
('residential', 'Residential Construction', 'Luxury villas and apartment complexes.', 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg'),
('commercial', 'Commercial Buildings', 'State-of-the-art office spaces and retail centers.', 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg'),
('industrial', 'Industrial Facilities', 'Warehouses and manufacturing plants.', 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg'),
('infrastructure', 'Infrastructure', 'Bridges, roads, and urban development projects.', 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg'),
('renovation', 'Renovation & Retrofit', 'Modernizing existing structures with sustainable tech.', 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.blog_categories (slug, name) VALUES
('news', 'Company News'),
('technology', 'Construction Tech'),
('sustainability', 'Green Building'),
('design', 'Architectural Design'),
('safety', 'Site Safety & Standards')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.tags (slug, name) VALUES
('modern', 'Modern Design'),
('sustainable', 'Sustainable'),
('innovation', 'Innovation'),
('eco-friendly', 'Eco-Friendly'),
('smart-home', 'Smart Home'),
('urban', 'Urban Living')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.departments (slug, name) VALUES
('engineering', 'Engineering'),
('management', 'Project Management'),
('operations', 'Operations'),
('finance', 'Finance & Procurement'),
('hr', 'Human Resources'),
('design-dept', 'Architecture & Design')
ON CONFLICT (slug) DO NOTHING;

-- 2. SERVICES
INSERT INTO public.services (slug, title, number, short_desc, body, image, is_featured, sort_order) VALUES
('general-contracting', 'General Contracting', '01', 'Complete construction management from start to finish.', 'We handle all aspects of the construction process, ensuring quality and timeliness.', 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg', true, 1),
('interior-design', 'Interior Design', '02', 'Creating functional and beautiful interior spaces.', 'Our design team works closely with clients to bring their vision to life.', 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg', true, 2),
('structural-engineering', 'Structural Engineering', '03', 'Safe and efficient structural solutions.', 'Providing expert engineering services for complex projects.', 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg', false, 3),
('project-consultancy', 'Project Consultancy', '04', 'Strategic planning and expert advice.', 'Guiding your project from conception to successful completion.', 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg', false, 4),
('mep-services', 'MEP Engineering', '05', 'Mechanical, Electrical, and Plumbing solutions.', 'Delivering integrated building systems for modern living.', 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg', true, 5),
('landscape-design', 'Landscape Design', '06', 'Exterior spaces that breathe life.', 'Transforming surroundings into green sanctuaries.', 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg', false, 6),
('sustainability-audit', 'Sustainability Audit', '07', 'Optimizing energy and environmental impact.', 'Helping projects achieve LEED and local green certifications.', 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg', true, 7),
('facade-engineering', 'Facade Engineering', '08', 'The art and science of the building envelope.', 'Specialized design for glass, stone, and composite facades.', 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg', false, 8),
('smart-integration', 'Smart Building Integration', '09', 'Future-proofing with IoT and automation.', 'Integrating smart controls for energy, security, and comfort.', 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg', true, 9),
('urban-planning', 'Urban Planning', '10', 'Master planning for large-scale developments.', 'Creating cohesive communities and infrastructure maps.', 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg', false, 10),
('pre-construction', 'Pre-Construction Planning', '11', 'Feasibility and cost management software.', 'Ensuring financial and technical success before the first stone.', 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg', false, 11)
ON CONFLICT (slug) DO NOTHING;

-- 3. PROJECTS
INSERT INTO public.projects (slug, title, category_id, cover_image, client, location, year, scope, status, body, is_featured) 
VALUES
('luxury-villa-marina', 'The Marina Residence', (SELECT id FROM public.project_categories WHERE slug = 'residential' LIMIT 1), 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg', 'Emaar Properties', 'Dubai Marina, UAE', 2024, 'Design & Build', 'Completed', 'A ultra-luxury waterfront villa.', true),
('tech-office-tower', 'Apex Tower HQ', (SELECT id FROM public.project_categories WHERE slug = 'commercial' LIMIT 1), 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg', 'Apex Global', 'Business Bay, Dubai', 2023, 'Full Construction', 'In Progress', 'A 50-story smart office tower.', true),
('eco-resort-saadiyat', 'Green Oasis Resort', (SELECT id FROM public.project_categories WHERE slug = 'residential' LIMIT 1), 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg', 'Aldar', 'Saadiyat Island, Abu Dhabi', 2022, 'Sustainable Building', 'Completed', 'An eco-friendly resort project.', false),
('industrial-park-kizad', 'Logistics Mega-Hub', (SELECT id FROM public.project_categories WHERE slug = 'industrial' LIMIT 1), 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg', 'KIZAD', 'Abu Dhabi, UAE', 2023, 'Steel Structure', 'Completed', 'A massive logistics facility.', false),
('urban-bridge-link', 'Crystal Gateway Bridge', (SELECT id FROM public.project_categories WHERE slug = 'infrastructure' LIMIT 1), 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg', 'Roads & Transport Authority', 'Riyadh, KSA', 2024, 'Civil Engineering', 'Planning', 'An iconic cantilever bridge.', true)
ON CONFLICT (slug) DO NOTHING;

-- 4. POSTS
INSERT INTO public.posts (slug, title, excerpt, featured_image, category_id, body, is_published, published_at)
VALUES
('smart-city-tech', 'How AI is Building Smart Cities', 'Exploring the intersection of data and construction.', 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg', (SELECT id FROM public.blog_categories WHERE slug = 'technology' LIMIT 1), 'AI is no longer a dream in construction...', true, now()),
('green-concrete-innovation', 'The Rise of Green Concrete', 'Reducing carbon footprints, one block at a time.', 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg', (SELECT id FROM public.blog_categories WHERE slug = 'sustainability' LIMIT 1), 'Sustainability is at the heart of MAS Construct...', true, now() - interval '2 days'),
('modern-architecture-trends', 'Top Design Trends for 2024', 'What leading architects are focusing on today.', 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg', (SELECT id FROM public.blog_categories WHERE slug = 'design' LIMIT 1), 'Minimalism and biophilic design take the lead...', true, now() - interval '5 days'),
('safety-first-onsite', 'Safety Standards in UAE Sites', 'A look at our zero-incident policy and milestones.', 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg', (SELECT id FROM public.blog_categories WHERE slug = 'safety' LIMIT 1), 'Worker safety is our number one priority...', true, now() - interval '10 days')
ON CONFLICT (slug) DO NOTHING;

-- 5. JOBS
INSERT INTO public.jobs (slug, title, department_id, location, type, description, requirements, benefits)
VALUES
('snr-proj-mgr', 'Senior Project Manager', (SELECT id FROM public.departments WHERE slug = 'management' LIMIT 1), 'Dubai, UAE', 'Full-time', 'Lead large-scale construction projects.', '10+ years experience, PMP certified.', 'Competitive salary, health insurance.'),
('structural-engineer-mid', 'Structural Engineer', (SELECT id FROM public.departments WHERE slug = 'engineering' LIMIT 1), 'Abu Dhabi, UAE', 'Full-time', 'Design complex load-bearing systems.', '5 years UAE experience, CAD & Revit mastery.', 'Relocation package, annual bonus.'),
('site-supervisor-riyadh', 'Site Supervisor', (SELECT id FROM public.departments WHERE slug = 'operations' LIMIT 1), 'Riyadh, Saudi Arabia', 'Contract', 'Oversee daily site operations and safety.', 'Site management diploma, driving license.', 'Transportation and housing provided.'),
('bim-coordinator', 'BIM Coordinator', (SELECT id FROM public.departments WHERE slug = 'design-dept' LIMIT 1), 'Dubai, UAE', 'Full-time', 'Manage digital building information models.', 'Mastery of BIM software and protocols.', 'Premium office environment, training budget.')
ON CONFLICT (slug) DO NOTHING;

-- 6. TEAM
INSERT INTO public.team_members (name, position, photo, bio, sort_order) VALUES
('John Smith', 'CEO & Founder', 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg', '20 years of experience in the construction industry.', 1),
('Sarah Johnson', 'Head of Design', 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg', 'Award-winning architect with a passion for sustainability.', 2),
('Ahmed Noor', 'Chief Engineer', 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg', 'Structural expert with a record of iconic skyscrapers.', 3),
('Elena Rossi', 'Director of Operations', 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg', 'Logistics and site management veteran.', 4)
ON CONFLICT DO NOTHING;

-- 7. CLIENTS
INSERT INTO public.clients (name, logo, year) VALUES
('Emirates Airlines', 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg', 2022),
('EMAAR', 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg', 2021),
('Aldar Properties', 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg', 2023),
('Mubadala', 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg', 2020),
('Abu Dhabi Global Market', 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg', 2022),
('NEOM', 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg', 2024),
('Red Sea Global', 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg', 2023),
('DP World', 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg', 2021),
('DAMAC Properties', 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg', 2019),
('DEWA', 'https://res.cloudinary.com/dwcvclj3n/image/upload/v1777048753/media/i2mo5mbsz610ltmehzaw.jpg', 2024)
ON CONFLICT DO NOTHING;

-- 8. STATS & COUNTRIES
INSERT INTO public.stats (key, label, value, suffix, icon) VALUES
('projects-done', 'Projects Completed', 150, '+', 'CheckCircle'),
('happy-clients', 'Happy Clients', 85, '%', 'Users'),
('team-size', 'Experts on Board', 45, '', 'HardHat'),
('years-inc', 'Years of Excellence', 15, '', 'Trophy')
ON CONFLICT (key) DO NOTHING;

INSERT INTO public.countries (name, code, projects_count) VALUES
('United Arab Emirates', 'AE', 120),
('Saudi Arabia', 'SA', 45),
('Egypt', 'EG', 30),
('Qatar', 'QA', 25),
('Oman', 'OM', 15)
ON CONFLICT DO NOTHING;

-- 9. TIMELINE
INSERT INTO public.timeline_events (year, title, description, sort_order) VALUES
(2010, 'Company Founded', 'Started with a small team in Dubai.', 1),
(2015, 'Expansion', 'Opened our second office and reached 50 projects.', 2),
(2018, 'Global Outreach', 'First international project signed in Riyadh.', 3),
(2023, 'Sustainability Award', 'Named Green Builder of the Year.', 4)
ON CONFLICT DO NOTHING;

-- 10. INBOX (Applications & Messages)
INSERT INTO public.job_applications (job_id, name, email, phone, status, cover_letter, cv_url)
VALUES
((SELECT id FROM public.jobs LIMIT 1), 'Ahmed Khaled', 'ahmed@test.com', '+971 50 123 4567', 'new', 'I am excited to apply for this position.', 'https://res.cloudinary.com/dwcvclj3n/raw/upload/v1777037765/cvs/iqb470t55gaduik1d2pg.pdf'),
((SELECT id FROM public.jobs LIMIT 1), 'Maria Lopez', 'maria@example.com', '+971 55 987 6543', 'reviewing', 'I have a strong background in site supervision.', 'https://res.cloudinary.com/dwcvclj3n/raw/upload/v1777037765/cvs/iqb470t55gaduik1d2pg.pdf'),
((SELECT id FROM public.jobs ORDER BY id DESC LIMIT 1), 'Sam Wilson', 'sam@example.com', '+966 50 444 3322', 'interview', 'Ready to relocate for the BIM Coordinator role.', 'https://res.cloudinary.com/dwcvclj3n/raw/upload/v1777037765/cvs/iqb470t55gaduik1d2pg.pdf')
ON CONFLICT DO NOTHING;

INSERT INTO public.contact_messages (name, email, subject, message, is_read) VALUES
('Fatimah Zahra', 'fatimah@example.com', 'Partnership Inquiry', 'Potential collaboration on Riyadh projects?', true),
('Omar Hassan', 'omar@example.com', 'Service Quote', 'Quote for villa renovation in Dubai?', false),
('David Miller', 'david@example.com', 'Technical Question', 'Interested in your MEP consulting services.', false)
ON CONFLICT DO NOTHING;

COMMIT;
