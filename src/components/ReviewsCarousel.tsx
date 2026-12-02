import {useCallback,useEffect,useRef,useState} from 'react';
import {ChevronLeft,ChevronRight,Quote,UserRound,CalendarDays,Expand} from 'lucide-react';
import type {Review} from '../config';
import Modal from './Modal';

function ReviewCard({review,onOpen}:{review:Review;onOpen:()=>void}){
  return <article className="review-card" role="button" tabIndex={0} aria-label={`Ver reseña completa de ${review.name?.trim()||'Anónimo'}`} onClick={()=>onOpen()} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onOpen()}}}>
    <div className="review-top"><div className="review-author"><span className="review-avatar" aria-hidden="true"><UserRound size={26} strokeWidth={1.6}/></span><div><strong>{review.name?.trim()||'Anónimo'}</strong><span className="review-subtitle">Opinión de cliente</span><span className="stars" aria-label={`${review.rating} de 5 estrellas`}>{'★'.repeat(review.rating)}{'☆'.repeat(5-review.rating)}</span></div></div><Quote className="review-quote" size={30} fill="currentColor" strokeWidth={0} aria-hidden="true"/></div>
    <p className="review-comment">{review.comment}</p>
    {review.image&&<img className="review-work-photo" src={review.image} alt="Fotografía del trabajo adjunta a la reseña" loading="lazy" draggable={false}/>}
    {review.created&&<div className="review-date"><CalendarDays size={16} aria-hidden="true"/><time dateTime={review.created}>{new Date(review.created).toLocaleDateString('es-CL',{day:'numeric',month:'long',year:'numeric'})}</time></div>}
    {review.response&&<p className="review-response"><strong>Vibrados Lagunilla</strong>{review.response}</p>}
    <span className="review-expand"><Expand size={14}/>Ver reseña completa</span>
  </article>;
}

export default function ReviewsCarousel({reviews}:{reviews:Review[]}){
  // Native scroll with snap points: each card lands whole, never cut by an auto-scrolling strip.
  const viewport=useRef<HTMLDivElement>(null);
  const [selected,setSelected]=useState<Review|null>(null),[edges,setEdges]=useState({start:true,end:reviews.length<2});
  const update=useCallback(()=>{const el=viewport.current;if(!el)return;setEdges({start:el.scrollLeft<=4,end:el.scrollLeft+el.clientWidth>=el.scrollWidth-4})},[]);
  useEffect(()=>{const el=viewport.current;if(!el)return;update();const resize=new ResizeObserver(update);resize.observe(el);return()=>resize.disconnect()},[update,reviews.length]);
  function step(direction:number){const el=viewport.current;if(!el)return;const card=el.querySelector('article');const gap=parseFloat(getComputedStyle(el.firstElementChild as Element).columnGap)||20;el.scrollBy({left:direction*((card?.getBoundingClientRect().width||300)+gap),behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
  return <div className="carousel" role="region" aria-roledescription="carrusel" aria-label="Reseñas de clientes">
    {reviews.length>1&&!(edges.start&&edges.end)&&<div className="carousel-controls"><span>Desliza para ver más reseñas</span><div>
      <button className="icon-button" aria-label="Reseña anterior" disabled={edges.start} onClick={()=>step(-1)}><ChevronLeft size={19}/></button>
      <button className="icon-button" aria-label="Reseña siguiente" disabled={edges.end} onClick={()=>step(1)}><ChevronRight size={19}/></button>
    </div></div>}
    <div className="carousel-viewport reviews-viewport" ref={viewport} tabIndex={0} aria-label="Reseñas. Usa las flechas para desplazarte." onScroll={update}
      onKeyDown={e=>{if(e.target===e.currentTarget&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}}}>
      <div className="carousel-group">{reviews.map(r=><ReviewCard key={r.id} review={r} onOpen={()=>setSelected(r)}/>)}</div>
    </div>
    {selected&&<Modal close={()=>setSelected(null)} label={`Reseña de ${selected.name?.trim()||'Anónimo'}`}><div className="review-detail"><div className="review-author"><span className="review-avatar" aria-hidden="true"><UserRound size={30}/></span><div><h2>{selected.name?.trim()||'Anónimo'}</h2><span className="review-subtitle">Opinión de cliente</span><span className="stars" aria-label={`${selected.rating} de 5 estrellas`}>{'★'.repeat(selected.rating)}{'☆'.repeat(5-selected.rating)}</span></div></div><p className="review-detail-comment">{selected.comment}</p>{selected.image&&<figure><img src={selected.image} alt={`Imagen compartida en la reseña de ${selected.name?.trim()||'Anónimo'}`}/><figcaption>Imagen compartida por el autor de la reseña.</figcaption></figure>}{selected.created&&<div className="review-date"><CalendarDays size={17}/><time dateTime={selected.created}>{new Date(selected.created).toLocaleDateString('es-CL',{day:'numeric',month:'long',year:'numeric'})}</time></div>}{selected.response&&<div className="review-detail-response"><strong>Respuesta de Vibrados Lagunilla</strong><p>{selected.response}</p></div>}</div></Modal>}
  </div>;
}
