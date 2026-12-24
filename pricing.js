const cfg=window.NUEL_CONFIG||{}, form=document.getElementById('loginForm'), statusEl=document.getElementById('loginStatus'), prices=document.getElementById('prices'), rows=document.getElementById('pricingRows');
let client=null;
if(window.supabase&&cfg.supabaseUrl&&cfg.supabaseAnonKey){client=window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey);checkAccess();}
async function checkAccess(){
 if(!client)return;
 const {data:{session}}=await client.auth.getSession();
 if(!session)return;
 const {data:approval,error}=await client.from('pricing_access').select('email').eq('email',session.user.email.toLowerCase()).maybeSingle();
 if(error||!approval){statusEl.textContent='You are signed in, but this email has not been approved for private pricing access. Please reply to your enquiry correspondence.';return;}
 const {data:fees,error:feeError}=await client.from('pricing_content').select('engagement,fee_range,sort_order').order('sort_order');
 if(feeError||!fees){statusEl.textContent='Your access is approved, but the fee schedule could not be loaded. Please contact Nuel directly.';return;}
 rows.replaceChildren(...fees.map(item=>{const tr=document.createElement('tr');const a=document.createElement('td');const b=document.createElement('td');a.textContent=item.engagement;b.textContent=item.fee_range;tr.append(a,b);return tr;}));
 prices.classList.remove('hidden');form.classList.add('hidden');statusEl.textContent='Access approved for '+session.user.email+'.';
}
form.addEventListener('submit',async e=>{
 e.preventDefault();const email=new FormData(form).get('email').trim().toLowerCase();
 if(!client){statusEl.textContent='Secure sign-in is not configured yet. Please contact Nuel through the main enquiry form.';return;}
 const {error}=await client.auth.signInWithOtp({email,options:{emailRedirectTo:window.location.href}});
 statusEl.textContent=error?'Could not send sign-in link: '+error.message:'If this email is approved, a secure sign-in link has been sent. Check your inbox and spam folder.';
});
document.getElementById('signOut').addEventListener('click',async()=>{if(client)await client.auth.signOut();prices.classList.add('hidden');form.classList.remove('hidden');statusEl.textContent='You have signed out.';});
