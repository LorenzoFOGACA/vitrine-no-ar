import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from './supabase-config.js';

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
const text = (tag, value, className) => {
  const el = document.createElement(tag);
  if (className) el.className = className;
  el.textContent = value || '';
  return el;
};

async function loadPublicContent() {
  try {
    const [{ data: settings }, { data: services }, { data: projects }] = await Promise.all([
      supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
      supabase.from('services').select('id,title,description,active,sort_order').eq('active', true).order('sort_order'),
      supabase.from('projects').select('id,title,description,image_url,project_url,active,sort_order').eq('active', true).order('sort_order')
    ]);

    if (settings) {
      const email = document.querySelector('a[href^="mailto:"]');
      if (email && settings.contact_email) {
        email.href = `mailto:${settings.contact_email}`;
        email.textContent = settings.contact_email;
      }
      const whatsapp = document.querySelector('a[href*="wa.me/"]');
      if (whatsapp && settings.whatsapp) {
        const number = settings.whatsapp.replace(/\D/g, '');
        document.querySelectorAll('a[href*="wa.me/"]').forEach(a => a.href = `https://wa.me/${number}`);
      }
      if (settings.about_text) {
        const about = document.querySelector('#sobre .section-header p, #sobre p');
        if (about) about.textContent = settings.about_text;
      }
    }

    const serviceGrid = document.querySelector('#servicos .services-grid');
    if (serviceGrid && services?.length) {
      serviceGrid.replaceChildren();
      services.forEach(service => {
        const card = document.createElement('article');
        card.className = 'service-card reveal visible';
        card.append(text('h3', service.title), text('p', service.description));
        serviceGrid.append(card);
      });
    }

    const portfolio = document.getElementById('portfolio');
    const portfolioGrid = portfolio?.querySelector('.portfolio-grid');
    if (portfolio && portfolioGrid) {
      portfolioGrid.replaceChildren();
      (projects || []).forEach(project => {
        const card = document.createElement('article');
        card.className = 'portfolio-card reveal visible';
        const thumb = document.createElement('div');
        thumb.className = 'portfolio-thumb';
        if (project.image_url) {
          const img = document.createElement('img');
          img.src = project.image_url;
          img.alt = project.title;
          img.loading = 'lazy';
          thumb.append(img);
        }
        const body = document.createElement('div');
        body.className = 'portfolio-body';
        body.append(text('h3', project.title), text('p', project.description));
        if (project.project_url) {
          const link = text('a', 'Ver projeto');
          link.href = project.project_url;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          body.append(link);
        }
        card.append(thumb, body);
        portfolioGrid.append(card);
      });
      portfolio.hidden = !(projects?.length);
      document.querySelectorAll('.portfolio-nav-item').forEach(item => item.hidden = !(projects?.length));
    }
  } catch (error) {
    console.error('Não foi possível carregar o conteúdo do Supabase:', error);
  }
}

loadPublicContent();
