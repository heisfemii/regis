import '../extras.css';import {ago} from '../services/reviewApi';
export const Stars=({n,size=18})=><span className="stars" role="img" aria-label={`${n} out of 5 stars`}>{[1,2,3,4,5].map(i=><svg key={i} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path className={i<=n?'on':''} d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z"/></svg>)}</span>;
export default function ReviewCard({r}){
 return <figure className="rv-card"><div className="rv-top"><Stars n={r.rating}/><span className="rv-ago">{r.at?ago(r.at):''}</span></div>
  <h3>{r.title}</h3><blockquote>{r.text}</blockquote><figcaption>{r.name}</figcaption></figure>}