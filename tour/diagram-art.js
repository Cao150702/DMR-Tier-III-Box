const keypad = Array.from({length:4}, (_, row) => [0,1,2].map(column =>
  '<rect x="'+(-11+column*8)+'" y="'+(16+row*4.6)+'" width="6" height="3" rx=".9"/>'
).join('')).join('')
const rack = Array.from({length:3}, (_, row) =>
  '<g transform="translate(0 '+(row*15-13)+')"><path d="M-29 -4l11 -8h48L20 -4Z" fill="#e2f1fa"/><path d="M20 -4l10 -8V1L20 9Z" fill="#54778e"/><rect x="-29" y="-4" width="49" height="13" rx="2.4" fill="url(#dm-steel)"/><rect x="-25.5" y="-.8" width="42" height="6.5" rx="1.6" fill="#19344a"/><path d="M-22 1v3m3-3v3m3-3v3m3-3v3m3-3v3m3-3v3" stroke="#7394a9" stroke-width="1.3"/><circle cx="11" cy="2.5" r="1.6" fill="#63f6ca"/><circle cx="6" cy="2.5" r="1" fill="#9fdbeb"/></g>'
).join('')
const waveform = [5,11,16,8,12,23,15,10,19,8,4].map((size,index) =>
  '<path d="M'+(index*4-20)+' '+(-size/2)+'v'+size+'"/>'
).join('')
export function artwork() {
  return '<defs>'+
  '<linearGradient id="dm-steel" x2="0" y2="1"><stop stop-color="#e1f2ff"/><stop offset="1" stop-color="#86a8bf"/></linearGradient>'+
  '<linearGradient id="dm-front" x2=".9" y2=".3"><stop stop-color="#5c778a"/><stop offset=".18" stop-color="#344d62"/><stop offset=".88" stop-color="#1b3042"/><stop offset="1" stop-color="#496476"/></linearGradient>'+
  '<linearGradient id="dm-sky" x2="0" y2="1"><stop stop-color="#0c1c2c"/><stop offset=".73" stop-color="#122d40"/><stop offset="1" stop-color="#0c1e2f"/></linearGradient>'+
  '<radialGradient id="dm-field"><stop stop-color="#44c4c3" stop-opacity=".23"/><stop offset=".95" stop-color="#3b99ae" stop-opacity=".07"/><stop offset="1" stop-color="#40d5bc" stop-opacity=".12"/></radialGradient>'+
  '<pattern id="dm-dots" width="19" height="19" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".65" fill="#96cfe8" opacity=".19"/></pattern>'+
  '<g id="dm-handset" stroke="none">'+
  '<rect x="-13.5" y="-43" width="4.8" height="23.5" rx="2" fill="#526a80" stroke="#a2b8ca" stroke-width=".85"/><rect x="-13" y="-31" width="4" height="8" fill="#192d40"/>'+
  '<path stroke="#152736" stroke-width="2" d="M-13 -23h3m-3-4h3"/><rect x="0" y="-27" width="6" height="7" rx="1" fill="#e07d31"/><rect x="8" y="-28" width="7" height="8" rx="1.6" fill="#31485a" stroke="#8fa6b6" stroke-width=".85"/>'+
  '<rect x="-17" y="-22" width="34" height="60" rx="5" fill="url(#dm-front)" stroke="#9eb4c7" stroke-width="1.25"/><rect x="-19.3" y="-12" width="3" height="13" rx="1.3" fill="#ff923f"/><rect x="-19" y="4" width="2.6" height="7" rx=".8" fill="#a6b4c0"/>'+
  '<rect x="-14" y="-19" width="28" height="54" rx="3.2" fill="#132638"/><path d="M-9 -15h18m-18 3h18m-18 3h18" stroke="#51697c" stroke-width="1.5"/>'+
  '<rect x="-11.5" y="-5" width="23" height="13" rx="1.2" fill="#a8f2e2"/><g stroke="#165055" stroke-width="1.1"><path d="M-8 2v2m3-4v4m3-6v6m4-5h6m-6 3h4"/></g>'+
  '<circle cy="12.3" r="2.5" fill="#7192a3"/><path d="M-10 12h4" stroke="#66e9b2" stroke-width="2"/><path d="M6 12h4" stroke="#ff755f" stroke-width="2"/><g fill="#728da1">'+keypad+'</g></g>'+
  '<g id="dm-site">'+
  '<ellipse cy="35" rx="32" ry="5.5" fill="#04131e" opacity=".68"/><path d="M-24 32l7 -4h41l-6 5h-42Z" fill="#d4e2ed"/><path d="M-24 32h42v4h-42Z" fill="#658196"/><path d="M18 32l6-4v4l-6 4Z" fill="#26485f"/>'+
  '<g fill="none" stroke-linejoin="round"><path d="M-16 31L0-31 16 31M0-32v62" stroke="#c5daea" stroke-width="2.6"/><path d="M-14 28L8 6H-8L5-9H-5L2-20M14 28L-8 6 8 6-5-9H5L-2-20M-12 20h24" stroke="#85a8c0" stroke-width="1.5"/><path d="M-7-5H7M-12 13H12" stroke="#ff9053" stroke-width="2.8"/>'+
  '<path d="M-12-28Q-21-19-12-10M-18-34Q-33-19-18-4M12-28Q21-19 12-10M18-34Q33-19 18-4" stroke="currentColor" stroke-width="2.3"/></g><circle cy="-28" r="5.1" fill="currentColor" opacity=".22"/><circle cy="-28" r="2.8" fill="currentColor"/></g>'+
  '<g id="dm-core"><ellipse cy="29" rx="35" ry="6" fill="#091627" opacity=".8"/>'+rack+'</g>'+
  '<g id="dm-desk"><path d="M-5 14h10l2 10h-14Z" fill="#7390a1"/><rect x="-16" y="23" width="32" height="3.5" rx="1.7" fill="#c3d9e9"/><rect x="-34" y="-25" width="68" height="42" rx="3" fill="url(#dm-steel)"/><rect x="-31.5" y="-22" width="63" height="35" rx="1" fill="#19354b"/><g transform="translate(0 -5)" stroke="#74ead5" stroke-width="2.5">'+waveform+'</g></g></defs>'
}

export function landscape(width,height) {
  const rooftops = Array.from({length:46}, (_, index) => {
    const size = 6+((index*17)%9)*3
    const place = index*22
    return '<g transform="translate('+place+' '+(400-size)+')"><rect width="19" height="'+size+'" fill="#0b2032"/><path d="M5 5h2m4 0h2" stroke="#f6b579" opacity="'+(index%3===0 ? '.6' : '.12')+'" stroke-width="1.3"/></g>'
  }).join('')
  return '<rect width="'+width+'" height="'+height+'" fill="url(#dm-sky)"/><rect width="'+width+'" height="'+height+'" fill="url(#dm-dots)"/>'+
  '<g transform="scale('+(width/1000)+' '+(height/400)+')">'+
  '<path fill="#29475e" opacity=".61" d="M0 290L96 336 156 315 242 345 332 319 380 337 436 312 548 349 633 308 649 312 696 295 722 304 788 285 900 323 966 265 1000 278V400H0Z"/>'+
  '<path fill="#1b384e" d="M0 335L120 312 294 371 460 339 515 358 627 323 751 355 914 309 1000 330V400H0Z"/>'+
  '<path fill="#10283c" d="M0 337Q140 384 246 363T526 374Q718 307 819 362T1000 339V400H0Z"/>'+rooftops+'</g>'
}

export function layerIllustration(layer) {
  const platform = '<path d="M14 94L101 65 225 93 139 124Z" fill="#c4d9e2" opacity=".5"/><path d="M14 88L101 59 225 87 139 118Z" fill="#e7f2f8" stroke="#bbd6e3" stroke-width="1.4"/><path d="M14 88v5l125 31 86-31v-6l-86 31Z" fill="#b0cddc"/><path d="M139 118v6l86-31v-6Z" fill="#89b0c4"/>'
  const sections = {
    radio: '<g transform="translate(115 57) scale(1.22)"><use href="#dm-handset"/></g><g stroke="#da703a" stroke-width="2.4" fill="none"><path d="M137 44q10 10 0 20m8-27q18 17 0 34m8-41q26 24 0 48"/></g>',
    network: '<g color="#1e9384"><path d="M72 67L120 78 172 57" stroke="#199782" stroke-width="2.4" fill="none" stroke-dasharray="5 4"/><use href="#dm-core" transform="translate(83 51) scale(1.38)"/><use href="#dm-site" transform="translate(163 54) scale(.78)"/></g>'
  }
  return '<svg viewBox="0 0 240 130" aria-hidden="true" class="lab-figure" stroke="none">'+platform+sections[layer]+'</svg>'
}
