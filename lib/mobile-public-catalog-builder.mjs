// Publish only metadata and the five already-public complimentary preview pages.
// No subscriber page paths, entitlement records, credentials, or audio are returned.
const origin = 'https://www.eclat.lifestyle';
const requiredText = (value, name) => {
  if (typeof value !== 'string' || !value.trim() || value.length > 15000) {
    throw new Error('Invalid public catalog ' + name);
  }
  return value.trim();
};
const imageURL = (path) => {
  if (!/^\/assets\/images\/[a-z0-9/-]+\.jpg$/.test(path)) throw new Error('Unexpected public image path');
  return origin + path;
};
function checkedImage(path, getImage) {
  const info = getImage('public' + path);
  if (!info || ![info.width, info.height].every(v => Number.isSafeInteger(v) && v >= 1 && v <= 3000)) {
    throw new Error('Missing or oversized public image: ' + path);
  }
  return {url: imageURL(path), width: info.width, height: info.height};
}
export function buildPublicCatalog({editions, books, manifest, revision, getImage, now = Date.now()}) {
  if (!Number.isSafeInteger(revision) || revision < 1) throw new Error('Invalid catalog revision');
  const items = [];
  const issueIds = new Set();
  for (const edition of editions) {
    // Upcoming, unlisted, or not yet subscriber-ready editions stay out of the feed.
    if (edition.isDraft || edition.draft || edition.published === false || (edition.publishAt && !(Date.parse(edition.publishAt) <= now))) continue;
    const no = edition.no;
    if (!Number.isSafeInteger(no) || no < 1 || no > 999 || issueIds.has(no)) throw new Error('Invalid or duplicate edition number');
    issueIds.add(no);
    const published = manifest[String(no)];
    if (!published || published.pages?.length !== published.count) continue;
    // Existing issues 2 and 3 have a one-page website/native count discrepancy.
    // Preserve the deployed subscriber manifest's actual count; do not change it.
    const knownDifference = (no === 2 && edition.pages === 62 && published.count === 61)
      || (no === 3 && edition.pages === 70 && published.count === 69);
    if (published.count !== edition.pages && !knownDifference) continue;
    if (!Number.isSafeInteger(published.count) || published.count < 5 || published.count > 500) throw new Error('Invalid edition page count');
    const cover = checkedImage(edition.img, getImage);
    const preview = Array.from({length:5}, (_, i) =>
      checkedImage('/assets/images/magazine-preview/' + no + '/page-' + String(i+1).padStart(2,'0') + '.jpg', getImage));
    const description = requiredText(edition.blurb, 'description');
    items.push({
      id:'issue-' + no, kind:'archive',
      title:requiredText(edition.title, 'title'),
      label:'Issue ' + String(no).padStart(2,'0') + ' · ' + requiredText(edition.date, 'date'),
      description, imageUrl:cover.url, pageCount:published.count, preview,
      heroDescription:no === 4 ? 'Chris Ubosi on vision, family and the future of media.' : description,
    });
  }
  // Only an existing, explicitly free, first-party book link is eligible here.
  // Other existing physical-book, video and lifestyle items remain bundled in Build 6.
  const baobab = books.find(b => b.slug === 'under-the-baobab');
  if (baobab && !baobab.draft && baobab.published !== false && (!baobab.publishAt || Date.parse(baobab.publishAt) <= now)) {
    items.push({
      id:'under-the-baobab',kind:'books',title:requiredText(baobab.title,'title'),
      label:requiredText(baobab.meta,'label'),description:requiredText(baobab.dek,'description'),
      imageUrl:checkedImage(baobab.img,getImage).url,
      url:origin + '/books/under-the-baobab',
    });
  }
  if (!items.some(x => x.kind === 'archive')) throw new Error('Empty magazine catalog; refusing to publish');
  return {schema:2,revision,items};
}
export function serializeCatalog(catalog) {
  return '// Generated from the website publication source. Public metadata only.\nexport default ' +
    JSON.stringify(catalog,null,2) + ';\n';
}
