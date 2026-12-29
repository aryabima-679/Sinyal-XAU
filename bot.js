// Bot Telegram: memakai aturan sinyal yang sama dengan index.html
const fs=require('fs');
const src=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0];
const {TD_KEY,TG_TOKEN,TG_CHAT,TF,MODE,TES}=process.env;
const isi={tf:TF||'15',mode:MODE||'cepat',key:TD_KEY||''}, els={};
const document={getElementById:id=>els[id]??={value:isi[id]||'',style:{}}};
const diam={getItem:()=>null,setItem(){}};
const app=new Function('document','localStorage','setInterval',src+';return {waktu,ambil,siapkan,nilai}')(document,diam,()=>0);

async function kirim(text){
  const j=await (await fetch(`https://api.telegram.org/bot${TG_TOKEN}/sendMessage`,{method:'POST',body:new URLSearchParams({chat_id:TG_CHAT,text})})).json();
  if(!j.ok) throw new Error('Telegram: '+j.description);
}
(async()=>{
  if(!TD_KEY||!TG_TOKEN||!TG_CHAT) throw new Error('Secret TD_KEY, TG_TOKEN, atau TG_CHAT belum diisi');
  if(TES==='true') await kirim('Tes berhasil: bot Sinyal XAUUSD aktif.');
  const w=app.waktu(), [m,h]=[await app.ambil(w.entry),await app.ambil(w.tren)], now=Date.now();
  const k=m.filter(x=>x.t+w.step<=now), last=k.at(-1);
  const telat=Math.round((now-last.t-w.step)/60000);
  if(telat>2*w.n) return console.log('Pasar tutup / data tertunda');
  const d=app.siapkan(k,h.filter(x=>x.t+w.T<=now)), i=k.length-1;
  const {arah,ok}=app.nilai(d,i,d.h.length-1,isi.mode);
  if(!ok) return console.log('Belum ada setup');
  const tanda=`${last.t}-${w.n}-${arah}`;
  if(fs.existsSync('state.txt')&&fs.readFileSync('state.txt','utf8')===tanda) return console.log('Sudah dikirim');
  const harga=m.at(-1).c, jarak=1.5*d.a[i];
  await kirim(`${arah>0?'BUY':'SELL'} XAUUSD M${w.n} (mode ${isi.mode})
Entry: ${harga.toFixed(2)}
Stop loss: ${(harga-arah*jarak).toFixed(2)}
Take profit: ${(harga+arah*2*jarak).toFixed(2)}
Candle tutup ${telat} menit lalu. Cek harga sebelum entry.`);
  fs.writeFileSync('state.txt',tanda);
})().catch(e=>{console.error(e.message);process.exit(1)});
