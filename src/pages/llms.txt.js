import { getCollection } from 'astro:content';
import { site, buildResearchJsonLd } from '@/data/site';

export async function GET(context) {
  const baseUrl = (context.site?.toString() ?? 'https://changheonhan.com').replace(/\/$/, '');

  const posts = (await getCollection('blog'))
    .filter((p) => !p.data.draft)
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());

  const blogLines = posts
    .map((p) => {
      const summary = p.data.summary ?? '';
      return `- [${p.data.title}](${baseUrl}/blog/${p.id}/)${summary ? `: ${summary}` : ''}`;
    })
    .join('\n');

  // Everything below is derived from src/data/site.js so this file does not
  // need touching when a paper is added or a number changes.
  const stat = (label) => {
    const hit = site.creation.stats.find((s) => s.label === label);
    if (!hit) throw new Error(`llms.txt: no creation stat labelled "${label}" in site.js`);
    return hit.value;
  };
  const songs = stat('Songs written and owned');
  const streams = stat('Spotify streams');
  const editorial = stat('Spotify editorial playlist features');

  const researchUrl = `${baseUrl}/research`;
  const researchDescription = buildResearchJsonLd(baseUrl).description;
  const entryLine = (p, link) =>
    `- [${p.title}](${link ?? `${researchUrl}#${p.id}`}): ${p.authors.join(', ')}. ${p.venue}${p.venue.includes(String(p.year)) ? '' : `, ${p.year}`}. ${p.tldr}`;
  const publicationLines = site.publications
    .filter((p) => (p.kind || 'publication') === 'publication')
    .map((p) => entryLine(p, p.links?.Paper))
    .join('\n');
  const projectLines = site.publications
    .filter((p) => p.kind === 'project')
    .map((p) => entryLine(p, p.links?.Code))
    .join('\n');

  const phd = site.education[0];
  const advisor = phd.meta.split(' · ')[0];

  const body = `# ${site.profile.name}

> ${site.identity.tagline} ${site.profile.title} at ${site.profile.affiliation} (${site.profile.program}). Seven years as a professional music producer (${songs} songs written and owned outright, ${streams} Spotify streams, ${editorial} Spotify editorial playlist features) before academia.

This site is the personal homepage and blog of ${site.profile.name} (${site.profile.nameKr}). The blog is writing on music AI from a producer's perspective — source separation, music information retrieval, multimodal learning, and the gap between research outputs and what producers actually want from generative models. Topics covered in depth: music source separation (MUSDB18, MoisesDB, Hybrid Demucs, and the vocals/drums/bass/other split), music information retrieval, text-to-audio generation, and a producer's view of generative music tools.

## Blog

${blogLines}
- [RSS feed](${baseUrl}/rss.xml)

## About

- [Biography](${baseUrl}/bio): Education (Chalmers PhD, Hanyang MS) and experience (SONY Europe, Singapore Management University, Coupang, music production).
- [Research](${researchUrl}): ${researchDescription}
- [Creation](${baseUrl}/creation): Music production work — ${songs} songs written and owned outright, Spotify K-pop editorial playlist features, brand collaborations.

## Publications

${publicationLines}

## Open-source projects

${projectLines}

## Identity

- Researcher: PhD student at ${site.profile.affiliation}, ${site.profile.division} (${site.profile.program} program), ${site.profile.location}. ${advisor}.
- Producer: Seven years as a professional K-pop and singer-songwriter producer; sole songwriter and copyright holder on ${songs} songs, each registered with the Korea Music Copyright Association (KOMCA); ${editorial} Spotify K-pop Editorial Playlist features; ${streams} streams.
- Research areas: ${site.identity.keywords.join(', ')}.

## Profiles

- Google Scholar: ${site.profile.gscholar}
- ORCID: ${site.profile.orcid}
- GitHub: ${site.profile.github}
- LinkedIn: ${site.profile.linkedin}
- Email: ${site.profile.email}
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
}
