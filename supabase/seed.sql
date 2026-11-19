-- Seed: mirrors the content currently hard-coded in src/data/*.ts so the site looks
-- identical after the switch to the database. Safe to re-run on an empty database only.

insert into public.profile (
  full_name, job_title, positioning, headline, intro, about_sections, location,
  email, github_url, linkedin_url, selected_technologies
) values (
  'Amare Ushule Anja',
  'Software Engineer',
  'Full-Stack & Enterprise Application Developer',
  'Building modern digital solutions, enterprise applications, and scalable web technologies.',
  $$I am a software engineer based in Addis Ababa. My background spans network and database support, database administration, and web application development, and I am pursuing postgraduate research in network and security.$$,
  $$[
    {"heading": "Background", "body": "I am a software engineer based in Addis Ababa, Ethiopia. My career began in network and database support, moved into database administration, and now centers on web and application development at Ethiopian Electric Power."},
    {"heading": "Education", "body": "I hold a BSc in Software Engineering and am pursuing an MSc in Computer Science, specializing in Network and Security, at Addis Ababa University."},
    {"heading": "What interests me", "body": "I enjoy full-stack development, enterprise systems, and the way databases, networks and security shape how software behaves in production."},
    {"heading": "How I work", "body": "I prefer simple, maintainable solutions over clever ones, and I treat security and reliability as design decisions from the start rather than afterthoughts."},
    {"heading": "Where I am heading", "body": "I am building toward research in the cybersecurity of critical infrastructure, including power systems, and toward engineering work that combines artificial intelligence with security."}
  ]$$::jsonb,
  'Addis Ababa, Ethiopia',
  'amirushule@gmail.com',
  'https://github.com/AmareUshule',
  'https://www.linkedin.com/in/mamareu/',
  array['React', 'TypeScript', 'Java', 'Spring Boot', 'ASP.NET Core', 'PostgreSQL', 'Oracle', 'Docker']
);

-- Experience (dates intentionally empty until verified)
insert into public.experience (organization, title, summary, sort_order) values
  ('Ethiopian Electric Power', 'Software Engineer', $$Web and digital platform engineering at Ethiopia’s national electric utility.$$, 1),
  ('CELL TELL', 'Database Expert / Junior DBA', 'Database administration and support.', 2),
  ('Wolaita Sodo Mazegaja', 'Junior Network and Database Support', 'Network and database support.', 3);

insert into public.education (degree, field, institution, status, sort_order) values
  ('MSc in Computer Science', 'Network and Security', 'Addis Ababa University', 'In progress', 1),
  ('BSc in Software Engineering', 'Software Engineering', null, 'Completed', 2);

-- Skills
insert into public.skill_categories (slug, label, description, icon, sort_order) values
  ('frontend', 'Frontend', 'Interfaces and client-side applications for the web.', 'layout-dashboard', 1),
  ('backend', 'Backend', 'Server-side applications, APIs and enterprise systems.', 'server', 2),
  ('mobile', 'Mobile', 'Cross-platform mobile applications.', 'smartphone', 3),
  ('database', 'Databases', 'Relational, NoSQL and distributed data systems, and their administration.', 'database', 4),
  ('cloud-devops', 'Cloud & DevOps', 'Version control, containers, delivery pipelines and cloud platforms.', 'cloud', 5),
  ('networking', 'Networking', 'Network administration and support.', 'network', 6),
  ('cybersecurity', 'Cybersecurity', 'Security practice and postgraduate study in network and security.', 'shield-check', 7),
  ('web-admin', 'Web Administration', 'Running, optimizing and improving the discoverability of websites.', 'globe', 8),
  ('research', 'Research & Emerging', 'Areas of ongoing study and exploration.', 'flask-conical', 9);

insert into public.skills (category_id, name, sort_order)
select c.id, s.name, s.ord
from (values
  ('frontend', 'HTML5', 1), ('frontend', 'CSS3', 2), ('frontend', 'JavaScript', 3),
  ('frontend', 'TypeScript', 4), ('frontend', 'Angular', 5), ('frontend', 'React', 6),
  ('backend', 'Java', 1), ('backend', 'Spring Boot', 2), ('backend', 'C#', 3),
  ('backend', 'ASP.NET Core', 4), ('backend', 'Python', 5), ('backend', 'RESTful APIs', 6),
  ('backend', 'Enterprise Systems', 7),
  ('mobile', 'Flutter', 1), ('mobile', 'Dart', 2),
  ('database', 'Oracle Database', 1), ('database', 'MySQL', 2), ('database', 'PostgreSQL', 3),
  ('database', 'SQL Server', 4), ('database', 'MongoDB', 5), ('database', 'NoSQL', 6),
  ('database', 'Distributed Database Systems', 7), ('database', 'Database Administration', 8),
  ('cloud-devops', 'Git', 1), ('cloud-devops', 'GitHub', 2), ('cloud-devops', 'Docker', 3),
  ('cloud-devops', 'CI/CD fundamentals', 4), ('cloud-devops', 'Firebase', 5),
  ('cloud-devops', 'Supabase', 6), ('cloud-devops', 'Cloud Technologies', 7),
  ('networking', 'Network Administration', 1),
  ('cybersecurity', 'Cybersecurity', 1),
  ('web-admin', 'Website Administration', 1), ('web-admin', 'WordPress', 2), ('web-admin', 'SEO', 3),
  ('web-admin', 'Web Performance Optimization', 4), ('web-admin', 'UI/UX', 5),
  ('research', 'Distributed Computing', 1), ('research', 'Network and Security Research', 2)
) as s(cat, name, ord)
join public.skill_categories c on c.slug = s.cat;

-- Research interests
insert into public.research_interests (title, description, sort_order) values
  ('Artificial Intelligence in Cybersecurity', 'Applying machine learning to detect, analyze and respond to security threats.', 1),
  ('Critical Infrastructure Security', 'Protecting the systems that societies and economies depend on.', 2),
  ('SCADA and Industrial Control Systems', 'Security of the control systems that operate physical processes.', 3),
  ('Power System Cybersecurity', 'Cyber resilience for electric power generation, transmission and distribution.', 4),
  ('Distributed Computing', 'Designing and reasoning about systems that run across many machines.', 5),
  ('Network Security', 'Securing network architectures, protocols and traffic.', 6),
  ('Enterprise Database Systems', 'Reliability, performance and security of large-scale data platforms.', 7);

-- Projects: all six are published so the site is unchanged. Status stays honest:
-- only the portfolio is 'in-progress'; the rest are placeholders until you add details.
insert into public.projects (slug, title, category, summary, technologies, status, featured, published, sort_order) values
  ('event-management-platform', 'Event Management Platform', 'Web',
   'Event management platform. Description, screenshots and links will be added.',
   '{}', 'placeholder', true, true, 1),
  ('enterprise-web-applications', 'Enterprise Web Applications', 'Enterprise',
   'Enterprise web application work. Non-confidential details will be added.',
   '{}', 'placeholder', true, true, 2),
  ('database-management-solutions', 'Database Management Solutions', 'Database',
   'Database administration and management solutions. Details will be added.',
   '{}', 'placeholder', false, true, 3),
  ('personal-portfolio-website', 'Personal Portfolio Website', 'Web',
   'This website: a responsive, accessible portfolio with dark and light themes, built as a modern static site.',
   array['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Cloudflare Pages'], 'in-progress', true, true, 4),
  ('academic-research-projects', 'Academic and Research Projects', 'Academic',
   'Coursework and research projects from postgraduate study. Details will be added.',
   '{}', 'placeholder', false, true, 5),
  ('ai-cybersecurity-projects', 'AI and Cybersecurity Projects', 'AI & Security',
   'Future work at the intersection of artificial intelligence and cybersecurity.',
   '{}', 'planned', false, true, 6);
