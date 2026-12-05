import { stations, email, github, imagePath } from './stations.js';

const escape = (value) => value.replace(/[&<>"']/g, (symbol) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[symbol]));

const link = (href, label) => `<a href="${escape(href)}">${escape(label)}</a>`;

function exhibit(station) {
  const evidence = station.images?.map(([file, caption, width, height]) => `
    <figure><a href="${escape(imagePath(file))}"><img src="${escape(imagePath(file))}" alt="${escape(caption)}" width="${width}" height="${height}" loading="lazy"></a>
    <figcaption>${escape(caption)}</figcaption></figure>`).join('');
  return `<section id="static-${station.id}" aria-labelledby="static-title-${station.id}">
    <h2 id="static-title-${station.id}">${escape(station.tab)}</h2>
    <p><strong>${escape(station.role)}</strong></p>
    <p>${escape(station.summary)}</p>
    <figure><img src="${imagePath('model-' + station.id)}" alt="${escape(station.figure)}" loading="lazy"></figure>
    ${station.stack ? `<p>${station.stack.map(escape).join(' · ')}</p>` : ''}
    ${station.details?.map(([title, copy]) => `<h3>${escape(title)}</h3><p>${escape(copy)}</p>`).join('') ?? ''}
    ${station.projects?.map(([title, copy, url]) => `<h3>${link(url, title)}</h3><p>${escape(copy)}</p>`).join('') ?? ''}
    ${station.note ? `<p>${escape(station.note)}</p>` : ''}
    ${station.url ? link(station.url, 'Live project') + ' ' : ''}${station.repo ? link(station.repo, 'Source code') : ''}
    ${station.id === 'contact' ? link('mailto:' + email, 'Email me') : ''}
    ${evidence ? `<details><summary>Product screens</summary>${evidence}</details>` : ''}
  </section>`;
}

export function staticTour() {
  return `<main class="static-tour">
    <header><p>The Circuit Line</p><h1>Veerabhadra Swami Challagali</h1>
    <p>${escape(stations[0].role)}</p>
    <p>${link('./swami-resume.pdf', 'Résumé')} · ${link(github, 'GitHub')}</p></header>
    <nav aria-label="Exhibition stations"><ul>
      ${stations.map(({ id, tab }) => '<li>' + link('#static-' + id, tab) + '</li>').join('')}
    </ul></nav>
    ${stations.map(exhibit).join('')}
  </main>`;
}
