/* submit-art.js — resilient draft/create, upload, finalize flow */

const API_BASE = '/src/api';
const $ = (s) => document.querySelector(s);

function showErr(id, msg){ const el=document.getElementById(id); if(el){el.textContent=msg; el.classList.add('show');}}
function clearErr(id){ const el=document.getElementById(id); if(el){el.textContent=''; el.classList.remove('show');}}

async function fetchJSON(url, opts={}) {
  const r = await fetch(url, { credentials:'same-origin', ...opts });
  let data=null; try { data = await r.json(); } catch {}
  return { ok: r.ok && data?.ok !== false, status:r.status, data };
}

function getDraftId(){ return sessionStorage.getItem('draft_item_id'); }
function setDraftId(id){ if(id!=null) sessionStorage.setItem('draft_item_id', String(id)); }

function collectFormValues(){
  const v = (id)=>document.getElementById(id)?.value?.trim()||'';
  const attr = document.querySelector('input[name="artist-attribution"]:checked')?.value || 'unknown';
  const latlng = document.getElementById('selected-coordinates')?.textContent || '';
  let latitude=null, longitude=null; const m=latlng.match(/(-?\d+(\.\d+)?)\s*,\s*(-?\d+(\.\d+)?)/); if(m){latitude=m[1];longitude=m[3];}
  return {
    title: v('art-title'),
    description: v('art-description'),
    art_type: document.getElementById('art-type')?.value || '',
    period: document.getElementById('art-period')?.value || '',
    condition_notes: v('art-condition'),
    artist_name: (attr==='known'||attr==='self') ? v('artist-name') : '',
    artist_bio:  (attr==='known'||attr==='self') ? v('artist-info') : '',
    artist_contact: '',
    region: '',
    location_desc: v('location-description'),
    latitude, longitude,
    is_sensitive: document.getElementById('location-sensitive')?.checked ? 1 : 0
  };
}

async function ensureDraftId(){
  const existing = getDraftId();
  if (existing) return existing;

  const body = collectFormValues();
  if (!body.title || !body.description || !body.art_type || !body.period) {
    showErr('images-error','Missing required details from Steps 1–3. Please go back and complete them.');
    return null;
  }

  const { ok, data } = await fetchJSON(`${API_BASE}/items_create.php`,{
    method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body)
  });

  if (!ok) { showErr('images-error', data?.message || 'Could not create submission.'); return null; }

  // accept {item_id}, {id}, or {item:{id}}
  const newId = data?.item_id ?? data?.id ?? data?.item?.id ?? null;
  if (!newId){ showErr('images-error','Server did not return a new id.'); return null; }

  setDraftId(newId);
  clearErr('images-error');
  return newId;
}

function addThumb(path, name){
  const list=document.getElementById('uploaded-images'); if(!list||!path) return;
  const wrap=document.createElement('div'); wrap.className='thumb-400';
  const img=document.createElement('img'); img.src=path; img.alt=name||'upload';
  wrap.appendChild(img); list.prepend(wrap);
}

async function uploadImages(files){
  clearErr('images-error');
  const itemId = await ensureDraftId();
  if (!itemId){ showErr('images-error','Missing submission id. Please go back to step 1 and try again.'); return; }
  if (!files || !files.length) return;

  for (const file of files){
    const fd = new FormData();
    // support both backends
    fd.append('item_id', itemId);
    fd.append('id', itemId);
    fd.append('image', file);
    fd.append('file', file);

    const { ok, data } = await fetchJSON(`${API_BASE}/upload_image.php`, { method:'POST', body: fd });
    if (!ok){ showErr('images-error', data?.message || `Failed to upload ${file.name}`); continue; }

    // tolerate many shapes for the path/url
    const imgObj = data?.image || data?.data || data;
    const path = imgObj?.file_path ?? imgObj?.path ?? imgObj?.url ?? '';
    addThumb(path, file.name);
  }

  // stop the input re-prompt
  const input=document.getElementById('art-images'); if(input) input.value='';
}

async function finalizeSubmission(){
  clearErr('images-error');
  const itemId = await ensureDraftId();
  if (!itemId){ showErr('images-error','Missing submission id. Please go back to step 1 and try again.'); return false; }

  const { ok, data } = await fetchJSON(`${API_BASE}/items_submit.php`,{
    method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ item_id:itemId, id:itemId })
  });

  if (!ok){ showErr('images-error', data?.message || 'Could not submit.'); return false; }
  sessionStorage.removeItem('draft_item_id');
  document.getElementById('success-modal')?.classList.add('show');
  return true;
}

document.addEventListener('DOMContentLoaded', ()=>{
  // Create draft as soon as user heads to step 4
  document.querySelector('#step-3 .btn.btn-primary')?.addEventListener('click', ()=>{ ensureDraftId(); });

  // File input
  document.getElementById('art-images')?.addEventListener('change', (e)=> uploadImages(e.target.files));

  // Drag & drop (optional)
  const drop=document.getElementById('file-upload-area');
  if (drop){
    ['dragenter','dragover','dragleave','drop'].forEach(ev=>drop.addEventListener(ev,(e)=>{e.preventDefault();e.stopPropagation();}));
    drop.addEventListener('drop',(e)=> uploadImages(e.dataTransfer?.files||[]));
  }

  // Final submit
  const form=document.getElementById('submit-art-form');
  form?.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const btn=form.querySelector('button[type="submit"]');
    btn?.classList.add('loading');
    btn?.querySelector('.btn-text')?.classList.add('hidden');
    btn?.querySelector('.btn-loading')?.classList.remove('hidden');
    try { await finalizeSubmission(); }
    finally {
      btn?.classList.remove('loading');
      btn?.querySelector('.btn-text')?.classList.remove('hidden');
      btn?.querySelector('.btn-loading')?.classList.add('hidden');
    }
  });
});
