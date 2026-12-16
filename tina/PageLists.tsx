import React from 'react';
import { useCMS } from 'tinacms';

interface List { collection: string; label: string; one?: string; sort?: string }
const events = { collection: 'events', label: 'Events', one: 'event', sort: 'start' };
const women = { collection: 'members', label: 'EmpowHER Women', one: 'woman' };
const plans = { collection: 'plans', label: 'Membership plans', one: 'plan' };
const issues = { collection: 'issues', label: 'Magazine issues', one: 'issue', sort: 'issueNumber' };
/** What each page lists, besides its own words. `sort` puts the newest first; the rest go by position. */
const lists: Record<string, List[]> = {
  home: [events, women, issues, plans],
  women: [women], events: [events], membership: [plans], magazine: [issues],
  faq: [{ collection: 'faq', label: 'Questions', one: 'question' }],
  committee: [{ collection: 'committee', label: 'Committee members', one: 'member' }],
  speakers: [{ collection: 'speakers', label: 'Speakers', one: 'speaker' }],
  hotline: [{ collection: 'hotlines', label: 'Help hotlines', one: 'hotline' }],
  blog: [{ collection: 'posts', label: 'Blog posts', one: 'post', sort: 'published' }],
  programs: [{ collection: 'programs', label: 'Programmes' }],
  'sponsors-intro': [{ collection: 'sponsors', label: 'Sponsors', one: 'sponsor' }],
};

export const previewPath = (collection: string, filename: string) =>
  `#/~/preview/${collection === 'issues' ? 'magazine' : collection}/${filename}/`;

/** The items shown on this page, so she can open or add one without hunting for it in the menu. */
export function PageLists({ tinaForm }: any) {
  const page = tinaForm.id.match(/([^/]+)\.\w+$/)?.[1] ?? '';
  const go = (hash: string) => {
    const unsaved = tinaForm.finalForm.getState().dirty;
    if (!unsaved || window.confirm('Leave without saving your changes to this page?')) window.location.hash = hash;
  };
  return <>{lists[page]?.map(list => <PageList key={list.collection} list={list} go={go} />)}</>;
}

function PageList({ list: { collection, label, one, sort }, go }: { list: List; go: (hash: string) => void }) {
  const cms = useCMS();
  const [items, setItems] = React.useState<any[]>();
  const [failed, setFailed] = React.useState(false);
  React.useEffect(() => {
    const query = `{ list: ${collection}Connection(first: 1000) { edges { node {
      _sys { filename title } rank: ${sort ?? 'order'} ${one ? 'hidden' : ''} } } } }`;
    cms.api.tina.request(query, { variables: {} }).then(({ list }: any) => {
      const nodes = list.edges.map(({ node }: any) => node);
      const compare = (a: any, b: any) => (a.rank ?? '') < (b.rank ?? '') ? -1 : a.rank === b.rank ? 0 : 1;
      // Drafts come first, so a half-finished one is not buried.
      setItems(nodes.sort((a: any, b: any) =>
        Number(Boolean(b.hidden)) - Number(Boolean(a.hidden)) || (sort ? compare(b, a) : compare(a, b))));
    }).catch(() => setFailed(true));
  }, [cms, collection]);

  return (
    <section className="page-list">
      <header>
        <strong>{label}{items && <small>{items.length}</small>}</strong>
        {one && <button type="button" onClick={() => go(`#/collections/new/${collection}/~/`)}>+ Add {one}</button>}
      </header>
      {failed && <p>This list could not be loaded. Reload the page to try again.</p>}
      <ul>{items?.map(({ _sys, hidden }) => (
        <li key={_sys.filename}>
          <button type="button" onClick={() => go(previewPath(collection, _sys.filename))}>
            <span>{_sys.title || _sys.filename}</span>{hidden && <em>Hidden</em>}<b aria-hidden="true">›</b>
          </button>
        </li>
      ))}</ul>
    </section>
  );
}

export const pageListStyles = `
  .page-list { width: 100%; padding: 0 8px; margin-bottom: 20px; white-space: normal; font-size: 14px; color: #353541; }
  .page-list header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
  .page-list small { margin-left: 8px; padding: 1px 8px; border-radius: 99px; background: #e1ddec; font-size: 12px; }
  .page-list header button { padding: 6px 12px; border-radius: 6px; background: #c2410c; color: #fff; font-weight: 600; }
  .page-list ul { max-height: 264px; overflow-y: auto; border: 1px solid #e1ddec; border-radius: 6px; background: #fff; }
  .page-list li + li { border-top: 1px solid #edecf3; }
  .page-list li button { display: flex; gap: 8px; align-items: center; width: 100%; min-height: 44px; padding: 8px 12px; text-align: left; }
  .page-list li button:hover { background: #f6f6f9; }
  .page-list li span { flex: 1; }
  .page-list em { padding: 1px 8px; border-radius: 99px; background: #fef3c7; color: #78350f; font-size: 12px; font-style: normal; }`;
